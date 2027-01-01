import { useEffect, useMemo, useState } from 'react';
import {
  Circle,
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip as LeafletTooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { Flame, Thermometer } from 'lucide-react';
import PinCluster, { ClusterPin } from './reactbits/PinCluster';
import { SpatialPoint } from '../types';
import {
  CITY_COORDINATE_PRESETS,
  DW_CLASS_LABELS,
  SEASON_LABELS,
  TAMIL_NADU_BOUNDS,
  TAMIL_NADU_CENTER,
} from '../utils/constants';

export type MapLayerType =
  | 'actual_lst'
  | 'predicted_lst'
  | 'difference'
  | 'ndvi'
  | 'ndbi'
  | 'ndwi'
  | 'dw_class'
  | 'baseline_lst'
  | 'proposed_lst';

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  points?: SpatialPoint[];
  activeLayer?: MapLayerType;
  selectedLocation?: { lat: number; lon: number; label?: string } | null;
  studyRadiusM?: number;
  onSelectCoordinates?: (lat: number, lon: number) => void;
  heightClass?: string;
  bare?: boolean;
  fitTamilNadu?: boolean;
  showCityMarkers?: boolean;
}

function RecenterMap({
  center,
  zoom,
  fitTamilNadu,
}: {
  center: [number, number];
  zoom: number;
  fitTamilNadu?: boolean;
}) {
  const map = useMap();
  useEffect(() => {
    if (fitTamilNadu) {
      map.fitBounds(TAMIL_NADU_BOUNDS, { padding: [14, 14], animate: false });
      map.setMinZoom(Math.max(6, map.getZoom()));
    } else {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, fitTamilNadu, map]);
  return null;
}

function PanToPoint({ target }: { target: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo(target, Math.max(map.getZoom(), 11), { duration: 0.65 });
    }
  }, [target, map]);
  return null;
}

function MapClickHandler({ onSelect }: { onSelect?: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      if (onSelect) {
        onSelect(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      }
    },
  });
  return null;
}

function lstColor(lst: number): string {
  if (lst >= 40) return '#ef4444';
  if (lst >= 36) return '#f97316';
  if (lst >= 32) return '#eab308';
  return '#22c55e';
}

function diffColor(diff: number): string {
  if (diff >= 2.0) return '#ef4444';
  if (diff <= -2.0) return '#3b82f6';
  return '#10b981';
}

function indexColor(val: number, type: 'ndvi' | 'ndbi' | 'ndwi'): string {
  if (type === 'ndvi') {
    if (val >= 0.4) return '#16a34a';
    if (val >= 0.2) return '#84cc16';
    return '#eab308';
  }
  if (type === 'ndbi') {
    if (val >= 0.15) return '#ef4444';
    if (val >= 0.0) return '#f97316';
    return '#38bdf8';
  }
  if (val >= 0.1) return '#0284c7';
  if (val >= -0.1) return '#38bdf8';
  return '#f59e0b';
}

const DW_COLORS: Record<number, string> = {
  0: '#2563eb',
  1: '#15803d',
  2: '#65a30d',
  3: '#0d9488',
  4: '#ca8a04',
  5: '#d97706',
  6: '#dc2626',
  7: '#78716c',
  8: '#e2e8f0',
};

function pointColor(pt: SpatialPoint, layer: MapLayerType): string {
  switch (layer) {
    case 'baseline_lst':
      return lstColor(pt.LST_C);
    case 'proposed_lst':
    case 'predicted_lst':
      return pt.Predicted_LST_C != null ? lstColor(pt.Predicted_LST_C) : '#64748b';
    case 'difference':
      return pt.Difference_C != null ? diffColor(pt.Difference_C) : '#64748b';
    case 'ndvi':
      return indexColor(pt.NDVI, 'ndvi');
    case 'ndbi':
      return indexColor(pt.NDBI, 'ndbi');
    case 'ndwi':
      return indexColor(pt.NDWI, 'ndwi');
    case 'dw_class':
      return DW_COLORS[pt.DW_Class] || '#94a3b8';
    case 'actual_lst':
    default:
      return lstColor(pt.LST_C);
  }
}

