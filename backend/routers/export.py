"""
/api/export — export insights as JSON or CSV.
"""
import io
import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from models.schemas import ExportRequest
from services.data_analysis import analyze_dataframe
from services.ai_narrative import generate_narrative
from utils.file_store import get_dataframe

router = APIRouter()


@router.post("/")
async def export_report(req: ExportRequest):
    df = get_dataframe(req.file_id)
    if df is None:
        raise HTTPException(404, "File not found.")

    result    = analyze_dataframe(req.file_id, df)
    preview   = df.head(10).astype(str).to_dict(orient="records")
    narrative = generate_narrative(result, preview)

    if req.format == "json":
        payload = narrative.model_dump()
        content = json.dumps(payload, indent=2, default=str)
        return StreamingResponse(
            io.BytesIO(content.encode()),
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=insightra_report.json"},
        )

    if req.format == "csv":
        rows = []
        for ins in narrative.insights:
            rows.append({"type": ins.type, "title": ins.title, "description": ins.description, "severity": ins.severity})
        import pandas as pd
        out_df = pd.DataFrame(rows)
        csv_bytes = out_df.to_csv(index=False).encode()
        return StreamingResponse(
            io.BytesIO(csv_bytes),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=insightra_insights.csv"},
        )

    raise HTTPException(400, "Unsupported export format.")
