"""
/api/analyze/{file_id} — run statistical analysis and return chart data.
"""
from fastapi import APIRouter, HTTPException
from models.schemas import AnalysisResult, ChartData
from services.data_analysis import analyze_dataframe
from services.chart_builder import auto_build_charts
from utils.file_store import get_dataframe

router = APIRouter()


@router.get("/{file_id}", response_model=AnalysisResult)
async def analyze(file_id: str):
    df = get_dataframe(file_id)
    if df is None:
        raise HTTPException(404, "File not found. Upload again.")
    return analyze_dataframe(file_id, df)


@router.get("/{file_id}/charts", response_model=list[ChartData])
async def get_charts(file_id: str):
    df = get_dataframe(file_id)
    if df is None:
        raise HTTPException(404, "File not found.")
    result = analyze_dataframe(file_id, df)
    return auto_build_charts(df, result.chart_suggestions)
