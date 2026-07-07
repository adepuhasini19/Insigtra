"""
Core data analysis service — optimised for large datasets.
Uses vectorised Pandas operations throughout.
"""
import pandas as pd
import numpy as np
from models.schemas import AnalysisResult, ColumnStats


def _infer_dtype_label(series: pd.Series) -> str:
    if pd.api.types.is_datetime64_any_dtype(series):
        return "datetime"
    if pd.api.types.is_numeric_dtype(series):
        return "numeric"
    if hasattr(series, "cat"):
        return "categorical"
    try:
        pd.to_datetime(series.dropna().head(20))
        return "datetime"
    except Exception:
        pass
    return "categorical"


def _try_parse_dates(df: pd.DataFrame) -> pd.DataFrame:
    for col in df.select_dtypes(include=["object", "category"]).columns:
        sample = df[col].dropna().head(30).astype(str)
        try:
            parsed = pd.to_datetime(sample, format="mixed", dayfirst=False)
            if parsed.notna().sum() > 20:
                df[col] = pd.to_datetime(df[col], format="mixed",
                                         dayfirst=False, errors="coerce")
        except Exception:
            pass
    return df


def _detect_anomalies(df: pd.DataFrame, numeric_cols: list[str]) -> list[dict]:
    anomalies = []
    for col in numeric_cols:
        series = df[col].dropna()
        if len(series) < 4:
            continue
        q1 = float(series.quantile(0.25))
        q3 = float(series.quantile(0.75))
        iqr = q3 - q1
        if iqr == 0:
            continue
        lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr
        mask = (series < lower) | (series > upper)
        outliers = series[mask]
        if not outliers.empty:
            anomalies.append({
                "column":      col,
                "count":       int(len(outliers)),
                "min_outlier": float(outliers.min()),
                "max_outlier": float(outliers.max()),
                "lower_bound": float(lower),
                "upper_bound": float(upper),
            })
    return anomalies


def _chart_suggestions(
    numeric_cols: list[str],
    category_cols: list[str],
    datetime_cols: list[str],
) -> list[dict]:
    suggestions = []
    if datetime_cols and numeric_cols:
        suggestions.append({
            "type": "line", "x": datetime_cols[0], "y": numeric_cols[0],
            "title": f"{numeric_cols[0]} over time",
        })
    if category_cols and numeric_cols:
        suggestions.append({
            "type": "bar", "x": category_cols[0], "y": numeric_cols[0],
            "title": f"{numeric_cols[0]} by {category_cols[0]}",
        })
    if len(numeric_cols) >= 2:
        suggestions.append({
            "type": "scatter", "x": numeric_cols[0], "y": numeric_cols[1],
            "title": f"{numeric_cols[0]} vs {numeric_cols[1]}",
        })
    if category_cols:
        suggestions.append({
            "type": "pie", "x": category_cols[0],
            "y": numeric_cols[0] if numeric_cols else None,
            "title": f"Distribution of {category_cols[0]}",
        })
    if len(numeric_cols) >= 3:
        suggestions.append({"type": "heatmap", "title": "Correlation heatmap"})
    return suggestions


def analyze_dataframe(file_id: str, df: pd.DataFrame) -> AnalysisResult:
    df = _try_parse_dates(df.copy())

    # Resolve category columns back to object for processing
    for col in df.select_dtypes(include="category").columns:
        df[col] = df[col].astype(str)

    numeric_cols  = df.select_dtypes(include="number").columns.tolist()
    datetime_cols = df.select_dtypes(include=["datetime", "datetimetz"]).columns.tolist()
    category_cols = df.select_dtypes(include=["object"]).columns.tolist()

    # ── Column stats (vectorised) ─────────────────────────────────────────
    stats: list[ColumnStats] = []

    # Numeric stats in one shot
    if numeric_cols:
        desc = df[numeric_cols].describe()

    for col in df.columns:
        s = df[col]
        dtype_label = _infer_dtype_label(s)
        cs = ColumnStats(
            column=col,
            dtype=dtype_label,
            count=int(s.notna().sum()),
            missing=int(s.isna().sum()),
            unique=int(s.nunique()),
        )
        if dtype_label == "numeric" and col in numeric_cols:
            cs.mean = float(desc.loc["mean", col]) if "mean" in desc.index else None
            cs.std  = float(desc.loc["std",  col]) if "std"  in desc.index else None
            cs.min  = float(desc.loc["min",  col]) if "min"  in desc.index else None
            cs.max  = float(desc.loc["max",  col]) if "max"  in desc.index else None
        else:
            top = s.value_counts().head(5).index.tolist()
            cs.top_values = [str(v) for v in top]
        stats.append(cs)

    # ── Correlations ──────────────────────────────────────────────────────
    correlations = None
    if len(numeric_cols) >= 2:
        # Limit to 15 columns max to keep payload small
        cols_for_corr = numeric_cols[:15]
        corr = df[cols_for_corr].corr().round(3)
        correlations = corr.to_dict()

    # ── Anomalies ─────────────────────────────────────────────────────────
    anomalies = _detect_anomalies(df, numeric_cols)

    return AnalysisResult(
        file_id=file_id,
        column_stats=stats,
        correlations=correlations,
        trend_columns=numeric_cols,
        category_columns=category_cols,
        datetime_columns=datetime_cols,
        anomalies=anomalies,
        chart_suggestions=_chart_suggestions(numeric_cols, category_cols, datetime_cols),
    )
