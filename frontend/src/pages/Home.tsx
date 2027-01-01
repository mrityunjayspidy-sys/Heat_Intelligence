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
import FoldText from '../components/reactbits/FoldText';
import MagicBento from '../components/reactbits/MagicBento';
import Magnet from '../components/reactbits/Magnet';
import SpecularButton from '../components/reactbits/SpecularButton';
import TextType from '../components/reactbits/TextType';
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
                    <div className="mx-auto flex max-w-4xl flex-col items-center space-y-5">
                      <h2 className="text-center tracking-tight text-white">
                        <FoldText
                          text="SEE THE HEAT. SHAPE THE FUTURE."
                          foldStyle="paper"
                          splitBy="char"
                          hinge="top"
                          trigger="mount"
                          foldAngle={92}
                          duration={0.65}
                          stagger={0.032}
                          staggerFrom="start"
                          ease="power3.out"
                          hoverRefold={true}
                          refoldRadius={140}
                          refoldAngle={42}
                          perspective={700}
                          creaseShading={0.55}
                          fontSize="clamp(1.85rem, 4.2vw, 3.1rem)"
                          fontWeight={800}
                          color="#ffffff"
                          style={{ lineHeight: 1.08, letterSpacing: '-0.02em' }}
                        />
                      </h2>

                      <h3 className="min-h-[1.4em] text-lg font-medium tracking-tight text-zinc-200 sm:text-xl">
                        <TextType
                          as="span"
                          text="Building Cooler Cities with AI."
                          typingSpeed={28}
                          initialDelay={1550}
                          loop={false}
                          typeEffect="fade"
                          showCursor={false}
                          mistakes={0}
                        />
                      </h3>

                      <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                        Predict urban heat, identify hotspots, and explore cooling solutions across
                        Tamil Nadu using satellite data and machine learning.
                      </p>

                      <p className="text-sm font-semibold tracking-wide text-white sm:text-base">
                        Map the Heat. Predict the Future. Create Cooler Cities.
                      </p>

                      <div className="flex items-center justify-center gap-2 text-xs italic text-zinc-400">
                        <Info className="h-4 w-4 shrink-0 text-zinc-400" />
                        <span>Land Surface Temperature (LST, °C) — not air temperature.</span>
                      </div>

                      <div className="flex flex-wrap justify-center gap-4 pt-2">
                        <Magnet padding={90} magnetStrength={2.2} maxOffset={18} tilt={6} scale={1.03}>
                          <SpecularButton
                            size="md"
                            radius={16}
                            tint="#ffffff"
                            tintOpacity={0.04}
                            textColor="#f5f5f5"
                            lineColor="#ffffff"
                            baseColor="#525252"
                            intensity={0.55}
                            idleIntensity={0.18}
                            glow={0.45}
                            onClick={() => navigate('/prediction')}
                          >
                            <Thermometer className="h-4 w-4 text-orange-400" />
                            <span>Explore Prediction</span>
                          </SpecularButton>
                        </Magnet>
                        <Magnet padding={90} magnetStrength={2.2} maxOffset={18} tilt={6} scale={1.03}>
                          <SpecularButton
                            size="md"
                            radius={16}
                            tint="#ffffff"
                            tintOpacity={0.04}
                            textColor="#f5f5f5"
                            lineColor="#ffffff"
                            baseColor="#525252"
                            intensity={0.55}
                            idleIntensity={0.18}
                            glow={0.45}
                            onClick={() => navigate('/digital-twin')}
                          >
                            <Layers className="h-4 w-4 text-teal-400" />
                            <span>Launch Digital Twin</span>
                          </SpecularButton>
                        </Magnet>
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
                content: (
                  <MapView
                    bare
                    fitTamilNadu
                    showCityMarkers
                    center={TAMIL_NADU_CENTER}
                    zoom={7}
                    heightClass="h-[380px]"
                  />
                ),
              },
            ]}
          />
        </AnimatedContent>
      </section>
    </div>
  );
}
