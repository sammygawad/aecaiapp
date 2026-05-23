'use client';
import { Card } from '@/components/aec/Card';
import { useFormsStore } from '@/lib/forms/store';
import { usePreviewStore } from '@/lib/forms/preview-store';
import { useEffect, useMemo } from 'react';
import { CloudOff, MapPin, Camera, Sparkles, ScanBarcode, Mic, Wand as Wand2, PenLine, Check, RotateCcw } from 'lucide-react';

export function SidePanel() {
  const forms = useFormsStore((s) => s.forms);
  const init = useFormsStore((s) => s.init);
  const { selectedFormId, setForm, setInspection, offline, setOffline, skipValidation, setSkipValidation, prefill, setPrefill, reset, stage, setValue, values } = usePreviewStore();

  useEffect(() => { init(); }, [init]);

  useEffect(() => {
    if (!selectedFormId && forms.length) setForm(forms[0].id);
  }, [forms, selectedFormId, setForm]);

  useEffect(() => {
    if (!prefill || !selectedFormId) return;
    const form = forms.find((f) => f.id === selectedFormId);
    if (!form) return;
    form.pages.forEach((p) => p.sections.forEach((s) => s.fields.forEach((fd) => {
      if (values[fd.key] != null) return;
      if (['text', 'textarea'].includes(fd.type)) setValue(fd.key, 'Sample text');
      else if (['number', 'currency'].includes(fd.type)) setValue(fd.key, 42);
      else if (fd.type === 'switch') setValue(fd.key, 'Yes');
      else if (fd.type === 'date') setValue(fd.key, new Date().toISOString().slice(0, 10));
      else if (fd.type === 'dropdown' || fd.type === 'radio' || fd.type === 'lookup') setValue(fd.key, fd.options?.[0]?.value || '');
      else if (fd.type === 'rating') setValue(fd.key, 4);
    })));
  }, [prefill, selectedFormId, forms, setValue, values]);

  const published = forms.filter((f) => f.status === 'Published');
  const drafts = forms.filter((f) => f.status === 'Draft');
  const featured = [...published, ...drafts].slice(0, 6);

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h3 className="font-display font-bold text-ink-900 dark:text-ink-50">Preview a form</h3>
        <p className="text-xs text-ink-500 mt-1">Selecting a form here previews it without creating a real inspection. To create a real inspection, use <span className="font-semibold text-ink-700 dark:text-ink-200">+ New inspection</span>.</p>
        <div className="mt-3 space-y-2">
          {featured.length === 0 && (
            <div className="text-xs text-ink-500 p-4 rounded-lg border border-dashed border-ink-200 dark:border-ink-700 text-center">
              No forms yet. Create one in the Forms workspace.
            </div>
          )}
          {featured.map((f) => {
            const active = selectedFormId === f.id;
            const fieldCount = f.pages.reduce((n, p) => n + p.sections.reduce((m, s) => m + s.fields.length, 0), 0);
            return (
              <button
                key={f.id}
                onClick={() => { reset(); setForm(f.id); setInspection(''); }}
                className={`w-full text-left rounded-lg border p-3 transition-colors ${active ? 'border-brand bg-brand/5' : 'border-ink-200 dark:border-ink-700 hover:border-ink-300'}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-4 w-4 rounded-full border-2 ${active ? 'border-brand' : 'border-ink-300'}`}>
                    {active && <span className="block h-full w-full rounded-full bg-brand scale-50" />}
                  </span>
                  <span className="text-sm font-semibold text-ink-900 dark:text-ink-50 flex-1 truncate">{f.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300">{f.type}</span>
                </div>
                {f.description && <p className="text-[11px] text-ink-500 mt-1 pl-6 line-clamp-1">{f.description}</p>}
                <div className="flex items-center gap-1.5 mt-2 pl-6">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300">{fieldCount} fields</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300">{f.pages.length} pages</span>
                </div>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-ink-500 mt-3">Or tap any inspection in the Pending tab inside the phone to run through that flow.</p>
      </Card>

      <Card className="p-5">
        <h3 className="font-display font-bold text-ink-900 dark:text-ink-50">Field app preview</h3>
        <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed mt-2">
          This is what your inspectors see in the field. The app works offline and syncs automatically when reconnected.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2">
          {[
            { icon: CloudOff, t: 'Offline-first' },
            { icon: MapPin, t: 'GPS & EXIF on every photo' },
            { icon: Camera, t: 'Photo annotation' },
            { icon: Wand2, t: 'Live conditional logic' },
            { icon: Mic, t: 'Voice notes' },
            { icon: ScanBarcode, t: 'Barcode auto-populate' },
            { icon: Sparkles, t: 'AI defect detection on photos' },
            { icon: PenLine, t: 'Engineer sign-off' },
          ].map((f) => (
            <div key={f.t} className="flex items-center gap-2.5">
              <div className="h-6 w-6 rounded-md bg-brand/10 text-brand flex items-center justify-center shrink-0">
                <f.icon className="h-3.5 w-3.5" />
              </div>
              <div className="text-xs text-ink-700 dark:text-ink-200">{f.t}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display font-bold text-ink-900 dark:text-ink-50">Preview controls</h3>
        <div className="mt-3 space-y-2.5">
          <Toggle label="Simulate offline mode" value={offline} onChange={setOffline} />
          <Toggle label="Skip required-field validation" value={skipValidation} onChange={setSkipValidation} />
          <Toggle label="Pre-fill with sample data" value={prefill} onChange={setPrefill} />
          <button onClick={reset} className="w-full inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-ink-200 dark:border-ink-700 text-xs font-medium text-ink-700 dark:text-ink-200">
            <RotateCcw className="h-3.5 w-3.5" /> Restart preview
          </button>
        </div>
      </Card>

      <WorkflowStepper stage={stage} />

      <Card className="p-5 bg-brand/5 border-brand/20">
        <div className="text-xs uppercase tracking-wider text-brand font-semibold mb-1">Rollout</div>
        <div className="text-sm text-ink-900 dark:text-ink-50">Available on iOS and Android for all paid workspaces.</div>
      </Card>
    </div>
  );
}

function Toggle({ label, value, onChange }: any) {
  return (
    <button onClick={() => onChange(!value)} className="w-full flex items-center justify-between gap-3 py-1.5">
      <span className="text-xs text-ink-700 dark:text-ink-200 text-left flex-1">{label}</span>
      <span className={`relative w-9 h-5 rounded-full transition-colors ${value ? 'bg-brand' : 'bg-ink-200 dark:bg-ink-700'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${value ? 'translate-x-4' : 'translate-x-0.5'}`} />
      </span>
    </button>
  );
}

function WorkflowStepper({ stage }: any) {
  const steps = [
    'Form built in portal',
    'Conditional logic configured',
    'Lookup lists linked',
    'Workflow rules configured',
    'Form published',
    'Inspector opens app on site',
    'Form completed',
    'Inspector signs off',
    'Form submitted',
    'Auto-workflow fires',
  ];
  const current = useMemo(() => {
    if (stage === 'list' || stage === 'cover') return 5;
    if (stage === 'form') return 6;
    if (stage === 'signoff') return 7;
    if (stage === 'success') return 9;
    return 5;
  }, [stage]);

  return (
    <Card className="p-5">
      <h3 className="font-display font-bold text-ink-900 dark:text-ink-50">Where in the workflow are we?</h3>
      <p className="text-xs text-ink-500 mt-1">The orange step tracks what's happening in the phone.</p>
      <ol className="mt-3 space-y-1">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={i} aria-current={active ? 'step' : undefined} className="flex items-start gap-2">
              <div className={`mt-0.5 h-4 w-4 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 ${active ? 'bg-brand text-white' : done ? 'bg-status-success text-white' : 'bg-ink-200 dark:bg-ink-700 text-ink-500'}`}>
                {done ? <Check className="h-2.5 w-2.5" /> : i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-[11px] leading-snug ${active ? 'text-ink-900 dark:text-ink-50 font-semibold' : done ? 'text-ink-600 dark:text-ink-300' : 'text-ink-400'}`}>{s}</div>
                {active && <span className="inline-block mt-0.5 text-[9px] bg-brand/10 text-brand px-1.5 py-0.5 rounded-full font-semibold">You are here</span>}
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
