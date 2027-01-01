import { ReactNode } from 'react';
import BorderGlow from './reactbits/BorderGlow';

interface SidebarProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  bare?: boolean;
}

export function Sidebar({ title, subtitle, children, bare = false }: SidebarProps) {
  const inner = (
    <aside className={bare ? 'w-full' : 'w-full p-4'}>
      <div className="mb-4 border-b border-white/10 pb-3 text-center">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-white">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-zinc-400">{subtitle}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </aside>
  );

  if (bare) {
    return inner;
  }

  return (
    <div className="w-full lg:w-80 lg:shrink-0">
      <BorderGlow
        backgroundColor="#0d0d10"
        borderRadius={16}
        glowRadius={28}
        glowIntensity={0.8}
        edgeSensitivity={25}
        fillOpacity={0.28}
        glowColor="180 75 55"
        colors={['#2dd4bf', '#38bdf8', '#f97316']}
      >
        {inner}
      </BorderGlow>
    </div>
  );
}
