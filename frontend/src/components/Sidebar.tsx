import { ReactNode } from 'react';
import MagicBento from './reactbits/MagicBento';

interface SidebarProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  bare?: boolean;
}

export function Sidebar({ title, subtitle, children, bare = false }: SidebarProps) {
  const inner = (
    <aside className="w-full">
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
      <MagicBento
        className="uhi-bento uhi-bento--padded uhi-bento--overflow"
        columns={1}
        gap={0}
        radius={20}
        glowColor="#2dd4bf"
        enableBorderGlow
        enableSpotlight
        spotlightRadius={300}
        clickEffect={false}
        textAutoHide={false}
        intro={false}
        style={{ gridAutoRows: 'auto' }}
        items={[{ id: title, content: inner }]}
      />
    </div>
  );
}
