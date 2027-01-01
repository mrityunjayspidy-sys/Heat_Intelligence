# Project Overview — Heat Intelligence

**Tagline:** Predicting Urban Heat. Simulating Cooler Cities.  
**Geographic Focus:** Tamil Nadu, India  
**Historical Period:** 2021–2025 (Landsat 8/9 Collection 2 Level-2)

## Purpose
Heat Intelligence is an academic Machine Learning + GIS + Urban Digital Twin decision-support application for:
1. Exploring historical satellite-derived **Land Surface Temperature (LST)** observations across Tamil Nadu.
2. Predicting LST (`LST_C`) from environmental and geospatial features using a trained **XGBoost Regressor**.
3. Simulating indicative urban cooling interventions in a **Digital Twin Scenario Lab** (Tree Canopy, Cool Roof, Green Roof, Pocket Park, Shaded/Permeable Pavement).

## Scientific Boundaries
- Outputs represent **radiometric Land Surface Temperature (LST, °C)**, not 2-metre air temperature.
- Historical observations, model predictions, and digital twin scenario estimates are always distinguished.
- Digital Twin outputs are labelled **Indicative – not locally calibrated** until validated against local before/after measurements.
