import { useEffect, useState } from 'react';
import { Home, Cpu, Layers } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import RubberSegment from './reactbits/RubberSegment';

const NAV_ITEMS = [
  { value: '/', label: 'Home', icon: <Home className="h-3.5 w-3.5" /> },
  { value: '/prediction', label: 'Heat Prediction', icon: <Cpu className="h-3.5 w-3.5" /> },
  { value: '/digital-twin', label: 'Digital Twin', icon: <Layers className="h-3.5 w-3.5" /> },
];

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentPath = NAV_ITEMS.some((i) => i.value === location.pathname)
    ? location.pathname
    : '/';

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-black/55 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            aria-label="Heat Intelligence Home"
            title="Heat Intelligence"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-white bg-black text-base font-black leading-none tracking-tight text-white"
          >
            HI
          </Link>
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
