"""FastAPI entry point for Heat Intelligence (Section 10)."""

from contextlib import asynccontextmanager
import json
from typing import Any, Dict, List, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel, Field

from config import FEATURES, SEASON_CODE_MAP, TAMIL_NADU_BOUNDS, TARGET, settings
from schemas.digital_twin_schema import DigitalTwinScenarioRequest
from schemas.prediction_schema import PredictionInput
from services.digital_twin_service import list_entities, run_digital_twin_simulation
from services.export_service import (
    export_folium_map_html,
    export_records_csv,
    export_report_json,
    export_report_pdf,
)
from services.model_loader import loader
from services.prediction_service import predict_lst
from services.spatial_service import get_dataset_summary, get_hotspots, get_spatial_points


TAMIL_NADU_CITIES = [
    {"name": "Chennai", "latitude": 13.0827, "longitude": 80.2707, "elevation": 16},
    {"name": "Salem", "latitude": 11.6643, "longitude": 78.1460, "elevation": 278},
    {"name": "Coimbatore", "latitude": 11.0168, "longitude": 76.9558, "elevation": 411},
    {"name": "Madurai", "latitude": 9.9252, "longitude": 78.1198, "elevation": 134},
    {"name": "Tiruchirappalli", "latitude": 10.7905, "longitude": 78.7047, "elevation": 85},
    {"name": "Erode", "latitude": 11.3410, "longitude": 77.7172, "elevation": 183},
    {"name": "Vellore", "latitude": 12.9165, "longitude": 79.1325, "elevation": 216},
    {"name": "Tirunelveli", "latitude": 8.7139, "longitude": 77.7567, "elevation": 47},
]


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings.resolved_exports_dir.mkdir(parents=True, exist_ok=True)
    loader.load_all()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Predicting Urban Heat. Simulating Cooler Cities. (Tamil Nadu, India)",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
        "model_available": loader.state.model_loaded,
        "dataset_available": loader.state.dataset_loaded,
        "model_error": loader.state.model_error,
        "dataset_error": loader.state.dataset_error,
    }


@app.get("/api/metadata")
def get_metadata() -> Dict[str, Any]:
    years: List[int] = []
    seasons: List[Dict[str, Any]] = [
        {"season_code": k, "season_name": v} for k, v in SEASON_CODE_MAP.items()
    ]
    if loader.state.dataset_loaded and loader.state.dataset is not None:
        df = loader.state.dataset
        years = sorted([int(y) for y in df["Year"].dropna().unique()])
        present_seasons = sorted([int(s) for s in df["SeasonCode"].dropna().unique()])
        seasons = [
            {"season_code": s, "season_name": SEASON_CODE_MAP.get(s, f"Season {s}")}
            for s in present_seasons
        ]

    return {
        "features": FEATURES,
        "target": TARGET,
        "available_years": years,
        "available_seasons": seasons,
        "cities": TAMIL_NADU_CITIES,
        "geographic_coverage": {
            "region": "Tamil Nadu, India",
            "bounds": TAMIL_NADU_BOUNDS,
        },
        "model_available": loader.state.model_loaded,
        "dataset_available": loader.state.dataset_loaded,
    }


@app.get("/api/setup/status")
def setup_status() -> Dict[str, Any]:
    return loader.get_status()


@app.post("/api/setup/reload")
def setup_reload() -> Dict[str, Any]:
    loader.load_all()
    return loader.get_status()


@app.get("/api/spatial/summary")
def spatial_summary() -> Dict[str, Any]:
    try:
        return get_dataset_summary()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.get("/api/spatial/points")
