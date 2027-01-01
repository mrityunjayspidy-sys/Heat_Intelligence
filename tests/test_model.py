"""Tests for centralized model_loader, missing-file setup messages, and invalid schemas."""

from pathlib import Path
import sys
import joblib
import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from config import FEATURES, MISSING_DATASET_MESSAGE, MISSING_MODEL_MESSAGE, TARGET
from services.model_loader import ModelAndDataLoader


class DummyRegressor:
    def predict(self, X):
        return [35.0 for _ in range(len(X))]


class InvalidObjectWithoutPredict:
    pass


def test_missing_model_and_dataset_messages(tmp_path):
    loader = ModelAndDataLoader()
    assert loader.load_model(tmp_path / "nonexistent.pkl") is False
    assert loader.state.model_error == MISSING_MODEL_MESSAGE

    assert loader.load_dataset(tmp_path / "nonexistent.csv") is False
    assert loader.state.dataset_error == MISSING_DATASET_MESSAGE


def test_invalid_model_object_rejected(tmp_path):
    bad_model = tmp_path / "bad_model.pkl"
    joblib.dump(InvalidObjectWithoutPredict(), bad_model)

    loader = ModelAndDataLoader()
    assert loader.load_model(bad_model) is False
    assert "predict()" in (loader.state.model_error or "")


def test_dataset_missing_required_columns_rejected(tmp_path):
    bad_csv = tmp_path / "bad_data.csv"
    pd.DataFrame([{"NDVI": 0.2, "LST_C": 34.0}]).to_csv(bad_csv, index=False)

    loader = ModelAndDataLoader()
    assert loader.load_dataset(bad_csv) is False
    assert "missing required columns" in (loader.state.dataset_error or "").lower()


def test_valid_model_and_dataset_loading(tmp_path):
    model_file = tmp_path / "test_model.pkl"
    joblib.dump(DummyRegressor(), model_file)

    data_file = tmp_path / "test_data.csv"
    row = {f: 0.1 for f in FEATURES}
    row["DW_Class"] = 6
    row["Year"] = 2024
    row["SeasonCode"] = 2
    row["Latitude"] = 13.08
    row["Longitude"] = 80.27
    row[TARGET] = 37.5
    pd.DataFrame([row]).to_csv(data_file, index=False)

    loader = ModelAndDataLoader()
    assert loader.load_model(model_file) is True
    assert loader.state.model_loaded is True
    assert loader.load_dataset(data_file) is True
    assert loader.state.dataset_rows == 1
    assert TARGET in loader.state.feature_ranges
