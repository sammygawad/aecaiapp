'use client';
import { useState } from 'react';
import type { FormSchema } from '@/lib/forms/types';
import { useFormsStore } from '@/lib/forms/store';
import { Sheet } from './Sheet';
import { Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

const tabs = ['General', 'Capture', 'Distribution', 'Notifications', 'Retention', 'Report mapping', 'Branding', 'Permissions'] as const;

export function SettingsSheet({ open, onClose, form }: { open: boolean; onClose: () => void; form: FormSchema }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>('General');
  const update = useFormsStore((s) => s.updateForm);
  const patch = (p: Partial<FormSchema>) => update(form.id, (f) => ({ ...f, ...p }));
  const patchSettings = (s: Partial<FormSchema['settings']>) => update(form.id, (f) => ({ ...f, settings: { ...f.settings, ...s } }));

  return (
    <Sheet open={open} onClose={onClose} title="Form settings" description={form.title} width="lg">
      <div className="flex h-full">
        <div className="w-48 shrink-0 border-r border-ink-200 dark:border-ink-700 p-3 space-y-0.5">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={cn('w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium', tab === t ? 'bg-brand/10 text-brand' : 'text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800')}>{t}</button>
          ))}
        </div>
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {tab === 'General' && (
            <>
              <Field label="Title"><Text value={form.title} onChange={(v: string) => patch({ title: v })} /></Field>
              <Field label="Description"><TextArea value={form.description} onChange={(v: string) => patch({ description: v })} /></Field>
              <Field label="Type">
                <div className="flex gap-1">
                  {['Bridge', 'Building', 'Tunnel', 'Custom'].map((t) => (
                    <button key={t} onClick={() => patch({ type: t as any })} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border', form.type === t ? 'bg-brand/10 border-brand text-brand' : 'border-ink-200 dark:border-ink-700 text-ink-600')}>{t}</button>
                  ))}
                </div>
              </Field>
              <Field label="Tags"><Text value={(form.tags || []).join(', ')} onChange={(v: string) => patch({ tags: v.split(',').map((x) => x.trim()).filter(Boolean) })} placeholder="Comma-separated" /></Field>
              <Field label="Language">
                <select value={form.language} onChange={(e) => patch({ language: e.target.value })} className="h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm">
                  <option value="en-GB">English (UK)</option><option value="ar">Arabic</option><option value="es">Spanish</option>
                </select>
              </Field>
              <Field label="Time zone"><Text value={form.timezone} onChange={(v: string) => patch({ timezone: v })} /></Field>
            </>
          )}

          {tab === 'Capture' && (
            <>
              <Toggle label="GPS required at submission" value={form.settings.gpsRequired} onChange={(v: boolean) => patchSettings({ gpsRequired: v })} />
              <Toggle label="Capture timestamp on every change" value={form.settings.captureTimestamps} onChange={(v: boolean) => patchSettings({ captureTimestamps: v })} />
              <Toggle label="Capture device info" value={form.settings.captureDevice} onChange={(v: boolean) => patchSettings({ captureDevice: v })} />
              <Toggle label="Include photo EXIF + GPS" value={form.settings.photoExif} onChange={(v: boolean) => patchSettings({ photoExif: v })} />
              <Toggle label="Offline mode" value={form.settings.offlineMode} onChange={(v: boolean) => patchSettings({ offlineMode: v })} />
              <Toggle label="Element-centric model" value={!!form.settings.elementCentric} onChange={(v: boolean) => patchSettings({ elementCentric: v })} />
            </>
          )}

          {tab === 'Distribution' && (
            <>
              <Field label="Assign to roles">
                <div className="flex flex-wrap gap-1">
                  {['inspector', 'senior', 'qa', 'admin'].map((r) => (
                    <button key={r} className="px-2.5 py-1 rounded-md text-xs border border-ink-200 dark:border-ink-700 text-ink-600 hover:border-brand hover:text-brand capitalize">{r}</button>
                  ))}
                </div>
              </Field>
              <Field label="Public link">
                <div className="flex gap-2">
                  <input readOnly value={form.settings.publicLink || `https://aecai.app/f/${form.id.slice(-8)}`} className="flex-1 h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-xs font-mono" />
                  <button className="h-9 px-3 rounded-lg border border-ink-200 dark:border-ink-700 text-xs inline-flex items-center gap-1"><Copy className="h-3 w-3" />Copy</button>
                </div>
              </Field>
              <Field label="Embed code">
                <textarea readOnly value={`<iframe src="https://aecai.app/f/${form.id.slice(-8)}" width="100%" height="600"></iframe>`} rows={2} className="w-full p-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-xs font-mono" />
              </Field>
            </>
          )}

          {tab === 'Notifications' && (
            <>
              <Field label="On submit"><Text placeholder="engineering@aecai.app" /></Field>
              <Field label="On rule-triggered alert"><Text placeholder="senior@aecai.app" /></Field>
              <div className="flex gap-2 pt-2">
                {['Email', 'In-app', 'Webhook'].map((c) => (
                  <button key={c} className="px-3 py-1.5 rounded-lg text-xs border border-ink-200 dark:border-ink-700 text-ink-600">{c}</button>
                ))}
              </div>
            </>
          )}

          {tab === 'Retention' && (
            <>
              <Field label="Keep submissions for">
                <div className="flex items-center gap-2">
                  <input type="number" value={form.settings.retentionDays} onChange={(e) => patchSettings({ retentionDays: Number(e.target.value) })} className="w-24 h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm tabular-nums" />
                  <span className="text-sm text-ink-500">days</span>
                </div>
              </Field>
              <div className="p-3 rounded-lg bg-status-warning/10 text-status-warning text-xs">Workspace default is 2555 days (7 years). Changing this setting overrides the workspace default for this form only.</div>
            </>
          )}

          {tab === 'Report mapping' && (
            <>
              <p className="text-sm text-ink-600 dark:text-ink-300">Drag field keys onto report sections to control how auto-drafted reports are built.</p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">Field keys</div>
                  {form.pages.flatMap((p) => p.sections.flatMap((s) => s.fields)).slice(0, 12).map((f) => (
                    <div key={f.id} className="px-2.5 py-1.5 rounded border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs font-mono">{f.key}</div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">Report sections</div>
                  {['Summary', 'Findings', 'Photos', 'Recommendations', 'Sign-off'].map((s) => (
                    <div key={s} className="p-3 rounded-lg border border-dashed border-ink-200 dark:border-ink-700 text-xs text-ink-500">{s} — drop fields here</div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'Branding' && (
            <>
              <Field label="Primary colour">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-lg" style={{ background: form.settings.brandingColor || '#F2753D' }} />
                  <Text value={form.settings.brandingColor || '#F2753D'} onChange={(v: string) => patchSettings({ brandingColor: v })} />
                </div>
              </Field>
              <Field label="Header text"><Text placeholder="Appears on printed report header" /></Field>
              <Field label="Footer text"><Text placeholder="Appears on printed report footer" /></Field>
            </>
          )}

          {tab === 'Permissions' && (
            <>
              <Field label="Can edit">
                <div className="flex flex-wrap gap-1">
                  {['senior', 'admin'].map((r) => <span key={r} className="px-2.5 py-1 rounded-md text-xs bg-brand/10 text-brand capitalize">{r}</span>)}
                </div>
              </Field>
              <Field label="Can view">
                <div className="flex flex-wrap gap-1">
                  {['inspector', 'qa'].map((r) => <span key={r} className="px-2.5 py-1 rounded-md text-xs bg-ink-100 dark:bg-ink-800 text-ink-700 capitalize">{r}</span>)}
                </div>
              </Field>
            </>
          )}
        </div>
      </div>
    </Sheet>
  );
}

function Field({ label, children }: any) { return <div><label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-1">{label}</label>{children}</div>; }
function Text({ value = '', onChange, placeholder }: any) { return <input value={value} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} className="w-full h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30" />; }
function TextArea({ value = '', onChange }: any) { return <textarea value={value} onChange={(e) => onChange?.(e.target.value)} rows={3} className="w-full px-2.5 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30" />; }
function Toggle({ label, value, onChange }: any) {
  return (
    <label className="flex items-center justify-between cursor-pointer py-1">
      <span className="text-sm text-ink-700 dark:text-ink-200">{label}</span>
      <button type="button" onClick={() => onChange(!value)} className={cn('relative h-5 w-9 rounded-full transition-colors', value ? 'bg-brand' : 'bg-ink-300 dark:bg-ink-700')}>
        <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all', value ? 'left-4' : 'left-0.5')} />
      </button>
    </label>
  );
}
