"""GIS & historical dataset spatial query service."""

from typing import Any, Dict, List, Optional
import numpy as np
import pandas as pd

from config import (
    FEATURES,
    MISSING_DATASET_MESSAGE,
    SEASON_CODE_MAP,
    TAMIL_NADU_BOUNDS,
    TARGET,
)
from services.model_loader import loader


def _require_dataset() -> pd.DataFrame:
    if not loader.state.dataset_loaded or loader.state.dataset is None:
        raise RuntimeError(loader.state.dataset_error or MISSING_DATASET_MESSAGE)
    return loader.state.dataset


def get_dataset_summary() -> Dict[str, Any]:
    """Return historical dataset summary statistics by year and season."""
    df = _require_dataset()

    years = sorted([int(y) for y in df["Year"].dropna().unique()])
    seasons = sorted([int(s) for s in df["SeasonCode"].dropna().unique()])

    by_year = []
    for y in years:
        sub = df[df["Year"] == y]
        by_year.append(
            {
                "year": y,
                "count": int(len(sub)),
                "mean_lst_c": round(float(sub[TARGET].mean()), 3),
                "min_lst_c": round(float(sub[TARGET].min()), 3),
                "max_lst_c": round(float(sub[TARGET].max()), 3),
            }
        )

    by_season = []
    for s in seasons:
        sub = df[df["SeasonCode"] == s]
        by_season.append(
            {
                "season_code": s,
                "season_name": SEASON_CODE_MAP.get(s, f"Season {s}"),
                "count": int(len(sub)),
                "mean_lst_c": round(float(sub[TARGET].mean()), 3),
                "min_lst_c": round(float(sub[TARGET].min()), 3),
                "max_lst_c": round(float(sub[TARGET].max()), 3),
            }
        )

    return {
        "output_category": "Historical Dataset Observation",
        "total_rows": int(len(df)),
        "years": years,
        "seasons": [
            {"season_code": s, "season_name": SEASON_CODE_MAP.get(s, f"Season {s}")}
            for s in seasons
        ],
        "overall_lst_c": {
            "mean": round(float(df[TARGET].mean()), 3),
            "median": round(float(df[TARGET].median()), 3),
            "min": round(float(df[TARGET].min()), 3),
            "max": round(float(df[TARGET].max()), 3),
            "std": round(float(df[TARGET].std()), 3),
        },
        "by_year": by_year,
        "by_season": by_season,
        "bounds": TAMIL_NADU_BOUNDS,
    }


