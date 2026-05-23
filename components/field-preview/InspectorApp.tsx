'use client';
import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { Signal, Wifi, Battery, ChevronRight, ChevronLeft, Search, Play, Check, CloudOff, FileText, Camera, MapPin, PenLine, Sparkles, X, RefreshCw, ArrowLeft, TriangleAlert as AlertTriangle } from 'lucide-react';
import { Chip } from '@/components/aec/Chip';
import { useFormsStore } from '@/lib/forms/store';
import { usePreviewStore } from '@/lib/forms/preview-store';
import { useInspectionsStore } from '@/lib/stores/useInspectionsStore';
import { MobileField } from './MobileField';
import { SignaturePad } from './SignaturePad';
import { ElementEditor } from './ElementEditor';
import { SiteInfoScreen, ElementsListScreen } from './ElementsList';
import type { FormSchema, Field, InspectionElement } from '@/lib/forms/types';

const SAMPLE_ELEMENT_PHOTOS = [
  'https://images.pexels.com/photos/209251/pexels-photo-209251.jpeg?auto=compress&cs=tinysrgb&w=600',
  'https://images.pexels.com/photos/208745/pexels-photo-208745.jpeg?auto=compress&cs=tinysrgb&w=600',
  'https://images.pexels.com/photos/1905075/pexels-photo-1905075.jpeg?auto=compress&cs=tinysrgb&w=600',
];

function buildPreloadedElements(prefill: boolean): InspectionElement[] {
  const now = new Date().toISOString();
  const rid = (p = 'e') => p + '_' + Math.random().toString(36).slice(2, 9);
  const base: Array<Partial<InspectionElement>> = [
    { elementType: 'Beam', elementId: 'B-12', location: 'Span 1, north edge', dimensions: { length_m: 12.4, width_mm: 450, depth_mm: 850 } },
    { elementType: 'Beam', elementId: 'B-13', location: 'Span 1, south edge', dimensions: { length_m: 12.4, width_mm: 450, depth_mm: 850 } },
    { elementType: 'Beam', elementId: 'B-14', location: 'Span 2, north edge', dimensions: { length_m: 12.1, width_mm: 450, depth_mm: 850 } },
    { elementType: 'Beam', elementId: 'B-15', location: 'Span 2, south edge', dimensions: { length_m: 12.1, width_mm: 450, depth_mm: 850 } },
    { elementType: 'Column', elementId: 'C-3A', location: 'Abutment A west', dimensions: { height_m: 6.2, width_mm: 600, depth_mm: 600 } },
    { elementType: 'Column', elementId: 'C-3B', location: 'Abutment A east', dimensions: { height_m: 6.2, width_mm: 600, depth_mm: 600 } },
  ];
  return base.map((b, i) => ({
    id: rid('el'),
    elementType: b.elementType!,
    elementId: b.elementId!,
    location: b.location!,
    dimensions: b.dimensions!,
    photos: prefill ? [SAMPLE_ELEMENT_PHOTOS[i % SAMPLE_ELEMENT_PHOTOS.length]] : [],
    defects: prefill && i === 4 ? [{ id: rid('d'), type: 'Spalling', severity: 'High', note: 'Exposed rebar at base', confidence: 91 }] : prefill && i === 0 ? [{ id: rid('d'), type: 'Cracking', severity: 'Medium', note: 'Hairline longitudinal', confidence: 82 }] : [],
    engineeringNotes: prefill ? 'Surface condition recorded during current cycle inspection.' : '',
    customObservations: prefill ? [{ id: rid('o'), template: '{element_type} {element_id} inspected', text: `${b.elementType} ${b.elementId} inspected at ${b.location}` }] : [],
    standards: prefill ? ['BD 63', 'CS 450'] : [],
    status: prefill ? 'in_progress' : 'pending',
    createdAt: now,
    updatedAt: now,
    audit: [{ id: rid('a'), at: now, actor: "Liam O'Connell", action: 'Imported from INS-1998' }],
  } as InspectionElement));
}