function renderLegend(layer: MapLayerType) {
  if (
    layer === 'actual_lst' ||
    layer === 'predicted_lst' ||
    layer === 'baseline_lst' ||
    layer === 'proposed_lst'
  ) {
    const labelMap: Record<string, string> = {
      actual_lst: 'Actual LST (°C):',
      predicted_lst: 'Predicted LST (°C):',
      baseline_lst: 'Before — Baseline LST (°C):',
      proposed_lst: 'After — Proposed LST (°C):',
    };
    return (
      <>
        <span className="font-semibold text-white">{labelMap[layer]}</span>{' '}
        <span className="text-emerald-400">● &lt;32</span>{' '}
        <span className="text-yellow-400">● 32–36</span>{' '}
        <span className="text-orange-400">● 36–40</span>{' '}
        <span className="text-red-400">● ≥40</span>
      </>
    );
  }
  if (layer === 'difference') {
    return (
      <>
        <span className="font-semibold text-white">Delta (°C):</span>{' '}
        <span className="text-blue-400">● ≤−2</span>{' '}
        <span className="text-emerald-400">● −2 to +2</span>{' '}
        <span className="text-red-400">● ≥+2</span>
      </>
    );
  }
  if (layer === 'ndvi') {
    return (
      <>
        <span className="font-semibold text-white">NDVI:</span>{' '}
        <span className="text-yellow-400">● &lt;0.2</span>{' '}
        <span className="text-lime-400">● 0.2–0.4</span>{' '}
        <span className="text-emerald-400">● ≥0.4</span>
      </>
    );
  }
  if (layer === 'ndbi') {
    return (
      <>
        <span className="font-semibold text-white">NDBI:</span>{' '}
        <span className="text-sky-400">● &lt;0</span>{' '}
        <span className="text-orange-400">● 0–0.15</span>{' '}
        <span className="text-red-400">● ≥0.15</span>
      </>
    );
  }
  if (layer === 'ndwi') {
    return (
      <>
        <span className="font-semibold text-white">NDWI:</span>{' '}
        <span className="text-amber-400">● &lt;−0.1</span>{' '}
        <span className="text-sky-400">● −0.1–0.1</span>{' '}
        <span className="text-blue-400">● ≥0.1</span>
      </>
    );
  }
  return (
    <>
      <span className="font-semibold text-white">Dynamic World:</span>{' '}
      <span className="text-emerald-400">● Trees/Veg</span>{' '}
      <span className="text-red-400">● Built</span>{' '}
      <span className="text-blue-400">● Water</span>
    </>
  );
}