def spatial_points(
    year: Optional[int] = Query(None),
    season_code: Optional[int] = Query(None, ge=1, le=4),
    min_lst: Optional[float] = Query(None),
    max_lst: Optional[float] = Query(None),
    lat: Optional[float] = Query(None),
    lon: Optional[float] = Query(None),
    radius_km: Optional[float] = Query(None, gt=0),
    limit: int = Query(300, ge=1, le=2000),
    include_predictions: bool = Query(False),
) -> Dict[str, Any]:
    try:
        return get_spatial_points(
            year=year,
            season_code=season_code,
            min_lst=min_lst,
            max_lst=max_lst,
            lat=lat,
            lon=lon,
            radius_km=radius_km,
            limit=limit,
            include_predictions=include_predictions,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.get("/api/spatial/hotspots")
def spatial_hotspots(
    threshold_c: float = Query(38.0),
    year: Optional[int] = Query(None),
    season_code: Optional[int] = Query(None, ge=1, le=4),
    limit: int = Query(50, ge=1, le=500),
) -> Dict[str, Any]:
    try:
        return get_hotspots(threshold_c=threshold_c, year=year, season_code=season_code, limit=limit)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/api/predict")
def predict_endpoint(payload: PredictionInput):
    try:
        return predict_lst(payload)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


class AreaPredictionRequest(BaseModel):
    latitude: float = Field(..., ge=7.5, le=14.5)
    longitude: float = Field(..., ge=75.0, le=82.0)
    radius_km: float = Field(15.0, gt=0.1, le=100.0)
    year: Optional[int] = Field(None, ge=2015, le=2035)
    season_code: Optional[int] = Field(None, ge=1, le=4)
    limit: int = Field(500, ge=1, le=2000)


@app.post("/api/predict/area")
def predict_area_endpoint(req: AreaPredictionRequest) -> Dict[str, Any]:
    try:
        return get_spatial_points(
            year=req.year,
            season_code=req.season_code,
            lat=req.latitude,
            lon=req.longitude,
            radius_km=req.radius_km,
            limit=req.limit,
            include_predictions=True,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.get("/api/digital-twin/entities")
def digital_twin_entities() -> Dict[str, Any]:
    return {"entities": list_entities()}


@app.post("/api/digital-twin/simulate")
def digital_twin_simulate(payload: DigitalTwinScenarioRequest):
    try:
        res = run_digital_twin_simulation(payload)
        # Save simulation export bundle for GET /api/export/{simulation_id}
        exports_dir = settings.resolved_exports_dir
        exports_dir.mkdir(parents=True, exist_ok=True)
        sim_dir = exports_dir / res.scenario_id
        sim_dir.mkdir(parents=True, exist_ok=True)
        (sim_dir / "scenario.json").write_text(
            json.dumps(res.model_dump(), indent=2), encoding="utf-8"
        )
        (sim_dir / "spatial.csv").write_bytes(
            export_records_csv([p.model_dump() for p in res.spatial_points])
        )
        (sim_dir / "log.csv").write_bytes(
            export_records_csv([l.model_dump() for l in res.intervention_log])
        )
        return res
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.get("/api/export/{simulation_id}")
def get_saved_export(
    simulation_id: str,
    format: str = Query("json", pattern="^(json|spatial_csv|log_csv)$"),
):
    sim_dir = settings.resolved_exports_dir / simulation_id
    file_map = {
        "json": ("scenario.json", "application/json"),
        "spatial_csv": ("spatial.csv", "text/csv"),
        "log_csv": ("log.csv", "text/csv"),
    }
    filename, media_type = file_map[format]
    target = sim_dir / filename
    if not target.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Saved export not found for simulation_id '{simulation_id}'.",
        )
    return FileResponse(path=target, media_type=media_type, filename=f"{simulation_id}_{filename}")


class CsvExportRequest(BaseModel):
    records: List[Dict[str, Any]]
    filename: str = "urban_heat_export.csv"


class JsonExportRequest(BaseModel):
    payload: Dict[str, Any]
    filename: str = "urban_heat_report.json"


class PdfExportRequest(BaseModel):
    title: str = "Heat Intelligence Report"
    sections: List[Dict[str, Any]]
    filename: str = "urban_heat_report.pdf"


class MapHtmlExportRequest(BaseModel):
    center_lat: float = 11.1271
    center_lon: float = 78.6569
    study_radius_m: float = 500.0
    points: List[Dict[str, Any]] = []
    filename: str = "urban_heat_map.html"


@app.post("/api/export/csv")
def export_csv(req: CsvExportRequest):
    if not req.records:
        raise HTTPException(status_code=400, detail="No records provided for CSV export.")
    content = export_records_csv(req.records)
    return Response(
        content=content,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{req.filename}"'},
    )


@app.post("/api/export/json")
def export_json(req: JsonExportRequest):
    content = export_report_json(req.payload)
    return Response(
        content=content,
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="{req.filename}"'},
    )


@app.post("/api/export/pdf")
def export_pdf(req: PdfExportRequest):
    content = export_report_pdf(req.title, req.sections)
    return Response(
        content=content,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{req.filename}"'},
    )


@app.post("/api/export/map-html")
def export_map_html(req: MapHtmlExportRequest):
    content = export_folium_map_html(
        center_lat=req.center_lat,
        center_lon=req.center_lon,
        points=req.points,
        study_radius_m=req.study_radius_m,
    )
    return Response(
        content=content,
        media_type="text/html",
        headers={"Content-Disposition": f'attachment; filename="{req.filename}"'},
    )
