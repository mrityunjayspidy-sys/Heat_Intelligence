export interface RecordedMetrics {
  algorithm: string;
  mae_c: number;
  rmse_c: number;
  r2: number;
  note: string;
}

export interface SetupStatus {
  ready: boolean;
  model: {
    loaded: boolean;
    path: string;
    error: string | null;
    features: string[];
    target: string;
    recorded_metrics: RecordedMetrics;
  };
  dataset: {
    loaded: boolean;
    path: string;
    error: string | null;
    row_count: number;
    columns: string[];
    feature_ranges: Record<string, { min: number; max: number; mean: number }>;
  };
}

export interface SpatialPoint {
  Latitude: number;
  Longitude: number;
  LST_C: number;
  Predicted_LST_C?: number | null;
  Difference_C?: number | null;
  NDVI: number;
  NDBI: number;
  NDWI: number;
  Elevation: number;
  DW_Class: number;
  BuiltUp: number;
  Year: number;
  SeasonCode: number;
  SeasonName?: string;
}

export interface AreaStats {
  sample_count: number;
  total_matching: number;
  actual_mean_lst: number | null;
  predicted_mean_lst: number | null;
  mean_absolute_difference: number | null;
  max_lst: number | null;
  min_lst: number | null;
  predictions_available: boolean;
}

export interface DatasetSummary {
  output_category: string;
  total_rows: number;
  years: number[];
  seasons: { season_code: number; season_name: string }[];
  overall_lst_c: {
    mean: number;
    median: number;
    min: number;
    max: number;
    std: number;
  };
  by_year: { year: number; count: number; mean_lst_c: number; min_lst_c: number; max_lst_c: number }[];
  by_season: {
    season_code: number;
    season_name: string;
    count: number;
    mean_lst_c: number;
    min_lst_c: number;
    max_lst_c: number;
  }[];
  bounds: {
    min_lat: number;
    max_lat: number;
    min_lon: number;
    max_lon: number;
    center_lat: number;
    center_lon: number;
  };
}

export interface PredictionInput {
  NDVI: number;
  NDBI: number;
  NDWI: number;
  Elevation: number;
  DW_Class: number;
  BuiltUp: number;
  Year: number;
  SeasonCode: number;
  Longitude: number;
  Latitude: number;
}

export interface PredictionResponse {
  predicted_lst_c: number;
  unit: string;
  temperature_type: string;
  output_category: string;
  feature_order_used: string[];
  inputs: Record<string, number>;
  model_status: string;
  recorded_metrics: RecordedMetrics;
  caveat: string;
  nearest_observation?: {
    output_category: string;
    observed_lst_c: number;
    year: number;
    season_code: number;
    latitude: number;
    longitude: number;
    approx_distance_km: number;
  } | null;
}

export type InterventionEntityType = 'trees' | 'park' | 'water';

export interface InterventionItem {
  id: string;
  entity_type: InterventionEntityType;
  label: string;
  tree_count?: number;
  canopy_area_per_tree_sqm?: number;
  area_sqm: number;
  unit_cost_inr: number;
}

export interface DigitalTwinScenarioRequest {
  city: string;
  place: string;
  latitude: number;
  longitude: number;
  radius_km: number;
  year?: number;
  season_code?: number;
  interventions: InterventionItem[];
}

export interface BudgetBreakdown {
  trees_cost_inr: number;
  park_cost_inr: number;
  water_cost_inr: number;
  total_budget_inr: number;
  currency: string;
  note: string;
}

export interface InterventionLogEntry {
  step: number;
  intervention_id: string;
  entity_type: InterventionEntityType;
  label: string;
  area_sqm: number;
  coverage_fraction: number;
  unit_cost_inr: number;
  estimated_cost_inr: number;
  step_mean_lst_c: number;
  cumulative_delta_lst_c: number;
  mode: string;
}

export interface SpatialTwinPoint {
  Latitude: number;
  Longitude: number;
  Actual_LST_C: number;
  Baseline_LST_C: number;
  Proposed_LST_C: number;
  Difference_C: number;
  Year: number;
  SeasonCode: number;
  NDVI: number;
  NDBI: number;
  NDWI: number;
}

export interface DigitalTwinScenarioResponse {
  scenario_id: string;
  city: string;
  place: string;
  latitude: number;
  longitude: number;
  radius_km: number;
  study_area_sqm: number;
  total_intervention_area_sqm: number;
  baseline_mean_lst_c: number;
  proposed_mean_lst_c: number;
  mean_estimated_lst_change_c: number;
  median_estimated_lst_change_c: number;
  max_estimated_lst_change_c: number;
  analysed_sample_count: number;
  intervention_sample_count: number;
  budget: BudgetBreakdown;
  intervention_log: InterventionLogEntry[];
  spatial_points: SpatialTwinPoint[];
  ood_warnings: string[];
  impact_label: string;
  caveat: string;
}
