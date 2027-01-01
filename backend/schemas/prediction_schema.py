"""Pydantic schemas for LST prediction requests and responses."""

from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class PredictionInput(BaseModel):
    NDVI: float = Field(..., ge=-1.0, le=1.0, description="Normalized Difference Vegetation Index")
    NDBI: float = Field(..., ge=-1.0, le=1.0, description="Normalized Difference Built-up Index")
    NDWI: float = Field(..., ge=-1.0, le=1.0, description="Normalized Difference Water Index")
    Elevation: float = Field(..., ge=-50.0, le=3000.0, description="Elevation in metres (SRTM)")
    DW_Class: int = Field(..., ge=0, le=10, description="Dynamic World land-cover class ID")
    BuiltUp: float = Field(..., ge=0.0, le=1.0, description="Built-up indicator or fraction")
    Year: int = Field(..., ge=2015, le=2035, description="Observation or target year")
    SeasonCode: int = Field(..., ge=1, le=4, description="1=Winter, 2=PreMonsoon, 3=SWMonsoon, 4=NEMonsoon")
    Longitude: float = Field(..., ge=75.0, le=82.0, description="WGS84 Longitude (degrees)")
    Latitude: float = Field(..., ge=7.5, le=14.5, description="WGS84 Latitude (degrees)")


class PredictionResponse(BaseModel):
    predicted_lst_c: float
    unit: str = "°C"
    temperature_type: str = "Land Surface Temperature (LST)"
    output_category: str = "Model Prediction"
    feature_order_used: List[str]
    inputs: Dict[str, float]
    model_status: str
    recorded_metrics: Dict[str, object]
    caveat: str = (
        "Predicted radiometric Land Surface Temperature (LST), not 2-metre air temperature."
    )
    nearest_observation: Optional[Dict[str, object]] = None
