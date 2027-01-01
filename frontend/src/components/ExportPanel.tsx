import { Download, FileJson, FileSpreadsheet, FileText, Map as MapIcon } from 'lucide-react';
import { useState } from 'react';
import BorderGlow from './reactbits/BorderGlow';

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
    <div className={`${bare ? 'w-full' : 'p-4'} text-center`}>
      <div className="mb-3 flex items-center justify-center gap-2">
        <Download className="h-4 w-4 text-orange-400" />
        <h3 className="text-sm font-semibold text-white">Export Results & Reports</h3>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {onExportCsv && (
          <button
            type="button"
            disabled={disabled || busy !== null}
            onClick={() => run('csv', 'CSV export', onExportCsv)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs font-medium text-white hover:border-teal-400/50 hover:bg-zinc-900 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-teal-400" />
            <span>{busy === 'csv' ? 'Exporting...' : 'CSV (Pandas)'}</span>
          </button>
        )}
        {onExportJson && (
          <button
            type="button"
            disabled={disabled || busy !== null}
            onClick={() => run('json', 'JSON report', onExportJson)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs font-medium text-white hover:border-sky-400/50 hover:bg-zinc-900 disabled:opacity-50"
          >
            <FileJson className="h-3.5 w-3.5 text-sky-400" />
            <span>{busy === 'json' ? 'Exporting...' : 'JSON Report'}</span>
          </button>
        )}
        {onExportPdf && (
          <button
            type="button"
            disabled={disabled || busy !== null}
            onClick={() => run('pdf', 'PDF report', onExportPdf)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs font-medium text-white hover:border-red-400/50 hover:bg-zinc-900 disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5 text-red-400" />
            <span>{busy === 'pdf' ? 'Generating...' : 'PDF (ReportLab)'}</span>
          </button>
        )}
        {onExportMapHtml && (
          <button
            type="button"
            disabled={disabled || busy !== null}
            onClick={() => run('html', 'Folium HTML map', onExportMapHtml)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs font-medium text-white hover:border-orange-400/50 hover:bg-zinc-900 disabled:opacity-50"
          >
            <MapIcon className="h-3.5 w-3.5 text-orange-400" />
            <span>{busy === 'html' ? 'Building...' : 'Folium Map HTML'}</span>
          </button>
        )}
      </div>

      {success && <p className="mt-2 text-xs text-teal-400">{success}</p>}
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );

  if (bare) {
    return inner;
  }

  return (
    <BorderGlow
      backgroundColor="#0d0d10"
      borderRadius={16}
      glowRadius={26}
      glowIntensity={0.8}
      edgeSensitivity={25}
      fillOpacity={0.28}
      glowColor="28 90 58"
      colors={['#f97316', '#2dd4bf', '#38bdf8']}
    >
      {inner}
    </BorderGlow>
  );
}
