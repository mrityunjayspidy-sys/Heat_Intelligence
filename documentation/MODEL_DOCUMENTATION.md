# Model Documentation

## Model Specification
- **Algorithm:** XGBoost Regressor
- **Artifact Path:** `backend/model/XGBoost_TamilNadu.pkl`
- **Target Variable:** `LST_C` (Land Surface Temperature in °C)

## Exact Feature Schema & Order
1. `NDVI` — Normalized Difference Vegetation Index `(NIR - Red) / (NIR + Red)`
2. `NDBI` — Normalized Difference Built-up Index `(SWIR1 - NIR) / (SWIR1 + NIR)`
3. `NDWI` — Normalized Difference Water Index `(Green - NIR) / (Green + NIR)`
4. `Elevation` — SRTM elevation in metres
5. `DW_Class` — Dynamic World land-cover class ID
6. `BuiltUp` — Built-up indicator/fraction
7. `Year` — Observation year (2021–2025)
8. `SeasonCode` — Season code (1: Winter, 2: PreMonsoon, 3: SWMonsoon, 4: NEMonsoon)
9. `Longitude` — WGS84 longitude (degrees)
10. `Latitude` — WGS84 latitude (degrees)

## Recorded Original Model Evaluation
- **MAE:** `1.9935 °C`
- **RMSE:** `2.5576 °C`
- **R²:** `0.8479`

*(Displayed as recorded evaluation metrics from the original training/evaluation run, not live performance.)*
