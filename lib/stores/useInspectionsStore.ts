'use client';
import { create } from 'zustand';
import type { FormSchema } from '@/lib/forms/types';
import { sites, teams, users } from '@/lib/mock/data';

export type InspectionStatus = 'Pending' | 'In Progress' | 'Submitted' | 'Approved';
export type InspectionPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Inspection {
  id: string;
  formId: string;
  formTitle: string;
  formType: string;
  formVersion: string;
  formSnapshot: FormSchema;
  site: string;
  siteId: string;
  team: string;
  teamId: string;
  assignedTo: string;
  priority: InspectionPriority;
  status: InspectionStatus;
  scheduledFor: string;
  dueInDays: number;
  progress: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
}

const LS_KEY = 'aecai-inspections-v1';
const SEQ_KEY = 'aecai-inspections-seq';

function clone<T>(x: T): T {
  return JSON.parse(JSON.stringify(x));
}

function load(): { inspections: Inspection[]; seq: number; seeded: boolean } {
  if (typeof window === 'undefined') return { inspections: [], seq: 2000, seeded: false };
  try {
    const raw = localStorage.getItem(LS_KEY);
    const seqRaw = localStorage.getItem(SEQ_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      inspections: parsed?.inspections || [],
      seq: seqRaw ? parseInt(seqRaw, 10) : 2000,
      seeded: !!parsed?.seeded,
    };
  } catch {
    return { inspections: [], seq: 2000, seeded: false };
  }
}

function persist(inspections: Inspection[], seeded: boolean) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LS_KEY, JSON.stringify({ inspections, seeded }));
}

function persistSeq(seq: number) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SEQ_KEY, String(seq));
}

interface CreateArgs {
  form: FormSchema;
  site?: string;
  siteId?: string;
  team?: string;
  teamId?: string;
  assignedTo?: string;
  priority?: InspectionPriority;
  scheduledFor?: string;
  dueInDays?: number;
  notes?: string;
}

interface Store {
  inspections: Inspection[];
  seq: number;
  hydrated: boolean;
  init: (forms: FormSchema[]) => void;
  addInspection: (args: CreateArgs) => Inspection;
  updateInspection: (id: string, patch: Partial<Inspection>) => void;
  deleteInspection: (id: string) => void;
  getInspection: (id: string) => Inspection | undefined;
  byStatus: (s: InspectionStatus) => Inspection[];
  formHasInspections: (formId: string) => boolean;
  resetWorkspace: () => void;
}

function seedInspections(forms: FormSchema[], startSeq: number): { list: Inspection[]; next: number } {
  if (!forms.length) return { list: [], next: startSeq };
  const now = new Date().toISOString();
  let seq = startSeq;
  const published = forms.filter((f) => f.status === 'Published');
  if (!published.length) return { list: [], next: seq };

  const specs: Array<{ status: InspectionStatus; priority: InspectionPriority; due: number; progress: number }> = [
    { status: 'Pending', priority: 'High', due: 2, progress: 0 },
    { status: 'Pending', priority: 'Medium', due: 4, progress: 0 },
    { status: 'Pending', priority: 'Critical', due: 1, progress: 0 },
    { status: 'Pending', priority: 'Low', due: 7, progress: 0 },
    { status: 'Pending', priority: 'Medium', due: 5, progress: 0 },
    { status: 'In Progress', priority: 'High', due: 0, progress: 45 },
    { status: 'Submitted', priority: 'Medium', due: -1, progress: 100 },
    { status: 'Submitted', priority: 'High', due: -3, progress: 100 },
    { status: 'Approved', priority: 'Low', due: -7, progress: 100 },
  ];

  const list: Inspection[] = specs.map((spec, i) => {
    const form = published[i % published.length];
    const site = sites[i % sites.length];
    const team = teams[i % teams.length];
    const user = users[(i + 3) % users.length];
    const id = `INS-${seq++}`;
    return {
      id,
      formId: form.id,
      formTitle: form.title,
      formType: form.type,
      formVersion: form.version,
      formSnapshot: clone(form),
      site: site.name,
      siteId: site.id,
      team: team.name,
      teamId: team.id,
      assignedTo: user.name,
      priority: spec.priority,
      status: spec.status,
      scheduledFor: now,
      dueInDays: spec.due,
      progress: spec.progress,
      createdAt: now,
      updatedAt: now,
      submittedAt: spec.status === 'Submitted' || spec.status === 'Approved' ? now : undefined,
    };
  });

  return { list, next: seq };
}

export const useInspectionsStore = create<Store>((set, get) => ({
  inspections: [],
  seq: 2000,
  hydrated: false,

  init: (forms) => {
    if (get().hydrated) return;
    const loaded = load();
    if (!loaded.seeded && loaded.inspections.length === 0 && forms.length > 0) {
      const { list, next } = seedInspections(forms, loaded.seq);
      set({ inspections: list, seq: next, hydrated: true });
      persist(list, true);
      persistSeq(next);
    } else {
      set({ inspections: loaded.inspections, seq: loaded.seq, hydrated: true });
    }
  },

  addInspection: ({ form, site, siteId, team, teamId, assignedTo, priority = 'Medium', scheduledFor, dueInDays = 3, notes }) => {
    const now = new Date().toISOString();
    const seq = get().seq;
    const id = `INS-${seq}`;
    const s = site ? { name: site, id: siteId || 'custom' } : sites[seq % sites.length];
    const t = team ? { name: team, id: teamId || 'custom' } : teams[seq % teams.length];
    const insp: Inspection = {
      id,
      formId: form.id,
      formTitle: form.title,
      formType: form.type,
      formVersion: form.version,
      formSnapshot: clone(form),
      site: s.name,
      siteId: s.id,
      team: t.name,
      teamId: t.id,
      assignedTo: assignedTo || "Liam O'Connell",
      priority,
      status: 'Pending',
      scheduledFor: scheduledFor || now,
      dueInDays,
      progress: 0,
      notes,
      createdAt: now,
      updatedAt: now,
    };
    const next = [insp, ...get().inspections];
    const nextSeq = seq + 1;
    set({ inspections: next, seq: nextSeq });
    persist(next, true);
    persistSeq(nextSeq);
    return insp;
  },

  updateInspection: (id, patch) => {
    const next = get().inspections.map((i) => i.id === id ? { ...i, ...patch, updatedAt: new Date().toISOString() } : i);
    set({ inspections: next });
    persist(next, true);
  },

  deleteInspection: (id) => {
    const next = get().inspections.filter((i) => i.id !== id);
    set({ inspections: next });
    persist(next, true);
  },

  getInspection: (id) => get().inspections.find((i) => i.id === id),
  byStatus: (s) => get().inspections.filter((i) => i.status === s),
  formHasInspections: (formId) => get().inspections.some((i) => i.formId === formId && (i.status === 'Pending' || i.status === 'In Progress')),

  resetWorkspace: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LS_KEY);
      localStorage.removeItem(SEQ_KEY);
      localStorage.removeItem('aecai-forms-v1');
    }
    set({ inspections: [], seq: 2000, hydrated: false });
  },
}));