export function InspectorApp({ fullBleed = false }: { fullBleed?: boolean }) {
  const { stage, setInspection, goStage } = usePreviewStore();
  const forms = useFormsStore((s) => s.forms);
  const initForms = useFormsStore((s) => s.init);
  const initInspections = useInspectionsStore((s) => s.init);
  const getInspection = useInspectionsStore((s) => s.getInspection);

  useEffect(() => { initForms(); }, [initForms]);
  useEffect(() => { if (forms.length) initInspections(forms); }, [forms, initInspections]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const pending = sessionStorage.getItem('aecai-open-inspection');
      if (pending && getInspection(pending)) {
        sessionStorage.removeItem('aecai-open-inspection');
        setInspection(pending);
        goStage('cover');
      }
    } catch {}
  }, [setInspection, goStage, getInspection]);

  const StageView = { list: ListScreen, cover: CoverScreen, form: FormRunnerScreen, signoff: SignoffScreen, success: SuccessScreen }[stage];
  return (
    <div className={`flex flex-col ${fullBleed ? 'h-[100dvh]' : 'h-full'} bg-white dark:bg-ink-900 relative`}>
      {/* Preview banner */}
      <div className="h-5 bg-brand text-white text-[9px] font-semibold flex items-center justify-center tracking-wide">
        PREVIEW MODE — submissions are not saved
      </div>
      {/* Status bar */}
      <div className="h-6 flex items-center justify-between px-5 text-[10px] font-semibold text-ink-900 dark:text-ink-50 bg-white dark:bg-ink-900">
        <span>09:42</span>
        <div className="flex items-center gap-1"><Signal className="h-3 w-3" /><Wifi className="h-3 w-3" /><Battery className="h-3 w-3" /></div>
      </div>
      <div className="flex-1 overflow-hidden flex flex-col">
        <StageView />
      </div>
    </div>
  );
}

