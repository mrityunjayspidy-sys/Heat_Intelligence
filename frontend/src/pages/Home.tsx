import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Globe,
  Info,
  Layers,
  MapPin,
  Thermometer,
} from 'lucide-react';
import { SetupWarningBanner } from '../components/LoadingState';
import { MapView } from '../components/MapView';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import MagicBento from '../components/reactbits/MagicBento';
import SpecularButton from '../components/reactbits/SpecularButton';
import VariableProximity from '../components/reactbits/VariableProximity';
import { SetupStatus } from '../types';
import { CITY_COORDINATE_PRESETS, TAMIL_NADU_CENTER } from '../utils/constants';

interface HomeProps {
  status: SetupStatus | null;
}

export function Home({ status }: HomeProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  return (
    <div className="space-y-12">
      <SetupWarningBanner modelError={status?.model.error} datasetError={status?.dataset.error} />

      {/* A. HERO — MagicBento + SpecularButton */}
      <AnimatedContent trigger="mount" distance={36} duration={0.75} ease="power3.out">
        <div ref={heroRef}>
          <MagicBento
            className="uhi-bento uhi-bento--padded"
            columns={1}
            gap={0}
            radius={26}
            glowColor="#FFC46B"
            enableBorderGlow
            enableSpotlight
            spotlightRadius={320}
            clickEffect={false}
            textAutoHide={false}
            intro={false}
            style={{ gridAutoRows: 'auto' }}
            items={[
              {
                id: 'hero',
                content: (
                  <section className="relative flex flex-col items-center justify-center px-4 py-10 text-center sm:px-10 sm:py-14 lg:py-16">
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

                      <div className="flex flex-wrap justify-center gap-4 pt-2">
                        <SpecularButton
                          size="md"
                          radius={16}
                          tint="#ffffff"
                          tintOpacity={0.05}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={1}
                          idleIntensity={0.35}
                          onClick={() => navigate('/prediction')}
                        >
                          <Thermometer className="h-4 w-4 text-orange-400" />
                          <span>Explore Prediction</span>
                        </SpecularButton>
                        <SpecularButton
                          size="md"
                          radius={16}
                          tint="#ffffff"
                          tintOpacity={0.04}
                          textColor="#f5f5f5"
                          lineColor="#ffffff"
                          baseColor="#525252"
                          intensity={1}
                          idleIntensity={0.35}
                          onClick={() => navigate('/digital-twin')}
                        >
                          <Layers className="h-4 w-4 text-teal-400" />
                          <span>Launch Digital Twin</span>
                        </SpecularButton>
                      </div>
                    </div>
                  </section>
                ),
              },
            ]}
          />
        </div>
      </AnimatedContent>

      {/* E. APPLICATION MODULES — MagicBento */}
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
        <AnimatedContent distance={45} duration={0.7} threshold={0.1}>
          <MagicBento
            className="uhi-bento uhi-bento--padded"
            columns={3}
            gap={16}
            radius={20}
            glowColor="#ffffff"
            enableBorderGlow
            enableSpotlight
            spotlightRadius={300}
            clickEffect
            textAutoHide={false}
            intro={false}
            style={{ gridAutoRows: 'auto' }}
            items={[
              {
                id: 'mod-prediction',
                title: 'Heat Prediction',
                onClick: () => navigate('/prediction'),
                content: (
                  <div className="flex h-full flex-col items-center justify-center p-2 text-center">
                    <Thermometer className="h-6 w-6 text-orange-400" />
                    <h4 className="mt-3 text-base font-semibold text-white">Heat Prediction</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                      Compare historical LST observations with XGBoost predictions, or run manual
                      10-feature inference.
                    </p>
                  </div>
                ),
              },
              {
                id: 'mod-spatial',
                title: 'Spatial Analysis',
                onClick: () => navigate('/prediction'),
                content: (
                  <div className="flex h-full flex-col items-center justify-center p-2 text-center">
                    <Globe className="h-6 w-6 text-sky-400" />
                    <h4 className="mt-3 text-base font-semibold text-white">Spatial Analysis</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                      Inspect study-radius observations across Actual LST, Predicted LST,
                      Difference, NDVI, NDBI, NDWI, and Land Cover.
                    </p>
                  </div>
                ),
              },
              {
                id: 'mod-twin',
                title: 'Digital Twin Simulation',
                onClick: () => navigate('/digital-twin'),
                content: (
                  <div className="flex h-full flex-col items-center justify-center p-2 text-center">
                    <Layers className="h-6 w-6 text-teal-400" />
                    <h4 className="mt-3 text-base font-semibold text-white">
                      Digital Twin Simulation
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                      Simulate trees, parks, and water bodies with live budgets, before/after maps,
                      and full exports.
                    </p>
                  </div>
                ),
              },
            ]}
          />
        </AnimatedContent>
      </section>

      {/* F. STUDY AREA — MagicBento */}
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
          <MagicBento
            className="uhi-bento uhi-bento--tight"
            columns={3}
            gap={18}
            radius={20}
            glowColor="#38bdf8"
            enableBorderGlow
            enableSpotlight
            spotlightRadius={300}
            clickEffect={false}
            textAutoHide={false}
            intro={false}
            style={{ gridAutoRows: 'auto' }}
            items={[
              {
                id: 'study-cities',
                content: (
                  <div className="flex h-full flex-col items-center justify-center space-y-3 p-5 text-center">
                    <p className="text-xs leading-relaxed text-zinc-300">
                      Four seasonal windows (Winter, Pre-Monsoon, SW Monsoon, NE Monsoon) from 2021
                      to 2025 across major cities:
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
                ),
              },
              {
                id: 'study-map',
                colSpan: 2,
                content: <MapView bare center={TAMIL_NADU_CENTER} zoom={7} heightClass="h-[320px]" />,
              },
            ]}
          />
        </AnimatedContent>
      </section>
    </div>
  );
}
