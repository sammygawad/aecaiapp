'use client';
import { useState } from 'react';
import { Copy, Plus, Trash2, X, GitBranch, ExternalLink } from 'lucide-react';
import type { Field, FieldType, FormSchema, InlineRule, Option } from '@/lib/forms/types';
import { useFormsStore } from '@/lib/forms/store';
import { cn } from '@/lib/utils';

const tabs = ['Properties', 'Rules', 'Visibility', 'Help'] as const;

export function Properties({ form, field, onClose }: { form: FormSchema; field: Field; onClose: () => void }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Properties');
  const updateField = useFormsStore((s) => s.updateField);
  const deleteField = useFormsStore((s) => s.deleteField);

  const patch = (p: Partial<Field>) => updateField(form.id, field.id, p);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-ink-900">
      <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-2">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] uppercase tracking-wider text-ink-400 font-semibold">Field</div>
          <div className="font-display font-semibold text-ink-900 dark:text-ink-50 capitalize truncate">{field.type.replace(/([a-z])([A-Z])/g, '$1 $2')}</div>
        </div>
        <button onClick={() => deleteField(form.id, field.id)} className="h-7 w-7 rounded text-ink-400 hover:text-status-danger hover:bg-status-danger/10 flex items-center justify-center" title="Delete field"><Trash2 className="h-3.5 w-3.5" /></button>
        <button onClick={onClose} className="h-7 w-7 rounded text-ink-400 hover:text-ink-900 hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center" title="Close"><X className="h-3.5 w-3.5" /></button>
      </div>
      <div className="flex px-2 border-b border-ink-200 dark:border-ink-800">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn('px-3 py-2 text-xs font-medium border-b-2 -mb-px', tab === t ? 'border-brand text-ink-900 dark:text-ink-50' : 'border-transparent text-ink-500 hover:text-ink-900')}>{t}</button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
        {tab === 'Properties' && <PropertiesPanel field={field} patch={patch} />}
        {tab === 'Rules' && <RulesPanel field={field} patch={patch} formId={form.id} />}
        {tab === 'Visibility' && <VisibilityPanel field={field} patch={patch} />}
        {tab === 'Help' && <HelpPanel field={field} patch={patch} />}
      </div>
    </div>
  );
}

function Row({ label, children, hint }: any) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-ink-600 dark:text-ink-300 mb-1">{label}</label>
      {children}
      {hint && <div className="text-[10px] text-ink-400 mt-1">{hint}</div>}
    </div>
  );
}

function Text({ value, onChange, placeholder, mono }: any) {
  return <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cn('w-full h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30', mono && 'font-mono')} />;
}

function Num({ value, onChange, placeholder }: any) {
  return <input type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} placeholder={placeholder} className="w-full h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand/30" />;
}

function Toggle({ label, value, onChange }: { label: string; value?: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between cursor-pointer py-1">
      <span className="text-sm text-ink-700 dark:text-ink-200">{label}</span>
      <button type="button" onClick={() => onChange(!value)} className={cn('relative h-5 w-9 rounded-full transition-colors', value ? 'bg-brand' : 'bg-ink-300 dark:bg-ink-700')}>
        <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all', value ? 'left-4' : 'left-0.5')} />
      </button>
    </label>
  );
}

function Select({ value, onChange, options }: { value?: string; onChange: (v: string) => void; options: Array<{ value: string; label: string }> }) {
  return (
    <select value={value || ''} onChange={(e) => onChange(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30">
      <option value="">Select...</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function Chips<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: Array<{ value: T; label: string }> }) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} className={cn('px-2.5 py-1 rounded-md text-xs font-medium border', value === o.value ? 'bg-brand/10 border-brand text-brand' : 'border-ink-200 dark:border-ink-700 text-ink-600 hover:border-ink-300')}>{o.label}</button>
      ))}
    </div>
  );
}

function OptionsEditor({ options = [], onChange }: { options?: Option[]; onChange: (v: Option[]) => void }) {
  return (
    <div className="space-y-1.5">
      {options.map((o, i) => (
        <div key={i} className="flex gap-1">
          <input value={o.value} onChange={(e) => { const n = [...options]; n[i] = { ...n[i], value: e.target.value }; onChange(n); }} placeholder="value" className="w-20 h-8 px-2 rounded border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs font-mono" />
          <input value={o.label} onChange={(e) => { const n = [...options]; n[i] = { ...n[i], label: e.target.value }; onChange(n); }} placeholder="Label" className="flex-1 h-8 px-2 rounded border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs" />
          <button onClick={() => onChange(options.filter((_, idx) => idx !== i))} className="h-8 w-8 rounded text-ink-400 hover:text-status-danger hover:bg-status-danger/10 flex items-center justify-center"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      ))}
      <button onClick={() => onChange([...options, { value: `opt${options.length + 1}`, label: `Option ${options.length + 1}` }])} className="text-xs text-brand font-medium inline-flex items-center gap-1"><Plus className="h-3 w-3" />Add option</button>
    </div>
  );
}

