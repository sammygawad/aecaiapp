'use client';
import { useMemo, useState } from 'react';
import type { Field } from '@/lib/forms/types';
import { usePreviewStore } from '@/lib/forms/preview-store';
import { Camera, MapPin, Mic, ScanBarcode, Star, Check, FileText as FileIcon, Play, Image as ImageIcon, ChevronDown, TriangleAlert as AlertTriangle, Sparkles, Trash2, Plus } from 'lucide-react';
import { SignaturePad } from './SignaturePad';
import { PhotoAnnotator } from './PhotoAnnotator';

const SAMPLE_PHOTOS = [
  'https://images.pexels.com/photos/2219024/pexels-photo-2219024.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/247600/pexels-photo-247600.jpeg?auto=compress&cs=tinysrgb&w=800',
];

export function MobileField({ field }: { field: Field }) {
  const { values, setValue, setCriticalFlag } = usePreviewStore();
  const v = values[field.key];

  const update = (val: any) => setValue(field.key, val);

  switch (field.type) {
    case 'section':
      return (
        <div className="bg-ink-50 dark:bg-ink-800/60 rounded-xl p-3 mt-3">
          <div className="font-semibold text-ink-900 dark:text-ink-50">{field.label}</div>
          {field.description && <p className="text-xs text-ink-500 mt-1">{field.description}</p>}
        </div>
      );
    case 'divider':
      return <div className="border-t border-ink-100 dark:border-ink-700 my-2" />;
    case 'static':
      return <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{field.content || field.label}</p>;
    case 'image':
      return <img src={field.mediaUrl || SAMPLE_PHOTOS[0]} alt="" className="rounded-lg w-full" />;
    case 'document':
      return (
        <button className="w-full flex items-center gap-2 h-10 rounded-lg border border-ink-200 dark:border-ink-700 px-3 text-sm text-ink-700 dark:text-ink-200">
          <FileIcon className="h-4 w-4" /> {field.label}
        </button>
      );
    case 'pagebreak':
    case 'aiassist':
      return null;
    case 'text':
      return <TextInput field={field} value={v || ''} onChange={update} />;
    case 'textarea':
      return <TextArea field={field} value={v || ''} onChange={update} />;
    case 'number':
    case 'currency':
      return <NumberInput field={field} value={v ?? ''} onChange={update} />;
    case 'date':
    case 'time':
    case 'datetime':
      return <DateInput field={field} value={v || ''} onChange={update} />;
    case 'switch':
      return <SwitchField field={field} value={v} onChange={update} />;
    case 'checkbox':
      return <CheckboxField field={field} value={!!v} onChange={update} />;
    case 'dropdown':
    case 'lookup':
      return <DropdownField field={field} value={v || ''} onChange={update} />;
    case 'multiselect':
      return <MultiSelectField field={field} value={v || []} onChange={update} />;
    case 'radio':
      return <RadioField field={field} value={v || ''} onChange={update} />;
    case 'rating':
      return <RatingField field={field} value={v || 0} onChange={update} />;
    case 'photo':
    case 'multiphoto':
      return <PhotoField field={field} value={v || []} onChange={update} />;
    case 'video':
      return <VideoField />;
    case 'audio':
      return <AudioField />;
    case 'file':
      return (
        <label className="flex items-center gap-2 h-10 rounded-lg border border-dashed border-ink-300 dark:border-ink-600 px-3 text-sm text-ink-500 cursor-pointer">
          <Plus className="h-4 w-4" /> Upload file
          <input type="file" className="sr-only" onChange={(e) => update(e.target.files?.[0]?.name || '')} />
          {v && <span className="ml-auto text-ink-900 dark:text-ink-100 text-xs truncate">{v}</span>}
        </label>
      );
    case 'gps':
      return <GpsField field={field} value={v} onChange={update} />;
    case 'barcode':
      return <BarcodeField field={field} value={v} onChange={update} />;
    case 'signature':
      return <SignatureField value={v} onChange={update} />;
    case 'calculation':
    case 'computed':
      return <CalcField field={field} />;
    case 'subform':
    case 'repeating':
      return <RepeatingField field={field} />;
    case 'defect':
      return <DefectField field={field} onCritical={() => setCriticalFlag(true)} />;
    case 'element':
      return (
        <div className="flex items-center gap-2 text-sm bg-ink-50 dark:bg-ink-800 rounded-lg px-3 py-2 text-ink-700 dark:text-ink-200">
          <MapPin className="h-4 w-4 text-brand" /> Beam B-12, Hammersmith Bridge
        </div>
      );
    case 'standards':
      return <MultiSelectField field={{ ...field, options: field.options?.length ? field.options : [{ value: 'bd63', label: 'BD 63' }, { value: 'cs450', label: 'CS 450' }, { value: 'cs454', label: 'CS 454' }] }} value={v || []} onChange={update} />;
    case 'elementblock':
    case 'customobservation':
      return (
        <div className="text-[11px] text-ink-500 bg-ink-50 dark:bg-ink-800 rounded-lg px-3 py-2">
          Rendered in the element editor flow.
        </div>
      );
    default:
      return <TextInput field={field} value={v || ''} onChange={update} />;
  }
}

