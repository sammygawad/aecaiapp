'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Sparkles, FileText, CircleCheck, RefreshCw } from 'lucide-react';
import { Sheet } from './Sheet';
import { Button } from '@/components/aec/Button';
import { useFormsStore } from '@/lib/forms/store';

type DetectedField = { id: string; type: string; label: string; page: number; confidence: number };

const mockFields: DetectedField[] = [
  { id: 'd1', type: 'text', label: 'Structure name', page: 1, confidence: 98 },
  { id: 'd2', type: 'text', label: 'Inspector name', page: 1, confidence: 96 },
  { id: 'd3', type: 'date', label: 'Inspection date', page: 1, confidence: 99 },
  { id: 'd4', type: 'checkbox', label: 'Weather: clear', page: 1, confidence: 72 },
  { id: 'd5', type: 'checkbox', label: 'Weather: overcast', page: 1, confidence: 74 },
  { id: 'd6', type: 'textarea', label: 'General observations', page: 2, confidence: 91 },
  { id: 'd7', type: 'rating', label: 'Overall condition (1-5)', page: 2, confidence: 85 },
  { id: 'd8', type: 'photo', label: 'Overall photo', page: 2, confidence: 94 },
  { id: 'd9', type: 'textarea', label: 'Cracking observations', page: 2, confidence: 63 },
  { id: 'd10', type: 'number', label: 'Max crack width (mm)', page: 2, confidence: 88 },
  { id: 'd11', type: 'textarea', label: 'Recommendations', page: 3, confidence: 92 },
  { id: 'd12', type: 'signature', label: 'Inspector signature', page: 3, confidence: 97 },
];

export function AIConvertSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [phase, setPhase] = useState<'upload' | 'processing' | 'review'>('upload');
  const [progress, setProgress] = useState(0);
  const [fields, setFields] = useState<DetectedField[]>([]);
  const [title, setTitle] = useState('Converted form');
  const createBlank = useFormsStore((s) => s.createBlank);
  const updateForm = useFormsStore((s) => s.updateForm);
  const addField = useFormsStore((s) => s.addField);

  const startUpload = () => {
    setPhase('processing');
    setProgress(0);
    const i = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(i); setFields(mockFields); setPhase('review'); return 100; }
        return p + 8;
      });
    }, 220);
  };

  const convert = () => {
    const id = createBlank('Custom');
    updateForm(id, (f) => ({ ...f, title }));
    setTimeout(() => {
      const form = useFormsStore.getState().getForm(id);
      if (!form) return;
      const pageId = form.pages[0].id;
      const sectionId = form.pages[0].sections[0].id;
      fields.forEach((f) => {
        const newId = addField(id, pageId, sectionId, f.type as any);
        useFormsStore.getState().updateField(id, newId, { label: f.label });
      });
      onClose();
      router.push(`/forms/${id}`);
    }, 100);
  };

  return (
    <Sheet open={open} onClose={onClose} title="AI form converter" description="Convert a paper form into an AECAI form" width="xl">
      <div className="p-5 space-y-4">
        {phase === 'upload' && (
          <label className="block border-2 border-dashed border-ink-300 dark:border-ink-700 rounded-2xl p-10 text-center cursor-pointer hover:border-brand hover:bg-brand/5">
            <input type="file" className="hidden" onChange={() => startUpload()} accept="image/*,application/pdf" />
            <div className="h-14 w-14 mx-auto rounded-2xl bg-brand/10 text-brand flex items-center justify-center"><Upload className="h-6 w-6" /></div>
            <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50 mt-4">Drop a PDF or image of a paper form</h3>
            <p className="text-sm text-ink-500 mt-1">or click to upload</p>
            <Button size="sm" className="mt-5" onClick={(e) => { e.preventDefault(); startUpload(); }}><Sparkles className="h-4 w-4" />Use sample form</Button>
          </label>
        )}

        {phase === 'processing' && (
          <div className="py-16 text-center space-y-4">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-brand/10 text-brand flex items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin" /></div>
            <div>
              <div className="font-display font-semibold text-ink-900 dark:text-ink-50">Analysing document...</div>
              <div className="text-xs text-ink-500 mt-1">Identifying fields, labels, and layout.</div>
            </div>
            <div className="max-w-sm mx-auto">
              <div className="h-2 bg-ink-200 dark:bg-ink-800 rounded-full overflow-hidden">
                <div className="h-full bg-brand transition-all" style={{ width: `${progress}%` }} />
              </div>
              <div className="text-[10px] text-ink-500 mt-1.5 tabular-nums">{progress}%</div>
            </div>
          </div>
        )}

        {phase === 'review' && (
          <>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-status-success/10 text-status-success text-sm">
              <CircleCheck className="h-4 w-4" />Detected {fields.length} fields across 3 pages. 2 may need correction.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-900 aspect-[3/4] flex items-center justify-center">
                <div className="text-center text-ink-400">
                  <FileText className="h-10 w-10 mx-auto mb-2" />
                  <div className="text-xs">Original document preview</div>
                  <div className="text-[10px]">paper_form.pdf · 3 pages</div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-1">Form title</label>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm" />
                </div>
                <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">Detected fields ({fields.length})</div>
                <div className="space-y-1 max-h-[340px] overflow-y-auto pr-1 scrollbar-thin">
                  {fields.map((f) => (
                    <div key={f.id} className="flex items-center gap-2 p-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800">
                      <select value={f.type} onChange={(e) => setFields(fields.map((x) => x.id === f.id ? { ...x, type: e.target.value } : x))} className="h-7 px-1.5 rounded border border-ink-200 dark:border-ink-700 text-[11px] bg-white dark:bg-ink-900">
                        {['text', 'textarea', 'number', 'date', 'checkbox', 'dropdown', 'rating', 'photo', 'signature'].map((t) => <option key={t}>{t}</option>)}
                      </select>
                      <input value={f.label} onChange={(e) => setFields(fields.map((x) => x.id === f.id ? { ...x, label: e.target.value } : x))} className="flex-1 h-7 px-2 rounded border border-ink-200 dark:border-ink-700 text-xs bg-white dark:bg-ink-900" />
                      <span className="text-[10px] text-ink-500 tabular-nums">p{f.page}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded tabular-nums ${f.confidence >= 90 ? 'bg-status-success/10 text-status-success' : f.confidence >= 75 ? 'bg-status-info/10 text-status-info' : 'bg-status-warning/10 text-status-warning'}`}>{f.confidence}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-ink-200 dark:border-ink-700">
              <Button variant="outline" size="sm" onClick={() => setPhase('upload')}>Start over</Button>
              <Button size="sm" onClick={convert}><Sparkles className="h-4 w-4" />Convert to AECAI form</Button>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
