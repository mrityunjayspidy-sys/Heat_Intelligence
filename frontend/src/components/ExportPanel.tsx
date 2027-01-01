import { Download, FileJson, FileSpreadsheet, FileText, Loader2, Map as MapIcon } from 'lucide-react';
import { useState } from 'react';
import BorderGlow from './reactbits/BorderGlow';
import GlassIcons, { GlassIconsItem } from './reactbits/GlassIcons';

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

  const items: GlassIconsItem[] = [];
  if (onExportCsv) {
    items.push({
      id: 'csv',
      label: busy === 'csv' ? 'Exporting...' : 'CSV (Pandas)',
      disabled: disabled || busy !== null,
      onClick: () => void run('csv', 'CSV export', onExportCsv),
      icon: busy === 'csv' ? <Loader2 className="animate-spin" /> : <FileSpreadsheet />,
    });
  }
  if (onExportJson) {
    items.push({
      id: 'json',
      label: busy === 'json' ? 'Exporting...' : 'JSON Report',
      disabled: disabled || busy !== null,
      onClick: () => void run('json', 'JSON report', onExportJson),
      icon: busy === 'json' ? <Loader2 className="animate-spin" /> : <FileJson />,
    });
  }
  if (onExportPdf) {
    items.push({
      id: 'pdf',
      label: busy === 'pdf' ? 'Generating...' : 'PDF (ReportLab)',
      disabled: disabled || busy !== null,
      onClick: () => void run('pdf', 'PDF report', onExportPdf),
      icon: busy === 'pdf' ? <Loader2 className="animate-spin" /> : <FileText />,
    });
  }
  if (onExportMapHtml) {
    items.push({
      id: 'html',
      label: busy === 'html' ? 'Building...' : 'Folium Map HTML',
      disabled: disabled || busy !== null,
      onClick: () => void run('html', 'Folium HTML map', onExportMapHtml),
      icon: busy === 'html' ? <Loader2 className="animate-spin" /> : <MapIcon />,
    });
  }

  const inner = (
    <div className={`${bare ? 'w-full' : 'p-4'} text-center`}>
      <div className="mb-4 flex items-center justify-center gap-2">
        <Download className="h-4 w-4 text-orange-400" />
        <h3 className="text-sm font-semibold text-white">Export Results & Reports</h3>
      </div>

      <div className="pb-6">
        <GlassIcons
          items={items}
          size={58}
          gap={44}
          columns={Math.max(1, items.length)}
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