function ListScreen() {
  const [tab, setTab] = useState<'Pending' | 'Active' | 'Synced'>('Pending');
  const [refreshing, setRefreshing] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const { setInspection, setForm, goStage, offline } = usePreviewStore();
  const all = useInspectionsStore((s) => s.inspections);

  const byTab = {
    Pending: all.filter((i) => i.status === 'Pending'),
    Active: all.filter((i) => i.status === 'In Progress'),
    Synced: all.filter((i) => i.status === 'Submitted' || i.status === 'Approved'),
  };
  const list = byTab[tab].filter((i) => !q || i.formTitle.toLowerCase().includes(q.toLowerCase()) || i.site.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div className="px-5 py-3 border-b border-ink-100 dark:border-ink-700 flex items-center justify-between">
        <div className="font-display font-bold text-ink-900 dark:text-ink-50">My inspections</div>
        <button className="h-8 w-8 rounded-full bg-brand text-white flex items-center justify-center text-[11px] font-semibold">LO</button>
      </div>
      <div className="px-4 py-2">
        <button onClick={() => setSearching(true)} className="w-full h-8 rounded-lg bg-ink-100 dark:bg-ink-800 px-3 flex items-center gap-2 text-[11px] text-ink-500">
          <Search className="h-3.5 w-3.5" /> Search inspections
        </button>
      </div>
      <div className="flex border-b border-ink-100 dark:border-ink-700 text-[11px]">
        {(['Pending', 'Active', 'Synced'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2 font-medium ${tab === t ? 'text-ink-900 dark:text-ink-50 border-b-2 border-brand -mb-px' : 'text-ink-500'}`}>{t}</button>
        ))}
      </div>
      {offline && (
        <div className="bg-status-dangerBg text-status-danger text-[10px] px-4 py-1.5 flex items-center gap-1.5 border-b border-status-danger/20">
          <CloudOff className="h-3 w-3" /> You're offline. Changes will sync when you reconnect.
        </div>
      )}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <button onClick={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1200); }} className="w-full flex items-center justify-center gap-1.5 py-2 text-[10px] text-ink-400">
          <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} /> {refreshing ? 'Updating...' : 'Pull to refresh'}
        </button>
        {list.length === 0 && (
          <div className="p-8 text-center">
            <FileText className="h-6 w-6 text-ink-300 mx-auto" />
            <div className="text-[12px] font-semibold text-ink-900 dark:text-ink-50 mt-2">
              {tab === 'Active' ? 'No active inspections' : tab === 'Synced' ? 'No submitted inspections' : 'No inspections yet'}
            </div>
            <p className="text-[11px] text-ink-500 mt-1">
              {tab === 'Pending' ? 'Create your first inspection from the workspace.' : tab === 'Active' ? 'Open a pending inspection to start.' : 'Completed inspections will appear here once synced.'}
            </p>
          </div>
        )}
        {list.map((i) => (
          <button key={i.id} onClick={() => { setForm(i.formSnapshot.id); setInspection(i.id); goStage('cover'); }} className="w-full text-left px-4 py-3 border-b border-ink-100 dark:border-ink-700 active:bg-ink-50 dark:active:bg-ink-800">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-ink-500">{i.id}</div>
                <div className="text-[13px] font-semibold text-ink-900 dark:text-ink-50 leading-snug truncate">{i.formTitle}</div>
                <div className="text-[11px] text-ink-500 mt-0.5 truncate">{i.site}</div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <Chip variant={i.priority === 'Critical' ? 'danger' : i.priority === 'High' ? 'warning' : 'neutral'} size="sm">{i.priority}</Chip>
                  <span className={`text-[10px] ${i.dueInDays < 0 ? 'text-status-danger' : 'text-ink-500'}`}>
                    {i.dueInDays < 0 ? `Overdue ${Math.abs(i.dueInDays)}d` : `Due in ${Math.max(i.dueInDays, 0)}d`}
                  </span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-ink-300 mt-1" />
            </div>
          </button>
        ))}
      </div>
      <div className="h-14 border-t border-ink-100 dark:border-ink-700 flex items-center justify-around bg-white dark:bg-ink-900">
        {(['Pending', 'Active', 'Synced', 'Profile'] as const).map((t) => (
          <button key={t} onClick={() => t !== 'Profile' && setTab(t)} className={`text-[10px] font-medium ${tab === t ? 'text-brand' : 'text-ink-400'}`}>{t}</button>
        ))}
      </div>
      {searching && (
        <div className="absolute inset-0 bg-white dark:bg-ink-900 z-10 flex flex-col">
          <div className="h-10 flex items-center gap-2 px-3 border-b border-ink-100 dark:border-ink-700">
            <button onClick={() => { setSearching(false); setQ(''); }}><ArrowLeft className="h-4 w-4 text-ink-500" /></button>
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="flex-1 bg-transparent text-sm outline-none" />
          </div>
        </div>
      )}
    </>
  );
}

function CoverScreen() {
  const { selectedInspectionId, selectedFormId, goStage, setPageIndex, elements, seedElements, prefill } = usePreviewStore();
  const liveInsp = useInspectionsStore((s) => selectedInspectionId ? s.getInspection(selectedInspectionId) : undefined);
  const forms = useFormsStore((s) => s.forms);
  // Prefer snapshot from the live inspection; fall back to live form when previewing without a real inspection
  const form = liveInsp?.formSnapshot || forms.find((f) => f.id === selectedFormId) || forms[0];
  const insp = liveInsp || (form ? {
    id: 'INS-PREVIEW',
    formTitle: form.title,
    site: 'Sample site',
    siteId: 'preview',
    priority: 'Medium' as const,
    dueInDays: 3,
    assignedTo: "Liam O'Connell",
  } : undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (liveInsp?.id && elements.length === 0 && isElementCentric(form)) {
      seedElements(buildPreloadedElements(prefill));
    }
  }, [liveInsp?.id, form, elements.length, seedElements, prefill]);

  if (!insp || !form) return null;
  return (
    <>
      <Header title="Inspection" onBack={() => goStage('list')} />
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="h-32 bg-ink-900 relative">
          <img src="https://images.pexels.com/photos/208745/pexels-photo-208745.jpeg?auto=compress&cs=tinysrgb&w=800" alt="" className="w-full h-full object-cover opacity-90" />
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-ink-900/80 text-white">
            <div className="text-[10px] opacity-80">{insp.id}</div>
            <div className="text-sm font-semibold">{insp.site}</div>
          </div>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <div className="text-[10px] uppercase text-ink-500 font-semibold tracking-wider">Form</div>
            <div className="text-sm font-semibold text-ink-900 dark:text-ink-50 mt-0.5">{form.title}</div>
          </div>
          <Section title="Inspection details">
            <Row k="Scheduled" v="Today, 09:30" />
            <Row k="Due" v={insp.dueInDays < 0 ? `Overdue ${Math.abs(insp.dueInDays)}d` : `In ${insp.dueInDays}d`} />
            <Row k="Priority" v={insp.priority} />
            <Row k="Assigned" v="Liam O'Connell" />
          </Section>
          <Section title="What you'll need">
            {['GPS enabled', 'Camera access', 'Signature pad', 'Barcode scanner'].map((t) => (
              <div key={t} className="flex items-center gap-2 text-[12px] text-ink-700 dark:text-ink-200">
                <Check className="h-3.5 w-3.5 text-status-success" /> {t}
              </div>
            ))}
          </Section>
          <Section title="Standards reference">
            <div className="flex flex-wrap gap-1.5">
              {['BD 63', 'CS 450', 'CS 454'].map((s) => (
                <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200">{s}</span>
              ))}
            </div>
          </Section>
        </div>
      </div>
      <div className="p-3 border-t border-ink-100 dark:border-ink-700 space-y-2">
        <button
          onClick={() => {
            setLoading(true);
            setTimeout(() => { setLoading(false); setPageIndex(0); goStage('form'); }, 900);
          }}
          className="w-full h-11 rounded-xl bg-brand text-white font-semibold text-sm flex items-center justify-center gap-1.5"
        >
          {loading ? (
            <>Preparing form... <Sparkles className="h-4 w-4 animate-pulse" /></>
          ) : (
            <><Play className="h-4 w-4 fill-current" /> Start inspection</>
          )}
        </button>
        <button onClick={() => goStage('list')} className="w-full h-9 text-[12px] text-ink-500">Save for later</button>
      </div>
    </>
  );
}

function Section({ title, children }: any) {
  return (
    <div>
      <div className="text-[10px] uppercase text-ink-500 font-semibold tracking-wider mb-1.5">{title}</div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}
function Row({ k, v }: any) {
  return <div className="flex justify-between text-[12px]"><span className="text-ink-500">{k}</span><span className="text-ink-900 dark:text-ink-50 font-medium">{v}</span></div>;
}

function isElementCentric(form?: FormSchema | null): boolean {
  if (!form) return false;
  if (form.settings?.elementCentric) return true;
  return form.pages.some((p) => p.sections.some((s) => s.fields.some((f) => f.type === 'elementblock')));
}

function FormRunnerScreen() {
  const { selectedFormId, selectedInspectionId, goStage, pageIndex, setPageIndex, skipValidation, offline, values, elements, addElement, setActiveElement, activeElementId } = usePreviewStore();
  const liveInsp = useInspectionsStore((s) => selectedInspectionId ? s.getInspection(selectedInspectionId) : undefined);
  const forms = useFormsStore((s) => s.forms);
  const form = liveInsp?.formSnapshot || forms.find((f) => f.id === selectedFormId) || forms[0];
  const [elementStage, setElementStage] = useState<'site' | 'list' | 'editor'>('site');

  if (isElementCentric(form)) {
    if (elementStage === 'editor' && activeElementId) {
      return <ElementEditor onBack={() => setElementStage('list')} />;
    }
    if (elementStage === 'list') {
      return (
        <ElementsListScreen
          onBack={() => setElementStage('site')}
          onOpen={(id) => { setActiveElement(id); setElementStage('editor'); }}
          onAdd={() => { addElement(); setElementStage('editor'); }}
          onSignoff={() => goStage('signoff')}
        />
      );
    }
    return <SiteInfoScreen onNext={() => setElementStage('list')} />;
  }
  return <LegacyFormRunner />;
}

function LegacyFormRunner() {
  const { selectedFormId, selectedInspectionId, goStage, pageIndex, setPageIndex, skipValidation, offline, values } = usePreviewStore();
  const liveInsp = useInspectionsStore((s) => selectedInspectionId ? s.getInspection(selectedInspectionId) : undefined);
  const forms = useFormsStore((s) => s.forms);
  const form = liveInsp?.formSnapshot || forms.find((f) => f.id === selectedFormId) || forms[0];
  const [toast, setToast] = useState('');
  const [draftMsg, setDraftMsg] = useState(false);

  useEffect(() => {
    if (!Object.keys(values).length) return;
    setDraftMsg(true);
    const t = setTimeout(() => setDraftMsg(false), 1500);
    return () => clearTimeout(t);
  }, [values]);

  const pages = form?.pages ?? [];
  const page = pages[pageIndex];
  const allFields = useMemo(() => pages.flatMap((p) => p.sections.flatMap((s) => s.fields)), [pages]);
  const required = allFields.filter((f) => f.required);
  const completed = required.filter((f) => values[f.key] != null && values[f.key] !== '').length;
  const progress = required.length ? Math.round((completed / required.length) * 100) : Math.min(100, pageIndex * 33 + 10);

  if (!form || !page) return null;

  const pageFields = page.sections.flatMap((s) => s.fields);
  const pageRequired = pageFields.filter((f) => f.required);
  const missing = pageRequired.filter((f) => values[f.key] == null || values[f.key] === '');
  const canAdvance = skipValidation || missing.length === 0;

  const isLast = pageIndex === pages.length - 1;

  return (
    <>
      <div className="px-3 h-11 flex items-center gap-2 border-b border-ink-100 dark:border-ink-700">
        <button onClick={() => goStage('cover')} className="h-8 w-8 flex items-center justify-center text-ink-500"><ChevronLeft className="h-4 w-4" /></button>
        <div className="flex-1 text-center text-[12px] font-semibold truncate">{form.title}</div>
        <div className="text-[10px] text-ink-500 tabular-nums">{pageIndex + 1} / {pages.length}</div>
      </div>
      <div className="h-1 bg-ink-100 dark:bg-ink-700">
        <div className="h-full bg-brand transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex gap-1 px-3 py-2 overflow-x-auto scrollbar-thin border-b border-ink-100 dark:border-ink-700">
        {pages.map((p, i) => (
          <button key={p.id} onClick={() => setPageIndex(i)} className={`shrink-0 px-2.5 h-6 rounded-full text-[10px] font-medium ${i === pageIndex ? 'bg-brand text-white' : 'bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300'}`}>
            {p.title}
          </button>
        ))}
      </div>
      {offline && (
        <div className="bg-status-dangerBg text-status-danger text-[10px] px-4 py-1 flex items-center gap-1.5">
          <CloudOff className="h-3 w-3" /> Offline — changes queued
        </div>
      )}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-3">
        {page.sections.map((s) => (
          <div key={s.id} className="space-y-2.5">
            {s.title && (
              <div className="bg-ink-50 dark:bg-ink-800/60 rounded-xl px-3 py-2">
                <div className="text-[12px] font-semibold text-ink-900 dark:text-ink-50">{s.title}</div>
                {s.description && <p className="text-[10px] text-ink-500 mt-0.5">{s.description}</p>}
              </div>
            )}
            {s.fields.map((f) => (
              <FieldWithRules key={f.id} field={f} />
            ))}
          </div>
        ))}
        {draftMsg && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 text-[10px] bg-ink-900 text-white px-3 py-1 rounded-full animate-fade-in">Draft saved locally</div>
        )}
      </div>
      <div className="p-3 border-t border-ink-100 dark:border-ink-700 flex items-center justify-between gap-2">
        <button onClick={() => { setToast('Saved draft'); setTimeout(() => setToast(''), 1200); }} className="text-[12px] text-ink-500">Save draft</button>
        <button
          disabled={!canAdvance}
          onClick={() => {
            if (isLast) goStage('signoff');
            else setPageIndex(pageIndex + 1);
          }}
          className={`px-4 h-10 rounded-xl text-[12px] font-semibold ${canAdvance ? 'bg-brand text-white' : 'bg-ink-200 text-ink-400 dark:bg-ink-700'}`}
          title={!canAdvance ? `${missing.length} required field(s) incomplete` : ''}
        >
          {isLast ? 'Review & sign-off →' : 'Next page →'}
        </button>
      </div>
      {toast && <div className="fixed bottom-16 left-1/2 -translate-x-1/2 text-[10px] bg-ink-900 text-white px-3 py-1 rounded-full z-20">{toast}</div>}
    </>
  );
}

function FieldWithRules({ field }: { field: Field }) {
  const { values } = usePreviewStore();
  const hidden = useMemo(() => {
    if (!field.rules || !field.rules.length) return false;
    return false;
  }, [field, values]);
  if (hidden) return null;
  return (
    <div>
      <MobileField field={field} />
      {field.type === 'switch' && values[field.key] === 'No' && (
        <div className="text-[10px] text-brand mt-1 animate-fade-in">+ 4 fields revealed by rule "Show defect details"</div>
      )}
    </div>
  );
}

function SignoffScreen() {
  const { goStage, criticalFlag, certified, setCertified, signaturePath, setSignature, elements } = usePreviewStore();
  const [pad, setPad] = useState(false);
  const canSubmit = certified && !!signaturePath;
  const totalDefects = elements.reduce((n, e) => n + e.defects.length, 0);
  const inaccessible = elements.filter((e) => e.status === 'inaccessible').length;
  const criticalCount = elements.reduce((n, e) => n + e.defects.filter((d) => d.severity === 'Critical').length, 0);

  return (
    <>
      <Header title="Review & sign-off" onBack={() => goStage('form')} />
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
        {criticalFlag && (
          <div className="rounded-lg bg-status-dangerBg text-status-danger px-3 py-2 text-[11px] flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            1 critical defect — supervisor countersign required after inspector sign-off.
          </div>
        )}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <div className="text-[11px] font-semibold text-ink-900 dark:text-ink-50">Summary</div>
          {elements.length > 0 ? (
            <div className="mt-1.5 grid grid-cols-3 gap-2 text-center">
              <SumStat label="Elements" value={elements.length} />
              <SumStat label="Defects" value={totalDefects} />
              <SumStat label="Critical" value={criticalCount} tone={criticalCount > 0 ? 'danger' : 'neutral'} />
            </div>
          ) : (
            <div className="text-[10px] text-ink-500 mt-0.5">All pages completed.</div>
          )}
          {inaccessible > 0 && <div className="mt-1.5 text-[10px] text-status-warning">{inaccessible} element(s) could not be accessed</div>}
        </div>
        {elements.length > 0 && (
          <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
            <div className="text-[11px] font-semibold text-ink-900 dark:text-ink-50 mb-1.5">Elements</div>
            <div className="space-y-1">
              {elements.map((el) => (
                <div key={el.id} className="flex items-center justify-between text-[11px]">
                  <span className="text-ink-700 dark:text-ink-200 truncate">{el.elementId} · {el.elementType}</span>
                  <span className="text-ink-500">{el.defects.length} defect{el.defects.length === 1 ? '' : 's'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <div className="text-[11px] font-semibold text-ink-900 dark:text-ink-50 mb-2">Certification</div>
          <label className="flex items-start gap-2 text-[11px] text-ink-700 dark:text-ink-200">
            <button onClick={() => setCertified(!certified)} className={`h-4 w-4 mt-0.5 rounded border-2 flex items-center justify-center shrink-0 ${certified ? 'bg-brand border-brand text-white' : 'border-ink-300'}`}>
              {certified && <Check className="h-3 w-3" />}
            </button>
            <span>I confirm the information recorded is accurate to the best of my knowledge and complies with the relevant inspection standard.</span>
          </label>
        </div>
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <div className="text-[11px] font-semibold text-ink-900 dark:text-ink-50 mb-2">Inspector sign-off</div>
          <div className="text-[10px] text-ink-500 mb-2">Liam O'Connell · {new Date().toLocaleDateString()}</div>
          {signaturePath ? (
            <button onClick={() => setPad(true)} className="w-full rounded-lg border border-ink-200 dark:border-ink-700 p-2 bg-white dark:bg-ink-900">
              <svg viewBox="0 0 400 100" className="w-full h-12">
                <path d={signaturePath} stroke="#0B0B0C" strokeWidth="2" fill="none" />
              </svg>
            </button>
          ) : (
            <button onClick={() => setPad(true)} className="w-full h-12 rounded-lg border-2 border-dashed border-ink-300 dark:border-ink-600 text-[11px] text-ink-500 inline-flex items-center justify-center gap-1">
              <PenLine className="h-3.5 w-3.5" /> Tap to sign
            </button>
          )}
        </div>
        {criticalFlag && (
          <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
            <div className="text-[11px] font-semibold text-ink-900 dark:text-ink-50 mb-1">Supervisor countersign</div>
            <button onClick={() => {}} className="text-[10px] text-brand">Skip — preview only</button>
          </div>
        )}
      </div>
      <div className="p-3 border-t border-ink-100 dark:border-ink-700">
        <button
          disabled={!canSubmit}
          onClick={() => goStage('success')}
          className={`w-full h-11 rounded-xl text-[13px] font-semibold ${canSubmit ? 'bg-brand text-white' : 'bg-ink-200 text-ink-400 dark:bg-ink-700'}`}
        >
          Submit (preview)
        </button>
      </div>
      {pad && <SignaturePad onClose={() => setPad(false)} onSave={setSignature} initial={signaturePath} />}
    </>
  );
}

function SumStat({ label, value, tone = 'neutral' }: { label: string; value: number; tone?: 'neutral' | 'danger' }) {
  return (
    <div className={`rounded-lg p-1.5 ${tone === 'danger' && value > 0 ? 'bg-status-dangerBg text-status-danger' : 'bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-ink-50'}`}>
      <div className="text-base font-bold tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wider opacity-70">{label}</div>
    </div>
  );
}

function SuccessScreen() {
  const { goStage, reset, offline, elements } = usePreviewStore();
  const totalDefects = elements.reduce((n, e) => n + e.defects.length, 0);
  const criticalCount = elements.reduce((n, e) => n + e.defects.filter((d) => d.severity === 'Critical').length, 0);
  const steps = elements.length > 0 ? [
    `${elements.length} elements recorded`,
    `${elements.reduce((n, e) => n + e.photos.length, 0)} photos uploaded`,
    `${totalDefects} defects detected${criticalCount ? `, ${criticalCount} critical` : ''}`,
    'AI polished engineering notes',
    'PDF report generated and emailed',
    'Submission visible in dashboard',
  ] : [
    'Photos uploaded',
    'AI defect analysis complete',
    'PDF report generated and emailed',
    'Critical defect alert sent',
    'Submission visible in dashboard',
  ];
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown < steps.length) {
      const t = setTimeout(() => setShown((s) => s + 1), 700);
      return () => clearTimeout(t);
    }
  }, [shown, steps.length]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
      <div className="h-16 w-16 rounded-full bg-status-successBg text-status-success flex items-center justify-center mb-4">
        <Check className="h-8 w-8" />
      </div>
      <div className="font-display font-bold text-lg text-ink-900 dark:text-ink-50">{offline ? 'Queued for sync' : 'Inspection submitted'}</div>
      <div className="text-[11px] text-ink-500 mt-1">INS-{2000 + Math.floor(Math.random() * 100)} · {new Date().toLocaleTimeString()}</div>
      <div className="mt-5 w-full space-y-1.5 text-left">
        {steps.slice(0, shown).map((s) => (
          <div key={s} className="flex items-center gap-2 text-[11px] text-ink-700 dark:text-ink-200 animate-fade-in">
            <Check className="h-3.5 w-3.5 text-status-success" /> {s}
          </div>
        ))}
      </div>
      <div className="text-[9px] text-ink-400 mt-6">PREVIEW SUBMISSION — no data has been saved</div>
      <div className="mt-4 flex gap-2 w-full">
        <button onClick={() => { reset(); }} className="flex-1 h-10 rounded-xl border border-ink-200 dark:border-ink-700 text-[12px] font-medium">Done</button>
        <button onClick={() => {}} className="flex-1 h-10 rounded-xl bg-brand text-white text-[12px] font-medium">View report draft</button>
      </div>
    </div>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="h-11 flex items-center gap-2 border-b border-ink-100 dark:border-ink-700 px-3">
      <button onClick={onBack} className="h-8 w-8 flex items-center justify-center text-ink-500"><ChevronLeft className="h-4 w-4" /></button>
      <div className="flex-1 text-[12px] font-semibold text-ink-900 dark:text-ink-50 text-center truncate">{title}</div>
      <div className="w-8" />
    </div>
  );
}
