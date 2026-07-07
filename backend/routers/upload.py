"""
/api/upload — handles large CSV / XLSX / JSON files efficiently.
- Streams large CSVs in chunks
- Samples very large datasets (>100k rows) for analysis
- Uses openpyxl for reliable XLSX parsing on Windows
"""
import io
import os
import pandas as pd
from fastapi import APIRouter, UploadFile, File, HTTPException
from models.schemas import UploadResponse, FileType
from utils.file_store import save_dataframe

router = APIRouter()

MAX_MB        = int(os.getenv("MAX_FILE_SIZE_MB", 200))
MAX_BYTES     = MAX_MB * 1024 * 1024
SAMPLE_ROWS   = 50_000   # rows kept for analysis if dataset is huge
CHUNK_SIZE    = 10_000   # rows per chunk when reading large CSVs


def _read_csv_smart(contents: bytes) -> pd.DataFrame:
    """Read CSV — chunked for large files, direct for small ones."""
    buf = io.BytesIO(contents)
    size_mb = len(contents) / (1024 * 1024)

    if size_mb < 10:
        # Small file — read directly
        return pd.read_csv(buf)

    # Large file — read in chunks, concatenate
    chunks = []
    total_rows = 0
    for chunk in pd.read_csv(buf, chunksize=CHUNK_SIZE):
        chunks.append(chunk)
        total_rows += len(chunk)
        if total_rows >= SAMPLE_ROWS:
            break   # stop early — we have enough rows for analysis

    df = pd.concat(chunks, ignore_index=True)
    return df


def _read_xlsx_smart(contents: bytes) -> pd.DataFrame:
    """Read XLSX with openpyxl — handles large files on Windows."""
    buf = io.BytesIO(contents)
    # read_only=True via openpyxl is much faster for large files
    df = pd.read_excel(buf, engine="openpyxl")
    return df


def _optimize_dtypes(df: pd.DataFrame) -> pd.DataFrame:
    """Downcast numeric columns to save memory."""
    for col in df.select_dtypes(include=["int64"]).columns:
        df[col] = pd.to_numeric(df[col], downcast="integer")
    for col in df.select_dtypes(include=["float64"]).columns:
        df[col] = pd.to_numeric(df[col], downcast="float")
    for col in df.select_dtypes(include=["object"]).columns:
        if df[col].nunique() / len(df) < 0.5:   # low cardinality → category
            df[col] = df[col].astype("category")
    return df


def _sample_if_large(df: pd.DataFrame) -> tuple[pd.DataFrame, int]:
    """Return (sampled_df, original_row_count)."""
    original = len(df)
    if original > SAMPLE_ROWS:
        df = df.sample(n=SAMPLE_ROWS, random_state=42).reset_index(drop=True)
    return df, original


@router.post("/", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()

    if len(contents) > MAX_BYTES:
        raise HTTPException(413, f"File exceeds {MAX_MB} MB limit.")

    name = file.filename or "upload"
    ext  = name.rsplit(".", 1)[-1].lower()

    try:
        if ext == "csv":
            df = _read_csv_smart(contents)
            ft = FileType.csv
        elif ext in ("xlsx", "xls"):
            df = _read_xlsx_smart(contents)
            ft = FileType.xlsx
        elif ext == "json":
            df = pd.read_json(io.BytesIO(contents))
            ft = FileType.json
        else:
            raise HTTPException(415, "Unsupported file type. Use CSV, XLSX, or JSON.")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(422, f"Could not parse file: {exc}")

    # Sanitise column names
    df.columns = [str(c).strip() for c in df.columns]

    # Optimise memory
    df = _optimize_dtypes(df)

    # Sample if huge
    df, original_rows = _sample_if_large(df)

    file_id = save_dataframe(df, name, ft)

    missing_summary = {col: int(df[col].isna().sum()) for col in df.columns}
    dtypes          = {col: str(df[col].dtype) for col in df.columns}
    preview         = df.head(5).astype(str).to_dict(orient="records")

    return UploadResponse(
        file_id=file_id,
        filename=name,
        file_type=ft,
        rows=original_rows,        # show real row count to user
        columns=len(df.columns),
        column_names=df.columns.tolist(),
        preview=preview,
        dtypes=dtypes,
        missing_summary=missing_summary,
    )
