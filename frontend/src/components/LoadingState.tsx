import { AlertTriangle, CheckCircle2, Info, Loader2 } from 'lucide-react';
import BorderGlow from './reactbits/BorderGlow';

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <BorderGlow
      backgroundColor="#0d0d10"
      borderRadius={16}
      glowRadius={24}
      glowIntensity={0.8}
      edgeSensitivity={25}
      fillOpacity={0.28}
      glowColor="180 75 55"
      colors={['#2dd4bf', '#38bdf8', '#f97316']}
    >
      <div className="flex items-center justify-center gap-2.5 p-6 text-center text-sm text-white">
        <Loader2 className="h-4 w-4 animate-spin text-teal-400" />
        <span>{message}</span>
      </div>
    </BorderGlow>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <BorderGlow
      backgroundColor="#0d0d10"
      borderRadius={16}
      glowRadius={24}
      glowIntensity={0.7}
      edgeSensitivity={25}
      fillOpacity={0.24}
      glowColor="195 85 55"
      colors={['#38bdf8', '#2dd4bf', '#60a5fa']}
    >
      <div className="p-6 text-center">
        <Info className="mx-auto h-6 w-6 text-teal-400" />
        <h4 className="mt-2 text-sm font-semibold text-white">{title}</h4>
        <p className="mt-1 text-xs text-zinc-300">{description}</p>
      </div>
    </BorderGlow>
  );
}

export function ConfirmationBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <BorderGlow
      backgroundColor="#0a1615"
      borderRadius={14}
      glowRadius={20}
      glowIntensity={0.85}
      edgeSensitivity={25}
      fillOpacity={0.28}
      glowColor="170 76 50"
      colors={['#2dd4bf', '#10b981', '#38bdf8']}
    >
      <div className="flex items-center justify-center gap-2 px-4 py-2.5 text-center text-xs text-teal-200">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
        <span>{message}</span>
      </div>
    </BorderGlow>
  );
}

export function SetupWarningBanner({
  modelError,
  datasetError,
}: {
  modelError?: string | null;
  datasetError?: string | null;
}) {
  if (!modelError && !datasetError) return null;

  return (
    <BorderGlow
      backgroundColor="#190e0a"
      borderRadius={16}
      glowRadius={24}
      glowIntensity={0.9}
      edgeSensitivity={25}
      fillOpacity={0.32}
      glowColor="24 95 58"
      colors={['#f97316', '#ef4444', '#fbbf24']}
    >
      <div className="p-4 text-center text-sm text-orange-100">
        <div className="flex flex-col items-center gap-1.5">
          <AlertTriangle className="h-5 w-5 text-orange-400" />
          <div className="font-semibold text-orange-300">Setup Required — Missing Project Artifacts</div>
          {modelError && <p className="text-xs text-orange-100/90">{modelError}</p>}
          {datasetError && <p className="text-xs text-orange-100/90">{datasetError}</p>}
          <p className="pt-1 text-[11px] text-orange-200/80">
            Per project scientific rules, no mock predictions or fabricated LST values are generated when files are missing.
          </p>
        </div>
      </div>
    </BorderGlow>
  );
}
