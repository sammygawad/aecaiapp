'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft, Eye, RotateCcw, Download } from 'lucide-react';
import { useFormsStore } from '@/lib/forms/store';
import { Chip } from '@/components/aec/Chip';
import { Button } from '@/components/aec/Button';
import { cn } from '@/lib/utils';

export default function VersionsPage() {
  const params = useParams();
  const id = params?.id as string;
  const init = useFormsStore((s) => s.init);
  const form = useFormsStore((s) => s.getForm(id));
  const [selectedVer, setSelectedVer] = useState<string | null>(null);

  useEffect(() => { init(); }, [init]);
  useEffect(() => {
    if (form && !selectedVer) setSelectedVer(form.versions[0]?.version || null);
  }, [form, selectedVer]);

  if (!form) return <div className="p-8 text-sm text-ink-500">Form not found</div>;
  const v = form.versions.find((x) => x.version === selectedVer);

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="h-14 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex items-center px-4 gap-3">
        <Link href={`/forms/${id}`} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500"><ChevronLeft className="h-4 w-4" /></Link>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] text-ink-500">{form.title}</div>
          <div className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">Version history</div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 border-r border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 overflow-y-auto">
          <div className="p-3">
            <div className="relative">
              <div className="absolute left-4 top-2 bottom-2 w-px bg-ink-200 dark:bg-ink-700" />
              {form.versions.map((ver) => (
                <button
                  key={ver.version}
                  onClick={() => setSelectedVer(ver.version)}
                  className={cn('relative w-full flex items-start gap-3 px-3 py-3 rounded-lg text-left hover:bg-ink-50 dark:hover:bg-ink-800', selectedVer === ver.version && 'bg-brand/5')}
                >
                  <span className={cn('mt-1 h-3 w-3 rounded-full border-2 bg-white shrink-0', ver.status === 'Published' ? 'border-brand' : 'border-ink-400')} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-semibold text-sm text-ink-900 dark:text-ink-50 tabular-nums">v{ver.version}</span>
                      <Chip variant={ver.status === 'Published' ? 'success' : 'warning'} size="sm">{ver.status}</Chip>
                    </div>
                    <div className="text-[11px] text-ink-500 mt-0.5">{ver.author} · {ver.at}</div>
                    {ver.note && <div className="text-xs text-ink-700 dark:text-ink-200 mt-1 line-clamp-2">{ver.note}</div>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-6 bg-ink-50 dark:bg-ink-950">
          {v && (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-5 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50 tabular-nums">v{v.version}</h2>
                    <Chip variant={v.status === 'Published' ? 'success' : 'warning'} dot>{v.status}</Chip>
                  </div>
                  <div className="text-sm text-ink-500 mt-1">{v.author} on {v.at}</div>
                  {v.note && <p className="text-sm text-ink-700 dark:text-ink-200 mt-3 max-w-prose">{v.note}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline"><Eye className="h-3.5 w-3.5" />Preview</Button>
                  <Button size="sm" variant="outline"><RotateCcw className="h-3.5 w-3.5" />Restore as draft</Button>
                  <Button size="sm" variant="outline"><Download className="h-3.5 w-3.5" />Export JSON</Button>
                </div>
              </div>

              <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-5">
                <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-3">Diff vs current draft</div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-status-success/10 text-status-success"><span className="font-mono text-xs">+</span>Added field: crack_width_mm</div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-status-warning/10 text-status-warning"><span className="font-mono text-xs">~</span>Modified: defect_severity (added Critical option)</div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-status-danger/10 text-status-danger"><span className="font-mono text-xs">−</span>Removed: legacy_notes</div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
