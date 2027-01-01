import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import { Navbar } from './components/Navbar';
import GlassIcons from './components/reactbits/GlassIcons';
import SideRays from './components/reactbits/SideRays';
import { useSetupStatus } from './hooks/useSetupStatus';
import { About } from './pages/About';
import { DigitalTwin } from './pages/DigitalTwin';
import { Home } from './pages/Home';
import { Prediction } from './pages/Prediction';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="mt-8 border-t border-white/10 bg-black/70 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-4 py-5 text-center text-xs text-zinc-400 sm:px-6">
        <span>© 2027 - Mrityunjay . All Rights Reserved. Crafted with love &amp; code.</span>
        <GlassIcons
          items={[
            {
              id: 'about-info',
              label: 'About',
              title: 'About the project',
              onClick: () => navigate('/about'),
              icon: <Info className="h-4 w-4" />,
            },
          ]}
          size={36}
          gap={0}
          columns={1}
          roundness={0.6}
          refraction={0.9}
          bevel={0.6}
          dispersion={0.6}
          frost={0.15}
          shine={0.85}
          tint="#dfdfdf"
          tintOpacity={0.06}
          iconColor="#ffffff"
          plate="none"
          hover="press"
          parallax={1}
          labels="hover"
          intro={false}
          theme="dark"
        />
      </div>
    </footer>
  );
}

export function App() {
  const { status, error } = useSetupStatus();

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="relative flex min-h-screen flex-col bg-black text-white">
        {/* Ambient WebGL SideRays background */}
        <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
          <SideRays
            rayColor1="#FFC46B"
            rayColor2="#96c8ff"
            origin="top-right"
            speed={1.6}
            intensity={1}
            spread={3.15}
            density={1}
            followMouse={true}
            blend={0.48}
            saturation={0.6}
            mouseInfluence={0.73}
            lightMode={false}
            opacity={0.55}
          />
        </div>

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar />

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
            {error && (
              <div className="mb-6 rounded-2xl border border-red-500/40 bg-zinc-950/90 p-4 text-center text-sm text-red-200">
                Backend API unreachable: {error}. Start FastAPI on port 8000 (`python -m uvicorn main:app --reload --port 8000`).
              </div>
            )}

            <Routes>
              <Route path="/" element={<Home status={status} />} />
              <Route path="/prediction" element={<Prediction status={status} />} />
              <Route path="/digital-twin" element={<DigitalTwin status={status} />} />
              <Route path="/about" element={<About status={status} />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