export function MapView({
  center = TAMIL_NADU_CENTER,
  zoom = 7,
  points = [],
  activeLayer = 'actual_lst',
  selectedLocation,
  studyRadiusM,
  onSelectCoordinates,
  heightClass = 'h-[440px]',
  bare = false,
  fitTamilNadu = false,
  showCityMarkers = false,
}: MapViewProps) {
  const [selectedPinId, setSelectedPinId] = useState<string | undefined>(undefined);
  const [panTarget, setPanTarget] = useState<[number, number] | null>(null);

  // Build real PinCluster pins from the hottest / representative observations (never fabricated!)
  const { clusterPins, pointByPinId } = useMemo(() => {
    const map = new Map<string, SpatialPoint>();
    if (!points.length) {
      return { clusterPins: [] as ClusterPin[], pointByPinId: map };
    }
    const sorted = [...points].sort((a, b) => {
      const va =
        activeLayer === 'proposed_lst' || activeLayer === 'predicted_lst'
          ? (a.Predicted_LST_C ?? a.LST_C)
          : a.LST_C;
      const vb =
        activeLayer === 'proposed_lst' || activeLayer === 'predicted_lst'
          ? (b.Predicted_LST_C ?? b.LST_C)
          : b.LST_C;
      return vb - va;
    });
    const top = sorted.slice(0, 14);
    const pins: ClusterPin[] = top.map((pt, idx) => {
      const id = `pin-${idx}-${pt.Latitude.toFixed(4)}-${pt.Longitude.toFixed(4)}-${pt.Year}-${pt.SeasonCode}`;
      map.set(id, pt);
      const displayTemp =
        activeLayer === 'proposed_lst' || activeLayer === 'predicted_lst'
          ? (pt.Predicted_LST_C ?? pt.LST_C)
          : pt.LST_C;
      const diffText =
        pt.Difference_C != null
          ? ` · Δ ${pt.Difference_C > 0 ? '+' : ''}${pt.Difference_C.toFixed(2)}°C`
          : '';
      const seasonShort = (SEASON_LABELS[pt.SeasonCode] || `S${pt.SeasonCode}`).split(' ')[0];
      return {
        id,
        title: `${displayTemp.toFixed(1)} °C · ${pt.Year} ${seasonShort}`,
        detail: `Obs ${pt.LST_C.toFixed(1)}°C${diffText} · NDVI ${pt.NDVI.toFixed(2)} · (${pt.Latitude.toFixed(2)}, ${pt.Longitude.toFixed(2)})`,
        color: pointColor(pt, activeLayer),
        icon: displayTemp >= 38 ? <Flame size={16} /> : <Thermometer size={16} />,
      };
    });
    return { clusterPins: pins, pointByPinId: map };
  }, [points, activeLayer]);

  const handlePinSelect = (pinId: string) => {
    setSelectedPinId(pinId);
    const pt = pointByPinId.get(pinId);
    if (pt) {
      setPanTarget([pt.Latitude, pt.Longitude]);
    }
  };

  return (
    <div
      className={`relative overflow-hidden ${bare ? 'rounded-xl' : 'rounded-2xl border border-white/15'} ${heightClass}`}
    >
      <PinCluster
        className="uhi-pin-cluster"
        pins={clusterPins}
        value={selectedPinId}
        onChange={handlePinSelect}
        radius={78}
        pinSize={38}
        surfaceColor="#111113"
        inkColor="#fafafa"
        showLines
        showDetails
        ariaLabel="Temperature sample cluster"
      >
        <MapContainer
          center={center}
          zoom={zoom}
          minZoom={7}
          maxZoom={16}
          maxBounds={TAMIL_NADU_BOUNDS}
          maxBoundsViscosity={1.0}
          className="h-full w-full"
          scrollWheelZoom
        >
          <RecenterMap center={center} zoom={zoom} fitTamilNadu={fitTamilNadu} />
          <PanToPoint target={panTarget} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onSelect={onSelectCoordinates} />

          {showCityMarkers &&
            CITY_COORDINATE_PRESETS.map((city) => (
              <CircleMarker
                key={city.name}
                center={[city.lat, city.lon]}
                radius={5}
                pathOptions={{
                  color: '#ffffff',
                  fillColor: '#000000',
                  fillOpacity: 0.9,
                  weight: 2,
                }}
              >
                <LeafletTooltip permanent direction="right" offset={[6, 0]}>
                  <span className="text-[10px] font-semibold text-zinc-900">{city.name}</span>
                </LeafletTooltip>
              </CircleMarker>
            ))}

          {points.map((pt, idx) => {
            const color = pointColor(pt, activeLayer);
            return (
              <CircleMarker
                key={`${pt.Latitude}-${pt.Longitude}-${pt.Year}-${pt.SeasonCode}-${idx}`}
                center={[pt.Latitude, pt.Longitude]}
                radius={5}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.85,
                  weight: 1,
                }}
              >
                <Popup>
                  <div className="min-w-[210px] space-y-1 text-xs text-slate-900">
                    <div className="font-bold text-slate-950">Dataset Sample Point</div>
                    <div>
                      <strong>Coords:</strong> {pt.Latitude.toFixed(4)}, {pt.Longitude.toFixed(4)}
                    </div>
                    <div>
                      <strong>Actual Recorded LST:</strong> {pt.LST_C.toFixed(2)} °C
                    </div>
                    <div>
                      <strong>Predicted LST:</strong>{' '}
                      {pt.Predicted_LST_C != null
                        ? `${pt.Predicted_LST_C.toFixed(2)} °C`
                        : 'Unavailable (model not loaded)'}
                    </div>
                    <div>
                      <strong>Difference (Pred − Actual):</strong>{' '}
                      {pt.Difference_C != null
                        ? `${pt.Difference_C > 0 ? '+' : ''}${pt.Difference_C.toFixed(2)} °C`
                        : 'Unavailable'}
                    </div>
                    <div>
                      <strong>Year / Season:</strong> {pt.Year} (
                      {SEASON_LABELS[pt.SeasonCode] || `S${pt.SeasonCode}`})
                    </div>
                    <div className="border-t border-slate-200 pt-1 text-[11px] text-slate-700">
                      NDVI: {pt.NDVI.toFixed(3)} · NDBI: {pt.NDBI.toFixed(3)} · NDWI:{' '}
                      {pt.NDWI.toFixed(3)}
                      <br />
                      BuiltUp: {pt.BuiltUp.toFixed(2)} · Elev: {pt.Elevation.toFixed(0)} m ·{' '}
                      {DW_CLASS_LABELS[pt.DW_Class] || `Class ${pt.DW_Class}`}
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

          {selectedLocation && (
            <>
              <CircleMarker
                center={[selectedLocation.lat, selectedLocation.lon]}
                radius={8}
                pathOptions={{
                  color: '#38bdf8',
                  fillColor: '#0284c7',
                  fillOpacity: 0.9,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-xs text-slate-900">
                    <div className="font-bold">{selectedLocation.label || 'Selected Location'}</div>
                    <div>
                      {selectedLocation.lat.toFixed(4)}, {selectedLocation.lon.toFixed(4)}
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
              {studyRadiusM && (
                <Circle
                  center={[selectedLocation.lat, selectedLocation.lon]}
                  radius={studyRadiusM}
                  pathOptions={{
                    color: '#38bdf8',
                    fillColor: '#0ea5e9',
                    fillOpacity: 0.14,
                    weight: 2,
                    dashArray: '6 4',
                  }}
                />
              )}
            </>
          )}
        </MapContainer>
      </PinCluster>

      {(points.length > 0 || onSelectCoordinates) && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[510] rounded-lg border border-white/15 bg-black/85 px-3 py-1.5 text-[11px] text-white backdrop-blur">
          {points.length > 0 && renderLegend(activeLayer)}
          {onSelectCoordinates && (
            <span className={points.length > 0 ? 'ml-2 text-zinc-300' : 'text-zinc-300'}>
              {points.length > 0 ? '· ' : ''}Click map to set location
            </span>
          )}
        </div>
      )}
    </div>
  );
}
