'use client';
import { create } from 'zustand';
import type { InspectionElement, ElementStatus } from './types';

export type PreviewStage = 'list' | 'cover' | 'form' | 'signoff' | 'success';

const nowIso = () => new Date().toISOString();
const rid = (p = 'e') => p + '_' + Math.random().toString(36).slice(2, 9);

interface PreviewState {
  selectedFormId: string | null;
  selectedInspectionId: string | null;
  stage: PreviewStage;
  pageIndex: number;
  values: Record<string, any>;
  elements: InspectionElement[];
  activeElementId: string | null;
  weather: { condition: string; temperatureC: number; lighting: 'Bright' | 'Overcast' | 'Low'; surfaceDry: boolean };
  signaturePath: string | null;
  offline: boolean;
  offlineQueue: number;
  skipValidation: boolean;
  prefill: boolean;
  certified: boolean;
  criticalFlag: boolean;

  setForm: (id: string) => void;
  setInspection: (id: string) => void;
  goStage: (s: PreviewStage) => void;
  setPageIndex: (n: number) => void;
  setValue: (key: string, v: any) => void;
  setSignature: (p: string | null) => void;
  setOffline: (v: boolean) => void;
  setSkipValidation: (v: boolean) => void;
  setPrefill: (v: boolean) => void;
  setCertified: (v: boolean) => void;
  setCriticalFlag: (v: boolean) => void;
  setWeather: (patch: Partial<PreviewState['weather']>) => void;
  addElement: (e?: Partial<InspectionElement>) => string;
  updateElement: (id: string, patch: Partial<InspectionElement>) => void;
  removeElement: (id: string) => void;
  duplicateElement: (id: string) => string | null;
  setActiveElement: (id: string | null) => void;
  setElementStatus: (id: string, s: ElementStatus, reason?: string) => void;
  appendAudit: (id: string, action: string) => void;
  importLastInspection: () => void;
  seedElements: (els: InspectionElement[]) => void;
  reset: () => void;
}

const defaultWeather = { condition: 'Overcast', temperatureC: 14, lighting: 'Overcast' as const, surfaceDry: true };

const initial = {
  selectedFormId: null,
  selectedInspectionId: null,
  stage: 'list' as PreviewStage,
  pageIndex: 0,
  values: {} as Record<string, any>,
  elements: [] as InspectionElement[],
  activeElementId: null as string | null,
  weather: { ...defaultWeather },
  signaturePath: null as string | null,
  offline: false,
  offlineQueue: 0,
  skipValidation: false,
  prefill: false,
  certified: false,
  criticalFlag: false,
};

function blankElement(patch: Partial<InspectionElement> = {}): InspectionElement {
  const now = nowIso();
  return {
    id: rid('el'),
    elementType: 'Beam',
    elementId: `B-${Math.floor(Math.random() * 90 + 10)}`,
    location: '',
    dimensions: {},
    photos: [],
    defects: [],
    engineeringNotes: '',
    customObservations: [],
    standards: [],
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    audit: [{ id: rid('a'), at: now, actor: "Liam O'Connell", action: 'Element added' }],
    ...patch,
  };
}

function computeCritical(elements: InspectionElement[]): boolean {
  return elements.some((e) => e.defects.some((d) => d.severity === 'Critical'));
}

function persistSnapshot(s: PreviewState) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem('aecai-preview-snapshot', JSON.stringify({ values: s.values, elements: s.elements, weather: s.weather }));
  } catch {}
}

