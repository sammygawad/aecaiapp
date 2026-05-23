'use client';
import { useMemo, useState } from 'react';
import { ChevronLeft, Camera, Sparkles, Wand as Wand2, TriangleAlert as AlertTriangle, Plus, X, Copy, BookOpen, ClipboardList, CircleAlert, Clock3, Trash2 } from 'lucide-react';
import { usePreviewStore, elementProgress, interpolateTemplate } from '@/lib/forms/preview-store';
import { inspections } from '@/lib/mock/data';

const ELEMENT_TYPES = ['Beam', 'Column', 'Slab', 'Abutment', 'Pier', 'Bearing', 'Joint', 'Handrail', 'Deck', 'Custom'];

const DIM_SCHEMA: Record<string, Array<{ key: string; label: string; unit: string }>> = {
  Beam: [{ key: 'length_m', label: 'Length', unit: 'm' }, { key: 'width_mm', label: 'Width', unit: 'mm' }, { key: 'depth_mm', label: 'Depth', unit: 'mm' }],
  Column: [{ key: 'height_m', label: 'Height', unit: 'm' }, { key: 'width_mm', label: 'Width', unit: 'mm' }, { key: 'depth_mm', label: 'Depth', unit: 'mm' }],
  Slab: [{ key: 'length_m', label: 'Length', unit: 'm' }, { key: 'width_m', label: 'Width', unit: 'm' }, { key: 'thickness_mm', label: 'Thickness', unit: 'mm' }],
  Abutment: [{ key: 'height_m', label: 'Height', unit: 'm' }, { key: 'width_m', label: 'Width', unit: 'm' }],
  Pier: [{ key: 'height_m', label: 'Height', unit: 'm' }, { key: 'diameter_mm', label: 'Diameter', unit: 'mm' }],
  Bearing: [{ key: 'width_mm', label: 'Width', unit: 'mm' }, { key: 'height_mm', label: 'Height', unit: 'mm' }],
  Joint: [{ key: 'length_m', label: 'Length', unit: 'm' }, { key: 'gap_mm', label: 'Gap', unit: 'mm' }],
  Handrail: [{ key: 'length_m', label: 'Length', unit: 'm' }, { key: 'height_mm', label: 'Height', unit: 'mm' }],
  Deck: [{ key: 'length_m', label: 'Length', unit: 'm' }, { key: 'width_m', label: 'Width', unit: 'm' }, { key: 'thickness_mm', label: 'Thickness', unit: 'mm' }],
  Custom: [{ key: 'note', label: 'Spec', unit: '' }],
};

const SAMPLE_PHOTOS = [
  'https://images.pexels.com/photos/209251/pexels-photo-209251.jpeg?auto=compress&cs=tinysrgb&w=600',
  'https://images.pexels.com/photos/208745/pexels-photo-208745.jpeg?auto=compress&cs=tinysrgb&w=600',
  'https://images.pexels.com/photos/1905075/pexels-photo-1905075.jpeg?auto=compress&cs=tinysrgb&w=600',
];

const DEFECT_TYPES = ['Cracking', 'Spalling', 'Delamination', 'Exposed reinforcement', 'Staining', 'Corrosion'];
const SEVERITIES: Array<'Low' | 'Medium' | 'High' | 'Critical'> = ['Low', 'Medium', 'High', 'Critical'];
const SEVERITY_RUBRIC: Record<string, string> = {
  Low: 'Cosmetic only. No structural concern. Log and monitor.',
  Medium: 'Minor defect. Does not affect serviceability. Scheduled repair.',
  High: 'Significant defect. Reduces service life. Plan repair within cycle.',
  Critical: 'Immediate action. Supervisor countersign required. Structural risk.',
};
const STANDARDS = ['BD 63', 'CS 450', 'CS 454', 'BS EN 1990', 'IStructE RAAC'];

const COMMON_OBS = [
  'Surface condition of {element_type} {element_id} at {element_location} recorded; no defects outside tolerance.',
  '{element_id} inspected by {inspector} on {date}. Consistent with previous survey at {site}.',
  'Minor surface staining on {element_type} {element_id}; no action required.',
  'Access restricted to {element_id}; partial inspection only.',
  '{element_type} {element_id} requires follow-up at next cycle.',
];

