"""Pydantic schemas for Digital Twin cooling scenario simulation (Section 9)."""

from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class InterventionEntityType(str, Enum):
    TREES = "trees"
    PARK = "park"
    WATER = "water"


class InterventionItem(BaseModel):
    id: str = Field(..., min_length=1, max_length=64)
    entity_type: InterventionEntityType
    label: str = Field(..., min_length=1, max_length=120)
    # Tree-specific
    tree_count: Optional[int] = Field(None, ge=1)
    canopy_area_per_tree_sqm: Optional[float] = Field(None, gt=0.0, le=500.0)
    # Park / Water-specific (or computed for trees)
    area_sqm: float = Field(..., gt=0.0)
    # User-configurable illustrative cost assumption (INR)
    unit_cost_inr: float = Field(..., ge=0.0)


class DigitalTwinScenarioRequest(BaseModel):
    city: str = Field(..., min_length=1, max_length=80)
    place: str = Field(..., min_length=1, max_length=120)
    latitude: float = Field(..., ge=7.5, le=14.5)
    longitude: float = Field(..., ge=75.0, le=82.0)
    radius_km: float = Field(..., gt=0.1, le=50.0)
    year: Optional[int] = Field(None, ge=2015, le=2035)
    season_code: Optional[int] = Field(None, ge=1, le=4)
    interventions: List[InterventionItem] = Field(..., min_length=1)


class BudgetBreakdown(BaseModel):
    trees_cost_inr: float
    park_cost_inr: float
    water_cost_inr: float
    total_budget_inr: float
    currency: str = "INR"
    note: str = (
        "User-configurable illustrative assumptions only; not verified market rates."
    )


class InterventionLogEntry(BaseModel):
    step: int
    intervention_id: str
    entity_type: InterventionEntityType
    label: str
    area_sqm: float
    coverage_fraction: float
    unit_cost_inr: float
    estimated_cost_inr: float
    step_mean_lst_c: float
    cumulative_delta_lst_c: float
    mode: str = "Sequential counterfactual transform"


class SpatialTwinPoint(BaseModel):
    Latitude: float
    Longitude: float
    Actual_LST_C: float
    Baseline_LST_C: float
    Proposed_LST_C: float
    Difference_C: float
    Year: int
    SeasonCode: int
    NDVI: float
    NDBI: float
    NDWI: float


class DigitalTwinScenarioResponse(BaseModel):
    scenario_id: str
    city: str
    place: str
    latitude: float
    longitude: float
    radius_km: float
    study_area_sqm: float
    total_intervention_area_sqm: float
    baseline_mean_lst_c: float
    proposed_mean_lst_c: float
    mean_estimated_lst_change_c: float
    median_estimated_lst_change_c: float
    max_estimated_lst_change_c: float
    analysed_sample_count: int
    intervention_sample_count: int
    budget: BudgetBreakdown
    intervention_log: List[InterventionLogEntry]
    spatial_points: List[SpatialTwinPoint]
    ood_warnings: List[str]
    impact_label: str = "Model-estimated scenario impact."
    caveat: str = (
        "Model-estimated scenario impact using XGBoost_TamilNadu.pkl. Indicative – not locally calibrated; "
        "does not promise actual future temperature reduction."
    )
