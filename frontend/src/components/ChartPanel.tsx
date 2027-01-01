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
import BorderGlow from './reactbits/BorderGlow';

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
    <div className={bare ? 'w-full' : 'p-4'}>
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
    <BorderGlow
      className="h-full"
      backgroundColor="#0d0d10"
      borderRadius={16}
      glowRadius={28}
      glowIntensity={0.8}
      edgeSensitivity={25}
      fillOpacity={0.28}
      glowColor="195 85 55"
      colors={['#38bdf8', '#2dd4bf', '#f97316']}
    >
      {inner}
    </BorderGlow>
  );
}
