# Model Directory

Place the trained XGBoost model file here:

- Required filename: `XGBoost_TamilNadu.pkl`
- Optional reference notebook: `urban_heat_project.ipynb`

The model must support `.predict(X)` with the exact feature order:
`['NDVI', 'NDBI', 'NDWI', 'Elevation', 'DW_Class', 'BuiltUp', 'Year', 'SeasonCode', 'Longitude', 'Latitude']`
