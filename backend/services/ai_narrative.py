import os
import json
from openai import OpenAI
from models.schemas import (
    AnalysisResult, NarrativeResponse, Insight, Recommendation
)


def _build_prompt(result: AnalysisResult, preview_json: str) -> str:
    stats_summary = []
    for cs in result.column_stats:
        if cs.dtype == "numeric":
            stats_summary.append(
                f"- {cs.column}: mean={cs.mean:.2f}, min={cs.min:.2f}, "
                f"max={cs.max:.2f}, missing={cs.missing}"
            )
        else:
            top = ", ".join(cs.top_values[:3]) if cs.top_values else "N/A"
            stats_summary.append(
                f"- {cs.column} (categorical): {cs.unique} unique values, top: {top}"
            )

    anomaly_text = ""
    if result.anomalies:
        parts = [
            f"{a['column']}: {a['count']} outliers (range {a['min_outlier']:.2f}–{a['max_outlier']:.2f})"
            for a in result.anomalies
        ]
        anomaly_text = "Detected anomalies:\n" + "\n".join(parts)

    return f"""You are Insightra, an expert data analyst AI. Analyze the dataset below and produce a business-ready report.

DATASET PREVIEW (first rows):
{preview_json}

STATISTICAL SUMMARY:
{chr(10).join(stats_summary)}

{anomaly_text}

Respond ONLY with a JSON object matching this schema exactly:
{{
  "headline": "One punchy headline sentence summarising the biggest finding",
  "summary": "2-3 sentence executive summary of the dataset",
  "insights": [
    {{
      "type": "trend|anomaly|correlation|summary",
      "title": "Short title",
      "description": "1-2 sentence explanation",
      "severity": "info|warning|success",
      "metric": "column name if applicable or null",
      "value": "key numeric value or null"
    }}
  ],
  "recommendations": [
    {{
      "title": "Short action title",
      "description": "What to do and why",
      "priority": "high|medium|low"
    }}
  ],
  "full_story": "3-5 paragraph narrative telling the story of this data in plain English"
}}

Produce 4-6 insights and 3-4 recommendations. Be specific and data-driven."""


def _rule_based_narrative(result: AnalysisResult) -> NarrativeResponse:
    insights = []
    for cs in result.column_stats[:4]:
        if cs.dtype == "numeric" and cs.mean is not None:
            insights.append(Insight(
                type="summary",
                title=f"{cs.column} overview",
                description=f"Average {cs.column} is {cs.mean:.2f} (range: {cs.min:.2f} – {cs.max:.2f}).",
                severity="info",
                metric=cs.column,
                value=cs.mean,
            ))
    for anomaly in result.anomalies[:2]:
        insights.append(Insight(
            type="anomaly",
            title=f"Outliers in {anomaly['column']}",
            description=f"Found {anomaly['count']} outlier values in {anomaly['column']} outside the expected range.",
            severity="warning",
            metric=anomaly["column"],
            value=anomaly["count"],
        ))
    recommendations = [
        Recommendation(title="Investigate anomalies", description="Review outlier rows to determine if they are data errors or genuine events.", priority="high"),
        Recommendation(title="Fill missing values", description="Several columns contain missing data. Decide on imputation strategy before modelling.", priority="medium"),
    ]
    return NarrativeResponse(
        file_id=result.file_id,
        headline=f"Dataset with {len(result.column_stats)} columns analysed successfully.",
        summary=(
            f"Your dataset contains {len(result.column_stats)} columns — "
            f"{len(result.trend_columns)} numeric, {len(result.category_columns)} categorical. "
            f"{len(result.anomalies)} columns show potential anomalies."
        ),
        insights=insights,
        recommendations=recommendations,
        full_story="Rule-based fallback narrative — OpenAI call failed. Check terminal for DEBUG output.",
    )


def generate_narrative(result: AnalysisResult, preview: list[dict]) -> NarrativeResponse:
    api_key = os.getenv("GROQ_API_KEY")
    print(f"\nDEBUG: API key loaded = {bool(api_key)}")

    if not api_key:
        print("DEBUG: No API key found — using fallback")
        return _rule_based_narrative(result)

    try:
        preview_json = json.dumps(preview[:5], indent=2, default=str)
        prompt = _build_prompt(result, preview_json)

        print("DEBUG: Calling OpenAI gpt-4o...")
        client = OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1"
        )    
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            max_tokens=2048,
            temperature=0.4,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": "You are Insightra, an expert data analyst AI. Always respond with valid JSON only."},
                {"role": "user", "content": prompt},
            ],
        )
        print("DEBUG: OpenAI call succeeded!")
        raw = response.choices[0].message.content.strip()
        data = json.loads(raw)

        insights = [Insight(**i) for i in data.get("insights", [])]
        recommendations = [Recommendation(**r) for r in data.get("recommendations", [])]

        return NarrativeResponse(
            file_id=result.file_id,
            headline=data.get("headline", ""),
            summary=data.get("summary", ""),
            insights=insights,
            recommendations=recommendations,
            full_story=data.get("full_story", ""),
        )

    except Exception as e:
        print(f"\nDEBUG ERROR: {type(e).__name__}: {e}\n")
        return _rule_based_narrative(result)