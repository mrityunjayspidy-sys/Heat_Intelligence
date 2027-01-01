"""Digital Twin multi-intervention spatial cooling simulation service (Sections 9 & 11).

Implements the Section 11 contract:
    run_digital_twin(data, model, scenario, costs=None)
returning the 4-tuple:
    (scenario_results, proposed_features, report, intervention_log)
"""

import math
from typing import Any, Dict, List, Optional, Tuple
import uuid
import numpy as np
import pandas as pd

from config import FEATURES, MISSING_DATASET_MESSAGE, MISSING_MODEL_MESSAGE, TARGET
from schemas.digital_twin_schema import (
    BudgetBreakdown,
    DigitalTwinScenarioRequest,
    DigitalTwinScenarioResponse,
    InterventionEntityType,
    InterventionLogEntry,
    SpatialTwinPoint,
)
from services.model_loader import loader


ENTITY_NORMALIZATION_MAP: Dict[str, str] = {
    "tree": "trees",
    "trees": "trees",
    "park": "park",
    "parks": "park",
    "green space": "park",
    "green_space": "park",
    "water": "water body",
    "waterbody": "water body",
    "water body": "water body",
    "water_body": "water body",
}

DEFAULT_COSTS_INR: Dict[str, float] = {
    "trees": 500.0,       # per tree
    "park": 1000.0,       # per m²
    "water body": 1500.0, # per m²
}

ENTITY_METADATA: List[Dict[str, Any]] = [
    {
        "entity_type": "trees",
        "label": "Trees (Urban Canopy)",
        "default_unit_cost_inr": 500.0,
        "cost_unit": "per tree",
        "description": "Increases vegetation density (NDVI) and moisture proxy (NDWI), moderating built-up heat (NDBI).",
    },
    {
        "entity_type": "park",
        "label": "Parks / Green Spaces",
        "default_unit_cost_inr": 1000.0,
        "cost_unit": "per m²",
        "description": "Converts impervious built-up area into vegetated open space with moisture retention.",
    },
    {
        "entity_type": "water",
        "label": "Water Bodies",
        "default_unit_cost_inr": 1500.0,
        "cost_unit": "per m²",
        "description": "Increases surface water index (NDWI) and reduces built-up thermal signature (NDBI/BuiltUp).",
    },
]


def list_entities() -> List[Dict[str, Any]]:
    return ENTITY_METADATA


def normalize_entity(entity: Any) -> str:
    """Normalize entity names per Section 11 contract."""
    raw = entity.value if hasattr(entity, "value") else entity
    key = str(raw).strip().lower()
    if key not in ENTITY_NORMALIZATION_MAP:
        raise ValueError(
            f"Unsupported intervention entity '{entity}'. Supported: {sorted(set(ENTITY_NORMALIZATION_MAP.values()))}"
        )
    return ENTITY_NORMALIZATION_MAP[key]


def _apply_normalized_intervention(
    df: pd.DataFrame,
    normalized_entity: str,
    coverage_fraction: float,
) -> pd.DataFrame:
    """Apply bounded counterfactual feature transform for one normalized entity."""
    out = df.copy()
    w = min(1.0, max(0.0, float(coverage_fraction)))

    if normalized_entity == "trees":
        out["NDVI"] = np.clip(out["NDVI"] + 0.35 * w, -1.0, 0.95)
        out["NDWI"] = np.clip(out["NDWI"] + 0.10 * w, -1.0, 0.80)
        out["NDBI"] = np.clip(out["NDBI"] - 0.10 * w, -0.80, 1.0)
    elif normalized_entity == "park":
        out["NDVI"] = np.clip(out["NDVI"] + 0.40 * w, -1.0, 0.95)
        out["NDWI"] = np.clip(out["NDWI"] + 0.14 * w, -1.0, 0.80)
        out["NDBI"] = np.clip(out["NDBI"] - 0.25 * w, -0.80, 1.0)
        out["BuiltUp"] = np.clip(out["BuiltUp"] - 0.35 * w, 0.0, 1.0)
    elif normalized_entity == "water body":
        out["NDWI"] = np.clip(out["NDWI"] + 0.45 * w, -1.0, 0.90)
        out["NDBI"] = np.clip(out["NDBI"] - 0.28 * w, -0.80, 1.0)
        out["BuiltUp"] = np.clip(out["BuiltUp"] - 0.30 * w, 0.0, 1.0)

    return out


