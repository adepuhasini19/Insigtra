"""
/api/insights/{file_id} — generate AI narrative and insights.
"""
from fastapi import APIRouter, HTTPException
from models.schemas import NarrativeResponse
from services.data_analysis import analyze_dataframe
from services.ai_narrative import generate_narrative
from utils.file_store import get_dataframe

router = APIRouter()


@router.get("/{file_id}", response_model=NarrativeResponse)
async def get_insights(file_id: str):
    df = get_dataframe(file_id)
    if df is None:
        raise HTTPException(404, "File not found. Upload again.")

    result  = analyze_dataframe(file_id, df)
    preview = df.head(10).astype(str).to_dict(orient="records")
    return generate_narrative(result, preview)
