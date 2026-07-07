"""
Simple in-memory store that maps file_id → DataFrame + metadata.
In production, replace with Redis + object storage (S3/GCS).
"""
import uuid
import pandas as pd
from typing import Optional

_store: dict[str, dict] = {}


def save_dataframe(df: pd.DataFrame, filename: str, file_type: str) -> str:
    file_id = str(uuid.uuid4())
    _store[file_id] = {
        "df": df,
        "filename": filename,
        "file_type": file_type,
    }
    return file_id


def get_dataframe(file_id: str) -> Optional[pd.DataFrame]:
    entry = _store.get(file_id)
    return entry["df"] if entry else None


def get_metadata(file_id: str) -> Optional[dict]:
    entry = _store.get(file_id)
    if not entry:
        return None
    return {k: v for k, v in entry.items() if k != "df"}


def delete(file_id: str) -> bool:
    if file_id in _store:
        del _store[file_id]
        return True
    return False
