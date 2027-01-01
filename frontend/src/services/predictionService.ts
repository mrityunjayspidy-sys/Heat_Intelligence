import { AreaStats, DatasetSummary, PredictionInput, PredictionResponse, SetupStatus, SpatialPoint } from '../types';
import { apiRequest } from './api';

export function fetchSetupStatus(): Promise<SetupStatus> {
  return apiRequest<SetupStatus>('/api/setup/status');
}

export function reloadSetup(): Promise<SetupStatus> {
  return apiRequest<SetupStatus>('/api/setup/reload', { method: 'POST' });
}

export function fetchDatasetSummary(): Promise<DatasetSummary> {
  return apiRequest<DatasetSummary>('/api/spatial/summary');
}

export function fetchSpatialPoints(params: {
  year?: number;
  season_code?: number;
  min_lst?: number;
  lat?: number;
  lon?: number;
  radius_km?: number;
  limit?: number;
  include_predictions?: boolean;
}): Promise<{
  output_category: string;
  total_matching: number;
  returned_count: number;
  area_stats: AreaStats;
  points: SpatialPoint[];
}> {
  const q = new URLSearchParams();
  if (params.year !== undefined) q.set('year', String(params.year));
  if (params.season_code !== undefined) q.set('season_code', String(params.season_code));
  if (params.min_lst !== undefined) q.set('min_lst', String(params.min_lst));
  if (params.lat !== undefined) q.set('lat', String(params.lat));
  if (params.lon !== undefined) q.set('lon', String(params.lon));
  if (params.radius_km !== undefined) q.set('radius_km', String(params.radius_km));
  if (params.limit !== undefined) q.set('limit', String(params.limit));
  if (params.include_predictions) q.set('include_predictions', 'true');
  return apiRequest(`/api/spatial/points?${q.toString()}`);
}

export function predictArea(params: {
  latitude: number;
  longitude: number;
  radius_km: number;
  year?: number;
  season_code?: number;
  limit?: number;
}): Promise<{
  output_category: string;
  total_matching: number;
  returned_count: number;
  area_stats: AreaStats;
  points: SpatialPoint[];
}> {
  return apiRequest('/api/predict/area', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function predictLst(payload: PredictionInput): Promise<PredictionResponse> {
  return apiRequest<PredictionResponse>('/api/predict', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
