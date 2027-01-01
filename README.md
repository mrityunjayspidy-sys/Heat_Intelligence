# Heat Intelligence

**Predicting Urban Heat. Simulating Cooler Cities.**

Academic Machine Learning + GIS + Urban Digital Twin web application for analysing satellite-derived **Land Surface Temperature (LST)** across **Tamil Nadu, India** (2021–2025) and exploring indicative urban cooling interventions.

## Scientific Boundaries

- **Land Surface Temperature (LST) vs. Air Temperature**: All temperature values represent Landsat-derived radiometric Land Surface Temperature (`LST_C`, in °C), not 2-metre near-surface air temperature.
- **Data Distinction**: Historical dataset observations, XGBoost model predictions, and Digital Twin scenario estimates are always labelled and displayed separately.
- **Digital Twin Caveat**: Counterfactual scenario outputs are **indicative modelled scenarios — not guaranteed cooling**, unless locally calibrated.
- **No Fabricated Results**: If `XGBoost_TamilNadu.pkl` or `TamilNadu_Urban_Heat_Cleaned.csv` is missing, the application displays a clear setup message and blocks dependent inference/data queries rather than returning mock values.

## Setup

### 1. Place Model & Dataset Files
- Place your trained XGBoost model at: `backend/model/XGBoost_TamilNadu.pkl`
- Place your cleaned dataset at: `backend/data/TamilNadu_Urban_Heat_Cleaned.csv`
- Optional reference notebook: `backend/model/urban_heat_project.ipynb`

### 2. Backend (FastAPI)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

### 3. Frontend (React + Vite + TypeScript)
```bash
cd frontend
npm install
npm run dev
```

### 4. Tests
```bash
pytest tests/
```
