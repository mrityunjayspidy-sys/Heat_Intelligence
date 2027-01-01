import { useEffect, useMemo, useRef, useState } from 'react';
import { Cpu, Layers as LayersIcon, Loader2, MapPin } from 'lucide-react';
import { ChartPanel } from '../components/ChartPanel';
import { ExportPanel } from '../components/ExportPanel';
import { EmptyState, LoadingState, SetupWarningBanner } from '../components/LoadingState';
import { MapLayerType, MapView } from '../components/MapView';
import { Sidebar } from '../components/Sidebar';
import { TemperatureCard } from '../components/TemperatureCard';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import GlassIcons from '../components/reactbits/GlassIcons';
import GlideSelect from '../components/reactbits/GlideSelect';
import MagicBento from '../components/reactbits/MagicBento';
import RubberSegment from '../components/reactbits/RubberSegment';
import ScrubField from '../components/reactbits/ScrubField';
import VariableProximity from '../components/reactbits/VariableProximity';
import { exportCsv, exportJson, exportPdf } from '../services/exportService';
import { predictArea, predictLst } from '../services/predictionService';
import { AreaStats, PredictionInput, PredictionResponse, SetupStatus, SpatialPoint } from '../types';
import {
  CITY_COORDINATE_PRESETS,
  DEFAULT_FEATURE_INPUT,
  DW_CLASS_LABELS,
  SEASON_LABELS,
} from '../utils/constants';

interface PredictionProps {
  status: SetupStatus | null;
}

const LAYER_OPTIONS: { id: MapLayerType; label: string; needsModel?: boolean }[] = [
  { id: 'actual_lst', label: 'Actual LST' },
  { id: 'predicted_lst', label: 'Predicted LST', needsModel: true },
  { id: 'difference', label: 'Diff', needsModel: true },
  { id: 'ndvi', label: 'NDVI' },
  { id: 'ndbi', label: 'NDBI' },
  { id: 'ndwi', label: 'NDWI' },
  { id: 'dw_class', label: 'Land Cover' },
];