export const usePreviewStore = create<PreviewState>((set, get) => ({
  ...initial,
  setForm: (id) => set({ selectedFormId: id }),
  setInspection: (id) => set({ selectedInspectionId: id }),
  goStage: (stage) => set({ stage }),
  setPageIndex: (pageIndex) => set({ pageIndex }),
  setValue: (key, v) => set((s) => {
    const values = { ...s.values, [key]: v };
    const next = { ...s, values };
    persistSnapshot(next as PreviewState);
    return { values };
  }),
  setSignature: (signaturePath) => set({ signaturePath }),
  setOffline: (offline) => set((s) => ({ offline, offlineQueue: offline ? s.offlineQueue : 0 })),
  setSkipValidation: (skipValidation) => set({ skipValidation }),
  setPrefill: (prefill) => set({ prefill }),
  setCertified: (certified) => set({ certified }),
  setCriticalFlag: (criticalFlag) => set({ criticalFlag }),
  setWeather: (patch) => set((s) => ({ weather: { ...s.weather, ...patch } })),
  addElement: (e) => {
    const el = blankElement(e);
    set((s) => {
      const elements = [...s.elements, el];
      return { elements, activeElementId: el.id, criticalFlag: computeCritical(elements) };
    });
    return el.id;
  },
  updateElement: (id, patch) => set((s) => {
    const elements = s.elements.map((e) => e.id === id ? { ...e, ...patch, updatedAt: nowIso() } : e);
    return { elements, criticalFlag: computeCritical(elements) };
  }),
  removeElement: (id) => set((s) => {
    const elements = s.elements.filter((e) => e.id !== id);
    return { elements, activeElementId: s.activeElementId === id ? null : s.activeElementId, criticalFlag: computeCritical(elements) };
  }),
  duplicateElement: (id) => {
    const src = get().elements.find((e) => e.id === id);
    if (!src) return null;
    const copy: InspectionElement = {
      ...src,
      id: rid('el'),
      elementId: src.elementId + '-copy',
      status: 'pending',
      createdAt: nowIso(),
      updatedAt: nowIso(),
      audit: [{ id: rid('a'), at: nowIso(), actor: "Liam O'Connell", action: `Duplicated from ${src.elementId}` }],
    };
    set((s) => ({ elements: [...s.elements, copy], activeElementId: copy.id }));
    return copy.id;
  },
  setActiveElement: (id) => set({ activeElementId: id }),
  setElementStatus: (id, status, reason) => set((s) => {
    const elements = s.elements.map((e) => e.id === id ? {
      ...e,
      status,
      inaccessibleReason: status === 'inaccessible' ? (reason || e.inaccessibleReason || 'Access not available') : undefined,
      audit: [...e.audit, { id: rid('a'), at: nowIso(), actor: "Liam O'Connell", action: `Status set to ${status}${reason ? ` (${reason})` : ''}` }],
      updatedAt: nowIso(),
    } : e);
    return { elements };
  }),
  appendAudit: (id, action) => set((s) => ({
    elements: s.elements.map((e) => e.id === id ? { ...e, audit: [...e.audit, { id: rid('a'), at: nowIso(), actor: "Liam O'Connell", action }], updatedAt: nowIso() } : e),
  })),
  importLastInspection: () => set((s) => {
    const now = nowIso();
    const imported: InspectionElement[] = [
      { elementType: 'Beam', elementId: 'B-12', location: 'Span 1, north edge', dimensions: { length_m: 12.4, width_mm: 450, depth_mm: 850 } },
      { elementType: 'Beam', elementId: 'B-13', location: 'Span 1, south edge', dimensions: { length_m: 12.4, width_mm: 450, depth_mm: 850 } },
      { elementType: 'Beam', elementId: 'B-14', location: 'Span 2, north edge', dimensions: { length_m: 12.1, width_mm: 450, depth_mm: 850 } },
      { elementType: 'Beam', elementId: 'B-15', location: 'Span 2, south edge', dimensions: { length_m: 12.1, width_mm: 450, depth_mm: 850 } },
    ].map((e) => blankElement({ ...e, audit: [{ id: rid('a'), at: now, actor: "Liam O'Connell", action: 'Imported from INS-1998' }] }));
    return { elements: [...s.elements, ...imported] };
  }),
  seedElements: (els) => set({ elements: els, criticalFlag: computeCritical(els) }),
  reset: () => {
    if (typeof window !== 'undefined') {
      try { sessionStorage.removeItem('aecai-preview-snapshot'); } catch {}
    }
    set({ ...initial, elements: [], weather: { ...defaultWeather } });
  },
}));

export const elementProgress = (e: InspectionElement): number => {
  let pts = 0;
  const goal = 5;
  if (e.location) pts++;
  if (Object.keys(e.dimensions).length) pts++;
  if (e.photos.length) pts++;
  if (e.defects.length || e.engineeringNotes) pts++;
  if (e.customObservations.length || e.standards.length) pts++;
  return Math.round((pts / goal) * 100);
};

export function interpolateTemplate(template: string, ctx: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (ctx[k] ?? `{${k}}`));
}
