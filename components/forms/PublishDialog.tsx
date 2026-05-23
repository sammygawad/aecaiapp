'use client';
import { useMemo, useState } from 'react';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import type { FormSchema } from '@/lib/forms/types';
import { Modal } from './Sheet';
import { Button } from '@/components/aec/Button';
import { cn } from '@/lib/utils';

function validate(form: FormSchema) {
  const errors: Array<{ fieldId: string; message: string }> = [];
  const keys = new Set<string>();
  form.pages.forEach((p) => p.sections.forEach((s) => s.fields.forEach((f) => {
    if (!f.label?.trim()) errors.push({ fieldId: f.id, message: 'Field has no label' });
    if (!f.key?.trim()) errors.push({ fieldId: f.id, message: 'Field has no key' });
    if (keys.has(f.key)) errors.push({ fieldId: f.id, message: `Duplicate key: ${f.key}` });
    keys.add(f.key);
    if (['dropdown', 'multiselect', 'radio'].includes(f.type) && !(f.options || []).length) errors.push({ fieldId: f.id, message: `${f.label}: needs at least one option` });
  })));
  return errors;
}

export function PublishDialog({ open, onClose, form, onPublish }: {
  open: boolean; onClose: () => void; form: FormSchema;
  onPublish: (note: string, inc: 'patch' | 'minor' | 'major') => void;
}) {
  const [note, setNote] = useState('');
  const [inc, setInc] = useState<'patch' | 'minor' | 'major'>('minor');
  const errors = useMemo(() => validate(form), [form]);
  const valid = errors.length === 0;

  return (
    <Modal open={open} onClose={onClose} title="Publish form" size="md" footer={
      <>
        <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
        <Button size="sm" disabled={!valid} onClick={() => { onPublish(note, inc); onClose(); }}>Publish v{nextVersion(form.version, inc)}</Button>
      </>
    }>
      <div className="space-y-4">
        {valid ? (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-status-success/10 text-status-success text-sm">
            <CircleCheck className="h-4 w-4" /> Form validates. Ready to publish.
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-status-danger/10 text-status-danger text-sm space-y-1.5">
            <div className="flex items-center gap-2 font-medium"><TriangleAlert className="h-4 w-4" />Validation failed</div>
            <ul className="text-xs space-y-0.5 pl-6 list-disc">
              {errors.map((e, i) => <li key={i}>{e.message}</li>)}
            </ul>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-1">Version note</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="What changed in this version?" className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30" />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-1">Version increment</label>
          <div className="flex gap-1">
            {(['patch', 'minor', 'major'] as const).map((k) => (
              <button key={k} onClick={() => setInc(k)} className={cn('flex-1 text-xs font-medium py-2 rounded-lg border', inc === k ? 'bg-brand/10 border-brand text-brand' : 'border-ink-200 dark:border-ink-700 text-ink-600')}>
                <div className="capitalize">{k}</div>
                <div className="text-[10px] text-ink-500 tabular-nums">v{form.version} → v{nextVersion(form.version, k)}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-1">In-flight inspections</label>
          <div className="space-y-1.5">
            <label className="flex items-start gap-2 p-2 rounded-lg border border-ink-200 dark:border-ink-700 cursor-pointer">
              <input type="radio" name="inflight" defaultChecked className="mt-0.5 accent-brand" />
              <div>
                <div className="text-sm font-medium text-ink-900 dark:text-ink-50">Continue using current version</div>
                <div className="text-[11px] text-ink-500">Safest — no data loss for in-progress inspections.</div>
              </div>
            </label>
            <label className="flex items-start gap-2 p-2 rounded-lg border border-ink-200 dark:border-ink-700 cursor-pointer">
              <input type="radio" name="inflight" className="mt-0.5 accent-brand" />
              <div>
                <div className="text-sm font-medium text-ink-900 dark:text-ink-50">Force-migrate to new version</div>
                <div className="text-[11px] text-status-warning">May cause data loss on renamed or removed fields.</div>
              </div>
            </label>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function nextVersion(v: string, inc: 'patch' | 'minor' | 'major') {
  const p = v.split('.').map((n) => parseInt(n, 10));
  while (p.length < 3) p.push(0);
  if (inc === 'major') { p[0]++; p[1] = 0; p[2] = 0; }
  else if (inc === 'minor') { p[1]++; p[2] = 0; }
  else p[2]++;
  return p.slice(0, p[2] ? 3 : 2).join('.');
}
