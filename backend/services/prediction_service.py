"""Prediction service wrapping the loaded XGBoost model."""

from typing import Any, Dict, Optional
import numpy as np
import pandas as pd

from config import FEATURES, MISSING_MODEL_MESSAGE, RECORDED_MODEL_METRICS, TARGET
from schemas.prediction_schema import PredictionInput, PredictionResponse
from services.model_loader import loader


def _build_feature_dataframe(features_dict: Dict[str, Any]) -> pd.DataFrame:
    """Build single-row DataFrame with exact original FEATURES order."""
    ordered = {name: [features_dict[name]] for name in FEATURES}
    return pd.DataFrame(ordered, columns=FEATURES)


def predict_from_dict(features_dict: Dict[str, Any]) -> float:
    """Run XGBoost predict() on exact 10-feature vector. Never fabricates results."""
    if not loader.state.model_loaded or loader.state.model is None:
        raise RuntimeError(loader.state.model_error or MISSING_MODEL_MESSAGE)

    df = _build_feature_dataframe(features_dict)
    pred = loader.state.model.predict(df)
    return float(pred[0])


def _find_nearest_observation(lat: float, lon: float, year: Optional[int] = None) -> Optional[Dict[str, Any]]:
    """Return nearest historical dataset observation for context, if dataset is loaded."""
    if not loader.state.dataset_loaded or loader.state.dataset is None:
        return None

    df = loader.state.dataset
    subset = df[df["Year"] == year] if year is not None and (df["Year"] == year).any() else df
    if subset.empty:
        return None

    dlat = subset["Latitude"].to_numpy(dtype=float) - lat
    dlon = subset["Longitude"].to_numpy(dtype=float) - lon
    dist_sq = dlat * dlat + dlon * dlon
    idx = int(np.argmin(dist_sq))
    row = subset.iloc[idx]
    approx_km = float(np.sqrt(dist_sq[idx]) * 111.0)

    return {
        "output_category": "Historical Dataset Observation",
        "observed_lst_c": round(float(row[TARGET]), 3),
        "year": int(row["Year"]),
        "season_code": int(row["SeasonCode"]),
        "latitude": float(row["Latitude"]),
        "longitude": float(row["Longitude"]),
        "approx_distance_km": round(approx_km, 2),
    }


def predict_lst(payload: PredictionInput) -> PredictionResponse:
    """Predict Land Surface Temperature (LST_C) using the trained XGBoost model."""
    input_dict = payload.model_dump()
    predicted_value = predict_from_dict(input_dict)
    nearest = _find_nearest_observation(payload.Latitude, payload.Longitude, payload.Year)

    return PredictionResponse(
        predicted_lst_c=round(predicted_value, 4),
        feature_order_used=list(FEATURES),
        inputs={k: float(input_dict[k]) for k in FEATURES},
        model_status="loaded",
        recorded_metrics=RECORDED_MODEL_METRICS,
        nearest_observation=nearest,
    )
