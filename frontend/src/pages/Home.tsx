import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Globe,
  Info,
  Layers,
  MapPin,
  Thermometer,
} from 'lucide-react';
import { SetupWarningBanner } from '../components/LoadingState';
import { MapView } from '../components/MapView';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import BorderGlow from '../components/reactbits/BorderGlow';
import VariableProximity from '../components/reactbits/VariableProximity';
import { SetupStatus } from '../types';
import { CITY_COORDINATE_PRESETS, TAMIL_NADU_CENTER } from '../utils/constants';

interface HomeProps {
  status: SetupStatus | null;
}

export function Home({ status }: HomeProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-12">
      <SetupWarningBanner modelError={status?.model.error} datasetError={status?.dataset.error} />

      {/* A. HERO — pure black theme, centered focus text */}
      <AnimatedContent trigger="mount" distance={36} duration={0.75} ease="power3.out">
        <div ref={heroRef}>
          <BorderGlow
            backgroundColor="#0a0a0c"
            borderRadius={26}
            glowRadius={28}
            glowIntensity={0.45}
            edgeSensitivity={40}
            fillOpacity={0.14}
            animated={false}
            glowColor="38 92 62"
            colors={['#FFC46B', '#96c8ff', '#f97316']}
          >
            <section className="relative flex flex-col items-center justify-center p-10 text-center sm:p-14 lg:p-16">
              <div className="mx-auto flex max-w-3xl flex-col items-center space-y-5">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                  Understanding Urban Heat. Designing Cooler Cities
                </h2>

                <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                  <VariableProximity
                    label="Satellite-driven LST prediction and cooling scenario simulation across Tamil Nadu."
                    fromFontVariationSettings="'wght' 350, 'opsz' 14"
                    toFontVariationSettings="'wght' 850, 'opsz' 40"
                    containerRef={heroRef}
                    radius={110}
                    falloff="gaussian"
                    fromColor="#d4d4d8"
                    toColor="#ffffff"
                  />
                </p>

                <div className="flex items-center justify-center gap-2 text-xs text-amber-300">
                  <Info className="h-4 w-4 shrink-0" />
                  <VariableProximity
                    label="Radiometric Land Surface Temperature (LST, °C) — not air temperature."
                    fromFontVariationSettings="'wght' 400, 'opsz' 10"
                    toFontVariationSettings="'wght' 800, 'opsz' 24"
                    containerRef={heroRef}
                    radius={90}
                    falloff="linear"
                  />
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    to="/prediction"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-lg transition hover:bg-zinc-200"
                  >
                    <VariableProximity
                      label="Explore Prediction"
                      fromFontVariationSettings="'wght' 550, 'opsz' 14"
                      toFontVariationSettings="'wght' 900, 'opsz' 28"
                      containerRef={heroRef}
                      radius={75}
                      falloff="linear"
                    />
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/digital-twin"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-zinc-900/90 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
                  >
                    <VariableProximity
                      label="Launch Digital Twin"
                      fromFontVariationSettings="'wght' 550, 'opsz' 14"
                      toFontVariationSettings="'wght' 900, 'opsz' 28"
                      containerRef={heroRef}
                      radius={75}
                      falloff="linear"
                    />
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </section>
          </BorderGlow>
        </div>
      </AnimatedContent>

      {/* E. APPLICATION MODULES */}
      <section className="space-y-5">
        <AnimatedContent distance={30} duration={0.65} threshold={0.1} className="text-center">
          <h3 className="text-xl font-bold text-white">
            <VariableProximity
              label="Application Modules"
              fromFontVariationSettings="'wght' 550, 'opsz' 16"
              toFontVariationSettings="'wght' 950, 'opsz' 48"
              radius={90}
              falloff="gaussian"
            />
          </h3>
        </AnimatedContent>
        <AnimatedContent
          className="grid gap-4 md:grid-cols-3"
          distance={45}
          duration={0.7}
          stagger={0.08}
          threshold={0.1}
        >
          <BorderGlow
            className="h-full"
            backgroundColor="#0d0d10"
            borderRadius={16}
            glowRadius={28}
            glowIntensity={0.9}
            fillOpacity={0.34}
            glowColor="28 92 60"
            colors={['#f97316', '#ef4444', '#fbbf24']}
          >
            <Link
              to="/prediction"
              className="group flex h-full flex-col items-center justify-center p-6 text-center"
            >
              <Thermometer className="h-5 w-5 text-orange-400" />
              <h4 className="mt-3 text-base font-semibold text-white group-hover:text-orange-300">
                Heat Prediction
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                Compare historical LST observations with XGBoost predictions, or run manual 10-feature
                inference.
              </p>
            </Link>
          </BorderGlow>
          <BorderGlow
            className="h-full"
            backgroundColor="#0d0d10"
            borderRadius={16}
            glowRadius={28}
            glowIntensity={0.9}
            fillOpacity={0.34}
            glowColor="195 85 55"
            colors={['#38bdf8', '#2dd4bf', '#60a5fa']}
          >
            <Link
              to="/prediction"
              className="group flex h-full flex-col items-center justify-center p-6 text-center"
            >
              <Globe className="h-5 w-5 text-sky-400" />
              <h4 className="mt-3 text-base font-semibold text-white group-hover:text-sky-300">
                Spatial Analysis
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                Inspect study-radius observations across Actual LST, Predicted LST, Difference, NDVI, NDBI,
                NDWI, and Land Cover.
              </p>
            </Link>
          </BorderGlow>
          <BorderGlow
            className="h-full"
            backgroundColor="#0d0d10"
            borderRadius={16}
            glowRadius={28}
            glowIntensity={0.9}
            fillOpacity={0.34}
            glowColor="170 76 50"
            colors={['#2dd4bf', '#10b981', '#38bdf8']}
          >
            <Link
              to="/digital-twin"
              className="group flex h-full flex-col items-center justify-center p-6 text-center"
            >
              <Layers className="h-5 w-5 text-teal-400" />
              <h4 className="mt-3 text-base font-semibold text-white group-hover:text-teal-300">
                Digital Twin Simulation
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                Simulate trees, parks, and water bodies with live budgets, before/after maps, and full exports.
              </p>
            </Link>
          </BorderGlow>
        </AnimatedContent>
      </section>

      {/* F. STUDY AREA */}
      <section className="space-y-5">
        <AnimatedContent distance={30} duration={0.65} threshold={0.1} className="text-center">
          <h3 className="text-xl font-bold text-white">
            <VariableProximity
              label="Study Area — Tamil Nadu, India"
              fromFontVariationSettings="'wght' 550, 'opsz' 16"
              toFontVariationSettings="'wght' 950, 'opsz' 48"
              radius={90}
              falloff="gaussian"
            />
          </h3>
        </AnimatedContent>
        <AnimatedContent distance={40} duration={0.75} threshold={0.1}>
          <div className="grid gap-6 lg:grid-cols-3">
            <BorderGlow
              className="h-full"
              backgroundColor="#0d0d10"
              borderRadius={16}
              glowRadius={26}
              glowIntensity={0.85}
              fillOpacity={0.28}
              glowColor="180 75 55"
              colors={['#2dd4bf', '#38bdf8', '#f97316']}
            >
              <div className="flex h-full flex-col items-center justify-center space-y-3 p-5 text-center">
                <p className="text-xs leading-relaxed text-zinc-300">
                  Four seasonal windows (Winter, Pre-Monsoon, SW Monsoon, NE Monsoon) from 2021 to 2025 across
                  major cities:
                </p>
                <div className="grid w-full grid-cols-2 gap-2">
                  {CITY_COORDINATE_PRESETS.map((city) => (
                    <div
                      key={city.name}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-black px-2.5 py-1.5 text-xs text-white"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                      <span>{city.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </BorderGlow>

            <div className="lg:col-span-2">
              <BorderGlow
                backgroundColor="#0d0d10"
                borderRadius={16}
                glowRadius={26}
                glowIntensity={0.8}
                fillOpacity={0.2}
                glowColor="195 85 55"
                colors={['#38bdf8', '#2dd4bf', '#f97316']}
              >
                <MapView bare center={TAMIL_NADU_CENTER} zoom={7} heightClass="h-[320px]" />
              </BorderGlow>
            </div>
          </div>
        </AnimatedContent>
      </section>
    </div>
  );
}