def run_digital_twin(
    data: pd.DataFrame,
    model: Any,
    scenario: Dict[str, Any],
    costs: Optional[Dict[str, float]] = None,
) -> Tuple[pd.DataFrame, pd.DataFrame, Dict[str, Any], List[Dict[str, Any]]]:
    """Execute Digital Twin scenario on data + model.

    Returns the exact 4-tuple:
        (scenario_results, proposed_features, report, intervention_log)
    """
    if data is None or data.empty:
        raise ValueError("Input data for run_digital_twin is empty.")
    if model is None or not hasattr(model, "predict"):
        raise ValueError("Valid model supporting predict() is required.")

    cost_table = {**DEFAULT_COSTS_INR, **(costs or {})}
    study_area_sqm = float(scenario.get("study_area_sqm") or 0.0)
    if study_area_sqm <= 0.0:
        radius_km = float(scenario.get("radius_km", 5.0))
        study_area_sqm = math.pi * ((radius_km * 1000.0) ** 2)

    raw_interventions = scenario.get("interventions")
    if not raw_interventions:
        # Support single-intervention dict form
        raw_interventions = [
            {
                "id": scenario.get("id", "int-1"),
                "entity_type": scenario.get("entity", "trees"),
                "label": scenario.get("label", "Intervention"),
                "tree_count": scenario.get("quantity"),
                "area_sqm": scenario.get("area_sqm", 10000.0),
                "unit_cost_inr": scenario.get("unit_cost_inr"),
            }
        ]

    baseline_features = data[FEATURES].copy()
    baseline_preds = np.asarray(model.predict(baseline_features), dtype=float)
    baseline_mean = float(baseline_preds.mean())

    proposed_features = baseline_features.copy()
    intervention_log: List[Dict[str, Any]] = []

    trees_cost = 0.0
    park_cost = 0.0
    water_cost = 0.0
    total_intervention_area_sqm = 0.0

    for idx, item in enumerate(raw_interventions, start=1):
        norm_entity = normalize_entity(item.get("entity_type") or item.get("entity", "trees"))
        area_sqm = float(item.get("area_sqm", 0.0))
        total_intervention_area_sqm += area_sqm
        cov_frac = min(1.0, area_sqm / study_area_sqm)

        proposed_features = _apply_normalized_intervention(proposed_features, norm_entity, cov_frac)
        step_preds = np.asarray(model.predict(proposed_features), dtype=float)
        step_mean = float(step_preds.mean())

        unit_cost = item.get("unit_cost_inr")
        if unit_cost is None:
            unit_cost = cost_table[norm_entity]
        unit_cost = float(unit_cost)

        if norm_entity == "trees":
            qty = float(item.get("tree_count") or 0.0)
            est_cost = round(qty * unit_cost, 2)
            trees_cost += est_cost
        elif norm_entity == "park":
            est_cost = round(area_sqm * unit_cost, 2)
            park_cost += est_cost
        else:
            est_cost = round(area_sqm * unit_cost, 2)
            water_cost += est_cost

        intervention_log.append(
            {
                "step": idx,
                "intervention_id": str(item.get("id", f"int-{idx}")),
                "entity_type": norm_entity,
                "label": str(item.get("label", norm_entity.title())),
                "area_sqm": round(area_sqm, 2),
                "coverage_fraction": round(cov_frac, 4),
                "unit_cost_inr": round(unit_cost, 2),
                "estimated_cost_inr": est_cost,
                "step_mean_lst_c": round(step_mean, 4),
                "cumulative_delta_lst_c": round(step_mean - baseline_mean, 4),
                "mode": "Sequential counterfactual transform",
            }
        )

    proposed_preds = np.asarray(model.predict(proposed_features), dtype=float)
    deltas = proposed_preds - baseline_preds

    scenario_results = pd.DataFrame(
        {
            "Latitude": data["Latitude"].to_numpy(dtype=float),
            "Longitude": data["Longitude"].to_numpy(dtype=float),
            "Actual_LST_C": data[TARGET].to_numpy(dtype=float) if TARGET in data.columns else np.nan,
            "Baseline_LST_C": baseline_preds,
            "Proposed_LST_C": proposed_preds,
            "Difference_C": deltas,
            "Year": data["Year"].to_numpy(dtype=int),
            "SeasonCode": data["SeasonCode"].to_numpy(dtype=int),
            "NDVI": proposed_features["NDVI"].to_numpy(dtype=float),
            "NDBI": proposed_features["NDBI"].to_numpy(dtype=float),
            "NDWI": proposed_features["NDWI"].to_numpy(dtype=float),
        }
    )

    total_budget = round(trees_cost + park_cost + water_cost, 2)
    report: Dict[str, Any] = {
        "study_area_sqm": round(study_area_sqm, 2),
        "total_intervention_area_sqm": round(total_intervention_area_sqm, 2),
        "baseline_mean_lst_c": round(baseline_mean, 4),
        "proposed_mean_lst_c": round(float(proposed_preds.mean()), 4),
        "mean_estimated_lst_change_c": round(float(deltas.mean()), 4),
        "median_estimated_lst_change_c": round(float(np.median(deltas)), 4),
        "max_estimated_lst_change_c": round(float(deltas[int(np.argmax(np.abs(deltas)))]), 4),
        "analysed_sample_count": int(len(scenario_results)),
        "intervention_sample_count": int(len(scenario_results)),
        "budget": {
            "trees_cost_inr": round(trees_cost, 2),
            "park_cost_inr": round(park_cost, 2),
            "water_cost_inr": round(water_cost, 2),
            "total_budget_inr": total_budget,
        },
        "impact_label": "Model-estimated scenario impact.",
    }

    return scenario_results, proposed_features, report, intervention_log


