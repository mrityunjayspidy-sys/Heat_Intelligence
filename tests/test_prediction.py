"""Tests for feature validation, manual prediction, area selection, and API error handling."""

from pathlib import Path
import sys
from fastapi.testclient import TestClient
import pandas as pd
import pytest
from pydantic import ValidationError

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from config import FEATURES, MISSING_DATASET_MESSAGE, MISSING_MODEL_MESSAGE, TARGET
from main import app
from schemas.prediction_schema import PredictionInput
from services.model_loader import loader
from services.prediction_service import predict_lst
from services.spatial_service import get_spatial_points


class RecordingRegressor:
    def __init__(self):
        self.received_columns = None

    def predict(self, X):
        self.received_columns = list(X.columns)
        return [36.42 for _ in range(len(X))]


def _sample_input() -> PredictionInput:
    return PredictionInput(
        NDVI=0.22,
        NDBI=0.14,
        NDWI=-0.18,
        Elevation=18.0,
        DW_Class=6,
        BuiltUp=0.75,
        Year=2024,
        SeasonCode=2,
        Longitude=80.2707,
        Latitude=13.0827,
    )


def test_feature_validation_rejects_invalid_inputs():
    with pytest.raises(ValidationError):
        PredictionInput(
            NDVI=2.5,  # invalid > 1.0
            NDBI=0.1,
            NDWI=-0.1,
            Elevation=18.0,
            DW_Class=6,
            BuiltUp=0.5,
            Year=2024,
            SeasonCode=5,  # invalid > 4
            Longitude=80.27,
            Latitude=13.08,
        )


def test_manual_prediction_fails_cleanly_without_model():
    loader.state.model = None
    loader.state.model_loaded = False
    loader.state.model_error = MISSING_MODEL_MESSAGE

    with pytest.raises(RuntimeError, match="XGBoost_TamilNadu.pkl"):
        predict_lst(_sample_input())


def test_manual_prediction_preserves_exact_feature_order():
    rec = RecordingRegressor()
    loader.state.model = rec
    loader.state.model_loaded = True
    loader.state.model_error = None
    loader.state.dataset = None
    loader.state.dataset_loaded = False

    res = predict_lst(_sample_input())
    assert rec.received_columns == FEATURES
    assert res.predicted_lst_c == 36.42
    assert res.output_category == "Model Prediction"


def test_area_selection_filters_by_radius_and_year():
    loader.state.model = RecordingRegressor()
    loader.state.model_loaded = True
    loader.state.model_error = None

    row_near = {f: 0.15 for f in FEATURES}
    row_near.update({"DW_Class": 6, "BuiltUp": 0.8, "Year": 2024, "SeasonCode": 2, "Latitude": 13.0827, "Longitude": 80.2707, TARGET: 39.1})
    row_far = {f: 0.35 for f in FEATURES}
    row_far.update({"DW_Class": 1, "BuiltUp": 0.1, "Year": 2024, "SeasonCode": 2, "Latitude": 9.9252, "Longitude": 78.1198, TARGET: 31.2})
    loader.state.dataset = pd.DataFrame([row_near, row_far])
    loader.state.dataset_loaded = True
    loader.state.dataset_error = None

    res = get_spatial_points(lat=13.0827, lon=80.2707, radius_km=10.0, year=2024, include_predictions=True)
    assert res["returned_count"] == 1
    assert res["area_stats"]["actual_mean_lst"] == 39.1
    assert res["area_stats"]["predicted_mean_lst"] == 36.42


def test_api_returns_503_when_model_or_dataset_missing():
    client = TestClient(app)
    loader.state.model = None
    loader.state.model_loaded = False
    loader.state.model_error = MISSING_MODEL_MESSAGE
    loader.state.dataset = None
    loader.state.dataset_loaded = False
    loader.state.dataset_error = MISSING_DATASET_MESSAGE

    r_pred = client.post("/api/predict", json=_sample_input().model_dump())
    assert r_pred.status_code == 503
    assert "XGBoost_TamilNadu.pkl" in r_pred.json()["detail"]

    r_area = client.post("/api/predict/area", json={"latitude": 13.08, "longitude": 80.27, "radius_km": 10})
    assert r_area.status_code == 503
    assert "TamilNadu_Urban_Heat_Cleaned.csv" in r_area.json()["detail"]