def get_spatial_points(
    year: Optional[int] = None,
    season_code: Optional[int] = None,
    min_lst: Optional[float] = None,
    max_lst: Optional[float] = None,
    lat: Optional[float] = None,
    lon: Optional[float] = None,
    radius_km: Optional[float] = None,
    limit: int = 300,
    include_predictions: bool = False,
) -> Dict[str, Any]:
    """Return filtered historical LST points, optionally paired with XGBoost predictions."""
    df = _require_dataset()
    filtered = df

    if year is not None:
        filtered = filtered[filtered["Year"] == year]
    if season_code is not None:
        filtered = filtered[filtered["SeasonCode"] == season_code]
    if min_lst is not None:
        filtered = filtered[filtered[TARGET] >= min_lst]
    if max_lst is not None:
        filtered = filtered[filtered[TARGET] <= max_lst]

    if lat is not None and lon is not None and radius_km is not None:
        dlat_km = (filtered["Latitude"].to_numpy(dtype=float) - lat) * 111.0
        dlon_km = (
            (filtered["Longitude"].to_numpy(dtype=float) - lon)
            * 111.0
            * np.cos(np.radians(lat))
        )
        dist_km = np.sqrt(dlat_km ** 2 + dlon_km ** 2)
        filtered = filtered.iloc[dist_km <= radius_km]

    total_matching = int(len(filtered))
    sampled = filtered.sample(n=limit, random_state=42) if total_matching > limit else filtered.copy()

    preds_available = bool(
        include_predictions
        and loader.state.model_loaded
        and loader.state.model is not None
        and not sampled.empty
    )

    predicted_vals: Optional[np.ndarray] = None
    if preds_available:
        feature_df = sampled[FEATURES]
        predicted_vals = np.asarray(loader.state.model.predict(feature_df), dtype=float)

    records: List[Dict[str, Any]] = []
    for idx_pos, (_, row) in enumerate(sampled.iterrows()):
        actual = float(row[TARGET])
        pred = float(predicted_vals[idx_pos]) if predicted_vals is not None else None
        diff = (pred - actual) if pred is not None else None
        records.append(
            {
                "Latitude": float(row["Latitude"]),
                "Longitude": float(row["Longitude"]),
                "LST_C": round(actual, 3),
                "Predicted_LST_C": round(pred, 3) if pred is not None else None,
                "Difference_C": round(diff, 3) if diff is not None else None,
                "NDVI": round(float(row["NDVI"]), 4),
                "NDBI": round(float(row["NDBI"]), 4),
                "NDWI": round(float(row["NDWI"]), 4),
                "Elevation": round(float(row["Elevation"]), 2),
                "DW_Class": int(row["DW_Class"]),
                "BuiltUp": round(float(row["BuiltUp"]), 4),
                "Year": int(row["Year"]),
                "SeasonCode": int(row["SeasonCode"]),
                "SeasonName": SEASON_CODE_MAP.get(int(row["SeasonCode"]), "Unknown"),
            }
        )

    area_stats: Dict[str, Any] = {
        "sample_count": len(records),
        "total_matching": total_matching,
        "actual_mean_lst": None,
        "predicted_mean_lst": None,
        "mean_absolute_difference": None,
        "max_lst": None,
        "min_lst": None,
        "predictions_available": preds_available,
    }

    if records:
        actuals = np.array([r["LST_C"] for r in records], dtype=float)
        area_stats["actual_mean_lst"] = round(float(actuals.mean()), 3)
        area_stats["max_lst"] = round(float(actuals.max()), 3)
        area_stats["min_lst"] = round(float(actuals.min()), 3)
        if preds_available and predicted_vals is not None:
            area_stats["predicted_mean_lst"] = round(float(predicted_vals.mean()), 3)
            area_stats["mean_absolute_difference"] = round(
                float(np.abs(predicted_vals - actuals).mean()), 3
            )

    return {
        "output_category": "Historical Dataset Observation",
        "total_matching": total_matching,
        "returned_count": len(records),
        "area_stats": area_stats,
        "points": records,
    }


def get_hotspots(
    threshold_c: float = 38.0,
    year: Optional[int] = None,
    season_code: Optional[int] = None,
    limit: int = 50,
) -> Dict[str, Any]:
    """Identify historical hotspot observations above threshold_c."""
    df = _require_dataset()
    filtered = df[df[TARGET] >= threshold_c]
    if year is not None:
        filtered = filtered[filtered["Year"] == year]
    if season_code is not None:
        filtered = filtered[filtered["SeasonCode"] == season_code]

    filtered = filtered.sort_values(by=TARGET, ascending=False).head(limit)

    hotspots = [
        {
            "Latitude": float(row["Latitude"]),
            "Longitude": float(row["Longitude"]),
            "LST_C": round(float(row[TARGET]), 3),
            "NDVI": round(float(row["NDVI"]), 4),
            "NDBI": round(float(row["NDBI"]), 4),
            "NDWI": round(float(row["NDWI"]), 4),
            "BuiltUp": round(float(row["BuiltUp"]), 4),
            "Year": int(row["Year"]),
            "SeasonCode": int(row["SeasonCode"]),
        }
        for _, row in filtered.iterrows()
    ]

    return {
        "output_category": "Historical Dataset Observation",
        "threshold_c": threshold_c,
        "count": len(hotspots),
        "hotspots": hotspots,
    }
