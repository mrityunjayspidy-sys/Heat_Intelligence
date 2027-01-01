"""Tests for Digital Twin contract, entity normalization, simulations, budget, exports, and API errors."""

from pathlib import Path
import sys
from fastapi.testclient import TestClient
import pandas as pd
import pytest
from pydantic import ValidationError

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from config import FEATURES, TARGET
from main import app
from schemas.digital_twin_schema import (
    DigitalTwinScenarioRequest,
    InterventionEntityType,
    InterventionItem,
)
from services.digital_twin_service import (
    normalize_entity,
    run_digital_twin,
    run_digital_twin_simulation,
)
from services.export_service import (
    export_folium_map_html,
    export_records_csv,
    export_report_json,
    export_report_pdf,
)
from services.model_loader import loader


class LinearProxyModel:
    """Deterministic test model responding to NDVI, NDWI, and NDBI."""

    def predict(self, X):
        ndvi = X["NDVI"].to_numpy(dtype=float)
        ndbi = X["NDBI"].to_numpy(dtype=float)
        ndwi = X["NDWI"].to_numpy(dtype=float)
        return 38.0 - 5.0 * ndvi + 4.0 * ndbi - 2.0 * ndwi


def _setup_mock_state():
    loader.state.model = LinearProxyModel()
    loader.state.model_loaded = True
    loader.state.model_error = None

    row = {f: 0.15 for f in FEATURES}
    row.update({"DW_Class": 6, "BuiltUp": 0.80, "Year": 2024, "SeasonCode": 2, "Latitude": 13.0827, "Longitude": 80.2707, TARGET: 38.5})
    loader.state.dataset = pd.DataFrame([row, row])
    loader.state.dataset_loaded = True
    loader.state.dataset_error = None
    loader.state.feature_ranges = {}


def test_entity_normalization_and_invalid_entity():
    assert normalize_entity("tree") == "trees"
    assert normalize_entity("trees") == "trees"
    assert normalize_entity("park") == "park"
    assert normalize_entity("parks") == "park"
    assert normalize_entity("green space") == "park"
    assert normalize_entity("water") == "water body"
    assert normalize_entity("waterbody") == "water body"
    assert normalize_entity("water body") == "water body"

    with pytest.raises(ValueError, match="Unsupported intervention entity"):
        normalize_entity("solar_mirror")


def test_empty_interventions_rejected():
    with pytest.raises(ValidationError):
        DigitalTwinScenarioRequest(
            city="Chennai",
            place="Chennai Central",
            latitude=13.0827,
            longitude=80.2707,
            radius_km=5.0,
            interventions=[],
        )


def test_tree_park_and_water_simulations_and_budget():
    _setup_mock_state()

    for entity, count, area, cost, expected_key in [
        (InterventionEntityType.TREES, 1000, 25000.0, 500.0, "trees_cost_inr"),
        (InterventionEntityType.PARK, None, 50000.0, 1000.0, "park_cost_inr"),
        (InterventionEntityType.WATER, None, 20000.0, 1500.0, "water_cost_inr"),
    ]:
        req = DigitalTwinScenarioRequest(
            city="Chennai",
            place="Chennai Central",
            latitude=13.0827,
            longitude=80.2707,
            radius_km=5.0,
            year=2024,
            season_code=2,
            interventions=[
                InterventionItem(
                    id="i1",
                    entity_type=entity,
                    label=f"Test {entity.value}",
                    tree_count=count,
                    canopy_area_per_tree_sqm=25.0 if count else None,
                    area_sqm=area,
                    unit_cost_inr=cost,
                )
            ],
        )
        res = run_digital_twin_simulation(req)
        assert res.proposed_mean_lst_c < res.baseline_mean_lst_c
        assert res.mean_estimated_lst_change_c < 0
        assert res.impact_label == "Model-estimated scenario impact."
        assert getattr(res.budget, expected_key) > 0


def test_run_digital_twin_returns_4_tuple():
    _setup_mock_state()
    results, proposed, report, log = run_digital_twin(
        loader.state.dataset,
        loader.state.model,
        {"radius_km": 5.0, "interventions": [{"entity_type": "waterbody", "area_sqm": 30000.0}]},
    )
    assert isinstance(results, pd.DataFrame)
    assert isinstance(proposed, pd.DataFrame)
    assert isinstance(report, dict)
    assert isinstance(log, list)
    assert len(log) == 1
    assert log[0]["entity_type"] == "water body"


def test_insufficient_geographical_samples_returns_400():
    _setup_mock_state()
    client = TestClient(app)

    # Query a coordinate far from Chennai (Kanyakumari area) where no mock rows exist
    r = client.post(
        "/api/digital-twin/simulate",
        json={
            "city": "Kanyakumari",
            "place": "Remote",
            "latitude": 8.0883,
            "longitude": 77.5385,
            "radius_km": 1.0,
            "interventions": [
                {"id": "i1", "entity_type": "trees", "label": "Trees", "tree_count": 100, "canopy_area_per_tree_sqm": 25, "area_sqm": 2500, "unit_cost_inr": 500}
            ],
        },
    )
    assert r.status_code == 400
    assert "No historical dataset samples" in r.json()["detail"]


def test_export_generation_and_missing_export_404():
    csv_bytes = export_records_csv([{"a": 1, "b": 2}])
    assert b"a,b" in csv_bytes

    json_bytes = export_report_json({"test": True})
    assert b"Heat Intelligence" in json_bytes

    pdf_bytes = export_report_pdf("Test Report", [{"heading": "Summary", "rows": [{"label": "LST", "value": "35.0"}]}])
    assert pdf_bytes.startswith(b"%PDF")

    html_bytes = export_folium_map_html(13.0827, 80.2707, [{"Latitude": 13.0827, "Longitude": 80.2707, "LST_C": 38.5}], 500.0)
    assert b"leaflet" in html_bytes.lower()

    client = TestClient(app)
    r_404 = client.get("/api/export/nonexistent_id?format=json")
    assert r_404.status_code == 404