def _check_ood_warnings(modified_df: pd.DataFrame) -> List[str]:
    warnings: List[str] = []
    ranges = loader.state.feature_ranges
    if not ranges:
        return warnings

    for feat in ["NDVI", "NDBI", "NDWI", "BuiltUp"]:
        if feat in ranges:
            fmin = ranges[feat]["min"]
            fmax = ranges[feat]["max"]
            cur_min = float(modified_df[feat].min())
            cur_max = float(modified_df[feat].max())
            if cur_min < fmin or cur_max > fmax:
                warnings.append(
                    f"Modified {feat} range [{cur_min:.3f}, {cur_max:.3f}] extends outside dataset range [{fmin:.3f}, {fmax:.3f}]."
                )
    return warnings


def run_digital_twin_simulation(
    req: DigitalTwinScenarioRequest,
    max_samples: int = 400,
) -> DigitalTwinScenarioResponse:
    """FastAPI adapter calling run_digital_twin() and unpacking its 4-tuple output."""
    if not loader.state.model_loaded or loader.state.model is None:
        raise RuntimeError(loader.state.model_error or MISSING_MODEL_MESSAGE)
    if not loader.state.dataset_loaded or loader.state.dataset is None:
        raise RuntimeError(loader.state.dataset_error or MISSING_DATASET_MESSAGE)

    df = loader.state.dataset
    filtered = df
    if req.year is not None:
        filtered = filtered[filtered["Year"] == req.year]
    if req.season_code is not None:
        filtered = filtered[filtered["SeasonCode"] == req.season_code]

    dlat_km = (filtered["Latitude"].to_numpy(dtype=float) - req.latitude) * 111.0
    dlon_km = (
        (filtered["Longitude"].to_numpy(dtype=float) - req.longitude)
        * 111.0
        * np.cos(np.radians(req.latitude))
    )
    dist_km = np.sqrt(dlat_km ** 2 + dlon_km ** 2)
    filtered = filtered.iloc[dist_km <= req.radius_km]

    if filtered.empty:
        raise ValueError(
            "No historical dataset samples found within the selected radius, year, and season. "
            "Increase the study radius or adjust filters."
        )

    sampled = filtered.sample(n=max_samples, random_state=42).copy() if len(filtered) > max_samples else filtered.copy()

    scenario_payload = {
        "radius_km": req.radius_km,
        "interventions": [item.model_dump() for item in req.interventions],
    }

    scenario_results, proposed_features, report, raw_log = run_digital_twin(
        data=sampled,
        model=loader.state.model,
        scenario=scenario_payload,
    )

    ood_warnings = _check_ood_warnings(proposed_features)
    if report["total_intervention_area_sqm"] > report["study_area_sqm"]:
        ood_warnings.append(
            f"Total intervention area ({report['total_intervention_area_sqm']:,.0f} m²) exceeds circular study area "
            f"({report['study_area_sqm']:,.0f} m²); effective coverage was capped at 100%."
        )

    # Map normalized entity back to schema enum for API response
    schema_entity_map = {
        "trees": InterventionEntityType.TREES,
        "park": InterventionEntityType.PARK,
        "water body": InterventionEntityType.WATER,
    }

    log_entries = [
        InterventionLogEntry(
            step=entry["step"],
            intervention_id=entry["intervention_id"],
            entity_type=schema_entity_map[entry["entity_type"]],
            label=entry["label"],
            area_sqm=entry["area_sqm"],
            coverage_fraction=entry["coverage_fraction"],
            unit_cost_inr=entry["unit_cost_inr"],
            estimated_cost_inr=entry["estimated_cost_inr"],
            step_mean_lst_c=entry["step_mean_lst_c"],
            cumulative_delta_lst_c=entry["cumulative_delta_lst_c"],
            mode=entry["mode"],
        )
        for entry in raw_log
    ]

    spatial_points = [
        SpatialTwinPoint(
            Latitude=round(float(r["Latitude"]), 5),
            Longitude=round(float(r["Longitude"]), 5),
            Actual_LST_C=round(float(r["Actual_LST_C"]), 3),
            Baseline_LST_C=round(float(r["Baseline_LST_C"]), 3),
            Proposed_LST_C=round(float(r["Proposed_LST_C"]), 3),
            Difference_C=round(float(r["Difference_C"]), 3),
            Year=int(r["Year"]),
            SeasonCode=int(r["SeasonCode"]),
            NDVI=round(float(r["NDVI"]), 4),
            NDBI=round(float(r["NDBI"]), 4),
            NDWI=round(float(r["NDWI"]), 4),
        )
        for _, r in scenario_results.iterrows()
    ]

    return DigitalTwinScenarioResponse(
        scenario_id=str(uuid.uuid4())[:8],
        city=req.city,
        place=req.place,
        latitude=req.latitude,
        longitude=req.longitude,
        radius_km=req.radius_km,
        study_area_sqm=report["study_area_sqm"],
        total_intervention_area_sqm=report["total_intervention_area_sqm"],
        baseline_mean_lst_c=report["baseline_mean_lst_c"],
        proposed_mean_lst_c=report["proposed_mean_lst_c"],
        mean_estimated_lst_change_c=report["mean_estimated_lst_change_c"],
        median_estimated_lst_change_c=report["median_estimated_lst_change_c"],
        max_estimated_lst_change_c=report["max_estimated_lst_change_c"],
        analysed_sample_count=report["analysed_sample_count"],
        intervention_sample_count=report["intervention_sample_count"],
        budget=BudgetBreakdown(**report["budget"]),
        intervention_log=log_entries,
        spatial_points=spatial_points,
        ood_warnings=ood_warnings,
    )
