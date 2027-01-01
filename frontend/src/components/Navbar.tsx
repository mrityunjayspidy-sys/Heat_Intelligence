import { Home, Cpu, Layers } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import GlassIcons from './reactbits/GlassIcons';
import RubberSegment from './reactbits/RubberSegment';

const NAV_ITEMS = [
  { value: '/', label: 'Home', icon: <Home className="h-3.5 w-3.5" /> },
  { value: '/prediction', label: 'Heat Prediction', icon: <Cpu className="h-3.5 w-3.5" /> },
  { value: '/digital-twin', label: 'Digital Twin', icon: <Layers className="h-3.5 w-3.5" /> },
];

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = NAV_ITEMS.some((i) => i.value === location.pathname)
    ? location.pathname
    : '/';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="rounded-[13px] bg-black ring-1 ring-white/20">
            <GlassIcons
              items={[
                {
                  id: 'brand-hi',
                  label: 'Heat Intelligence Home',
                  title: 'Heat Intelligence — Home',
                  onClick: () => navigate('/'),
                  icon: (
                    <span className="text-[15px] font-extrabold leading-none tracking-tight text-white">
                      HI
                    </span>
                  ),
                },
              ]}
              size={44}
              gap={0}
              columns={1}
              roundness={0.55}
              refraction={0.9}
              bevel={0.6}
              dispersion={0.5}
              frost={0.15}
              shine={0.85}
              tint="#000000"
              tintOpacity={0.92}
              iconColor="#ffffff"
              plate="none"
              hover="press"
              parallax={1}
              labels="none"
              intro={false}
              theme="dark"
            />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
              Heat Intelligence
            </h1>
            <p className="text-xs text-zinc-400">
              Predicting Urban Heat. Simulating Cooler Cities. · Tamil Nadu
            </p>
          </div>
        </div>

        <nav aria-label="Primary Navigation">
          <RubberSegment
            items={NAV_ITEMS}
            value={currentPath}
            onChange={(val) => navigate(val)}
            trackColor="#18181b"
            thumbColor="#fafafa"
            textColor="#fafafa"
            activeTextColor="#09090b"
            size="md"
            radius={13}
            inset={4}
            equalSlots={false}
            stretch={100}
            squash={3}
            glide={75}
            draggable
            aria-label="Page navigation"
          />
        </nav>
      </div>
    </header>
  );
}
