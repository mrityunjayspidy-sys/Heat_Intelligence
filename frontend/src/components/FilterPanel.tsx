import { ArrowNumberInput } from './ArrowNumberInput';
import GlideSelect from './reactbits/GlideSelect';
import { SEASON_LABELS } from '../utils/constants';

interface FilterPanelProps {
  years: number[];
  selectedYear?: number;
  selectedSeason?: number;
  minLst?: number;
  onYearChange: (year?: number) => void;
  onSeasonChange: (season?: number) => void;
  onMinLstChange: (val?: number) => void;
}

export function FilterPanel({
  years,
  selectedYear,
  selectedSeason,
  minLst,
  onYearChange,
  onSeasonChange,
  onMinLstChange,
}: FilterPanelProps) {
  const yearOptions = [
    { value: '', label: 'All Years' },
    ...years.map((y) => ({ value: String(y), label: String(y) })),
  ];

  const seasonOptions = [
    { value: '', label: 'All Seasons' },
    ...Object.entries(SEASON_LABELS).map(([code, label]) => ({
      value: code,
      label,
    })),
  ];

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-300">Observation Year</label>
        <GlideSelect
          ariaLabel="Observation Year"
          options={yearOptions}
          value={selectedYear !== undefined ? String(selectedYear) : ''}
          onChange={(val) => onYearChange(val ? Number(val) : undefined)}
          surfaceColor="#111113"
          highlightColor="#27272a"
          accentColor="#fafafa"
          textColor="#fafafa"
          size="md"
          radius={10}
          menuWidth={220}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-300">Season</label>
        <GlideSelect
          ariaLabel="Season"
          options={seasonOptions}
          value={selectedSeason !== undefined ? String(selectedSeason) : ''}
          onChange={(val) => onSeasonChange(val ? Number(val) : undefined)}
          surfaceColor="#111113"
          highlightColor="#27272a"
          accentColor="#fafafa"
          textColor="#fafafa"
          size="md"
          radius={10}
          menuWidth={240}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-300">
          Minimum LST (°C) {minLst !== undefined ? `— ${minLst}°C` : ''}
        </label>
        <div className="mt-1">
          <ArrowNumberInput
            step={0.5}
            placeholder="e.g. 35"
            value={minLst ?? ''}
            onChange={(n) => onMinLstChange(n)}
            onRawChange={(raw) => {
              if (raw === '') onMinLstChange(undefined);
            }}
            className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-white/50 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