export function ElementEditor({ onBack }: { onBack: () => void }) {
  const { elements, activeElementId, updateElement, removeElement, duplicateElement, setElementStatus, appendAudit, selectedInspectionId } = usePreviewStore();
  const el = elements.find((e) => e.id === activeElementId);
  const [rubricFor, setRubricFor] = useState<string | null>(null);
  const [polishing, setPolishing] = useState(false);
  const [accessPrompt, setAccessPrompt] = useState(false);
  const [accessReason, setAccessReason] = useState('');
  const [auditOpen, setAuditOpen] = useState(false);

  const ctx = useMemo(() => {
    const insp = inspections.find((i) => i.id === selectedInspectionId);
    return {
      element_type: el?.elementType || '',
      element_id: el?.elementId || '',
      element_location: el?.location || 'unspecified',
      site: insp?.site || 'site',
      date: new Date().toLocaleDateString(),
      inspector: "Liam O'Connell",
    };
  }, [el, selectedInspectionId]);

  if (!el) return null;

  const dimFields = DIM_SCHEMA[el.elementType] || DIM_SCHEMA.Custom;
  const progress = elementProgress(el);

  const polishNotes = () => {
    if (!el.engineeringNotes) return;
    setPolishing(true);
    setTimeout(() => {
      const polished = `${el.engineeringNotes.trim()} The ${el.elementType.toLowerCase()} ${el.elementId} at ${ctx.element_location} was inspected per AECAI standard workflow; observations recorded are consistent with current condition rating.`;
      updateElement(el.id, { polishedNotes: polished });
      appendAudit(el.id, 'AI polished engineering notes');
      setPolishing(false);
    }, 900);
  };

  const runCv = () => {
    setTimeout(() => {
      const newDefect = {
        id: 'd_' + Math.random().toString(36).slice(2, 8),
        type: 'Spalling',
        severity: 'Medium' as const,
        note: 'Detected by CV engine on uploaded photo',
        confidence: 64,
        lowConfidence: true,
      };
      updateElement(el.id, { defects: [...el.defects, newDefect] });
      appendAudit(el.id, 'CV detected spalling (low-confidence 64%)');
    }, 600);
  };

  return (
    <>
      <div className="h-11 flex items-center gap-2 border-b border-ink-100 dark:border-ink-700 px-3">
        <button onClick={onBack} className="h-8 w-8 flex items-center justify-center text-ink-500" aria-label="Back"><ChevronLeft className="h-4 w-4" /></button>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-ink-500 truncate">{el.elementType} · {el.location || 'Location pending'}</div>
          <div className="text-[12px] font-semibold text-ink-900 dark:text-ink-50 truncate">{el.elementId}</div>
        </div>
        <ProgressRing value={progress} />
      </div>

      {el.status === 'inaccessible' && (
        <div className="bg-status-warningBg text-status-warning text-[10px] px-4 py-1.5 flex items-center gap-1.5 border-b border-status-warning/20">
          <CircleAlert className="h-3 w-3" /> Could not access — {el.inaccessibleReason}
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-3">
        {/* Identity */}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3 space-y-2.5">
          <Label>Element type</Label>
          <div className="flex gap-1.5 flex-wrap">
            {ELEMENT_TYPES.map((t) => (
              <button key={t} onClick={() => updateElement(el.id, { elementType: t, dimensions: {} })} className={`h-7 px-2.5 rounded-full text-[11px] font-medium ${el.elementType === t ? 'bg-brand text-white' : 'bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200'}`}>
                {t}
              </button>
            ))}
          </div>
          {el.elementType === 'Custom' && (
            <input value={el.customType || ''} onChange={(e) => updateElement(el.id, { customType: e.target.value })} placeholder="Custom type name" className="w-full h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-[12px]" />
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <Label>Element ID</Label>
              <div className="flex gap-1 mt-1">
                <input value={el.elementId} onChange={(e) => updateElement(el.id, { elementId: e.target.value })} className="flex-1 h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-[12px]" />
                <button onClick={() => updateElement(el.id, { elementId: `${el.elementType[0]}-${Math.floor(Math.random() * 90 + 10)}` })} title="Auto-suggest" className="h-9 px-2 rounded-lg bg-ink-100 dark:bg-ink-700 text-[10px] font-medium text-ink-700 dark:text-ink-200 inline-flex items-center gap-1">
                  <Wand2 className="h-3 w-3" /> Auto
                </button>
              </div>
            </div>
            <div>
              <Label>Location</Label>
              <input value={el.location} onChange={(e) => updateElement(el.id, { location: e.target.value })} placeholder="e.g. Span 1, north edge" className="w-full h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-[12px] mt-1" />
            </div>
          </div>
        </div>

        {/* Dimensions */}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <Label>Dimensions</Label>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {dimFields.map((d) => (
              <div key={d.key}>
                <div className="text-[10px] text-ink-500">{d.label}</div>
                <div className="relative mt-0.5">
                  <input
                    type={d.unit ? 'number' : 'text'}
                    value={(el.dimensions[d.key] as any) ?? ''}
                    onChange={(ev) => updateElement(el.id, { dimensions: { ...el.dimensions, [d.key]: d.unit ? parseFloat(ev.target.value) || 0 : ev.target.value } })}
                    className="w-full h-9 pl-2 pr-8 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-[12px]"
                  />
                  {d.unit && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-ink-400">{d.unit}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Photos & defects */}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <div className="flex items-center justify-between">
            <Label>Photos &amp; defects</Label>
            <button onClick={runCv} className="text-[10px] text-brand font-semibold inline-flex items-center gap-1"><Sparkles className="h-3 w-3" /> Run CV</button>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {el.photos.map((p, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-ink-100 dark:bg-ink-800">
                <img src={p} className="w-full h-full object-cover" alt="" />
                <button onClick={() => updateElement(el.id, { photos: el.photos.filter((_, j) => j !== i) })} className="absolute top-1 right-1 h-5 w-5 rounded-full bg-ink-900/70 text-white flex items-center justify-center">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {el.photos.length < 6 && (
              <button
                onClick={() => updateElement(el.id, { photos: [...el.photos, SAMPLE_PHOTOS[el.photos.length % SAMPLE_PHOTOS.length]] })}
                className="aspect-square rounded-lg border-2 border-dashed border-ink-300 dark:border-ink-600 flex flex-col items-center justify-center text-ink-500 text-[10px] gap-1"
              >
                <Camera className="h-4 w-4" /> Add photo
              </button>
            )}
          </div>

          <div className="mt-3 space-y-2">
            {el.defects.map((d) => (
              <div key={d.id} className={`rounded-lg border p-2 ${d.severity === 'Critical' ? 'border-status-danger/50 bg-status-dangerBg' : 'border-ink-200 dark:border-ink-700'}`}>
                <div className="flex items-center gap-2">
                  <select value={d.type} onChange={(e) => updateElement(el.id, { defects: el.defects.map((x) => x.id === d.id ? { ...x, type: e.target.value } : x) })} className="h-7 text-[11px] rounded bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 px-1.5">
                    {DEFECT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                  <div className="flex-1 flex gap-1">
                    {SEVERITIES.map((s) => (
                      <button key={s} onClick={() => updateElement(el.id, { defects: el.defects.map((x) => x.id === d.id ? { ...x, severity: s } : x) })}
                        className={`flex-1 h-7 rounded text-[10px] font-semibold ${d.severity === s ? (s === 'Critical' ? 'bg-status-danger text-white' : s === 'High' ? 'bg-status-warning text-white' : 'bg-brand text-white') : 'bg-ink-100 dark:bg-ink-700 text-ink-600'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setRubricFor(rubricFor === d.id ? null : d.id)} className="h-7 w-7 rounded bg-ink-100 dark:bg-ink-700 text-ink-600 flex items-center justify-center" title="Severity rubric">
                    <CircleAlert className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => updateElement(el.id, { defects: el.defects.filter((x) => x.id !== d.id) })} className="h-7 w-7 rounded text-ink-400" aria-label="Remove">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {rubricFor === d.id && (
                  <div className="mt-1.5 p-2 rounded bg-ink-50 dark:bg-ink-800 text-[10px] text-ink-700 dark:text-ink-200">
                    <div className="font-semibold text-ink-900 dark:text-ink-50 mb-0.5">{d.severity}</div>
                    {SEVERITY_RUBRIC[d.severity]}
                  </div>
                )}
                {d.lowConfidence && (
                  <div className="mt-1.5 text-[10px] text-status-warning inline-flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Low-confidence detection ({d.confidence}%) — please review
                  </div>
                )}
                <input value={d.note || ''} onChange={(e) => updateElement(el.id, { defects: el.defects.map((x) => x.id === d.id ? { ...x, note: e.target.value } : x) })} placeholder="Note" className="w-full mt-1.5 h-7 px-2 rounded bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 text-[11px]" />
              </div>
            ))}
            <button
              onClick={() => updateElement(el.id, { defects: [...el.defects, { id: 'd_' + Math.random().toString(36).slice(2, 8), type: 'Cracking', severity: 'Low', note: '' }] })}
              className="w-full h-8 rounded-lg border border-dashed border-ink-300 dark:border-ink-600 text-[11px] text-ink-500 inline-flex items-center justify-center gap-1"
            >
              <Plus className="h-3 w-3" /> Add defect
            </button>
          </div>
        </div>

        {/* Engineering notes */}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <div className="flex items-center justify-between">
            <Label>Engineering notes</Label>
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-brand/10 text-brand font-semibold inline-flex items-center gap-1"><Sparkles className="h-2.5 w-2.5" /> AI will polish</span>
          </div>
          <textarea value={el.engineeringNotes} onChange={(e) => updateElement(el.id, { engineeringNotes: e.target.value })} rows={3} placeholder="Your observations in plain language..." className="w-full mt-1.5 p-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-[12px]" />
          <button onClick={polishNotes} disabled={!el.engineeringNotes || polishing} className="mt-2 w-full h-8 rounded-lg bg-ink-900 text-white text-[11px] font-semibold disabled:bg-ink-200 dark:disabled:bg-ink-700 disabled:text-ink-400 inline-flex items-center justify-center gap-1">
            <Wand2 className="h-3 w-3" /> {polishing ? 'Polishing...' : 'Polish with AI'}
          </button>
          {el.polishedNotes && (
            <div className="mt-2 p-2 rounded-lg bg-brand/5 border border-brand/20 text-[11px] text-ink-800 dark:text-ink-200 leading-relaxed">
              <div className="text-[9px] uppercase tracking-wider text-brand font-semibold mb-0.5">Polished</div>
              {el.polishedNotes}
            </div>
          )}
        </div>

        {/* Custom observations */}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <Label>Common observations</Label>
          <div className="mt-2 space-y-1.5">
            {COMMON_OBS.slice(0, 3).map((tpl, i) => (
              <button key={i} onClick={() => {
                const obs = { id: 'o_' + Math.random().toString(36).slice(2, 8), template: tpl, text: interpolateTemplate(tpl, ctx) };
                updateElement(el.id, { customObservations: [...el.customObservations, obs] });
              }} className="w-full text-left p-2 rounded-lg border border-ink-200 dark:border-ink-700 hover:border-brand hover:bg-brand/5 text-[11px] text-ink-700 dark:text-ink-200 leading-snug">
                {interpolateTemplate(tpl, ctx)}
              </button>
            ))}
          </div>
          {el.customObservations.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {el.customObservations.map((o) => (
                <div key={o.id} className="flex items-start gap-2 p-2 rounded-lg bg-ink-50 dark:bg-ink-800 text-[11px] text-ink-800 dark:text-ink-100">
                  <span className="flex-1">{o.text}</span>
                  <button onClick={() => updateElement(el.id, { customObservations: el.customObservations.filter((x) => x.id !== o.id) })} className="text-ink-400"><X className="h-3 w-3" /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Standards */}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <Label>Standards applied</Label>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {STANDARDS.map((s) => {
              const on = el.standards.includes(s);
              return (
                <button key={s} onClick={() => updateElement(el.id, { standards: on ? el.standards.filter((x) => x !== s) : [...el.standards, s] })}
                  className={`h-7 px-2.5 rounded-full text-[10px] font-medium inline-flex items-center gap-1 ${on ? 'bg-brand text-white' : 'bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200'}`}>
                  <BookOpen className="h-3 w-3" /> {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Audit trail */}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <button onClick={() => setAuditOpen((v) => !v)} className="w-full flex items-center justify-between">
            <Label>Audit trail</Label>
            <span className="text-[10px] text-ink-500 inline-flex items-center gap-1"><Clock3 className="h-3 w-3" /> {el.audit.length} events</span>
          </button>
          {auditOpen && (
            <ol className="mt-2 space-y-1.5 border-l border-ink-200 dark:border-ink-700 pl-3">
              {el.audit.slice().reverse().map((a) => (
                <li key={a.id} className="text-[10px] text-ink-600 dark:text-ink-300">
                  <div className="font-medium text-ink-900 dark:text-ink-50">{a.action}</div>
                  <div>{a.actor} · {new Date(a.at).toLocaleTimeString()}</div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-ink-100 dark:border-ink-700 flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button onClick={() => duplicateElement(el.id)} className="h-9 px-2.5 rounded-lg bg-ink-100 dark:bg-ink-700 text-[11px] font-medium text-ink-700 dark:text-ink-200 inline-flex items-center gap-1">
            <Copy className="h-3.5 w-3.5" /> Duplicate
          </button>
          <button onClick={() => setAccessPrompt(true)} className="h-9 px-2.5 rounded-lg bg-ink-100 dark:bg-ink-700 text-[11px] font-medium text-ink-700 dark:text-ink-200 inline-flex items-center gap-1">
            <CircleAlert className="h-3.5 w-3.5" /> Can't access
          </button>
        </div>
        <button onClick={() => { setElementStatus(el.id, 'complete'); onBack(); }} className="px-4 h-10 rounded-xl text-[12px] font-semibold bg-brand text-white inline-flex items-center gap-1">
          <ClipboardList className="h-3.5 w-3.5" /> Mark complete
        </button>
      </div>

      {accessPrompt && (
        <div className="absolute inset-0 z-40 bg-ink-900/50 flex items-center justify-center p-4" onClick={() => setAccessPrompt(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xs bg-white dark:bg-ink-800 rounded-2xl p-4">
            <div className="font-display font-semibold text-ink-900 dark:text-ink-50 text-sm">Mark element inaccessible</div>
            <p className="text-[10px] text-ink-500 mt-1">A reason is required for audit.</p>
            <textarea value={accessReason} onChange={(e) => setAccessReason(e.target.value)} rows={3} placeholder="Reason (e.g. scaffolding in place)" className="w-full mt-2 p-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-[11px]" />
            <div className="mt-3 flex gap-2 justify-end">
              <button onClick={() => setAccessPrompt(false)} className="px-3 h-8 rounded-lg text-[11px] text-ink-600">Cancel</button>
              <button disabled={!accessReason.trim()} onClick={() => { setElementStatus(el.id, 'inaccessible', accessReason.trim()); setAccessPrompt(false); setAccessReason(''); onBack(); }}
                className="px-3 h-8 rounded-lg bg-ink-900 text-white text-[11px] font-semibold disabled:bg-ink-200 disabled:text-ink-400">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Label({ children }: any) {
  return <div className="text-[10px] uppercase text-ink-500 font-semibold tracking-wider">{children}</div>;
}

function ProgressRing({ value }: { value: number }) {
  const c = 2 * Math.PI * 14;
  const off = c * (1 - value / 100);
  return (
    <div className="relative h-9 w-9">
      <svg viewBox="0 0 32 32" className="h-full w-full -rotate-90">
        <circle cx="16" cy="16" r="14" className="stroke-ink-200 dark:stroke-ink-700" strokeWidth="3" fill="none" />
        <circle cx="16" cy="16" r="14" className="stroke-brand" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-ink-900 dark:text-ink-50">{value}</div>
    </div>
  );
}