function PropertiesPanel({ field, patch }: { field: Field; patch: (p: Partial<Field>) => void }) {
  const lookups = useFormsStore((s) => s.lookups);

  return (
    <div className="space-y-3.5">
      <Row label="Label"><Text value={field.label} onChange={(v: string) => patch({ label: v })} /></Row>
      <Row label="Field key" hint="Lowercase, numbers, underscores">
        <div className="flex gap-1">
          <Text mono value={field.key} onChange={(v: string) => patch({ key: v.toLowerCase().replace(/[^a-z0-9_]/g, '') })} />
          <button onClick={() => navigator.clipboard?.writeText(field.key)} className="h-9 w-9 rounded-lg border border-ink-200 dark:border-ink-700 text-ink-500 hover:text-ink-900 flex items-center justify-center"><Copy className="h-3.5 w-3.5" /></button>
        </div>
      </Row>
      <Row label="Description"><Text value={field.description} onChange={(v: string) => patch({ description: v })} placeholder="Shown beneath label" /></Row>
      <Row label="Placeholder"><Text value={field.placeholder} onChange={(v: string) => patch({ placeholder: v })} /></Row>
      <Row label="Default value"><Text value={field.defaultValue} onChange={(v: string) => patch({ defaultValue: v })} /></Row>
      <div className="flex flex-col gap-1 pt-1 border-t border-ink-100 dark:border-ink-800">
        <Toggle label="Required" value={field.required} onChange={(v) => patch({ required: v })} />
        <Toggle label="Read-only" value={field.readOnly} onChange={(v) => patch({ readOnly: v })} />
      </div>

      {TypeSpecific({ field, patch, lookups })}
    </div>
  );
}

