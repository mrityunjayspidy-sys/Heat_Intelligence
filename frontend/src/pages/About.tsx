import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu, Database, Info, Satellite, Sparkles } from 'lucide-react';
import { SetupWarningBanner } from '../components/LoadingState';
import { TemperatureCard } from '../components/TemperatureCard';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import MagicBento from '../components/reactbits/MagicBento';
import SpecularButton from '../components/reactbits/SpecularButton';
import VariableProximity from '../components/reactbits/VariableProximity';
import { SetupStatus } from '../types';

interface AboutProps {
  status: SetupStatus | null;
}

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Environmental Data Collection',
    desc: 'Landsat 8/9 thermal & optical bands, Dynamic World land cover, and SRTM elevation (2021–2025).',
    icon: Satellite,
  },
  {
    step: '02',
    title: 'Feature Preparation',
    desc: 'Compute NDVI, NDBI, NDWI, elevation, land cover, built-up ratio, year, season, and coordinates.',
    icon: Database,
  },
  {
    step: '03',
    title: 'XGBoost Prediction',
    desc: 'Run the trained XGBoost Regressor on the exact 10-feature schema to estimate LST (°C).',
    icon: Cpu,
  },
  {
    step: '04',
    title: 'Digital Twin Simulation',
    desc: 'Test indicative urban cooling scenarios with trees, parks, and water bodies.',
    icon: Sparkles,
  },
];