export function Prediction({ status }: PredictionProps) {
  const [city, setCity] = useState<string>('Chennai');
  const [place, setPlace] = useState<string>('Chennai Metropolitan Area');
  const [lat, setLat] = useState<number>(13.0827);
  const [lon, setLon] = useState<number>(80.2707);
  const [radiusKm, setRadiusKm] = useState<number>(15);
  const [filterYear, setFilterYear] = useState<number | undefined>(undefined);
  const [filterSeason, setFilterSeason] = useState<number | undefined>(undefined);
  const [activeLayer, setActiveLayer] = useState<MapLayerType>('actual_lst');

  const [areaPoints, setAreaPoints] = useState<SpatialPoint[]>([]);
  const [areaStats, setAreaStats] = useState<AreaStats | null>(null);
  const [loadingArea, setLoadingArea] = useState(false);
  const [areaError, setAreaError] = useState<string | null>(null);

  const [manualForm, setManualForm] = useState<PredictionInput>(DEFAULT_FEATURE_INPUT);
  const [manualResult, setManualResult] = useState<PredictionResponse | null>(null);
  const [manualLoading, setManualLoading] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);
  const manualFormRef = useRef<HTMLFormElement>(null);

  const datasetReady = status?.dataset.loaded ?? false;
  const modelReady = status?.model.loaded ?? false;

  useEffect(() => {
    if (!datasetReady) {
      setAreaPoints([]);
      setAreaStats(null);
      return;
    }

    let cancelled = false;
    setLoadingArea(true);
    setAreaError(null);

    predictArea({
      latitude: lat,
      longitude: lon,
      radius_km: radiusKm,
      year: filterYear,
      season_code: filterSeason,
      limit: 500,
    })
      .then((res) => {
        if (cancelled) return;
        setAreaPoints(res.points);
        setAreaStats(res.area_stats);
      })
      .catch((err) => {
        if (cancelled) return;
        setAreaError(err instanceof Error ? err.message : 'Failed to load area observations.');
      })
      .finally(() => {
        if (!cancelled) setLoadingArea(false);
      });

    return () => {
      cancelled = true;
    };
  }, [datasetReady, modelReady, lat, lon, radiusKm, filterYear, filterSeason]);

  const handleCitySelect = (cityName: string) => {
    setCity(cityName);
    const preset = CITY_COORDINATE_PRESETS.find((c) => c.name === cityName);
    if (preset) {
      setPlace(`${preset.name} Study Area`);
      setLat(preset.lat);
      setLon(preset.lon);
      setManualForm((prev) => ({
        ...prev,
        Latitude: preset.lat,
        Longitude: preset.lon,
        Elevation: preset.elev,
      }));
    }
  };

  const handleMapClick = (clickedLat: number, clickedLon: number) => {
    setCity('Custom');
    setPlace(`Custom (${clickedLat.toFixed(3)}, ${clickedLon.toFixed(3)})`);
    setLat(clickedLat);
    setLon(clickedLon);
    setManualForm((prev) => ({ ...prev, Latitude: clickedLat, Longitude: clickedLon }));
  };

  const handleManualPredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualLoading(true);
    setManualError(null);
    try {
      const res = await predictLst(manualForm);
      setManualResult(res);
    } catch (err) {
      setManualError(err instanceof Error ? err.message : 'Prediction failed.');
      setManualResult(null);
    } finally {
      setManualLoading(false);
    }
  };

  const actualVsPredData = useMemo(() => {
    return areaPoints.slice(0, 20).map((p, idx) => ({
      sample: `#${idx + 1}`,
      actual_lst: p.LST_C,
      predicted_lst: p.Predicted_LST_C ?? 0,
    }));
  }, [areaPoints]);

  const distributionData = useMemo(() => {
    const bins: Record<string, number> = {
      '<30°C': 0,
      '30–34°C': 0,
      '34–38°C': 0,
      '38–42°C': 0,
      '≥42°C': 0,
    };
    for (const p of areaPoints) {
      if (p.LST_C < 30) bins['<30°C'] += 1;
      else if (p.LST_C < 34) bins['30–34°C'] += 1;
      else if (p.LST_C < 38) bins['34–38°C'] += 1;
      else if (p.LST_C < 42) bins['38–42°C'] += 1;
      else bins['≥42°C'] += 1;
    }
    return Object.entries(bins).map(([range, count]) => ({ range, count }));
  }, [areaPoints]);

  const yearTrendData = useMemo(() => {
    const map = new Map<number, { sum: number; count: number }>();
    for (const p of areaPoints) {
      const cur = map.get(p.Year) || { sum: 0, count: 0 };
      map.set(p.Year, { sum: cur.sum + p.LST_C, count: cur.count + 1 });
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([year, v]) => ({ year: String(year), mean_lst: Number((v.sum / v.count).toFixed(2)) }));
  }, [areaPoints]);

  const seasonData = useMemo(() => {
    const map = new Map<number, { sum: number; count: number }>();
    for (const p of areaPoints) {
      const cur = map.get(p.SeasonCode) || { sum: 0, count: 0 };
      map.set(p.SeasonCode, { sum: cur.sum + p.LST_C, count: cur.count + 1 });
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([code, v]) => ({
        season: SEASON_LABELS[code]?.split(' ')[0] || `S${code}`,
        mean_lst: Number((v.sum / v.count).toFixed(2)),
      }));
  }, [areaPoints]);

  const featureAnalysisData = useMemo(() => {
    if (!areaPoints.length) return [];
    const n = areaPoints.length;
    const avg = (fn: (p: SpatialPoint) => number) =>
      Number((areaPoints.reduce((acc, p) => acc + fn(p), 0) / n).toFixed(3));
    return [
      { feature: 'NDVI', mean_value: avg((p) => p.NDVI) },
      { feature: 'NDBI', mean_value: avg((p) => p.NDBI) },
      { feature: 'NDWI', mean_value: avg((p) => p.NDWI) },
      { feature: 'BuiltUp', mean_value: avg((p) => p.BuiltUp) },
    ];
  }, [areaPoints]);

  const availableLayerItems = useMemo(
    () =>
      LAYER_OPTIONS.filter((layer) => !layer.needsModel || modelReady).map((layer) => ({
        value: layer.id,
        label: layer.label,
      })),
    [modelReady]
  );

  const kpiBentoItems = [
    {
      id: 'actual-mean',
      content: (
        <TemperatureCard
          bare
          title="Actual Mean LST"
          value={areaStats?.actual_mean_lst != null ? areaStats.actual_mean_lst.toFixed(2) : 'Unavailable'}
          unit={areaStats?.actual_mean_lst != null ? '°C' : ''}
          category="Historical Dataset Observation"
          accent="emerald"
          subtitle={
            areaStats?.sample_count
              ? `From ${areaStats.sample_count} dataset samples`
              : 'No historical observations in selected area'
          }
        />
      ),
    },
    {
      id: 'pred-mean',
      content: (
        <TemperatureCard
          bare
          title="Predicted Mean LST"
          value={
            areaStats?.predicted_mean_lst != null ? areaStats.predicted_mean_lst.toFixed(2) : 'Unavailable'
          }
          unit={areaStats?.predicted_mean_lst != null ? '°C' : ''}
          category="Model Prediction"
          accent="amber"
          subtitle={
            modelReady ? 'Computed by XGBoost_TamilNadu.pkl' : 'Model file required for predicted LST'
          }
        />
      ),
    },
    {
      id: 'mad',
      content: (
        <TemperatureCard
          bare
          title="Mean Absolute Difference"
          value={
            areaStats?.mean_absolute_difference != null
              ? areaStats.mean_absolute_difference.toFixed(2)
              : 'Unavailable'
          }
          unit={areaStats?.mean_absolute_difference != null ? '°C' : ''}
          category="Model Prediction"
          accent="sky"
          subtitle={
            areaStats?.min_lst != null && areaStats?.max_lst != null
              ? `Observed Min/Max: ${areaStats.min_lst.toFixed(1)}–${areaStats.max_lst.toFixed(1)} °C`
              : `Samples: ${areaStats?.sample_count ?? 0}`
          }
        />
      ),
    },
  ];

  const chartBentoItems = [
    ...(areaStats?.predictions_available
      ? [
          {
            id: 'actual-vs-pred',
            content: (
              <ChartPanel
                bare
                title="Actual vs. Predicted LST (Sample Comparison)"
                subtitle="Observed LST_C vs. XGBoost_TamilNadu.pkl prediction"
                data={actualVsPredData}
                xKey="sample"
                bars={[
                  { dataKey: 'actual_lst', name: 'Actual LST (°C)', color: '#2dd4bf' },
                  { dataKey: 'predicted_lst', name: 'Predicted LST (°C)', color: '#f97316' },
                ]}
              />
            ),
          },
        ]
      : []),
    {
      id: 'dist',
      content: (
        <ChartPanel
          bare
          title="Observed Temperature Distribution"
          subtitle="Sample count by LST_C range"
          data={distributionData}
          xKey="range"
          yLabel="Samples"
          bars={[{ dataKey: 'count', name: 'Sample Count', color: '#38bdf8' }]}
        />
      ),
    },
    {
      id: 'year-trend',
      content: (
        <ChartPanel
          bare
          title="Year-wise Mean Observed LST Trend"
          subtitle="Historical Dataset Observations"
          data={yearTrendData}
          xKey="year"
          bars={[{ dataKey: 'mean_lst', name: 'Mean LST (°C)', color: '#f97316' }]}
        />
      ),
    },
    {
      id: 'seasonal',
      content: (
        <ChartPanel
          bare
          title="Seasonal Mean Observed LST Comparison"
          subtitle="Historical Dataset Observations"
          data={seasonData}
          xKey="season"
          bars={[{ dataKey: 'mean_lst', name: 'Mean LST (°C)', color: '#ef4444' }]}
        />
      ),
    },
    {
      id: 'features',
      colSpan: 2,
      content: (
        <ChartPanel
          bare
          title="Environmental Feature Means (Selected Area)"
          subtitle="Mean NDVI, NDBI, NDWI, and BuiltUp"
          data={featureAnalysisData}
          xKey="feature"
          yLabel="Mean Value"
          bars={[{ dataKey: 'mean_value', name: 'Mean Feature Value', color: '#2dd4bf' }]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <SetupWarningBanner modelError={status?.model.error} datasetError={status?.dataset.error} />

      <AnimatedContent trigger="mount" distance={32} duration={0.7} ease="power3.out" className="relative z-30">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* A. LOCATION CONTROLS — MagicBento card */}
          <div className="relative z-30 w-full lg:w-80 lg:shrink-0">
            <MagicBento
              className="uhi-bento uhi-bento--padded uhi-bento--overflow"
              columns={1}
              gap={0}
              radius={20}
              glowColor="#ffffff"
              enableBorderGlow
              enableSpotlight
              spotlightRadius={280}
              clickEffect={false}
              textAutoHide={false}
              intro={false}
              style={{ gridAutoRows: 'auto' }}
              items={[
                {
                  id: 'location-sidebar',
                  content: (
                    <Sidebar
                      bare
                      title="Location & Area Controls"
                      subtitle="Select city, coordinates, study radius & filters"
                    >
                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-300">
                          Tamil Nadu City
                        </label>
                        <GlideSelect
                          ariaLabel="Tamil Nadu City"
                          options={[
                            ...CITY_COORDINATE_PRESETS.map((c) => ({
                              value: c.name,
                              label: c.name,
                              tag: `${c.lat.toFixed(2)}°`,
                            })),
                            { value: 'Custom', label: 'Custom Map Location', tag: 'Pin' },
                          ]}
                          value={city}
                          onChange={(val) => handleCitySelect(val)}
                          surfaceColor="#111113"
                          highlightColor="#27272a"
                          accentColor="#fafafa"
                          textColor="#fafafa"
                          size="md"
                          radius={10}
                          menuWidth={260}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300">Place Label</label>
                        <input
                          type="text"
                          value={place}
                          onChange={(e) => setPlace(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-white/50 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs text-zinc-300">Latitude</label>
                          <input
                            type="number"
                            step="0.0001"
                            value={lat}
                            onChange={(e) => setLat(Number(e.target.value))}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-sm text-white focus:border-white/50 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-300">Longitude</label>
                          <input
                            type="number"
                            step="0.0001"
                            value={lon}
                            onChange={(e) => setLon(Number(e.target.value))}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-sm text-white focus:border-white/50 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <ScrubField
                          className="w-full"
                          label="Study Radius"
                          suffix="km"
                          value={radiusKm}
                          defaultValue={15}
                          min={2}
                          max={50}
                          step={1}
                          size="md"
                          sensitivity={4}
                          showDelta
                          showFill
                          accent="#fafafa"
                          chipColor="#18181b"
                          onChange={(val) => setRadiusKm(val)}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="mb-1 block text-xs text-zinc-300">Year</label>
                          <GlideSelect
                            ariaLabel="Year filter"
                            options={[
                              { value: '', label: 'All Years' },
                              ...[2021, 2022, 2023, 2024, 2025].map((y) => ({
                                value: String(y),
                                label: String(y),
                              })),
                            ]}
                            value={filterYear !== undefined ? String(filterYear) : ''}
                            onChange={(val) => setFilterYear(val ? Number(val) : undefined)}
                            surfaceColor="#111113"
                            highlightColor="#27272a"
                            accentColor="#fafafa"
                            textColor="#fafafa"
                            size="sm"
                            radius={9}
                            menuWidth={140}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-zinc-300">Season</label>
                          <GlideSelect
                            ariaLabel="Season filter"
                            options={[
                              { value: '', label: 'All' },
                              ...Object.entries(SEASON_LABELS).map(([k, v]) => ({
                                value: k,
                                label: v.split(' ')[0],
                              })),
                            ]}
                            value={filterSeason !== undefined ? String(filterSeason) : ''}
                            onChange={(val) => setFilterSeason(val ? Number(val) : undefined)}
                            surfaceColor="#111113"
                            highlightColor="#27272a"
                            accentColor="#fafafa"
                            textColor="#fafafa"
                            size="sm"
                            radius={9}
                            menuWidth={150}
                            align="right"
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-zinc-950/90 p-3 text-center text-[11px] text-zinc-300">
                        <MapPin className="mr-1 inline h-3.5 w-3.5 text-sky-400" />
                        Click the map to move coordinates or open the sample pin cluster.
                      </div>
                    </Sidebar>
                  ),
                },
              ]}
            />
          </div>

          {/* B. MAP & C. PREDICTION RESULTS */}
          <div className="min-w-0 flex-1 space-y-5">
            {/* Selectable Map Layers — RubberSegment inside MagicBento */}
            <MagicBento
              className="uhi-bento uhi-bento--padded"
              columns={1}
              gap={0}
              radius={18}
              glowColor="#ffffff"
              enableBorderGlow
              enableSpotlight
              spotlightRadius={280}
              clickEffect={false}
              textAutoHide={false}
              intro={false}
              style={{ gridAutoRows: 'auto' }}
              items={[
                {
                  id: 'layer-bar',
                  content: (
                    <div className="flex flex-wrap items-center justify-center gap-3 overflow-x-auto">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                        <LayersIcon className="h-3.5 w-3.5 text-orange-400" />
                        Map Layer
                      </span>
                      <RubberSegment
                        items={availableLayerItems}
                        value={activeLayer}
                        onChange={(val) => setActiveLayer(val as MapLayerType)}
                        trackColor="#18181b"
                        thumbColor="#fafafa"
                        textColor="#fafafa"
                        activeTextColor="#09090b"
                        size="sm"
                        radius={10}
                        inset={3}
                        equalSlots={false}
                        disabled={!datasetReady}
                        aria-label="Map layer selector"
                      />
                    </div>
                  ),
                },
              ]}
            />

            {loadingArea && <LoadingState message="Querying spatial observations & XGBoost predictions..." />}
            {areaError && (
              <div className="rounded-xl border border-red-500/40 bg-zinc-950 p-3 text-center text-xs text-red-300">
                {areaError}
              </div>
            )}

            {/* Map with PinCluster — MagicBento */}
            <MagicBento
              className="uhi-bento uhi-bento--tight"
              columns={1}
              gap={0}
              radius={20}
              glowColor="#96c8ff"
              enableBorderGlow
              enableSpotlight={false}
              clickEffect={false}
              textAutoHide={false}
              intro={false}
              style={{ gridAutoRows: 'auto' }}
              items={[
                {
                  id: 'prediction-map',
                  content: (
                    <MapView
                      bare
                      center={[lat, lon]}
                      zoom={10}
                      points={areaPoints}
                      activeLayer={activeLayer}
                      selectedLocation={{ lat, lon, label: place }}
                      studyRadiusM={radiusKm * 1000}
                      onSelectCoordinates={handleMapClick}
                      heightClass="h-[460px]"
                    />
                  ),
                },
              ]}
            />

            {/* C. PREDICTION RESULTS — MagicBento 3-column grid */}
            <MagicBento
              className="uhi-bento uhi-bento--padded"
              columns={3}
              gap={14}
              radius={18}
              glowColor="#ffffff"
              enableBorderGlow
              enableSpotlight
              spotlightRadius={260}
              clickEffect
              textAutoHide={false}
              intro={false}
              style={{ gridAutoRows: 'auto' }}
              items={kpiBentoItems}
            />
          </div>
        </div>
      </AnimatedContent>

      {/* D. INTERACTIVE CHARTS */}
      {!loadingArea && datasetReady && areaPoints.length === 0 && (
        <AnimatedContent distance={24} duration={0.55}>
          <EmptyState
            title="No Historical Observations in Selected Radius"
            description="Increase the study radius or clear Year/Season filters to inspect dataset samples and model comparisons."
          />
        </AnimatedContent>
      )}
      {areaPoints.length > 0 && (
        <AnimatedContent distance={38} duration={0.7} threshold={0.08}>
          <section className="space-y-4">
            <h3 className="text-center text-lg font-bold text-white">
              <VariableProximity
                label={`Area Analytics & Feature Visualizations (${areaPoints.length} samples)`}
                fromFontVariationSettings="'wght' 550, 'opsz' 16"
                toFontVariationSettings="'wght' 900, 'opsz' 44"
                radius={90}
                falloff="gaussian"
              />
            </h3>
            <MagicBento
              className="uhi-bento uhi-bento--padded"
              columns={2}
              gap={16}
              radius={20}
              glowColor="#ffffff"
              enableBorderGlow
              enableSpotlight
              spotlightRadius={300}
              clickEffect
              textAutoHide={false}
              intro={false}
              style={{ gridAutoRows: 'auto' }}
              items={chartBentoItems}
            />
          </section>
        </AnimatedContent>
      )}

      {/* E. MANUAL PREDICTION (10 FEATURES) — MagicBento */}
      <AnimatedContent distance={36} duration={0.7} threshold={0.08} className="relative z-20">
        <MagicBento
          className="uhi-bento uhi-bento--padded uhi-bento--overflow"
          columns={1}
          gap={0}
          radius={20}
          glowColor="#FFC46B"
          enableBorderGlow
          enableSpotlight
          spotlightRadius={320}
          clickEffect={false}
          textAutoHide={false}
          intro={false}
          style={{ gridAutoRows: 'auto' }}
          items={[
            {
              id: 'manual-prediction',
              content: (
                <section className="space-y-4 p-2">
                  <div className="text-center">
                    <h3 className="text-base font-bold text-white">
                      Manual 10-Feature XGBoost Prediction
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Enter the exact 10 model features to call XGBoost_TamilNadu.pkl. No actual LST is
                      invented for manual inputs.
                    </p>
                  </div>

                  <form
                    ref={manualFormRef}
                    onSubmit={handleManualPredict}
                    className="grid gap-4 sm:grid-cols-2 md:grid-cols-5"
                  >
                    {(['NDVI', 'NDBI', 'NDWI', 'Elevation', 'BuiltUp'] as const).map((field) => (
                      <div key={field}>
                        <label className="block text-xs text-zinc-300">{field}</label>
                        <input
                          type="number"
                          step={field === 'Elevation' ? '1' : '0.01'}
                          value={manualForm[field]}
                          onChange={(e) =>
                            setManualForm((p) => ({ ...p, [field]: Number(e.target.value) }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-sm text-white focus:border-white/50 focus:outline-none"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="mb-1 block text-xs text-zinc-300">DW_Class</label>
                      <GlideSelect
                        ariaLabel="Dynamic World Class"
                        options={Object.entries(DW_CLASS_LABELS).map(([k, v]) => ({
                          value: k,
                          label: v,
                        }))}
                        value={String(manualForm.DW_Class)}
                        onChange={(val) =>
                          setManualForm((p) => ({ ...p, DW_Class: Number(val) }))
                        }
                        surfaceColor="#111113"
                        highlightColor="#27272a"
                        accentColor="#fafafa"
                        textColor="#fafafa"
                        size="md"
                        radius={10}
                        menuWidth={230}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300">Year</label>
                      <input
                        type="number"
                        value={manualForm.Year}
                        onChange={(e) =>
                          setManualForm((p) => ({ ...p, Year: Number(e.target.value) }))
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-sm text-white focus:border-white/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-300">SeasonCode</label>
                      <GlideSelect
                        ariaLabel="SeasonCode"
                        options={Object.entries(SEASON_LABELS).map(([k, v]) => ({
                          value: k,
                          label: v,
                          tag: `S${k}`,
                        }))}
                        value={String(manualForm.SeasonCode)}
                        onChange={(val) =>
                          setManualForm((p) => ({ ...p, SeasonCode: Number(val) }))
                        }
                        surfaceColor="#111113"
                        highlightColor="#27272a"
                        accentColor="#fafafa"
                        textColor="#fafafa"
                        size="md"
                        radius={10}
                        menuWidth={230}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300">Longitude</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={manualForm.Longitude}
                        onChange={(e) =>
                          setManualForm((p) => ({ ...p, Longitude: Number(e.target.value) }))
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-sm text-white focus:border-white/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300">Latitude</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={manualForm.Latitude}
                        onChange={(e) =>
                          setManualForm((p) => ({ ...p, Latitude: Number(e.target.value) }))
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-sm text-white focus:border-white/50 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-5 pt-2 pb-6 sm:col-span-2 md:col-span-5">
                      <GlassIcons
                        items={[
                          {
                            id: 'predict-lst',
                            label: manualLoading ? 'Predicting...' : 'Predict LST',
                            title: 'Predict Land Surface Temperature',
                            disabled: manualLoading || !modelReady,
                            onClick: () => manualFormRef.current?.requestSubmit(),
                            icon: manualLoading ? <Loader2 className="animate-spin" /> : <Cpu />,
                          },
                        ]}
                        size={56}
                        gap={0}
                        columns={1}
                        roundness={0.6}
                        refraction={0.9}
                        bevel={0.6}
                        dispersion={0.6}
                        frost={0.15}
                        shine={0.85}
                        tint="#dfdfdf"
                        tintOpacity={0.06}
                        iconColor="#ffffff"
                        plate="none"
                        hover="press"
                        parallax={1}
                        labels="always"
                        intro={false}
                        theme="dark"
                      />
                      {manualResult && (
                        <div className="rounded-xl border border-orange-500/35 bg-orange-500/10 px-4 py-2 text-sm text-orange-200">
                          <strong>Model Prediction:</strong> {manualResult.predicted_lst_c.toFixed(2)}{' '}
                          °C (LST_C)
                        </div>
                      )}
                      {manualError && <span className="text-xs text-red-400">{manualError}</span>}
                    </div>
                  </form>
                </section>
              ),
            },
          ]}
        />
      </AnimatedContent>

      {/* F. EXPORT — MagicBento */}
      <AnimatedContent distance={28} duration={0.6} threshold={0.05}>
        <MagicBento
          className="uhi-bento uhi-bento--padded"
          columns={1}
          gap={0}
          radius={18}
          glowColor="#ffffff"
          enableBorderGlow
          enableSpotlight
          spotlightRadius={280}
          clickEffect={false}
          textAutoHide={false}
          intro={false}
          style={{ gridAutoRows: 'auto' }}
          items={[
            {
              id: 'prediction-export',
              content: (
                <ExportPanel
                  bare
                  disabled={!manualResult && areaPoints.length === 0}
                  onExportCsv={async () => {
                    if (areaPoints.length > 0) {
                      await exportCsv(
                        areaPoints as unknown as Record<string, unknown>[],
                        'selected_area_lst.csv'
                      );
                    } else if (manualResult) {
                      await exportCsv(
                        [{ ...manualResult.inputs, predicted_lst_c: manualResult.predicted_lst_c }],
                        'manual_prediction_lst.csv'
                      );
                    }
                  }}
                  onExportJson={async () => {
                    await exportJson(
                      {
                        location: { city, place, lat, lon, radius_km: radiusKm },
                        area_stats: areaStats,
                        manual_prediction: manualResult,
                        chart_data: {
                          distributionData,
                          yearTrendData,
                          seasonData,
                          featureAnalysisData,
                        },
                      },
                      'heat_prediction_charts_and_report.json'
                    );
                  }}
                  onExportPdf={async () => {
                    await exportPdf(
                      `Heat Intelligence — Heat Prediction (${place})`,
                      [
                        {
                          heading: 'Area Summary',
                          rows: [
                            { label: 'City / Place', value: `${city} — ${place}` },
                            { label: 'Coordinates & Radius', value: `${lat}, ${lon} (${radiusKm} km)` },
                            { label: 'Sample Count', value: areaStats?.sample_count ?? 0 },
                            {
                              label: 'Actual Mean LST (°C)',
                              value: areaStats?.actual_mean_lst ?? 'Unavailable',
                            },
                            {
                              label: 'Predicted Mean LST (°C)',
                              value: areaStats?.predicted_mean_lst ?? 'Unavailable',
                            },
                          ],
                        },
                        ...(manualResult
                          ? [
                              {
                                heading: 'Manual 10-Feature Prediction',
                                rows: [
                                  {
                                    label: 'Predicted LST (°C)',
                                    value: manualResult.predicted_lst_c,
                                  },
                                  {
                                    label: 'Coordinates',
                                    value: `${manualForm.Latitude}, ${manualForm.Longitude}`,
                                  },
                                ],
                              },
                            ]
                          : []),
                      ],
                      'heat_prediction_report.pdf'
                    );
                  }}
                />
              ),
            },
          ]}
        />
      </AnimatedContent>
    </div>
  );
}
