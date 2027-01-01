import { Thermometer } from 'lucide-react';
import BorderGlow from './reactbits/BorderGlow';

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

const GLOW_MAP = {
  amber: { glowColor: '28 92 60', colors: ['#f97316', '#fbbf24', '#ef4444'] },
  sky: { glowColor: '199 89 58', colors: ['#38bdf8', '#2dd4bf', '#60a5fa'] },
  emerald: { glowColor: '170 76 50', colors: ['#2dd4bf', '#10b981', '#38bdf8'] },
  rose: { glowColor: '355 82 60', colors: ['#ef4444', '#f97316', '#fb7185'] },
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
    <div
      className={`${
        bare ? 'flex h-full flex-col items-center justify-center' : 'flex h-full flex-col items-center justify-center p-5'
      } text-center`}
    >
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

  const palette = GLOW_MAP[accent];
  return (
    <BorderGlow
      className="h-full"
      backgroundColor="#0d0d10"
      borderRadius={16}
      glowRadius={26}
      glowIntensity={0.85}
      edgeSensitivity={25}
      fillOpacity={0.3}
      glowColor={palette.glowColor}
      colors={palette.colors}
    >
      {inner}
    </BorderGlow>
  );
}