export function About({ status }: AboutProps) {
  const navigate = useNavigate();
  const recorded = status?.model.recorded_metrics;
  const features = status?.model.features ?? [
    'NDVI',
    'NDBI',
    'NDWI',
    'Elevation',
    'DW_Class',
    'BuiltUp',
    'Year',
    'SeasonCode',
    'Longitude',
    'Latitude',
  ];

  return (
    <div className="space-y-12">
      <SetupWarningBanner modelError={status?.model.error} datasetError={status?.dataset.error} />

      <AnimatedContent trigger="mount" distance={28} duration={0.65} ease="power3.out">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-zinc-950 text-white">
            <Info className="h-5 w-5 text-amber-300" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            <VariableProximity
              label="About the Project"
              fromFontVariationSettings="'wght' 550, 'opsz' 16"
              toFontVariationSettings="'wght' 950, 'opsz' 48"
              radius={90}
              falloff="gaussian"
            />
          </h2>
          <p className="max-w-xl text-xs text-zinc-400">
            Scientific background, pipeline workflow, and recorded XGBoost evaluation metadata for
            Heat Intelligence (Tamil Nadu, India).
          </p>
          <div className="pt-1">
            <SpecularButton
              size="sm"
              radius={999}
              tint="#ffffff"
              tintOpacity={0.04}
              textColor="#f5f5f5"
              lineColor="#ffffff"
              baseColor="#525252"
              intensity={0.95}
              idleIntensity={0.35}
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </SpecularButton>
          </div>
        </div>
      </AnimatedContent>

      {/* ABOUT THE PROJECT — MagicBento */}
      <section className="space-y-5">
        <AnimatedContent distance={45} duration={0.7} threshold={0.1}>
          <MagicBento
            className="uhi-bento uhi-bento--padded"
            columns={4}
            gap={16}
            radius={20}
            glowColor="#ffffff"
            enableBorderGlow
            enableSpotlight
            spotlightRadius={280}
            clickEffect={false}
            textAutoHide={false}
            intro={false}
            style={{ gridAutoRows: 'auto' }}
            items={[
              {
                id: 'about-uhi',
                content: (
                  <div className="flex h-full flex-col items-center justify-center p-1 text-center">
                    <h4 className="text-sm font-semibold text-orange-300">
                      What Urban Heat Islands Are
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                      Dense built-up surfaces, asphalt, and reduced vegetation absorb and re-emit
                      more solar heat than surrounding rural landscapes.
                    </p>
                  </div>
                ),
              },
              {
                id: 'about-why',
                content: (
                  <div className="flex h-full flex-col items-center justify-center p-1 text-center">
                    <h4 className="text-sm font-semibold text-red-300">
                      Why Urban Heat Analysis Matters
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                      Mapping surface hotspots helps planners prioritize tree canopy, green spaces,
                      and water bodies where heat stress concentrates.
                    </p>
                  </div>
                ),
              },
              {
                id: 'about-lst',
                content: (
                  <div className="flex h-full flex-col items-center justify-center p-1 text-center">
                    <h4 className="text-sm font-semibold text-sky-300">
                      What Land Surface Temperature Means
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                      LST is the radiometric skin temperature of ground and rooftops measured by
                      thermal sensors — distinct from 2-metre air temperature.
                    </p>
                  </div>
                ),
              },
              {
                id: 'about-sat',
                content: (
                  <div className="flex h-full flex-col items-center justify-center p-1 text-center">
                    <h4 className="text-sm font-semibold text-teal-300">
                      Why Satellite Data Is Useful
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                      Landsat imagery provides consistent statewide coverage across seasons and
                      years where ground weather stations are sparse.
                    </p>
                  </div>
                ),
              },
            ]}
          />
        </AnimatedContent>
      </section>

      {/* HOW THE APPLICATION WORKS — MagicBento */}
      <section className="space-y-5">
        <AnimatedContent distance={30} duration={0.65} threshold={0.1} className="text-center">
          <h3 className="text-xl font-bold text-white">
            <VariableProximity
              label="How the Application Works"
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
            columns={4}
            gap={16}
            radius={20}
            glowColor="#2dd4bf"
            enableBorderGlow
            enableSpotlight
            spotlightRadius={280}
            clickEffect={false}
            textAutoHide={false}
            intro={false}
            style={{ gridAutoRows: 'auto' }}
            items={WORKFLOW_STAGES.map((stage) => {
              const Icon = stage.icon;
              return {
                id: `stage-${stage.step}`,
                content: (
                  <div className="flex h-full flex-col items-center justify-center space-y-2.5 p-1 text-center">
                    <Icon className="h-5 w-5 text-white" />
                    <span className="text-[11px] font-bold tracking-wider text-amber-300">
                      STAGE {stage.step}
                    </span>
                    <h4 className="text-sm font-semibold text-white">{stage.title}</h4>
                    <p className="text-xs leading-relaxed text-zinc-300">{stage.desc}</p>
                  </div>
                ),
              };
            })}
          />
        </AnimatedContent>
      </section>

      {/* MODEL INFORMATION — MagicBento */}
      <section className="space-y-5">
        <AnimatedContent distance={30} duration={0.65} threshold={0.1} className="text-center">
          <h3 className="text-xl font-bold text-white">
            <VariableProximity
              label="Model Information"
              fromFontVariationSettings="'wght' 550, 'opsz' 16"
              toFontVariationSettings="'wght' 950, 'opsz' 48"
              radius={90}
              falloff="gaussian"
            />
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            Recorded original evaluation metrics (not live model performance)
          </p>
        </AnimatedContent>

        <AnimatedContent distance={40} duration={0.7} threshold={0.1}>
          <MagicBento
            className="uhi-bento uhi-bento--padded"
            columns={4}
            gap={16}
            radius={20}
            glowColor="#f97316"
            enableBorderGlow
            enableSpotlight
            spotlightRadius={280}
            clickEffect={false}
            textAutoHide={false}
            intro={false}
            style={{ gridAutoRows: 'auto' }}
            items={[
              {
                id: 'metric-arch',
                content: (
                  <TemperatureCard
                    bare
                    title="Model Architecture"
                    value="XGBoost"
                    unit="Regressor"
                    category="Recorded Model Metric"
                    accent="amber"
                    subtitle="Target: LST_C (°C)"
                  />
                ),
              },
              {
                id: 'metric-mae',
                content: (
                  <TemperatureCard
                    bare
                    title="Mean Absolute Error (MAE)"
                    value={recorded ? recorded.mae_c.toFixed(4) : '1.9935'}
                    unit="°C"
                    category="Recorded Model Metric"
                    accent="sky"
                    subtitle="Recorded original evaluation"
                  />
                ),
              },
              {
                id: 'metric-rmse',
                content: (
                  <TemperatureCard
                    bare
                    title="Root Mean Squared Error (RMSE)"
                    value={recorded ? recorded.rmse_c.toFixed(4) : '2.5576'}
                    unit="°C"
                    category="Recorded Model Metric"
                    accent="sky"
                    subtitle="Recorded original evaluation"
                  />
                ),
              },
              {
                id: 'metric-r2',
                content: (
                  <TemperatureCard
                    bare
                    title="Coefficient of Determination (R²)"
                    value={recorded ? recorded.r2.toFixed(4) : '0.8479'}
                    unit=""
                    category="Recorded Model Metric"
                    accent="emerald"
                    subtitle="Recorded original evaluation"
                  />
                ),
              },
            ]}
          />
        </AnimatedContent>

        <AnimatedContent distance={35} duration={0.65} threshold={0.1}>
          <MagicBento
            className="uhi-bento uhi-bento--padded"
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
            items={[
              {
                id: 'input-features',
                content: (
                  <div className="p-1 text-center">
                    <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      Exact Input Features ({features.length}) → Target: LST_C
                    </div>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      {features.map((feat, idx) => (
                        <span
                          key={feat}
                          className="rounded-lg border border-white/15 bg-black px-2.5 py-1 font-mono text-xs text-white"
                        >
                          {idx + 1}. {feat}
                        </span>
                      ))}
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </AnimatedContent>
      </section>
    </div>
  );
}
