"""Centralized model and dataset loader (loaded once at startup and reused)."""

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional
import joblib
import pandas as pd

from config import (
    FEATURES,
    MISSING_DATASET_MESSAGE,
    MISSING_MODEL_MESSAGE,
    RECORDED_MODEL_METRICS,
    TARGET,
    settings,
)


@dataclass
class LoaderState:
    model: Optional[Any] = None
    model_loaded: bool = False
    model_error: Optional[str] = MISSING_MODEL_MESSAGE
    model_path: str = ""

    dataset: Optional[pd.DataFrame] = None
    dataset_loaded: bool = False
    dataset_error: Optional[str] = MISSING_DATASET_MESSAGE
    dataset_path: str = ""
    dataset_rows: int = 0
    dataset_columns: List[str] = field(default_factory=list)
    feature_ranges: Dict[str, Dict[str, float]] = field(default_factory=dict)


class ModelAndDataLoader:
    """Loads and caches the trained XGBoost model and cleaned dataset."""

    def __init__(self) -> None:
        self.state = LoaderState()

    def load_all(self) -> LoaderState:
        self.load_model()
        self.load_dataset()
        return self.state

    def load_model(self, model_path: Optional[Path] = None) -> bool:
        path = model_path or settings.resolved_model_path
        self.state.model_path = str(path)
        self.state.model = None
        self.state.model_loaded = False

        if not path.exists() or not path.is_file():
            self.state.model_error = MISSING_MODEL_MESSAGE
            return False

        try:
            loaded = joblib.load(path)
        except Exception as exc:
            self.state.model_error = f"Failed to load XGBoost model from {path.name}: {exc}"
            return False

        if not hasattr(loaded, "predict") or not callable(getattr(loaded, "predict")):
            self.state.model_error = (
                f"Loaded object in {path.name} does not support predict()."
            )
            return False

        self.state.model = loaded
        self.state.model_loaded = True
        self.state.model_error = None
        return True

    def load_dataset(self, dataset_path: Optional[Path] = None) -> bool:
        path = dataset_path or settings.resolved_dataset_path
        self.state.dataset_path = str(path)
        self.state.dataset = None
        self.state.dataset_loaded = False
        self.state.dataset_rows = 0
        self.state.dataset_columns = []
        self.state.feature_ranges = {}

        if not path.exists() or not path.is_file():
            self.state.dataset_error = MISSING_DATASET_MESSAGE
            return False

        try:
            df = pd.read_csv(path)
        except Exception as exc:
            self.state.dataset_error = f"Failed to read dataset {path.name}: {exc}"
            return False

        required_cols = FEATURES + [TARGET]
        missing_cols = [c for c in required_cols if c not in df.columns]
        if missing_cols:
            self.state.dataset_error = (
                f"Dataset is missing required columns: {', '.join(missing_cols)}"
            )
            return False

        self.state.dataset = df
        self.state.dataset_loaded = True
        self.state.dataset_error = None
        self.state.dataset_rows = int(len(df))
        self.state.dataset_columns = [str(c) for c in df.columns]

        ranges: Dict[str, Dict[str, float]] = {}
        for col in FEATURES + [TARGET]:
            series = pd.to_numeric(df[col], errors="coerce").dropna()
            if not series.empty:
                ranges[col] = {
                    "min": float(series.min()),
                    "max": float(series.max()),
                    "mean": float(series.mean()),
                }
        self.state.feature_ranges = ranges
        return True

    def get_status(self) -> Dict[str, Any]:
        return {
            "ready": self.state.model_loaded and self.state.dataset_loaded,
            "model": {
                "loaded": self.state.model_loaded,
                "path": self.state.model_path,
                "error": self.state.model_error,
                "features": FEATURES,
                "target": TARGET,
                "recorded_metrics": RECORDED_MODEL_METRICS,
            },
            "dataset": {
                "loaded": self.state.dataset_loaded,
                "path": self.state.dataset_path,
                "error": self.state.dataset_error,
                "row_count": self.state.dataset_rows,
                "columns": self.state.dataset_columns,
                "feature_ranges": self.state.feature_ranges,
            },
        }


# Singleton instance loaded once at application startup
loader = ModelAndDataLoader()
