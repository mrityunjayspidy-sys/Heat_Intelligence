"""Export service for CSV (Pandas), JSON, PDF (ReportLab), and HTML map (Folium)."""

from datetime import datetime, timezone
from io import BytesIO
import json
from typing import Any, Dict, List
import folium
import pandas as pd
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from config import RECORDED_MODEL_METRICS


def export_records_csv(records: List[Dict[str, Any]]) -> bytes:
    """Export tabular records to UTF-8 CSV bytes via Pandas."""
    df = pd.DataFrame(records)
    return df.to_csv(index=False).encode("utf-8")


def export_report_json(payload: Dict[str, Any]) -> bytes:
    """Export structured report with provenance metadata and scientific caveats."""
    envelope = {
        "application": "Heat Intelligence",
        "exported_at_utc": datetime.now(timezone.utc).isoformat(),
        "recorded_model_metrics": RECORDED_MODEL_METRICS,
        "scientific_notice": (
            "All temperatures represent Land Surface Temperature (LST_C, °C), not 2-metre air temperature. "
            "Digital Twin scenarios are indicative – not locally calibrated."
        ),
        "data": payload,
    }
    return json.dumps(envelope, indent=2).encode("utf-8")


def export_report_pdf(title: str, sections: List[Dict[str, Any]]) -> bytes:
    """Generate a structured PDF report using ReportLab."""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, title=title)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph(f"<b>{title}</b>", styles["Title"]))
    story.append(
        Paragraph(
            f"Generated UTC: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')}",
            styles["Normal"],
        )
    )
    story.append(Spacer(1, 10))
    story.append(
        Paragraph(
            "<b>Scientific Notice:</b> Temperatures represent satellite-derived Land Surface Temperature (LST, °C), "
            "not air temperature. Digital Twin outputs are indicative modelled scenarios — not guaranteed cooling.",
            styles["Normal"],
        )
    )
    story.append(Spacer(1, 12))

    for sec in sections:
        story.append(Paragraph(f"<b>{sec.get('heading', 'Section')}</b>", styles["Heading2"]))
        rows = sec.get("rows", [])
        if rows:
            table_data = [["Metric / Field", "Value"]] + [
                [str(r.get("label", "")), str(r.get("value", ""))] for r in rows
            ]
            table = Table(table_data, colWidths=[180, 310])
            table.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f172a")),
                        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
                        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                        ("PADDING", (0, 0), (-1, -1), 6),
                    ]
                )
            )
            story.append(table)
        story.append(Spacer(1, 12))

    doc.build(story)
    return buffer.getvalue()


def export_folium_map_html(
    center_lat: float,
    center_lon: float,
    points: List[Dict[str, Any]],
    study_radius_m: float = 500.0,
) -> bytes:
    """Generate an interactive Folium HTML map export."""
    fmap = folium.Map(location=[center_lat, center_lon], zoom_start=11, tiles="OpenStreetMap")

    folium.Circle(
        location=[center_lat, center_lon],
        radius=study_radius_m,
        color="#0284c7",
        fill=True,
        fill_opacity=0.15,
        popup=f"Study Radius: {study_radius_m} m",
    ).add_to(fmap)

    for pt in points[:200]:
        lat = pt.get("Latitude")
        lon = pt.get("Longitude")
        lst = pt.get("LST_C")
        if lat is None or lon is None:
            continue
        color = "#dc2626" if (lst is not None and float(lst) >= 38.0) else "#f59e0b"
        folium.CircleMarker(
            location=[float(lat), float(lon)],
            radius=5,
            color=color,
            fill=True,
            fill_opacity=0.8,
            popup=f"Observed LST: {lst} °C",
        ).add_to(fmap)

    return fmap.get_root().render().encode("utf-8")
