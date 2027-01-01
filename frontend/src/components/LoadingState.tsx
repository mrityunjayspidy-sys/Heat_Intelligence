import { AlertTriangle, CheckCircle2, Info, Loader2 } from 'lucide-react';
import MagicBento from './reactbits/MagicBento';

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <MagicBento
      className="uhi-bento uhi-bento--padded"
      columns={1}
      gap={0}
      radius={20}
      glowColor="#2dd4bf"
      enableBorderGlow
      enableSpotlight
      spotlightRadius={260}
      clickEffect={false}
      textAutoHide={false}
      intro={false}
      style={{ gridAutoRows: 'auto' }}
      items={[
        {
          id: 'loading-state',
          content: (
            <div className="flex items-center justify-center gap-2.5 py-2 text-center text-sm text-white">
              <Loader2 className="h-4 w-4 animate-spin text-teal-400" />
              <span>{message}</span>
            </div>
          ),
        },
      ]}
    />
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
    <MagicBento
      className="uhi-bento uhi-bento--padded"
      columns={1}
      gap={0}
      radius={20}
      glowColor="#38bdf8"
      enableBorderGlow
      enableSpotlight
      spotlightRadius={260}
      clickEffect={false}
      textAutoHide={false}
      intro={false}
      style={{ gridAutoRows: 'auto' }}
      items={[
        {
          id: 'empty-state',
          content: (
            <div className="py-2 text-center">
              <Info className="mx-auto h-6 w-6 text-teal-400" />
              <h4 className="mt-2 text-sm font-semibold text-white">{title}</h4>
              <p className="mt-1 text-xs text-zinc-300">{description}</p>
            </div>
          ),
        },
      ]}
    />
  );
}

export function ConfirmationBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <MagicBento
      className="uhi-bento uhi-bento--padded"
      columns={1}
      gap={0}
      radius={16}
      glowColor="#2dd4bf"
      enableBorderGlow
      enableSpotlight
      spotlightRadius={240}
      clickEffect={false}
      textAutoHide={false}
      intro={false}
      style={{ gridAutoRows: 'auto' }}
      items={[
        {
          id: 'confirmation-banner',
          content: (
            <div className="flex items-center justify-center gap-2 text-center text-xs text-teal-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
              <span>{message}</span>
            </div>
          ),
        },
      ]}
    />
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
    <MagicBento
      className="uhi-bento uhi-bento--padded"
      columns={1}
      gap={0}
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
          id: 'setup-warning',
          content: (
            <div className="text-center text-sm text-orange-100">
              <div className="flex flex-col items-center gap-1.5">
                <AlertTriangle className="h-5 w-5 text-orange-400" />
                <div className="font-semibold text-orange-300">
                  Setup Required — Missing Project Artifacts
                </div>
                {modelError && <p className="text-xs text-orange-100/90">{modelError}</p>}
                {datasetError && <p className="text-xs text-orange-100/90">{datasetError}</p>}
                <p className="pt-1 text-[11px] text-orange-200/80">
                  Per project scientific rules, no mock predictions or fabricated LST values are
                  generated when files are missing.
                </p>
              </div>
            </div>
          ),
        },
      ]}
    />
  );
}
