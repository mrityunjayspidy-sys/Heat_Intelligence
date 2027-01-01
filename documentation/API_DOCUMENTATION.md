# API Documentation

Base URL: `http://localhost:8000`

## Health & Metadata
- `GET /api/health` — Returns backend status, `model_available`, `dataset_available`, and any setup error messages.
- `GET /api/metadata` — Returns exact `features` (`10`), `target` (`LST_C`), `available_years`, `available_seasons`, `cities`, and `geographic_coverage`.
- `GET /api/setup/status` — Detailed loader status, feature ranges, and recorded model metrics.
- `POST /api/setup/reload` — Reloads model and dataset from configured paths.

## Heat Prediction
- `POST /api/predict` — Accepts the 10 model input features (`NDVI`, `NDBI`, `NDWI`, `Elevation`, `DW_Class`, `BuiltUp`, `Year`, `SeasonCode`, `Longitude`, `Latitude`) and returns the XGBoost `LST_C` prediction (or HTTP `503` if model is missing).
- `POST /api/predict/area` — Accepts `latitude`, `longitude`, `radius_km`, optional `year` and `season_code`, and returns available historical observations, XGBoost predictions, spatial points, and area summary statistics.
- `GET /api/spatial/summary` — Overall dataset summary by year and season.
- `GET /api/spatial/points` — Filtered historical observation points.
- `GET /api/spatial/hotspots` — Top hotspot observations above threshold.

## Digital Twin Scenario Lab
- `GET /api/digital-twin/entities` — Supported cooling intervention entities (`trees`, `park`, `water`) and default illustrative unit costs.
- `POST /api/digital-twin/simulate` — Executes `run_digital_twin(data, model, scenario, costs)` and returns baseline/proposed predictions, spatial changes, summary report, sequential intervention log, and illustrative budget breakdown. Saves export files under `backend/exports/{simulation_id}/`.

## Exports
- `GET /api/export/{simulation_id}?format=json|spatial_csv|log_csv` — Downloads saved export files for a simulation.
- `POST /api/export/csv` — Exports tabular records to CSV (Pandas).
- `POST /api/export/json` — Exports structured JSON report with metadata and caveats.
- `POST /api/export/pdf` — Generates ReportLab PDF report.
- `POST /api/export/map-html` — Generates interactive Folium HTML map export.