function TypeSpecific({ field, patch, lookups }: any) {
  const t: FieldType = field.type;
  const pt = <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3" />;

  if (t === 'text' || t === 'textarea') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Min length"><Num value={field.minLength} onChange={(v: any) => patch({ minLength: v })} /></Row>
        <Row label="Max length"><Num value={field.maxLength} onChange={(v: any) => patch({ maxLength: v })} /></Row>
        <Row label="Format"><Chips value={field.format || 'free'} onChange={(v: any) => patch({ format: v })} options={[
          { value: 'free', label: 'Free' }, { value: 'email', label: 'Email' }, { value: 'phone', label: 'Phone' }, { value: 'url', label: 'URL' }, { value: 'regex', label: 'Regex' },
        ]} /></Row>
        {field.format === 'regex' && <Row label="Regex pattern"><Text mono value={field.regex} onChange={(v: string) => patch({ regex: v })} /></Row>}
      </div>
    );
  }
  if (t === 'number' || t === 'currency') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Row label="Min"><Num value={field.min} onChange={(v: any) => patch({ min: v })} /></Row>
          <Row label="Max"><Num value={field.max} onChange={(v: any) => patch({ max: v })} /></Row>
          <Row label="Step"><Num value={field.step} onChange={(v: any) => patch({ step: v })} /></Row>
          <Row label="Precision"><Num value={field.precision} onChange={(v: any) => patch({ precision: v })} /></Row>
        </div>
        {t === 'number' && <Row label="Unit"><Chips value={field.unit || ''} onChange={(v: any) => patch({ unit: v })} options={[
          { value: 'mm', label: 'mm' }, { value: 'm', label: 'm' }, { value: 'kN', label: 'kN' }, { value: 'MPa', label: 'MPa' }, { value: '%', label: '%' }, { value: '°C', label: '°C' },
        ]} /></Row>}
      </div>
    );
  }
  if (t === 'dropdown' || t === 'multiselect' || t === 'radio') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Options"><OptionsEditor options={field.options} onChange={(v: Option[]) => patch({ options: v })} /></Row>
      </div>
    );
  }
  if (t === 'rating') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Scale"><Chips value={String(field.ratingMax || 5)} onChange={(v: any) => patch({ ratingMax: Number(v) })} options={[{ value: '5', label: '1-5' }, { value: '10', label: '1-10' }]} /></Row>
        <Row label="Style"><Chips value={field.ratingStyle || 'stars'} onChange={(v: any) => patch({ ratingStyle: v })} options={[{ value: 'stars', label: 'Stars' }, { value: 'numeric', label: 'Numeric' }]} /></Row>
      </div>
    );
  }
  if (t === 'photo' || t === 'multiphoto') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        {t === 'multiphoto' && <Row label="Max photos"><Num value={field.maxPhotos} onChange={(v: any) => patch({ maxPhotos: v })} /></Row>}
        <Toggle label="Require GPS in metadata" value={field.requireGps} onChange={(v) => patch({ requireGps: v })} />
        <Toggle label="Allow annotation" value={field.allowAnnotation} onChange={(v) => patch({ allowAnnotation: v })} />
        <Row label="Min resolution"><Chips value={field.minResolution || 'any'} onChange={(v: any) => patch({ minResolution: v })} options={[
          { value: 'any', label: 'Any' }, { value: '1080p', label: '1080p' }, { value: '4MP', label: '4MP' },
        ]} /></Row>
      </div>
    );
  }
  if (t === 'gps') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Required accuracy (m)"><Num value={field.accuracy} onChange={(v: any) => patch({ accuracy: v })} /></Row>
        <Row label="Re-acquire after (s)"><Num value={field.reacquireAfter} onChange={(v: any) => patch({ reacquireAfter: v })} /></Row>
      </div>
    );
  }
  if (t === 'barcode') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Lookup list"><Select value={field.lookupId} onChange={(v) => patch({ lookupId: v })} options={lookups.map((l: any) => ({ value: l.id, label: l.name }))} /></Row>
        <Row label="Format"><Chips value={field.barcodeFormat || 'any'} onChange={(v: any) => patch({ barcodeFormat: v })} options={[
          { value: 'any', label: 'Any' }, { value: 'code128', label: 'Code 128' }, { value: 'qr', label: 'QR' }, { value: 'datamatrix', label: 'Data Matrix' },
        ]} /></Row>
      </div>
    );
  }
  if (t === 'calculation') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Formula" hint="Use $field_key to reference fields. Functions: min, max, avg, sum, round, if">
          <textarea value={field.formula || ''} onChange={(e) => patch({ formula: e.target.value })} rows={3} className="w-full px-2.5 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand/30" />
        </Row>
        <Row label="Output type"><Chips value={field.outputType || 'number'} onChange={(v: any) => patch({ outputType: v })} options={[
          { value: 'number', label: 'Number' }, { value: 'text', label: 'Text' }, { value: 'boolean', label: 'Boolean' },
        ]} /></Row>
        <Row label="Unit"><Text value={field.unit} onChange={(v: string) => patch({ unit: v })} placeholder="m², kN" /></Row>
        <Toggle label="Hide from inspector" value={field.hideFromInspector} onChange={(v) => patch({ hideFromInspector: v })} />
        <button className="w-full h-8 rounded-lg border border-ink-200 dark:border-ink-700 text-xs font-medium text-ink-700 hover:border-brand hover:text-brand">Evaluate test</button>
      </div>
    );
  }
  if (t === 'subform' || t === 'repeating') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Repeat label"><Text value={field.repeatLabel} onChange={(v: string) => patch({ repeatLabel: v })} placeholder="Add another defect" /></Row>
        <div className="grid grid-cols-2 gap-2">
          <Row label="Min reps"><Num value={field.minReps} onChange={(v: any) => patch({ minReps: v })} /></Row>
          <Row label="Max reps"><Num value={field.maxReps} onChange={(v: any) => patch({ maxReps: v })} /></Row>
        </div>
      </div>
    );
  }
  if (t === 'elementblock') {
    const all = ['Beam', 'Column', 'Slab', 'Abutment', 'Pier', 'Bearing', 'Joint', 'Handrail', 'Deck'];
    const selected = field.elementTypes && field.elementTypes.length ? field.elementTypes : all;
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="ID prefix"><Text value={field.idPrefix} onChange={(v: string) => patch({ idPrefix: v })} /></Row>
        <Toggle label="Allow custom element type" value={field.allowCustomType !== false} onChange={(v) => patch({ allowCustomType: v })} />
        <Row label="Element types">
          <div className="flex flex-wrap gap-1">
            {all.map((a) => {
              const on = selected.includes(a);
              return (
                <button type="button" key={a} onClick={() => patch({ elementTypes: on ? selected.filter((x: string) => x !== a) : [...selected, a] })} className={`h-7 px-2 rounded-full text-[11px] font-medium ${on ? 'bg-brand text-white' : 'bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200'}`}>{a}</button>
              );
            })}
          </div>
        </Row>
        <Toggle label="Auto-run CV on element photos" value={field.autoRunCv} onChange={(v) => patch({ autoRunCv: v })} />
      </div>
    );
  }
  if (t === 'customobservation') {
    const tokens = ['{element_type}', '{element_id}', '{element_location}', '{site}', '{date}', '{inspector}'];
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Template">
          <textarea value={field.observationTemplate || ''} onChange={(e) => patch({ observationTemplate: e.target.value })} rows={3} placeholder="e.g. {element_type} {element_id} inspected by {inspector} on {date}." className="w-full px-2.5 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs focus:outline-none focus:ring-2 focus:ring-brand/30" />
        </Row>
        <Row label="Tokens">
          <div className="flex flex-wrap gap-1">
            {tokens.map((t) => (
              <button type="button" key={t} onClick={() => patch({ observationTemplate: (field.observationTemplate || '') + ' ' + t })} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300 hover:bg-brand hover:text-white">{t}</button>
            ))}
          </div>
        </Row>
      </div>
    );
  }
  if (t === 'defect') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Toggle label="Auto-run CV on photos" value={field.autoRunCv} onChange={(v) => patch({ autoRunCv: v })} />
        <Row label="Severity rubric"><Chips value={field.severityRubric || 'BD 63'} onChange={(v: any) => patch({ severityRubric: v })} options={[
          { value: 'BD 63', label: 'BD 63' }, { value: 'CS 450', label: 'CS 450' }, { value: 'Custom', label: 'Custom' },
        ]} /></Row>
      </div>
    );
  }
  if (t === 'lookup') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Lookup list"><Select value={field.lookupId} onChange={(v) => patch({ lookupId: v })} options={lookups.map((l: any) => ({ value: l.id, label: l.name }))} /></Row>
      </div>
    );
  }
  if (t === 'static' || t === 'computed') {
    return (
      <div className="pt-1 border-t border-ink-100 dark:border-ink-800 space-y-3">
        <Row label="Content">
          <textarea value={field.content || ''} onChange={(e) => patch({ content: e.target.value })} rows={3} className="w-full px-2.5 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs focus:outline-none focus:ring-2 focus:ring-brand/30" />
        </Row>
      </div>
    );
  }
  return null;
}

