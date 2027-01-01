# Future Feature Expansion Architecture

**Heat Intelligence** is structured with decoupled backend services (`model_loader.py`, `prediction_service.py`, `spatial_service.py`, `digital_twin_service.py`, `budget_service.py`, `export_service.py`) and reusable frontend components (`MapView.tsx`, `ChartPanel.tsx`, `TemperatureCard.tsx`, `Sidebar.tsx`, `ExportPanel.tsx`) so future modules can be added without rewriting the core application.

---

## Planned Future Modules

### FUTURE MODULE 1: Multi-year heat trend analysis
- **Extension Point:** `spatial_service.py` + `ChartPanel.tsx`
- Add Mann-Kendall / linear slope trend endpoints across 2021–2025+ seasonal composites.

### FUTURE MODULE 2: More cities and neighbourhood-level coverage
- **Extension Point:** `config.py` (`TAMIL_NADU_CITIES`) + GeoJSON ward boundaries
- Expand beyond the 8 initial Tamil Nadu cities to municipal wards and census tracts.

### FUTURE MODULE 3: Satellite image integration
- **Extension Point:** New `gee_ingestion_service.py` + Leaflet tile/COG overlay in `MapView.tsx`
- Stream Landsat 8/9 RGB, thermal, and cloud-masked composites directly from Google Earth Engine.

### FUTURE MODULE 4: Vegetation health analysis
- **Extension Point:** `spatial_service.py` + `Prediction.tsx`
- Add EVI/SAVI vegetation vigour diagnostics and drought-stress indicators alongside NDVI.

### FUTURE MODULE 5: NDVI, NDBI and NDWI comparison
- **Extension Point:** `ChartPanel.tsx` multi-series correlation & scatter views
- Interactive cross-index comparison and spatial overlay toggling.

### FUTURE MODULE 6: Multiple simultaneous cooling interventions
- **Extension Point:** `digital_twin_service.py` (`run_digital_twin`)
- Upgrade from sequential counterfactual transforms to spatially explicit multi-layer raster/grid interactions.

### FUTURE MODULE 7: Cooling intervention cost-benefit analysis
- **Extension Point:** `budget_service.py`
- Compute INR per °C-hectare cooling efficiency, lifecycle NPV, and payback horizons.

### FUTURE MODULE 8: Cool roof and cool pavement simulation after suitable model inputs and retraining
- **Extension Point:** `schemas/digital_twin_schema.py` + `model_loader.py`
- Integrate surface albedo and thermal emissivity predictors once retrained with calibrated roof/pavement features.

### FUTURE MODULE 9: User-created saved scenarios
- **Extension Point:** `backend/exports/` persistence or SQLite/PostgreSQL scenario store
- Allow users to save, tag, reload, and share named scenario configurations.

### FUTURE MODULE 10: Comparison of multiple intervention scenarios
- **Extension Point:** `DigitalTwin.tsx` side-by-side comparison matrix
- Compare 2+ saved scenarios on baseline vs. proposed LST, delta, and budget.

### FUTURE MODULE 11: Advanced GIS raster visualizations
- **Extension Point:** `MapView.tsx` (GeoTIFF / COG / heatmap canvas layers)
- Render continuous 30 m / 120 m gridded LST surfaces and contour isolines.

### FUTURE MODULE 12: Historical and seasonal climate analysis
- **Extension Point:** `spatial_service.py` + ERA5-Land meteorological context
- Correlate seasonal LST anomalies with rainfall, humidity, and heatwave episodes.

### FUTURE MODULE 13: Interactive downloadable presentation reports
- **Extension Point:** `export_service.py`
- Generate branded HTML/PDF executive briefings with embedded charts and map snapshots.

### FUTURE MODULE 14: Administrative planning dashboard
- **Extension Point:** Role-based route `/admin` + `model_loader.py` registry
- Monitor dataset freshness, model drift, API latency, and municipal hotspot priorities.

### FUTURE MODULE 15: Additional machine-learning models for comparison
- **Extension Point:** `model_loader.py` + `prediction_service.py`
- Load `RandomForest_TamilNadu.pkl` or LightGBM/CatBoost bundles alongside `XGBoost_TamilNadu.pkl` for side-by-side benchmarking.
