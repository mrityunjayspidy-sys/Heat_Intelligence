"""Central configuration for Heat Intelligence backend."""

from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent

# Exact original model features and order (Rule 9: do not rename or reorder)
FEATURES: List[str] = [
    "NDVI",
    "NDBI",
    "NDWI",
    "Elevation",
    "DW_Class",
    "BuiltUp",
    "Year",
    "SeasonCode",
    "Longitude",
    "Latitude",
]

TARGET: str = "LST_C"

# Recorded original model evaluation metrics (reported as recorded, not live)
RECORDED_MODEL_METRICS = {
    "algorithm": "XGBoost Regressor",
    "mae_c": 1.9935,
    "rmse_c": 2.5576,
    "r2": 0.8479,
    "note": "Recorded original model evaluation metrics (not live evaluation).",
}

# Exact required missing-file messages (Section 5)
MISSING_MODEL_MESSAGE = (
    "Trained model file not found. Please place XGBoost_TamilNadu.pkl inside backend/model/."
)
MISSING_DATASET_MESSAGE = (
    "Dataset not found. Please place TamilNadu_Urban_Heat_Cleaned.csv inside backend/data/."
)

# Tamil Nadu approximate geographic bounding box (WGS84)
TAMIL_NADU_BOUNDS = {
    "min_lat": 8.0,
    "max_lat": 13.6,
    "min_lon": 76.2,
    "max_lon": 80.4,
    "center_lat": 11.1271,
    "center_lon": 78.6569,
}

SEASON_CODE_MAP = {
    1: "Winter",
    2: "PreMonsoon",
    3: "SWMonsoon",
    4: "NEMonsoon",
}


class Settings(BaseSettings):
    app_name: str = "Heat Intelligence"
    app_version: str = "1.0.0"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    model_path: str = "model/XGBoost_TamilNadu.pkl"
    dataset_path: str = "data/TamilNadu_Urban_Heat_Cleaned.csv"
    exports_dir: str = "exports"

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def resolved_model_path(self) -> Path:
        p = Path(self.model_path)
        return p if p.is_absolute() else (BASE_DIR / p)

    @property
    def resolved_dataset_path(self) -> Path:
        p = Path(self.dataset_path)
        return p if p.is_absolute() else (BASE_DIR / p)

    @property
    def resolved_exports_dir(self) -> Path:
        p = Path(self.exports_dir)
        return p if p.is_absolute() else (BASE_DIR / p)

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