function RulesPanel({ field, patch, formId }: { field: Field; patch: (p: Partial<Field>) => void; formId: string }) {
  const rules = field.rules || [];
  const updateRules = (next: InlineRule[]) => patch({ rules: next });

  return (
    <div className="space-y-3">
      {rules.map((r, i) => (
        <div key={r.id} className="rounded-lg border border-ink-200 dark:border-ink-700 p-3 space-y-2 bg-ink-50 dark:bg-ink-800/40">
          <div className="flex items-center justify-between">
            <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">Rule {i + 1}</div>
            <button onClick={() => updateRules(rules.filter((_, idx) => idx !== i))} className="text-ink-400 hover:text-status-danger"><Trash2 className="h-3 w-3" /></button>
          </div>
          <div className="text-[11px] text-ink-500">When this field</div>
          <div className="flex gap-1">
            <select value={r.when.op} onChange={(e) => { const n = [...rules]; n[i] = { ...r, when: { ...r.when, op: e.target.value as any } }; updateRules(n); }} className="flex-1 h-8 px-2 rounded border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs">
              <option value="eq">equals</option><option value="neq">not equals</option><option value="contains">contains</option><option value="empty">is empty</option><option value="gt">greater than</option><option value="lt">less than</option><option value="regex">matches regex</option>
            </select>
            {r.when.op !== 'empty' && (
              <input value={r.when.value || ''} onChange={(e) => { const n = [...rules]; n[i] = { ...r, when: { ...r.when, value: e.target.value } }; updateRules(n); }} className="flex-1 h-8 px-2 rounded border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs" placeholder="value" />
            )}
          </div>
          <div className="text-[11px] text-ink-500 pt-1">Then</div>
          <div className="flex flex-wrap gap-1">
            {['show', 'hide', 'require', 'unrequire', 'setvalue', 'skipto', 'alert'].map((a) => {
              const active = r.then.some((x) => x.action === a);
              return (
                <button key={a} onClick={() => {
                  const n = [...rules];
                  const has = r.then.some((x) => x.action === a);
                  n[i] = { ...r, then: has ? r.then.filter((x) => x.action !== a) : [...r.then, { action: a as any }] };
                  updateRules(n);
                }} className={cn('px-2 py-0.5 rounded text-[10px] border', active ? 'bg-brand text-white border-brand' : 'border-ink-200 dark:border-ink-700 text-ink-600')}>{a}</button>
              );
            })}
          </div>
          <div className="pt-1 text-[10px] text-ink-500 italic">
            When <span className="text-ink-700 dark:text-ink-200 font-medium">{field.label}</span> {r.when.op}{r.when.op !== 'empty' ? ` "${r.when.value || '…'}"` : ''}, {r.then.map((t) => t.action).join(' + ') || '…'}.
          </div>
        </div>
      ))}
      <button onClick={() => updateRules([...rules, { id: 'r_' + Math.random().toString(36).slice(2, 7), when: { op: 'eq', value: '' }, then: [] }])} className="w-full h-9 rounded-lg border border-dashed border-ink-300 dark:border-ink-700 text-xs text-ink-600 hover:text-brand hover:border-brand flex items-center justify-center gap-1"><Plus className="h-3.5 w-3.5" />Add rule</button>
      <a href={`/forms/${formId}/rules`} className="flex items-center justify-center gap-1 text-[11px] text-brand font-medium pt-1">Open in Advanced Rules editor <ExternalLink className="h-3 w-3" /></a>
    </div>
  );
}

