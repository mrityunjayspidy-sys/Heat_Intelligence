import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import MagicBento from './reactbits/MagicBento';

interface ChartPanelProps {
  title: string;
  subtitle?: string;
  data: Record<string, string | number>[];
  xKey: string;
  bars: { dataKey: string; name: string; color: string }[];
  yLabel?: string;
  bare?: boolean;
}

export function ChartPanel({
  title,
  subtitle,
  data,
  xKey,
  bars,
  yLabel = 'LST (°C)',
  bare = false,
}: ChartPanelProps) {
  const inner = (
    <div className="w-full">
      <div className="mb-3 text-center">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {subtitle && <p className="text-xs text-zinc-400">{subtitle}</p>}
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey={xKey} stroke="#a1a1aa" fontSize={12} />
            <YAxis
              stroke="#a1a1aa"
              fontSize={12}
              label={{ value: yLabel, angle: -90, position: 'insideLeft', fill: '#a1a1aa', fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255, 255, 255, 0.06)' }}
              contentStyle={{
                backgroundColor: '#09090b',
                borderColor: '#3f3f46',
                borderRadius: '0.75rem',
                color: '#ffffff',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {bars.map((b) => (
              <Bar key={b.dataKey} dataKey={b.dataKey} name={b.name} fill={b.color} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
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
      glowColor="#38bdf8"
      enableBorderGlow
      enableSpotlight
      spotlightRadius={300}
      clickEffect={false}
      textAutoHide={false}
      intro={false}
      style={{ gridAutoRows: 'auto' }}
      items={[{ id: title, content: inner }]}
    />
  );
}