function Label({ field }: { field: Field }) {
  return (
    <label className="text-xs font-medium text-ink-700 dark:text-ink-200">
      {field.label} {field.required && <span className="text-status-danger">*</span>}
    </label>
  );
}

function TextInput({ field, value, onChange }: any) {
  return (
    <div className="space-y-1">
      <Label field={field} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className="w-full h-10 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 text-sm text-ink-900 dark:text-ink-50" />
    </div>
  );
}
function TextArea({ field, value, onChange }: any) {
  return (
    <div className="space-y-1">
      <Label field={field} />
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className="w-full rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-2 text-sm text-ink-900 dark:text-ink-50" />
    </div>
  );
}
function NumberInput({ field, value, onChange }: any) {
  return (
    <div className="space-y-1">
      <Label field={field} />
      <div className="relative">
        <input type="number" value={value} onChange={(e) => onChange(e.target.value)} className="w-full h-10 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 pr-14 text-sm text-ink-900 dark:text-ink-50" />
        {field.unit && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] bg-ink-100 dark:bg-ink-700 px-1.5 py-0.5 rounded text-ink-600 dark:text-ink-300">{field.unit}</span>}
      </div>
    </div>
  );
}
function DateInput({ field, value, onChange }: any) {
  const type = field.type === 'time' ? 'time' : field.type === 'datetime' ? 'datetime-local' : 'date';
  return (
    <div className="space-y-1">
      <Label field={field} />
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full h-10 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 text-sm text-ink-900 dark:text-ink-50" />
    </div>
  );
}
function SwitchField({ field, value, onChange }: any) {
  return (
    <div className="space-y-1">
      <Label field={field} />
      <div className="flex gap-1 p-1 rounded-lg bg-ink-100 dark:bg-ink-800">
        {['Yes', 'No', 'N/A'].map((o) => (
          <button key={o} onClick={() => onChange(o)} className={`flex-1 h-9 rounded-md text-sm font-medium ${value === o ? 'bg-brand text-white' : 'text-ink-600 dark:text-ink-300'}`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
function CheckboxField({ field, value, onChange }: any) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
      <button onClick={() => onChange(!value)} className={`h-5 w-5 rounded border-2 flex items-center justify-center ${value ? 'bg-brand border-brand text-white' : 'border-ink-300 dark:border-ink-600'}`}>
        {value && <Check className="h-3.5 w-3.5" />}
      </button>
      {field.label}
    </label>
  );
}
function DropdownField({ field, value, onChange }: any) {
  return (
    <div className="space-y-1">
      <Label field={field} />
      <div className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full h-10 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 pr-8 text-sm appearance-none text-ink-900 dark:text-ink-50">
          <option value="">Select...</option>
          {(field.options || []).map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown className="h-4 w-4 absolute right-2 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
      </div>
    </div>
  );
}
function MultiSelectField({ field, value, onChange }: any) {
  const toggle = (v: string) => {
    const set = new Set<string>(value);
    if (set.has(v)) set.delete(v); else set.add(v);
    onChange(Array.from(set));
  };
  return (
    <div className="space-y-1">
      <Label field={field} />
      <div className="flex flex-wrap gap-1.5">
        {(field.options || []).map((o: any) => {
          const on = value.includes(o.value);
          return (
            <button key={o.value} onClick={() => toggle(o.value)} className={`px-3 h-8 rounded-full text-xs font-medium border ${on ? 'bg-brand text-white border-brand' : 'border-ink-200 dark:border-ink-700 text-ink-600 dark:text-ink-300'}`}>
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function RadioField({ field, value, onChange }: any) {
  return (
    <div className="space-y-1">
      <Label field={field} />
      <div className="space-y-1.5">
        {(field.options || []).map((o: any) => (
          <button key={o.value} onClick={() => onChange(o.value)} className={`w-full flex items-center gap-2.5 rounded-lg border px-3 h-10 text-sm ${value === o.value ? 'border-brand bg-brand/5 text-ink-900 dark:text-ink-50' : 'border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200'}`}>
            <span className={`h-4 w-4 rounded-full border-2 ${value === o.value ? 'border-brand bg-brand' : 'border-ink-300'}`} />
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
function RatingField({ field, value, onChange }: any) {
  const max = field.ratingMax || 5;
  return (
    <div className="space-y-1">
      <Label field={field} />
      <div className="flex gap-1.5">
        {Array.from({ length: max }).map((_, i) => (
          <button key={i} onClick={() => onChange(i + 1)}>
            <Star className={`h-7 w-7 ${i < value ? 'fill-brand text-brand' : 'text-ink-300'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
function PhotoField({ field, value, onChange }: any) {
  const [picker, setPicker] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [annotate, setAnnotate] = useState<number | null>(null);
  const multi = field.type === 'multiphoto';
  const max = field.maxPhotos || (multi ? 3 : 1);

  const addSample = () => {
    const next = multi ? [...value, ...SAMPLE_PHOTOS].slice(0, max) : [SAMPLE_PHOTOS[0]];
    onChange(next);
    setPicker(false);
    if (field.autoRunCv) {
      setAnalyzing(true);
      setTimeout(() => setAnalyzing(false), 2000);
    }
  };

  return (
    <div className="space-y-1">
      <Label field={field} />
      <button onClick={() => setPicker(true)} className="w-full flex items-center gap-2 h-10 rounded-lg border border-dashed border-ink-300 dark:border-ink-600 px-3 text-sm text-ink-600 dark:text-ink-300">
        <Camera className="h-4 w-4" /> {value.length ? `Add another photo (${value.length}/${max})` : 'Capture photo'}
      </button>
      {value.length > 0 && (
        <div className="flex gap-1.5 flex-wrap mt-2">
          {value.map((p: string, i: number) => (
            <button key={i} onClick={() => setAnnotate(i)} className="relative h-16 w-16 rounded-lg overflow-hidden border border-ink-200 dark:border-ink-700">
              <img src={p} alt="" className="w-full h-full object-cover" />
              {analyzing && <div className="absolute inset-0 bg-ink-900/60 flex items-center justify-center"><Sparkles className="h-4 w-4 text-white animate-pulse" /></div>}
            </button>
          ))}
        </div>
      )}
      {value.length > 0 && (
        <p className="text-[10px] text-ink-500 mt-1">51.4905, -0.2255 · 14:32 · Hammersmith Bridge</p>
      )}
      {analyzing && <p className="text-[11px] text-brand mt-1 flex items-center gap-1"><Sparkles className="h-3 w-3" /> Running AI defect detection...</p>}
      {picker && (
        <div className="fixed inset-0 z-[60] bg-ink-900/50 flex items-center justify-center p-4" onClick={() => setPicker(false)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-ink-800 rounded-2xl w-full max-w-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-ink-200 dark:border-ink-700 font-semibold text-sm">Capture photo</div>
            <button onClick={addSample} className="w-full px-4 py-3 text-left text-sm hover:bg-ink-50 dark:hover:bg-ink-700 border-b border-ink-100 dark:border-ink-700">Use sample photos</button>
            <label className="block w-full px-4 py-3 text-left text-sm hover:bg-ink-50 dark:hover:bg-ink-700 border-b border-ink-100 dark:border-ink-700 cursor-pointer">
              Upload from device
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const url = URL.createObjectURL(f);
                  onChange(multi ? [...value, url].slice(0, max) : [url]);
                  setPicker(false);
                }
              }} />
            </label>
            <button onClick={addSample} className="w-full px-4 py-3 text-left text-sm hover:bg-ink-50 dark:hover:bg-ink-700">Use webcam</button>
            <button onClick={() => setPicker(false)} className="w-full px-4 py-3 text-center text-sm text-ink-500">Cancel</button>
          </div>
        </div>
      )}
      {annotate !== null && (
        <PhotoAnnotator src={value[annotate]} onClose={() => setAnnotate(null)} onSave={() => setAnnotate(null)} />
      )}
    </div>
  );
}
function VideoField() {
  return (
    <button className="w-full flex items-center gap-2 h-10 rounded-lg border border-dashed border-ink-300 dark:border-ink-600 px-3 text-sm text-ink-600 dark:text-ink-300">
      <Play className="h-4 w-4" /> Record video
    </button>
  );
}
function AudioField() {
  const [rec, setRec] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <div>
      {!saved ? (
        <button onClick={() => { if (rec) { setRec(false); setSaved(true); } else setRec(true); }} className="w-full flex items-center gap-2 h-10 rounded-lg border border-dashed border-ink-300 dark:border-ink-600 px-3 text-sm text-ink-600 dark:text-ink-300">
          <Mic className={`h-4 w-4 ${rec ? 'text-status-danger animate-pulse' : ''}`} />
          {rec ? 'Recording... tap to stop' : 'Record voice memo'}
        </button>
      ) : (
        <div className="flex items-center gap-2 h-10 rounded-lg bg-ink-50 dark:bg-ink-800 px-3 text-sm">
          <Play className="h-4 w-4 text-brand" />
          <div className="flex-1 h-1 bg-ink-200 dark:bg-ink-700 rounded-full">
            <div className="h-1 bg-brand rounded-full w-1/3" />
          </div>
          <span className="text-[10px] text-ink-500">0:04</span>
          <button onClick={() => setSaved(false)} className="text-ink-400"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      )}
    </div>
  );
}
function GpsField({ field, value, onChange }: any) {
  const [loading, setLoading] = useState(false);
  const capture = () => {
    setLoading(true);
    setTimeout(() => {
      onChange({ lat: 51.4905, lng: -0.2255, acc: 4 });
      setLoading(false);
    }, 1500);
  };
  return (
    <div className="space-y-1">
      <Label field={field} />
      {!value ? (
        <button onClick={capture} className="w-full flex items-center gap-2 h-10 rounded-lg border border-dashed border-ink-300 dark:border-ink-600 px-3 text-sm text-ink-600 dark:text-ink-300">
          <MapPin className="h-4 w-4" /> {loading ? 'Acquiring GPS...' : 'Capture location'}
        </button>
      ) : (
        <div className="rounded-lg bg-ink-50 dark:bg-ink-800 px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 text-ink-900 dark:text-ink-50"><MapPin className="h-3.5 w-3.5 text-brand" /> {value.lat}, {value.lng}</div>
          <div className="text-ink-500 mt-0.5">Accuracy ±{value.acc} m</div>
          <button onClick={capture} className="mt-1 text-brand text-[11px]">Re-acquire</button>
        </div>
      )}
    </div>
  );
}
function BarcodeField({ field, value, onChange }: any) {
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState(false);
  const scan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setDone(true);
      onChange('HMB-014');
    }, 2000);
  };
  return (
    <div className="space-y-1">
      <Label field={field} />
      {!done ? (
        <button onClick={scan} className="w-full flex items-center gap-2 h-10 rounded-lg border border-dashed border-ink-300 dark:border-ink-600 px-3 text-sm text-ink-600 dark:text-ink-300">
          <ScanBarcode className="h-4 w-4" /> {scanning ? 'Scanning...' : 'Scan barcode'}
        </button>
      ) : (
        <div className="flex items-center gap-2 rounded-lg bg-status-successBg text-status-success px-3 h-10 text-xs">
          <Check className="h-4 w-4" /> Auto-populated 4 fields from {value}
        </div>
      )}
      {scanning && (
        <div className="fixed inset-0 z-[60] bg-ink-900/80 flex items-center justify-center" onClick={() => setScanning(false)}>
          <div className="w-72 h-72 border-2 border-white rounded-2xl relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-brand animate-[scan_1s_linear_infinite]" />
          </div>
        </div>
      )}
    </div>
  );
}
function SignatureField({ value, onChange }: any) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {value ? (
        <button onClick={() => setOpen(true)} className="w-full rounded-lg border border-ink-200 dark:border-ink-700 p-2 bg-white dark:bg-ink-900">
          <svg viewBox="0 0 400 100" className="w-full h-16">
            <path d={value} stroke="#0B0B0C" strokeWidth="2" fill="none" />
          </svg>
        </button>
      ) : (
        <button onClick={() => setOpen(true)} className="w-full h-16 rounded-lg border-2 border-dashed border-ink-300 dark:border-ink-600 text-sm text-ink-500">
          Tap to sign
        </button>
      )}
      {open && <SignaturePad onClose={() => setOpen(false)} onSave={onChange} initial={value} />}
    </div>
  );
}
function CalcField({ field }: { field: Field }) {
  const { values } = usePreviewStore();
  const result = useMemo(() => {
    try {
      let f = field.formula || '0';
      Object.entries(values).forEach(([k, v]) => {
        f = f.replaceAll(k, String(Number(v) || 0));
      });
      // eslint-disable-next-line no-new-func
      return Function(`"use strict"; return (${f || 0})`)();
    } catch {
      return '—';
    }
  }, [field.formula, values]);
  return (
    <div className="space-y-1">
      <Label field={field} />
      <div className="h-10 rounded-lg bg-ink-50 dark:bg-ink-800 px-3 flex items-center text-sm text-ink-700 dark:text-ink-200 tabular-nums">
        {String(result)} {field.unit}
      </div>
    </div>
  );
}
function RepeatingField({ field }: { field: Field }) {
  const [rows, setRows] = useState(1);
  return (
    <div className="space-y-1">
      <Label field={field} />
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="rounded-lg border border-ink-200 dark:border-ink-700 p-3 text-xs text-ink-500">
            {field.repeatLabel || 'Entry'} {i + 1}
            <input placeholder="Value" className="mt-2 w-full h-9 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 text-sm" />
          </div>
        ))}
        <button onClick={() => setRows((r) => r + 1)} className="w-full h-9 rounded-lg border border-dashed border-ink-300 dark:border-ink-600 text-xs text-ink-500 inline-flex items-center justify-center gap-1">
          <Plus className="h-3.5 w-3.5" /> Add another
        </button>
      </div>
    </div>
  );
}
function DefectField({ field, onCritical }: { field: Field; onCritical: () => void }) {
  const [type, setType] = useState('');
  const [sev, setSev] = useState('');
  const types = ['Cracking', 'Spalling', 'Delamination', 'Exposed reinforcement', 'Staining', 'Other'];
  const severities = ['Cosmetic', 'Minor', 'Moderate', 'Major', 'Critical'];
  return (
    <div className="space-y-2">
      <Label field={field} />
      <div className="grid grid-cols-3 gap-1">
        {types.map((t) => (
          <button key={t} onClick={() => setType(t)} className={`h-8 text-[10px] rounded-md font-medium ${type === t ? 'bg-brand text-white' : 'bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300'}`}>
            {t}
          </button>
        ))}
      </div>
      <div className="flex gap-1">
        {severities.map((s) => (
          <button key={s} onClick={() => { setSev(s); if (s === 'Critical') onCritical(); }} className={`flex-1 h-8 rounded-md text-[10px] font-medium ${sev === s ? (s === 'Critical' ? 'bg-status-danger text-white' : 'bg-brand text-white') : 'bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300'}`}>
            {s}
          </button>
        ))}
      </div>
      {sev === 'Critical' && (
        <div className="flex items-start gap-1.5 rounded-lg bg-status-dangerBg text-status-danger px-2 py-1.5 text-[11px]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" /> Critical defect — sign-off escalation will be triggered.
        </div>
      )}
      <textarea placeholder="Defect notes" rows={2} className="w-full rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-2 text-xs" />
    </div>
  );
}
