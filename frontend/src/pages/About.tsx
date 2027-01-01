import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu, Database, Info, Satellite, Sparkles } from 'lucide-react';
import { SetupWarningBanner } from '../components/LoadingState';
import { TemperatureCard } from '../components/TemperatureCard';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import BorderGlow from '../components/reactbits/BorderGlow';
import GlassIcons from '../components/reactbits/GlassIcons';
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
    glowColor: '195 85 55',
    colors: ['#38bdf8', '#2dd4bf', '#60a5fa'],
  },
  {
    step: '02',
    title: 'Feature Preparation',
    desc: 'Compute NDVI, NDBI, NDWI, elevation, land cover, built-up ratio, year, season, and coordinates.',
    icon: Database,
    glowColor: '170 76 50',
    colors: ['#2dd4bf', '#38bdf8', '#10b981'],
  },
  {
    step: '03',
    title: 'XGBoost Prediction',
    desc: 'Run the trained XGBoost Regressor on the exact 10-feature schema to estimate LST (°C).',
    icon: Cpu,
    glowColor: '28 92 60',
    colors: ['#f97316', '#fbbf24', '#ef4444'],
  },
  {
    step: '04',
    title: 'Digital Twin Simulation',
    desc: 'Test indicative urban cooling scenarios with trees, parks, and water bodies.',
    icon: Sparkles,
    glowColor: '355 82 60',
    colors: ['#ef4444', '#f97316', '#2dd4bf'],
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
            Scientific background, pipeline workflow, and recorded XGBoost evaluation metadata for Heat
            Intelligence (Tamil Nadu, India).
          </p>
          <div className="pt-2 pb-6">
            <GlassIcons
              items={[
                {
                  id: 'back-home',
                  label: 'Back to Home',
                  onClick: () => navigate('/'),
                  icon: <ArrowLeft />,
                },
              ]}
              size={48}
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
              labels="always"
              intro={false}
              theme="dark"
            />
          </div>
        </div>
      </AnimatedContent>

      {/* ABOUT THE PROJECT */}
      <section className="space-y-5">
        <AnimatedContent
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
          distance={45}
          duration={0.7}
          stagger={0.08}
          threshold={0.1}
        >
          <BorderGlow
            className="h-full"
            backgroundColor="#0d0d10"
            borderRadius={16}
            glowRadius={26}
            glowIntensity={0.85}
            fillOpacity={0.3}
            glowColor="28 92 60"
            colors={['#f97316', '#fbbf24', '#ef4444']}
          >
            <div className="flex h-full flex-col items-center justify-center p-5 text-center">
              <h4 className="text-sm font-semibold text-orange-300">What Urban Heat Islands Are</h4>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                Dense built-up surfaces, asphalt, and reduced vegetation absorb and re-emit more solar heat
                than surrounding rural landscapes.
              </p>
            </div>
          </BorderGlow>
          <BorderGlow
            className="h-full"
            backgroundColor="#0d0d10"
            borderRadius={16}
            glowRadius={26}
            glowIntensity={0.85}
            fillOpacity={0.3}
            glowColor="355 82 60"
            colors={['#ef4444', '#f97316', '#fb7185']}
          >
            <div className="flex h-full flex-col items-center justify-center p-5 text-center">
              <h4 className="text-sm font-semibold text-red-300">Why Urban Heat Analysis Matters</h4>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                Mapping surface hotspots helps planners prioritize tree canopy, green spaces, and water bodies
                where heat stress concentrates.
              </p>
            </div>
          </BorderGlow>
          <BorderGlow
            className="h-full"
            backgroundColor="#0d0d10"
            borderRadius={16}
            glowRadius={26}
            glowIntensity={0.85}
            fillOpacity={0.3}
            glowColor="195 85 55"
            colors={['#38bdf8', '#2dd4bf', '#60a5fa']}
          >
            <div className="flex h-full flex-col items-center justify-center p-5 text-center">
              <h4 className="text-sm font-semibold text-sky-300">What Land Surface Temperature Means</h4>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                LST is the radiometric skin temperature of ground and rooftops measured by thermal sensors —
                distinct from 2-metre air temperature.
              </p>
            </div>
          </BorderGlow>
          <BorderGlow
            className="h-full"
            backgroundColor="#0d0d10"
            borderRadius={16}
            glowRadius={26}
            glowIntensity={0.85}
            fillOpacity={0.3}
            glowColor="170 76 50"
            colors={['#2dd4bf', '#10b981', '#38bdf8']}
          >
            <div className="flex h-full flex-col items-center justify-center p-5 text-center">
              <h4 className="text-sm font-semibold text-teal-300">Why Satellite Data Is Useful</h4>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                Landsat imagery provides consistent statewide coverage across seasons and years where ground
                weather stations are sparse.
              </p>
            </div>
          </BorderGlow>
        </AnimatedContent>
      </section>

      {/* HOW THE APPLICATION WORKS */}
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
        <AnimatedContent
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          distance={45}
          duration={0.7}
          stagger={0.08}
          threshold={0.1}
        >
          {WORKFLOW_STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <BorderGlow
                key={stage.step}
                className="h-full"
                backgroundColor="#0d0d10"
                borderRadius={16}
                glowRadius={26}
                glowIntensity={0.85}
                fillOpacity={0.3}
                glowColor={stage.glowColor}
                colors={stage.colors}
              >
                <div className="flex h-full flex-col items-center justify-center space-y-2.5 p-5 text-center">
                  <Icon className="h-5 w-5 text-white" />
                  <span className="text-[11px] font-bold tracking-wider text-amber-300">
                    STAGE {stage.step}
                  </span>
                  <h4 className="text-sm font-semibold text-white">{stage.title}</h4>
                  <p className="text-xs leading-relaxed text-zinc-300">{stage.desc}</p>
                </div>
              </BorderGlow>
            );
          })}
        </AnimatedContent>
      </section>

      {/* MODEL INFORMATION */}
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

        <AnimatedContent
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          distance={40}
          duration={0.7}
          stagger={0.07}
          threshold={0.1}
        >
          <TemperatureCard
            title="Model Architecture"
            value="XGBoost"
            unit="Regressor"
            category="Recorded Model Metric"
            accent="amber"
            subtitle="Target: LST_C (°C)"
          />
          <TemperatureCard
            title="Mean Absolute Error (MAE)"
            value={recorded ? recorded.mae_c.toFixed(4) : '1.9935'}
            unit="°C"
            category="Recorded Model Metric"
            accent="sky"
            subtitle="Recorded original evaluation"
          />
          <TemperatureCard
            title="Root Mean Squared Error (RMSE)"
            value={recorded ? recorded.rmse_c.toFixed(4) : '2.5576'}
            unit="°C"
            category="Recorded Model Metric"
            accent="sky"
            subtitle="Recorded original evaluation"
          />
          <TemperatureCard
            title="Coefficient of Determination (R²)"
            value={recorded ? recorded.r2.toFixed(4) : '0.8479'}
            unit=""
            category="Recorded Model Metric"
            accent="emerald"
            subtitle="Recorded original evaluation"
          />
        </AnimatedContent>

        <AnimatedContent distance={35} duration={0.65} threshold={0.1}>
          <BorderGlow
            backgroundColor="#0d0d10"
            borderRadius={16}
            glowRadius={26}
            glowIntensity={0.8}
            fillOpacity={0.28}
            glowColor="180 75 55"
            colors={['#2dd4bf', '#38bdf8', '#f97316']}
          >
            <div className="p-5 text-center">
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
          </BorderGlow>
        </AnimatedContent>
      </section>
    </div>
  );
}
