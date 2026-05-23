'use client';
import { Camera, Images, Video, Mic, Paperclip, MapPin, ScanLine, PenLine, Star, Sparkles, TriangleAlert, Building2, FileText, PoundSterling, Blocks, Quote } from 'lucide-react';
import type { Field } from '@/lib/forms/types';
import { useFormsStore } from '@/lib/forms/store';

function Input({ placeholder, value, type = 'text' }: any) {
  return <input type={type} placeholder={placeholder} defaultValue={value} className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-brand/30" />;
}

export function FieldRenderer({ field, device = 'mobile' }: { field: Field; device?: 'mobile' | 'tablet' | 'desktop' }) {
  const lookups = useFormsStore((s) => s.lookups);

  switch (field.type) {
    case 'text':
      return <Input placeholder={field.placeholder || 'Type here'} value={field.defaultValue} />;
    case 'textarea':
      return <textarea rows={3} placeholder={field.placeholder || 'Write notes'} defaultValue={field.defaultValue} className="block w-full min-h-24 resize-y px-3 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-brand/30" />;
    case 'number':
      return (
        <div className="flex w-full min-w-0">
          <input type="number" placeholder="0" defaultValue={field.defaultValue} className="flex-1 min-w-0 h-10 px-3 rounded-l-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm tabular-nums" />
          {field.unit && <span className="shrink-0 h-10 px-3 flex items-center rounded-r-lg border border-l-0 border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-xs text-ink-500 font-medium whitespace-nowrap">{field.unit}</span>}
        </div>
      );
    case 'currency':
      return (
        <div className="flex w-full min-w-0">
          <span className="shrink-0 h-10 px-3 flex items-center rounded-l-lg border border-r-0 border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-xs text-ink-500"><PoundSterling className="h-3.5 w-3.5" /></span>
          <input type="number" placeholder="0.00" className="flex-1 min-w-0 h-10 px-3 rounded-r-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm tabular-nums" />
        </div>
      );
    case 'date':
      return <Input type="date" />;
    case 'time':
      return <Input type="time" />;
    case 'datetime':
      return <Input type="datetime-local" />;
    case 'switch':
      return (
        <div className="inline-flex bg-ink-100 dark:bg-ink-800 rounded-lg p-0.5">
          {['Yes', 'No', 'N/A'].map((v, i) => (
            <button key={v} type="button" className={`px-4 py-1.5 text-xs font-medium rounded-md ${i === 0 ? 'bg-white dark:bg-ink-700 text-ink-900 dark:text-ink-50 shadow-sm' : 'text-ink-500'}`}>{v}</button>
          ))}
        </div>
      );
    case 'checkbox':
      return (
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" defaultChecked={!!field.defaultValue} className="h-4 w-4 rounded border-ink-300 accent-brand" />
          <span className="text-sm text-ink-700 dark:text-ink-200">{field.placeholder || 'Confirm'}</span>
        </label>
      );
    case 'dropdown':
      return (
        <select className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm">
          <option value="">Select...</option>
          {(field.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case 'multiselect':
      return (
        <div className="space-y-1.5">
          {(field.options || []).map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200 cursor-pointer">
              <input type="checkbox" className="h-4 w-4 rounded border-ink-300 accent-brand" />
              {o.label}
            </label>
          ))}
        </div>
      );
    case 'radio':
      return (
        <div className="space-y-1.5">
          {(field.options || []).map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200 cursor-pointer">
              <input type="radio" name={field.id} className="h-4 w-4 accent-brand" />
              {o.label}
            </label>
          ))}
        </div>
      );
    case 'rating': {
      const max = field.ratingMax || 5;
      if (field.ratingStyle === 'numeric') {
        return (
          <div className="inline-flex gap-1">
            {Array.from({ length: max }).map((_, i) => (
              <button key={i} type="button" className="h-8 w-8 rounded-md border border-ink-200 dark:border-ink-700 text-xs font-medium text-ink-700 dark:text-ink-200 hover:bg-brand/10 hover:border-brand hover:text-brand">{i + 1}</button>
            ))}
          </div>
        );
      }
      return (
        <div className="inline-flex gap-1">
          {Array.from({ length: max }).map((_, i) => <Star key={i} className="h-6 w-6 text-ink-300 hover:text-brand cursor-pointer" />)}
        </div>
      );
    }
    case 'photo':
      return (
        <button type="button" className="w-full h-32 rounded-lg border-2 border-dashed border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-900 flex flex-col items-center justify-center gap-2 hover:border-brand hover:text-brand transition-colors text-ink-500">
          <Camera className="h-6 w-6" />
          <span className="text-xs font-medium">Tap to capture photo</span>
          {field.requireGps && <span className="text-[10px] text-ink-400">GPS metadata required</span>}
        </button>
      );
    case 'multiphoto':
      return (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: Math.min(3, field.maxPhotos || 3) }).map((_, i) => (
            <div key={i} className="aspect-square rounded-lg bg-ink-100 dark:bg-ink-800 border border-ink-200 dark:border-ink-700" />
          ))}
          <button type="button" className="aspect-square rounded-lg border-2 border-dashed border-ink-200 dark:border-ink-700 flex items-center justify-center text-ink-400 hover:text-brand hover:border-brand">
            <Images className="h-5 w-5" />
          </button>
        </div>
      );
    case 'video':
      return (
        <button type="button" className="w-full h-24 rounded-lg border-2 border-dashed border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-900 flex items-center justify-center gap-2 text-ink-500 hover:border-brand hover:text-brand">
          <Video className="h-5 w-5" /><span className="text-xs font-medium">Record video</span>
        </button>
      );
    case 'audio':
      return (
        <div className="flex items-center gap-3 p-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900">
          <button type="button" className="h-10 w-10 rounded-full bg-brand text-white flex items-center justify-center"><Mic className="h-4 w-4" /></button>
          <div className="flex-1 flex gap-1 items-center h-8">
            {Array.from({ length: 30 }).map((_, i) => (
              <div key={i} className="w-1 bg-ink-300 rounded-full" style={{ height: `${20 + Math.abs(Math.sin(i * 0.6)) * 60}%` }} />
            ))}
          </div>
          <span className="text-xs text-ink-500 tabular-nums">0:00</span>
        </div>
      );
    case 'file':
      return (
        <button type="button" className="w-full h-16 rounded-lg border-2 border-dashed border-ink-200 dark:border-ink-700 flex items-center justify-center gap-2 text-ink-500 hover:border-brand hover:text-brand">
          <Paperclip className="h-4 w-4" /><span className="text-xs">Attach file</span>
        </button>
      );
    case 'gps':
      return (
        <div className="flex items-center gap-3 p-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900">
          <div className="h-10 w-10 rounded-lg bg-brand/10 text-brand flex items-center justify-center"><MapPin className="h-4 w-4" /></div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-ink-500">Not captured</div>
            <div className="text-sm font-medium text-ink-900 dark:text-ink-100 tabular-nums">Tap to detect</div>
          </div>
          <button type="button" className="text-xs text-brand font-medium">Detect</button>
        </div>
      );
    case 'barcode': {
      const list = lookups.find((l) => l.id === field.lookupId);
      return (
        <div className="flex items-center gap-3 p-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900">
          <div className="h-10 w-10 rounded-lg bg-ink-900 text-white flex items-center justify-center"><ScanLine className="h-4 w-4" /></div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-ink-500">Not scanned</div>
            <div className="text-sm font-medium text-ink-900 dark:text-ink-100 truncate">{list ? `Linked to ${list.name}` : 'Tap to scan code'}</div>
          </div>
          <button type="button" className="text-xs text-brand font-medium">Scan</button>
        </div>
      );
    }
    case 'signature':
      return (
        <div className="h-28 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex flex-col">
          <div className="flex-1 flex items-center justify-center text-ink-300">
            <PenLine className="h-5 w-5 mr-2" /><span className="text-xs italic">Sign here</span>
          </div>
          <div className="h-8 border-t border-ink-200 dark:border-ink-700 flex items-center justify-end gap-2 px-2">
            <button type="button" className="text-[11px] text-ink-500 hover:text-ink-900">Clear</button>
            <button type="button" className="text-[11px] text-brand font-medium">Save</button>
          </div>
        </div>
      );
    case 'section':
      return <div className="text-xs text-ink-500">{field.description || 'Section groups the following fields together.'}</div>;
    case 'pagebreak':
      return <div className="text-center text-[10px] uppercase tracking-wider text-ink-400 py-2">— Page break —</div>;
    case 'divider':
      return <div className="h-px bg-ink-200 dark:bg-ink-700" />;
    case 'static':
      return <div className="text-sm text-ink-700 dark:text-ink-200 leading-relaxed">{field.content || 'Instruction text shown to the inspector. Supports bold, italic, links, and bullet lists.'}</div>;
    case 'image':
      return <div className="h-32 rounded-lg bg-ink-100 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 flex items-center justify-center text-ink-400"><Building2 className="h-8 w-8" /></div>;
    case 'document':
      return (
        <div className="flex items-center gap-3 p-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-900">
          <FileText className="h-5 w-5 text-brand" />
          <div className="flex-1 min-w-0"><div className="text-sm font-medium text-ink-900 dark:text-ink-100 truncate">{field.label}.pdf</div><div className="text-[11px] text-ink-500">Tap to open inline</div></div>
        </div>
      );
    case 'calculation':
      return (
        <div className="flex items-center justify-between p-3 rounded-lg border border-dashed border-brand/40 bg-brand/5">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-brand font-semibold">Calculation</div>
            <div className="text-xs text-ink-500 font-mono mt-0.5">{field.formula || 'formula not set'}</div>
          </div>
          <div className="text-sm font-semibold text-brand tabular-nums">0{field.unit ? ' ' + field.unit : ''}</div>
        </div>
      );
    case 'lookup': {
      const list = lookups.find((l) => l.id === field.lookupId);
      return (
        <select className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm">
          <option value="">{list ? `Select from ${list.name}` : 'Select lookup list in properties'}</option>
          {(list?.rows || []).slice(0, 5).map((r, i) => <option key={i}>{r[list?.primaryKey || '']} — {r.description || r.name || ''}</option>)}
        </select>
      );
    }
    case 'computed':
      return <div className="px-3 py-2 rounded-lg bg-ink-50 dark:bg-ink-900 text-sm text-ink-700 dark:text-ink-200 border border-ink-200 dark:border-ink-700">{field.content || 'Live summary: values will appear here.'}</div>;
    case 'subform':
      return (
        <div className="rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-900 p-3">
          <div className="flex items-center justify-between">
            <div className="text-xs text-ink-500">{field.repeatLabel || 'Add item'} (0 / {field.maxReps || '∞'})</div>
            <button type="button" className="text-xs text-brand font-medium">+ Add</button>
          </div>
        </div>
      );
    case 'repeating':
      return (
        <div className="rounded-lg border border-dashed border-ink-300 dark:border-ink-700 p-3 flex items-center justify-between">
          <span className="text-xs text-ink-500">{field.repeatLabel || '+ Add row'}</span>
          <button type="button" className="text-xs text-brand font-medium">+ Add row</button>
        </div>
      );
    case 'defect':
      return (
        <div className="rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 p-3 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-brand font-semibold">
            <TriangleAlert className="h-3.5 w-3.5" />Defect entry
            {field.autoRunCv && <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-brand bg-brand/10 px-1.5 py-0.5 rounded"><Sparkles className="h-3 w-3" />Auto-CV</span>}
          </div>
          <select className="w-full h-9 px-2.5 rounded-md border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm">
            <option>Type: Cracking</option><option>Spalling</option><option>Delamination</option><option>Exposed reinforcement</option><option>Staining</option>
          </select>
          <div className="flex gap-1">
            {['Cosmetic', 'Minor', 'Moderate', 'Major', 'Critical'].map((s) => <button key={s} type="button" className="flex-1 text-[10px] px-1 py-1.5 rounded border border-ink-200 dark:border-ink-700 text-ink-600">{s}</button>)}
          </div>
          <button type="button" className="w-full h-16 rounded border-2 border-dashed border-ink-200 text-xs text-ink-500 flex items-center justify-center gap-1.5"><Camera className="h-4 w-4" />Defect photos</button>
        </div>
      );
    case 'element':
      return (
        <div className="flex items-center gap-3 p-2.5 rounded-lg bg-ink-50 dark:bg-ink-900 border border-ink-200 dark:border-ink-700">
          <div className="h-8 w-8 rounded-md bg-ink-900 text-white flex items-center justify-center"><Building2 className="h-4 w-4" /></div>
          <div className="flex-1 min-w-0"><div className="text-xs text-ink-500">Element</div><div className="text-sm font-medium text-ink-900 dark:text-ink-100 truncate">Select structural element</div></div>
          <button type="button" className="text-xs text-brand font-medium">Browse</button>
        </div>
      );
    case 'standards':
      return (
        <div className="flex flex-wrap gap-1.5">
          {(field.options || [{ value: 'BD 63', label: 'BD 63' }, { value: 'CS 450', label: 'CS 450' }, { value: 'CS 454', label: 'CS 454' }]).map((o) => (
            <button key={o.value} type="button" className="px-2.5 py-1 rounded-full border border-ink-200 dark:border-ink-700 text-[11px] font-medium text-ink-700 hover:border-brand hover:text-brand">{o.label}</button>
          ))}
        </div>
      );
    case 'elementblock':
      return (
        <div className="rounded-lg border border-brand/30 bg-brand/5 p-3 space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-brand text-white flex items-center justify-center"><Blocks className="h-4 w-4" /></div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-brand font-semibold">Element block</div>
              <div className="text-sm font-semibold text-ink-900 dark:text-ink-50">Type · ID · dimensions · photos · defects · notes</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {(field.elementTypes && field.elementTypes.length ? field.elementTypes : ['Beam', 'Column', 'Slab', 'Pier', 'Abutment', 'Custom']).map((t) => (
              <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 text-ink-600 dark:text-ink-300">{t}</span>
            ))}
          </div>
          <div className="text-[10px] text-ink-500">ID prefix: <span className="font-mono text-ink-700 dark:text-ink-200">{field.idPrefix || 'auto'}</span> · Custom: {field.allowCustomType === false ? 'No' : 'Yes'}</div>
        </div>
      );
    case 'customobservation':
      return (
        <div className="rounded-lg border border-ink-200 dark:border-ink-700 p-3 bg-white dark:bg-ink-900">
          <div className="flex items-center gap-2">
            <Quote className="h-4 w-4 text-brand" />
            <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">Custom observation template</div>
          </div>
          <div className="mt-2 p-2 rounded bg-ink-50 dark:bg-ink-800 text-[11px] text-ink-800 dark:text-ink-100 leading-snug">
            {field.observationTemplate || '{element_type} {element_id} at {element_location} — inspected {date} by {inspector}.'}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {['{element_type}', '{element_id}', '{element_location}', '{site}', '{date}', '{inspector}'].map((t) => (
              <span key={t} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300">{t}</span>
            ))}
          </div>
        </div>
      );
    case 'aiassist':
      return (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-brand/5 border border-brand/20">
          <Sparkles className="h-4 w-4 text-brand" />
          <span className="text-xs text-ink-800 dark:text-ink-200">CV analysis will run on all photos in this section before submission.</span>
        </div>
      );
    default:
      return <div className="text-xs text-ink-400">Preview unavailable</div>;
  }
}