function VisibilityPanel({ field, patch }: { field: Field; patch: (p: Partial<Field>) => void }) {
  const roles = [
    { k: 'inspector', label: 'Inspector' },
    { k: 'senior', label: 'Senior Engineer' },
    { k: 'qa', label: 'QA' },
    { k: 'admin', label: 'Admin' },
  ];
  const devices: Array<{ k: 'mobile' | 'tablet' | 'desktop'; label: string }> = [
    { k: 'mobile', label: 'Mobile' }, { k: 'tablet', label: 'Tablet' }, { k: 'desktop', label: 'Desktop' },
  ];
  const vr = field.visibleRoles || [];
  const vd = field.visibleDevices || [];
  return (
    <div className="space-y-4">
      <Row label="Visible to roles">
        <div className="flex flex-wrap gap-1">
          {roles.map((r) => {
            const on = vr.includes(r.k);
            return <button key={r.k} onClick={() => patch({ visibleRoles: on ? vr.filter((x) => x !== r.k) : [...vr, r.k] })} className={cn('px-2.5 py-1 rounded-md text-xs border', on ? 'bg-brand/10 border-brand text-brand' : 'border-ink-200 dark:border-ink-700 text-ink-600')}>{r.label}</button>;
          })}
        </div>
      </Row>
      <Row label="Visible on devices">
        <div className="flex flex-wrap gap-1">
          {devices.map((d) => {
            const on = vd.includes(d.k);
            return <button key={d.k} onClick={() => patch({ visibleDevices: on ? vd.filter((x) => x !== d.k) : [...vd, d.k] })} className={cn('px-2.5 py-1 rounded-md text-xs border', on ? 'bg-brand/10 border-brand text-brand' : 'border-ink-200 dark:border-ink-700 text-ink-600')}>{d.label}</button>;
          })}
        </div>
      </Row>
      <Toggle label="Print in report" value={field.printInReport !== false} onChange={(v) => patch({ printInReport: v })} />
      <Toggle label="Show in audit summary" value={!!field.showInAudit} onChange={(v) => patch({ showInAudit: v })} />
    </div>
  );
}

function HelpPanel({ field, patch }: { field: Field; patch: (p: Partial<Field>) => void }) {
  return (
    <div className="space-y-3">
      <Row label="Inline help text"><Text value={field.helpText} onChange={(v: string) => patch({ helpText: v })} placeholder="Shown when inspector taps the ? icon" /></Row>
      <Row label="Reference image URL"><Text value={field.helpImage} onChange={(v: string) => patch({ helpImage: v })} placeholder="https://..." /></Row>
      <Row label="Video URL"><Text value={field.helpVideo} onChange={(v: string) => patch({ helpVideo: v })} placeholder="https://vimeo.com/..." /></Row>
    </div>
  );
}
