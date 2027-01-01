import { useMemo, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Delete02Icon } from '@hugeicons/core-free-icons';
import {
  AlertCircle,
  Check,
  Edit3,
  FileBarChart,
  FileJson,
  FileSpreadsheet,
  FileText,
  Layers,
  ListOrdered,
  Loader2,
  Map as MapIcon,
  MapPin,
  Plus,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { ArrowNumberInput } from '../components/ArrowNumberInput';
import { ChartPanel } from '../components/ChartPanel';
import { EmptyState, LoadingState, SetupWarningBanner } from '../components/LoadingState';
import { MapLayerType, MapView } from '../components/MapView';
import { Sidebar } from '../components/Sidebar';
import { TemperatureCard } from '../components/TemperatureCard';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import GlideSelect from '../components/reactbits/GlideSelect';
import MagicBento from '../components/reactbits/MagicBento';
import RubberSegment from '../components/reactbits/RubberSegment';
import ScrubField from '../components/reactbits/ScrubField';
import SpecularButton from '../components/reactbits/SpecularButton';
import SwipeRow from '../components/reactbits/SwipeRow';
import VariableProximity from '../components/reactbits/VariableProximity';
import { simulateCoolingScenario } from '../services/digitalTwinService';
import { exportCsv, exportJson, exportMapHtml, exportPdf } from '../services/exportService';
import {
  DigitalTwinScenarioResponse,
  InterventionEntityType,
  InterventionItem,
  SetupStatus,
  SpatialPoint,
} from '../types';
import { CITY_COORDINATE_PRESETS, SEASON_LABELS } from '../utils/constants';

interface DigitalTwinProps {
  status: SetupStatus | null;
}

const DEFAULT_COSTS: Record<InterventionEntityType, number> = {
  trees: 500,
  park: 1000,
  water: 1500,
};

export function DigitalTwin({ status }: DigitalTwinProps) {
  const [city, setCity] = useState<string>('Chennai');
  const [place, setPlace] = useState<string>('Chennai Metropolitan Area');
  const [lat, setLat] = useState<number>(13.0827);
  const [lon, setLon] = useState<number>(80.2707);
  const [radiusKm, setRadiusKm] = useState<number>(5);
  const [year, setYear] = useState<number | undefined>(2024);
  const [seasonCode, setSeasonCode] = useState<number | undefined>(2);

  const [interventions, setInterventions] = useState<InterventionItem[]>([
    {
      id: 'int-1',
      entity_type: 'trees',
      label: 'Urban Street Tree Canopy',
      tree_count: 1000,
      canopy_area_per_tree_sqm: 25,
      area_sqm: 25000,
      unit_cost_inr: 500,
    },
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const interventionFormRef = useRef<HTMLFormElement>(null);
  const [formEntity, setFormEntity] = useState<InterventionEntityType>('trees');
  const [formLabel, setFormLabel] = useState<string>('New Cooling Intervention');
  const [formTreeCount, setFormTreeCount] = useState<number>(500);
  const [formCanopyPerTree, setFormCanopyPerTree] = useState<number>(25);
  const [formAreaSqm, setFormAreaSqm] = useState<number>(10000);
  const [formUnitCost, setFormUnitCost] = useState<number>(500);

  const [result, setResult] = useState<DigitalTwinScenarioResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mapLayer, setMapLayer] = useState<MapLayerType>('baseline_lst');
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const modelReady = status?.model.loaded ?? false;
  const datasetReady = status?.dataset.loaded ?? false;

  const liveBudget = useMemo(() => {
    let trees = 0;
    let park = 0;
    let water = 0;
    for (const item of interventions) {
      const cost =
        item.entity_type === 'trees'
          ? (item.tree_count || 0) * item.unit_cost_inr
          : item.area_sqm * item.unit_cost_inr;
      if (item.entity_type === 'trees') trees += cost;
      else if (item.entity_type === 'park') park += cost;
      else water += cost;
    }
    return { trees, park, water, total: trees + park + water };
  }, [interventions]);

  const handleCityChange = (cityName: string) => {
    setCity(cityName);
    const preset = CITY_COORDINATE_PRESETS.find((c) => c.name === cityName);
    if (preset) {
      setPlace(`${preset.name} Study Area`);
      setLat(preset.lat);
      setLon(preset.lon);
    }
  };

  const handleEntityTypeChange = (nextType: InterventionEntityType) => {
    setFormEntity(nextType);
    if (!editingId) {
      setFormUnitCost(DEFAULT_COSTS[nextType]);
    }
  };

  const handleSaveIntervention = (e: React.FormEvent) => {
    e.preventDefault();
    const computedArea =
      formEntity === 'trees' ? formTreeCount * formCanopyPerTree : formAreaSqm;
    if (computedArea <= 0) return;

    const item: InterventionItem = {
      id: editingId || `int-${Date.now()}`,
      entity_type: formEntity,
      label: formLabel.trim() || `${formEntity.toUpperCase()} Intervention`,
      tree_count: formEntity === 'trees' ? formTreeCount : undefined,
      canopy_area_per_tree_sqm: formEntity === 'trees' ? formCanopyPerTree : undefined,
      area_sqm: computedArea,
      unit_cost_inr: formUnitCost,
    };

    if (editingId) {
      setInterventions((prev) => prev.map((x) => (x.id === editingId ? item : x)));
      setEditingId(null);
    } else {
      setInterventions((prev) => [...prev, item]);
    }
  };

  const startEdit = (item: InterventionItem) => {
    setEditingId(item.id);
    setFormEntity(item.entity_type);
    setFormLabel(item.label);
    setFormTreeCount(item.tree_count ?? 500);
    setFormCanopyPerTree(item.canopy_area_per_tree_sqm ?? 25);
    setFormAreaSqm(item.area_sqm);
    setFormUnitCost(item.unit_cost_inr);
  };

  const removeIntervention = (id: string) => {
    setInterventions((prev) => prev.filter((x) => x.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleRunSimulation = async () => {
    if (interventions.length === 0) {
      setError('Add at least one cooling intervention before running the simulation.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await simulateCoolingScenario({
        city,
        place,
        latitude: lat,
        longitude: lon,
        radius_km: radiusKm,
        year,
        season_code: seasonCode,
        interventions,
      });
      setResult(res);
      setMapLayer('proposed_lst');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Digital twin simulation failed.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const mapPoints: SpatialPoint[] = useMemo(() => {
    if (!result) return [];
    return result.spatial_points.map((p) => ({
      Latitude: p.Latitude,
      Longitude: p.Longitude,
      LST_C: p.Baseline_LST_C,
      Predicted_LST_C: p.Proposed_LST_C,
      Difference_C: p.Difference_C,
      NDVI: p.NDVI,
      NDBI: p.NDBI,
      NDWI: p.NDWI,
      Elevation: 0,
      DW_Class: 6,
      BuiltUp: 0,
      Year: p.Year,
      SeasonCode: p.SeasonCode,
    }));
  }, [result]);

  const runExport = async (label: string, fn: () => Promise<void>) => {
    setExportError(null);
    setExportSuccess(null);
    try {
      await fn();
      setExportSuccess(`${label} downloaded successfully.`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  return (
    <div className="space-y-8">
      <SetupWarningBanner modelError={status?.model.error} datasetError={status?.dataset.error} />

      <AnimatedContent trigger="mount" distance={32} duration={0.7} ease="power3.out" className="relative z-30">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* A. STUDY AREA + B. INTERVENTION MANAGER — MagicBento */}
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
                  id: 'twin-sidebar',
                  content: (
                    <Sidebar
                      bare
                      title="Study Area & Interventions"
                      subtitle="Sequential counterfactual simulation via XGBoost_TamilNadu.pkl"
                    >
                      <div className="space-y-2.5 border-b border-white/10 pb-4">
                        <div className="text-center text-xs font-semibold uppercase tracking-wider text-zinc-300">
                          A. Study Area
                        </div>
                        <GlideSelect
                          ariaLabel="Study Area City"
                          options={[
                            ...CITY_COORDINATE_PRESETS.map((c) => ({
                              value: c.name,
                              label: c.name,
                              tag: `${c.lat.toFixed(2)}°`,
                            })),
                            { value: 'Custom', label: 'Custom Location', tag: 'Pin' },
                          ]}
                          value={city}
                          onChange={(val) => handleCityChange(val)}
                          surfaceColor="#111113"
                          highlightColor="#27272a"
                          accentColor="#fafafa"
                          textColor="#fafafa"
                          size="md"
                          radius={10}
                          menuWidth={260}
                        />
                        <input
                          type="text"
                          value={place}
                          onChange={(e) => setPlace(e.target.value)}
                          placeholder="Place name"
                          className="w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs text-white focus:border-white/50 focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] text-zinc-400">Latitude</label>
                            <div className="mt-0.5">
                              <ArrowNumberInput
                                step={0.0001}
                                value={lat}
                                onChange={setLat}
                                className="rounded-lg border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-white/50 focus:outline-none"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] text-zinc-400">Longitude</label>
                            <div className="mt-0.5">
                              <ArrowNumberInput
                                step={0.0001}
                                value={lon}
                                onChange={setLon}
                                className="rounded-lg border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-white/50 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                        <ScrubField
                          className="w-full"
                          label="Radius"
                          suffix="km"
                          value={radiusKm}
                          defaultValue={5}
                          min={1}
                          max={30}
                          step={1}
                          size="md"
                          sensitivity={5}
                          showDelta
                          showFill
                          accent="#fafafa"
                          chipColor="#18181b"
                          onChange={(val) => setRadiusKm(val)}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <GlideSelect
                            ariaLabel="Study Area Year"
                            options={[
                              { value: '', label: 'All Years' },
                              ...[2021, 2022, 2023, 2024, 2025].map((y) => ({
                                value: String(y),
                                label: String(y),
                              })),
                            ]}
                            value={year !== undefined ? String(year) : ''}
                            onChange={(val) => setYear(val ? Number(val) : undefined)}
                            surfaceColor="#111113"
                            highlightColor="#27272a"
                            accentColor="#fafafa"
                            textColor="#fafafa"
                            size="sm"
                            radius={9}
                            menuWidth={140}
                          />
                          <GlideSelect
                            ariaLabel="Study Area Season"
                            options={[
                              { value: '', label: 'All Seasons' },
                              ...Object.entries(SEASON_LABELS).map(([k, v]) => ({
                                value: k,
                                label: v.split(' ')[0],
                              })),
                            ]}
                            value={seasonCode !== undefined ? String(seasonCode) : ''}
                            onChange={(val) => setSeasonCode(val ? Number(val) : undefined)}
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

                      <form
                        ref={interventionFormRef}
                        onSubmit={handleSaveIntervention}
                        className="space-y-2.5 border-b border-white/10 pb-4"
                      >
                        <div className="text-center text-xs font-semibold uppercase tracking-wider text-zinc-300">
                          B. {editingId ? 'Edit Intervention' : 'Add Intervention'}
                        </div>
                        <GlideSelect
                          ariaLabel="Intervention Entity Type"
                          options={[
                            { value: 'trees', label: 'Trees (Urban Canopy)', tag: '₹/tree' },
                            { value: 'park', label: 'Parks / Green Spaces', tag: '₹/m²' },
                            { value: 'water', label: 'Water Bodies', tag: '₹/m²' },
                          ]}
                          value={formEntity}
                          onChange={(val) =>
                            handleEntityTypeChange(val as InterventionEntityType)
                          }
                          surfaceColor="#111113"
                          highlightColor="#27272a"
                          accentColor="#fafafa"
                          textColor="#fafafa"
                          size="sm"
                          radius={9}
                          menuWidth={260}
                        />
                        <input
                          type="text"
                          value={formLabel}
                          onChange={(e) => setFormLabel(e.target.value)}
                          placeholder="Intervention label"
                          className="w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs text-white focus:border-white/50 focus:outline-none"
                        />

                        {formEntity === 'trees' ? (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[11px] text-zinc-400">
                                Number of Trees
                              </label>
                              <div className="mt-0.5">
                                <ArrowNumberInput
                                  min={1}
                                  step={10}
                                  value={formTreeCount}
                                  onChange={setFormTreeCount}
                                  className="rounded-lg border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-white/50 focus:outline-none"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] text-zinc-400">
                                Canopy / Tree (m²)
                              </label>
                              <div className="mt-0.5">
                                <ArrowNumberInput
                                  min={1}
                                  step={1}
                                  value={formCanopyPerTree}
                                  onChange={setFormCanopyPerTree}
                                  className="rounded-lg border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-white/50 focus:outline-none"
                                />
                              </div>
                            </div>
                            <div className="col-span-2 text-center text-[11px] text-zinc-300">
                              Total Canopy Area: {(formTreeCount * formCanopyPerTree).toLocaleString()} m²
                            </div>
                          </div>
                        ) : (
                          <div>
                            <label className="block text-[11px] text-zinc-400">
                              Proposed Area (m²)
                            </label>
                            <div className="mt-0.5">
                              <ArrowNumberInput
                                min={10}
                                step={100}
                                value={formAreaSqm}
                                onChange={setFormAreaSqm}
                                className="rounded-lg border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-white/50 focus:outline-none"
                              />
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-[11px] text-zinc-400">
                            Illustrative Cost ({formEntity === 'trees' ? '₹ / tree' : '₹ / m²'})
                          </label>
                          <div className="mt-0.5">
                            <ArrowNumberInput
                              min={0}
                              step={50}
                              value={formUnitCost}
                              onChange={setFormUnitCost}
                              className="rounded-lg border border-white/15 bg-zinc-950 px-2 py-1 text-xs text-white focus:border-white/50 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                          <SpecularButton
                            type="submit"
                            size="sm"
                            radius={12}
                            tint="#ffffff"
                            tintOpacity={0.05}
                            textColor="#f5f5f5"
                            lineColor="#ffffff"
                            baseColor="#525252"
                            intensity={0.95}
                            idleIntensity={0.3}
                          >
                            {editingId ? (
                              <Check className="h-3.5 w-3.5 text-teal-400" />
                            ) : (
                              <Plus className="h-3.5 w-3.5 text-teal-400" />
                            )}
                            <span>{editingId ? 'Update' : 'Add Entry'}</span>
                          </SpecularButton>
                          {editingId && (
                            <SpecularButton
                              size="sm"
                              radius={12}
                              tint="#ffffff"
                              tintOpacity={0.03}
                              textColor="#f5f5f5"
                              lineColor="#ffffff"
                              baseColor="#525252"
                              intensity={0.85}
                              idleIntensity={0.25}
                              onClick={() => setEditingId(null)}
                            >
                              <X className="h-3.5 w-3.5 text-zinc-300" />
                              <span>Cancel</span>
                            </SpecularButton>
                          )}
                        </div>
                      </form>

                      <div className="flex justify-center pt-1">
                        <SpecularButton
                          size="md"
                          radius={14}
                          tint="#ffffff"
                          tintOpacity={0.06}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={1}
                          idleIntensity={0.38}
                          className="w-full"
                          disabled={
                            loading || !modelReady || !datasetReady || interventions.length === 0
                          }
                          onClick={handleRunSimulation}
                        >
                          {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin text-teal-400" />
                          ) : (
                            <Sparkles className="h-4 w-4 text-teal-400" />
                          )}
                          <span>{loading ? 'SIMULATING...' : 'RUN SIMULATION'}</span>
                        </SpecularButton>
                      </div>
                    </Sidebar>
                  ),
                },
              ]}
            />
          </div>

          {/* MAIN CANVAS */}
          <div className="min-w-0 flex-1 space-y-5">
            {/* Active Interventions (SwipeRow!) & C. Budget Calculator */}
            <MagicBento
              className="uhi-bento uhi-bento--padded"
              columns={2}
              gap={16}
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
                  id: 'active-interventions',
                  content: (
                    <div className="space-y-3">
                      <div className="text-center">
                        <div className="text-xs font-semibold uppercase tracking-wider text-white">
                          Active Interventions ({interventions.length})
                        </div>
                        <p className="mt-1 text-[11px] text-zinc-400">
                          Swipe left on any item to edit or delete. Full swipe removes it immediately.
                        </p>
                      </div>
                      <div className="space-y-2">
                        {interventions.length === 0 && (
                          <EmptyState
                            title="No Interventions Added"
                            description="Use the form on the left to add Trees, Parks, or Water Bodies."
                          />
                        )}
                        {interventions.map((item) => (
                          <SwipeRow
                            key={item.id}
                            label={item.label}
                            height={64}
                            radius={14}
                            actionWidth={76}
                            rowColor="#141417"
                            drawerColor="#27272a"
                            actionColor="#e5484d"
                            textColor="#fafafa"
                            direction="left"
                            fullSwipe
                            actions={[
                              {
                                id: 'delete',
                                label: 'Delete',
                                icon: <HugeiconsIcon icon={Delete02Icon} size={18} strokeWidth={2} />,
                              },
                              {
                                id: 'edit',
                                label: 'Edit',
                                icon: <Edit3 className="h-4 w-4" />,
                                color: '#3f3f46',
                              },
                            ]}
                            onAction={(action) => {
                              if (action.id === 'edit') {
                                startEdit(item);
                              }
                            }}
                            onCommit={(action) => {
                              if (action.id === 'delete') {
                                removeIntervention(item.id);
                              }
                            }}
                          >
                            <div className="flex w-full items-center justify-between gap-2 text-left">
                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold text-white">
                                  {item.label}
                                </div>
                                <div className="truncate text-[11px] text-zinc-400">
                                  {item.entity_type.toUpperCase()} · {item.area_sqm.toLocaleString()}{' '}
                                  m²
                                  {item.tree_count
                                    ? ` (${item.tree_count.toLocaleString()} trees)`
                                    : ''}
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={() => startEdit(item)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-zinc-900/80 text-white transition hover:border-white/50 hover:bg-zinc-800"
                                  title="Edit intervention"
                                  aria-label={`Edit ${item.label}`}
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <span
                                  className="select-none text-[11px] text-zinc-500"
                                  aria-hidden="true"
                                >
                                  ‹‹
                                </span>
                              </div>
                            </div>
                          </SwipeRow>
                        ))}
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'budget-calculator',
                  content: (
                    <div className="space-y-3 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white">
                          <Wallet className="h-3.5 w-3.5 text-orange-400" />
                          C. Budget Calculator
                        </div>
                        <span className="text-[10px] text-zinc-400">Illustrative Assumptions</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="rounded-xl border border-white/10 bg-zinc-950 p-2.5">
                          <div className="text-zinc-400">Tree Cost</div>
                          <div className="mt-0.5 font-bold text-white">
                            ₹{liveBudget.trees.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-zinc-950 p-2.5">
                          <div className="text-zinc-400">Park Cost</div>
                          <div className="mt-0.5 font-bold text-white">
                            ₹{liveBudget.park.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-zinc-950 p-2.5">
                          <div className="text-zinc-400">Water-Body Cost</div>
                          <div className="mt-0.5 font-bold text-white">
                            ₹{liveBudget.water.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="rounded-xl border border-white/20 bg-zinc-950 p-2.5">
                          <div className="text-zinc-300">Total Estimated Budget</div>
                          <div className="mt-0.5 font-bold text-white">
                            ₹{liveBudget.total.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        User-configurable illustrative assumptions (defaults: ₹500/tree, ₹1,000/m²
                        park, ₹1,500/m² water); not verified market rates.
                      </p>
                    </div>
                  ),
                },
              ]}
            />

            {loading && (
              <LoadingState message="Running XGBoost Digital Twin scenario simulation..." />
            )}
            {error && (
              <div className="rounded-xl border border-red-500/40 bg-zinc-950 p-4 text-center text-sm text-red-300">
                {error}
              </div>
            )}

            {/* E. BEFORE AND AFTER MAP — RubberSegment switcher */}
            <div className="space-y-3">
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
                    id: 'before-after-bar',
                    content: (
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                          <Layers className="h-4 w-4 text-teal-400" />
                          <span>Before & After Map</span>
                        </div>
                        <RubberSegment
                          items={[
                            { value: 'baseline_lst', label: 'Before: Baseline' },
                            { value: 'proposed_lst', label: 'After: Proposed' },
                            { value: 'difference', label: 'Difference' },
                          ]}
                          value={mapLayer}
                          onChange={(val) => setMapLayer(val as MapLayerType)}
                          trackColor="#18181b"
                          thumbColor="#fafafa"
                          textColor="#fafafa"
                          activeTextColor="#09090b"
                          size="sm"
                          radius={10}
                          inset={3}
                          equalSlots={false}
                          disabled={!result}
                          aria-label="Before and after map layer"
                        />
                      </div>
                    ),
                  },
                ]}
              />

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
                    id: 'twin-map',
                    content: (
                      <MapView
                        bare
                        center={[lat, lon]}
                        zoom={11}
                        points={mapPoints}
                        activeLayer={mapLayer}
                        selectedLocation={{ lat, lon, label: `${place} (${radiusKm} km)` }}
                        studyRadiusM={radiusKm * 1000}
                        onSelectCoordinates={(newLat, newLon) => {
                          setCity('Custom');
                          setPlace(`Custom (${newLat.toFixed(3)}, ${newLon.toFixed(3)})`);
                          setLat(newLat);
                          setLon(newLon);
                        }}
                        heightClass="h-[420px]"
                      />
                    ),
                  },
                ]}
              />

              <div className="text-center text-[11px] text-zinc-400">
                <MapPin className="mr-1 inline h-3.5 w-3.5 text-sky-400" />
                Click the map to move the study centre or expand the top-right pin cluster to inspect
                sample temperatures.
              </div>
            </div>
          </div>
        </div>
      </AnimatedContent>

      {/* F. RESULTS */}
      {result && (
        <AnimatedContent distance={38} duration={0.75} threshold={0.08}>
          <section className="space-y-5">
            <div className="flex flex-col items-center gap-2 text-center">
              <h3 className="text-lg font-bold text-white">
                <VariableProximity
                  label="Simulation Results"
                  fromFontVariationSettings="'wght' 550, 'opsz' 16"
                  toFontVariationSettings="'wght' 950, 'opsz' 44"
                  radius={90}
                  falloff="gaussian"
                />
              </h3>
              <span className="rounded-full border border-white/15 bg-zinc-950 px-3 py-0.5 text-xs font-medium text-zinc-200">
                {result.impact_label}
              </span>
            </div>

            {result.ood_warnings.length > 0 && (
              <div className="rounded-xl border border-white/15 bg-zinc-950 p-3 text-center text-xs text-zinc-200">
                <div className="flex items-center justify-center gap-1.5 font-semibold text-white">
                  <AlertCircle className="h-4 w-4" />
                  Out-of-Distribution / Coverage Warnings
                </div>
                <ul className="mt-1 space-y-0.5">
                  {result.ood_warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <MagicBento
              className="uhi-bento uhi-bento--padded"
              columns={4}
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
              items={[
                {
                  id: 'baseline-lst',
                  content: (
                    <TemperatureCard
                      bare
                      title="Baseline Mean LST"
                      value={result.baseline_mean_lst_c.toFixed(2)}
                      category="Model Prediction"
                      accent="amber"
                      subtitle={`${result.analysed_sample_count} analysed samples`}
                    />
                  ),
                },
                {
                  id: 'proposed-lst',
                  content: (
                    <TemperatureCard
                      bare
                      title="Proposed Mean LST"
                      value={result.proposed_mean_lst_c.toFixed(2)}
                      category="Digital Twin Scenario Estimate"
                      accent="emerald"
                      subtitle={result.impact_label}
                    />
                  ),
                },
                {
                  id: 'mean-delta',
                  content: (
                    <TemperatureCard
                      bare
                      title="Mean Estimated LST Change"
                      value={`${result.mean_estimated_lst_change_c > 0 ? '+' : ''}${result.mean_estimated_lst_change_c.toFixed(2)}`}
                      category="Digital Twin Scenario Estimate"
                      accent="sky"
                      subtitle={`Median: ${result.median_estimated_lst_change_c.toFixed(2)} °C | Max: ${result.max_estimated_lst_change_c.toFixed(2)} °C`}
                    />
                  ),
                },
                {
                  id: 'area-budget',
                  content: (
                    <TemperatureCard
                      bare
                      title="Intervention Area & Budget"
                      value={`${(result.total_intervention_area_sqm / 10000).toFixed(2)} ha`}
                      unit=""
                      category="Digital Twin Scenario Estimate"
                      accent="rose"
                      subtitle={`₹${result.budget.total_budget_inr.toLocaleString('en-IN')} · ${result.intervention_sample_count} samples`}
                    />
                  ),
                },
              ]}
            />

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
              items={[
                {
                  id: 'step-chart',
                  content: (
                    <ChartPanel
                      bare
                      title="Sequential Intervention Step Impact"
                      subtitle={result.impact_label}
                      data={result.intervention_log.map((l) => ({
                        step: `Step ${l.step}: ${l.label}`,
                        mean_lst: l.step_mean_lst_c,
                      }))}
                      xKey="step"
                      bars={[{ dataKey: 'mean_lst', name: 'Step Mean LST (°C)', color: '#2dd4bf' }]}
                    />
                  ),
                },
                {
                  id: 'execution-log',
                  content: (
                    <div className="space-y-2 text-center text-xs">
                      <div className="text-sm font-semibold text-white">
                        Intervention Execution Log
                      </div>
                      <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1 text-left">
                        {result.intervention_log.map((l) => (
                          <div
                            key={l.step}
                            className="rounded-lg border border-white/10 bg-zinc-950 p-2.5 text-zinc-300"
                          >
                            <div className="font-medium text-white">
                              {l.step}. {l.label} ({l.entity_type})
                            </div>
                            <div className="text-[11px] text-zinc-400">
                              Area: {l.area_sqm.toLocaleString()} m² · Step Mean LST:{' '}
                              {l.step_mean_lst_c.toFixed(2)} °C · Delta:{' '}
                              {l.cumulative_delta_lst_c.toFixed(2)} °C · Cost: ₹
                              {l.estimated_cost_inr.toLocaleString('en-IN')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            <MagicBento
              className="uhi-bento uhi-bento--padded"
              columns={1}
              gap={0}
              radius={18}
              glowColor="#FFC46B"
              enableBorderGlow
              enableSpotlight
              spotlightRadius={280}
              clickEffect={false}
              textAutoHide={false}
              intro={false}
              style={{ gridAutoRows: 'auto' }}
              items={[
                {
                  id: 'twin-exports',
                  content: (
                    <div className="space-y-3 text-center">
                      <div className="text-sm font-semibold text-white">
                        G. Export Digital Twin Outputs
                      </div>
                      <div className="flex flex-wrap justify-center gap-3 pt-1">
                        <SpecularButton
                          size="sm"
                          radius={12}
                          tint="#ffffff"
                          tintOpacity={0.04}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={0.9}
                          idleIntensity={0.3}
                          onClick={() =>
                            void runExport('CSV spatial predictions', () =>
                              exportCsv(
                                result.spatial_points as unknown as Record<string, unknown>[],
                                'digital_twin_spatial_predictions.csv'
                              )
                            )
                          }
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5 text-teal-400" />
                          <span>Spatial CSV</span>
                        </SpecularButton>
                        <SpecularButton
                          size="sm"
                          radius={12}
                          tint="#ffffff"
                          tintOpacity={0.04}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={0.9}
                          idleIntensity={0.3}
                          onClick={() =>
                            void runExport('CSV intervention log', () =>
                              exportCsv(
                                result.intervention_log as unknown as Record<string, unknown>[],
                                'digital_twin_intervention_log.csv'
                              )
                            )
                          }
                        >
                          <ListOrdered className="h-3.5 w-3.5 text-teal-400" />
                          <span>Log CSV</span>
                        </SpecularButton>
                        <SpecularButton
                          size="sm"
                          radius={12}
                          tint="#ffffff"
                          tintOpacity={0.04}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={0.9}
                          idleIntensity={0.3}
                          onClick={() =>
                            void runExport('CSV summary report', () =>
                              exportCsv(
                                [
                                  {
                                    scenario_id: result.scenario_id,
                                    city: result.city,
                                    place: result.place,
                                    baseline_mean_lst_c: result.baseline_mean_lst_c,
                                    proposed_mean_lst_c: result.proposed_mean_lst_c,
                                    mean_change_c: result.mean_estimated_lst_change_c,
                                    median_change_c: result.median_estimated_lst_change_c,
                                    max_change_c: result.max_estimated_lst_change_c,
                                    total_budget_inr: result.budget.total_budget_inr,
                                  },
                                ],
                                'digital_twin_summary_report.csv'
                              )
                            )
                          }
                        >
                          <FileBarChart className="h-3.5 w-3.5 text-teal-400" />
                          <span>Report CSV</span>
                        </SpecularButton>
                        <SpecularButton
                          size="sm"
                          radius={12}
                          tint="#ffffff"
                          tintOpacity={0.04}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={0.9}
                          idleIntensity={0.3}
                          onClick={() =>
                            void runExport('JSON scenario', () =>
                              exportJson(
                                result as unknown as Record<string, unknown>,
                                'digital_twin_scenario.json'
                              )
                            )
                          }
                        >
                          <FileJson className="h-3.5 w-3.5 text-sky-400" />
                          <span>JSON Scenario</span>
                        </SpecularButton>
                        <SpecularButton
                          size="sm"
                          radius={12}
                          tint="#ffffff"
                          tintOpacity={0.04}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={0.9}
                          idleIntensity={0.3}
                          onClick={() =>
                            void runExport('PDF report', () =>
                              exportPdf(
                                `Digital Twin Cooling Report — ${result.place}`,
                                [
                                  {
                                    heading: 'Model-Estimated Scenario Impact',
                                    rows: [
                                      {
                                        label: 'Baseline Mean LST (°C)',
                                        value: result.baseline_mean_lst_c,
                                      },
                                      {
                                        label: 'Proposed Mean LST (°C)',
                                        value: result.proposed_mean_lst_c,
                                      },
                                      {
                                        label: 'Mean Estimated Change (°C)',
                                        value: result.mean_estimated_lst_change_c,
                                      },
                                      {
                                        label: 'Median Estimated Change (°C)',
                                        value: result.median_estimated_lst_change_c,
                                      },
                                      {
                                        label: 'Max Estimated Change (°C)',
                                        value: result.max_estimated_lst_change_c,
                                      },
                                      {
                                        label: 'Analysed Samples',
                                        value: result.analysed_sample_count,
                                      },
                                    ],
                                  },
                                  {
                                    heading: 'Illustrative Budget (INR)',
                                    rows: [
                                      {
                                        label: 'Trees Cost (INR)',
                                        value: result.budget.trees_cost_inr,
                                      },
                                      {
                                        label: 'Park Cost (INR)',
                                        value: result.budget.park_cost_inr,
                                      },
                                      {
                                        label: 'Water Cost (INR)',
                                        value: result.budget.water_cost_inr,
                                      },
                                      {
                                        label: 'Total Budget (INR)',
                                        value: result.budget.total_budget_inr,
                                      },
                                    ],
                                  },
                                ],
                                'digital_twin_report.pdf'
                              )
                            )
                          }
                        >
                          <FileText className="h-3.5 w-3.5 text-red-400" />
                          <span>PDF Report</span>
                        </SpecularButton>
                        <SpecularButton
                          size="sm"
                          radius={12}
                          tint="#ffffff"
                          tintOpacity={0.04}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={0.9}
                          idleIntensity={0.3}
                          onClick={() =>
                            void runExport('Interactive HTML map', () =>
                              exportMapHtml(
                                result.latitude,
                                result.longitude,
                                result.radius_km * 1000,
                                mapPoints,
                                'digital_twin_interactive_map.html'
                              )
                            )
                          }
                        >
                          <MapIcon className="h-3.5 w-3.5 text-orange-400" />
                          <span>HTML Map</span>
                        </SpecularButton>
                      </div>
                      {exportSuccess && <p className="text-xs text-teal-400">{exportSuccess}</p>}
                      {exportError && <p className="text-xs text-red-400">{exportError}</p>}
                    </div>
                  ),
                },
              ]}
            />
          </section>
        </AnimatedContent>
      )}
    </div>
  );
}
