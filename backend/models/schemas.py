"""
Pydantic schemas shared across the API.
"""
from pydantic import BaseModel, Field
from typing import Any, Optional
from enum import Enum


class FileType(str, Enum):
    csv = "csv"
    xlsx = "xlsx"
    json = "json"


class UploadResponse(BaseModel):
    file_id: str
    filename: str
    file_type: FileType
    rows: int
    columns: int
    column_names: list[str]
    preview: list[dict]          # first 5 rows as records
    dtypes: dict[str, str]       # column -> inferred type
    missing_summary: dict[str, int]


class ColumnStats(BaseModel):
    column: str
    dtype: str
    count: int
    missing: int
    unique: int
    mean: Optional[float] = None
    std: Optional[float] = None
    min: Optional[float] = None
    max: Optional[float] = None
    top_values: Optional[list[Any]] = None  # for categoricals


class AnalysisResult(BaseModel):
    file_id: str
    column_stats: list[ColumnStats]
    correlations: Optional[dict[str, dict[str, float]]] = None
    trend_columns: list[str]       # numeric columns suitable for line charts
    category_columns: list[str]    # object columns suitable for bar/pie
    datetime_columns: list[str]
    anomalies: list[dict[str, Any]]  # detected outliers
    chart_suggestions: list[dict[str, str]]


class Insight(BaseModel):
    type: str          # "trend" | "anomaly" | "correlation" | "summary"
    title: str
    description: str
    severity: str      # "info" | "warning" | "success"
    metric: Optional[str] = None
    value: Optional[Any] = None


class Recommendation(BaseModel):
    title: str
    description: str
    priority: str      # "high" | "medium" | "low"


class NarrativeResponse(BaseModel):
    file_id: str
    headline: str
    summary: str
    insights: list[Insight]
    recommendations: list[Recommendation]
    full_story: str


class ChartData(BaseModel):
    chart_type: str    # "bar" | "line" | "scatter" | "pie" | "heatmap"
    title: str
    x_label: str
    y_label: str
    data: dict[str, Any]   # Plotly-compatible data payload


class ExportRequest(BaseModel):
    file_id: str
    format: str = Field("pdf", pattern="^(pdf|csv|json)$")
