import { SpatialPoint } from '../types';
import { apiDownload } from './api';

export function exportCsv(records: Record<string, unknown>[], filename = 'urban_heat_export.csv') {
  return apiDownload('/api/export/csv', { records, filename }, filename);
}

export function exportJson(payload: Record<string, unknown>, filename = 'urban_heat_report.json') {
  return apiDownload('/api/export/json', { payload, filename }, filename);
}

export function exportPdf(
  title: string,
  sections: { heading: string; rows: { label: string; value: string | number }[] }[],
  filename = 'urban_heat_report.pdf'
) {
  return apiDownload('/api/export/pdf', { title, sections, filename }, filename);
}

export function exportMapHtml(
  center_lat: number,
  center_lon: number,
  study_radius_m: number,
  points: SpatialPoint[],
  filename = 'urban_heat_map.html'
) {
  return apiDownload(
    '/api/export/map-html',
    { center_lat, center_lon, study_radius_m, points, filename },
    filename
  );
}
