import { Download, FileJson, FileSpreadsheet, FileText, Loader2, Map as MapIcon } from 'lucide-react';
import { useState } from 'react';
import MagicBento from './reactbits/MagicBento';
import SpecularButton from './reactbits/SpecularButton';

interface ExportPanelProps {
  onExportCsv?: () => Promise<void>;
  onExportJson?: () => Promise<void>;
  onExportPdf?: () => Promise<void>;
  onExportMapHtml?: () => Promise<void>;
  disabled?: boolean;
  bare?: boolean;
}

export function ExportPanel({
  onExportCsv,
  onExportJson,
  onExportPdf,
  onExportMapHtml,
  disabled,
  bare = false,
}: ExportPanelProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const run = async (key: string, label: string, fn?: () => Promise<void>) => {
    if (!fn) return;
    setBusy(key);
    setError(null);
    setSuccess(null);
    try {
      await fn();
      setSuccess(`${label} downloaded successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setBusy(null);
    }
  };

  const inner = (
    <div className="w-full text-center">
      <div className="mb-4 flex items-center justify-center gap-2">
        <Download className="h-4 w-4 text-orange-400" />
        <h3 className="text-sm font-semibold text-white">Export Results & Reports</h3>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {onExportCsv && (
          <SpecularButton
            size="sm"
            radius={14}
            tint="#ffffff"
            tintOpacity={0.04}
            textColor="#f5f5f5"
            lineColor="#ffffff"
            baseColor="#525252"
            intensity={0.9}
            idleIntensity={0.3}
            disabled={disabled || busy !== null}
            onClick={() => void run('csv', 'CSV export', onExportCsv)}
          >
            {busy === 'csv' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-400" />
            ) : (
              <FileSpreadsheet className="h-3.5 w-3.5 text-teal-400" />
            )}
            <span>{busy === 'csv' ? 'Exporting...' : 'CSV (Pandas)'}</span>
          </SpecularButton>
        )}
        {onExportJson && (
          <SpecularButton
            size="sm"
            radius={14}
            tint="#ffffff"
            tintOpacity={0.04}
            textColor="#f5f5f5"
            lineColor="#ffffff"
            baseColor="#525252"
            intensity={0.9}
            idleIntensity={0.3}
            disabled={disabled || busy !== null}
            onClick={() => void run('json', 'JSON report', onExportJson)}
          >
            {busy === 'json' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
            ) : (
              <FileJson className="h-3.5 w-3.5 text-sky-400" />
            )}
            <span>{busy === 'json' ? 'Exporting...' : 'JSON Report'}</span>
          </SpecularButton>
        )}
        {onExportPdf && (
          <SpecularButton
            size="sm"
            radius={14}
            tint="#ffffff"
            tintOpacity={0.04}
            textColor="#f5f5f5"
            lineColor="#ffffff"
            baseColor="#525252"
            intensity={0.9}
            idleIntensity={0.3}
            disabled={disabled || busy !== null}
            onClick={() => void run('pdf', 'PDF report', onExportPdf)}
          >
            {busy === 'pdf' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-red-400" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-red-400" />
            )}
            <span>{busy === 'pdf' ? 'Generating...' : 'PDF (ReportLab)'}</span>
          </SpecularButton>
        )}
        {onExportMapHtml && (
          <SpecularButton
            size="sm"
            radius={14}
            tint="#ffffff"
            tintOpacity={0.04}
            textColor="#f5f5f5"
            lineColor="#ffffff"
            baseColor="#525252"
            intensity={0.9}
            idleIntensity={0.3}
            disabled={disabled || busy !== null}
            onClick={() => void run('html', 'Folium HTML map', onExportMapHtml)}
          >
            {busy === 'html' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-400" />
            ) : (
              <MapIcon className="h-3.5 w-3.5 text-orange-400" />
            )}
            <span>{busy === 'html' ? 'Building...' : 'Folium Map HTML'}</span>
          </SpecularButton>
        )}
      </div>

      {success && <p className="mt-3 text-xs text-teal-400">{success}</p>}
      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
    </div>
  );

  if (bare) {
    return inner;
  }

  return (
    <MagicBento
      className="uhi-bento uhi-bento--padded"
      columns={1}
      gap={0}
      radius={20}
      glowColor="#f97316"
      enableBorderGlow
      enableSpotlight
      spotlightRadius={300}
      clickEffect={false}
      textAutoHide={false}
      intro={false}
      style={{ gridAutoRows: 'auto' }}
      items={[{ id: 'export-panel', content: inner }]}
    />
  );
}
