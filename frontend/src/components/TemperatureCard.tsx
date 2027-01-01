import { Thermometer } from 'lucide-react';
import MagicBento from './reactbits/MagicBento';

interface TemperatureCardProps {
  title: string;
  value: string | number;
  unit?: string;
  category:
    | 'Historical Dataset Observation'
    | 'Model Prediction'
    | 'Digital Twin Scenario Estimate'
    | 'Recorded Model Metric';
  subtitle?: string;
  accent?: 'amber' | 'sky' | 'emerald' | 'rose';
  bare?: boolean;
}

const ACCENT_MAP = {
  amber: 'border-orange-500/35 bg-orange-500/10 text-orange-300',
  sky: 'border-sky-500/35 bg-sky-500/10 text-sky-300',
  emerald: 'border-teal-500/35 bg-teal-500/10 text-teal-300',
  rose: 'border-red-500/35 bg-red-500/10 text-red-300',
};

const GLOW_HEX = {
  amber: '#f97316',
  sky: '#38bdf8',
  emerald: '#2dd4bf',
  rose: '#ef4444',
};

export function TemperatureCard({
  title,
  value,
  unit = '°C',
  category,
  subtitle,
  accent = 'amber',
  bare = false,
}: TemperatureCardProps) {
  const inner = (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="flex items-center justify-center gap-1.5">
        <span
          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${ACCENT_MAP[accent]}`}
        >
          {category}
        </span>
        <Thermometer className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
      </div>
      <div className="mt-3 text-xs font-medium text-zinc-300">{title}</div>
      <div className="mt-1 flex items-baseline justify-center gap-1.5">
        <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
        {unit && <span className="text-sm font-medium text-zinc-400">{unit}</span>}
      </div>
      {subtitle && <p className="mt-2 text-xs text-zinc-400">{subtitle}</p>}
    </div>
  );

  if (bare) {
    return inner;
  }

  return (
    <MagicBento
      className="uhi-bento uhi-bento--padded h-full"
      columns={1}
      gap={0}
      radius={20}
      glowColor={GLOW_HEX[accent]}
      enableBorderGlow
      enableSpotlight
      spotlightRadius={280}
      clickEffect={false}
      textAutoHide={false}
      intro={false}
      style={{ gridAutoRows: 'auto' }}
      items={[{ id: title, content: inner }]}
    />
  );
}
