import { PredictionInput } from '../types';

export const TAMIL_NADU_CENTER: [number, number] = [10.85, 78.35];
export const TAMIL_NADU_BOUNDS: [[number, number], [number, number]] = [
  [8.02, 76.18],
  [13.58, 80.38],
];

export const SEASON_LABELS: Record<number, string> = {
  1: 'Winter (Jan–Feb)',
  2: 'Pre-Monsoon (Mar–May)',
  3: 'SW Monsoon (Jun–Sep)',
  4: 'NE Monsoon (Oct–Dec)',
};

export const DW_CLASS_LABELS: Record<number, string> = {
  0: '0 — Water',
  1: '1 — Trees',
  2: '2 — Grass',
  3: '3 — Flooded Vegetation',
  4: '4 — Crops',
  5: '5 — Shrub & Scrub',
  6: '6 — Built Area',
  7: '7 — Bare Ground',
  8: '8 — Snow & Ice',
};

export const CITY_COORDINATE_PRESETS: { name: string; lat: number; lon: number; elev: number }[] = [
  { name: 'Chennai', lat: 13.0827, lon: 80.2707, elev: 16 },
  { name: 'Salem', lat: 11.6643, lon: 78.146, elev: 278 },
  { name: 'Coimbatore', lat: 11.0168, lon: 76.9558, elev: 411 },
  { name: 'Madurai', lat: 9.9252, lon: 78.1198, elev: 134 },
  { name: 'Tiruchirappalli', lat: 10.7905, lon: 78.7047, elev: 85 },
  { name: 'Erode', lat: 11.341, lon: 77.7172, elev: 183 },
  { name: 'Vellore', lat: 12.9165, lon: 79.1325, elev: 216 },
  { name: 'Tirunelveli', lat: 8.7139, lon: 77.7567, elev: 47 },
];

export const DEFAULT_FEATURE_INPUT: PredictionInput = {
  NDVI: 0.18,
  NDBI: 0.16,
  NDWI: -0.14,
  Elevation: 16,
  DW_Class: 6,
  BuiltUp: 0.78,
  Year: 2024,
  SeasonCode: 2,
  Longitude: 80.2707,
  Latitude: 13.0827,
};
