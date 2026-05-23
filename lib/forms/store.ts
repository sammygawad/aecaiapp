'use client';
import { create } from 'zustand';
import type { Field, FieldType, FormSchema, Lookup, FieldTemplate } from './types';
import { formSeeds, lookupSeeds, templateSeeds } from './seeds';

const LS_KEY = 'aecai-forms-v1';

function uid(p = 'f') { return p + '_' + Math.random().toString(36).slice(2, 9); }

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'field';
}

function load() {
  if (typeof window === 'undefined') return { forms: formSeeds, lookups: lookupSeeds, templates: templateSeeds };
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return { forms: formSeeds, lookups: lookupSeeds, templates: templateSeeds };
    const parsed = JSON.parse(raw);
    return {
      forms: parsed.forms || formSeeds,
      lookups: parsed.lookups || lookupSeeds,
      templates: parsed.templates || templateSeeds,
    };
  } catch {
    return { forms: formSeeds, lookups: lookupSeeds, templates: templateSeeds };
  }
}

function persist(state: { forms: FormSchema[]; lookups: Lookup[]; templates: FieldTemplate[] }) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LS_KEY, JSON.stringify({ forms: state.forms, lookups: state.lookups, templates: state.templates }));
}

interface Store {
  forms: FormSchema[];
  lookups: Lookup[];
  templates: FieldTemplate[];
  recentTypes: FieldType[];
  dirty: Record<string, boolean>;
  savedAt: Record<string, number>;
  history: Record<string, { past: FormSchema[]; future: FormSchema[] }>;

  init: () => void;
  getForm: (id: string) => FormSchema | undefined;
  createBlank: (type?: FormSchema['type']) => string;
  updateForm: (id: string, mutate: (f: FormSchema) => FormSchema) => void;
  replaceForm: (form: FormSchema) => void;
  duplicateForm: (id: string) => string | undefined;
  deleteForm: (id: string) => void;
  archiveForm: (id: string) => void;

  addField: (formId: string, pageId: string, sectionId: string, type: FieldType, atIndex?: number) => string;
  addFields: (formId: string, pageId: string, sectionId: string, fields: Field[]) => void;
  updateField: (formId: string, fieldId: string, patch: Partial<Field>) => void;
  deleteField: (formId: string, fieldId: string) => void;
  duplicateField: (formId: string, fieldId: string) => void;
  moveField: (formId: string, fieldId: string, toPageId: string, toSectionId: string, toIndex: number) => void;

  addPage: (formId: string) => void;
  renamePage: (formId: string, pageId: string, title: string) => void;
  deletePage: (formId: string, pageId: string) => void;
  addSection: (formId: string, pageId: string) => void;
  renameSection: (formId: string, sectionId: string, title: string) => void;
  deleteSection: (formId: string, sectionId: string) => void;

  saveTemplate: (formId: string, name: string, fieldIds: string[]) => void;

  upsertLookup: (l: Lookup) => void;
  deleteLookup: (id: string) => void;

  undo: (formId: string) => void;
  redo: (formId: string) => void;
  pushHistory: (formId: string) => void;

  publish: (formId: string, note?: string, increment?: 'patch' | 'minor' | 'major') => void;
  markSaved: (formId: string) => void;
}

function incVersion(current: string, kind: 'patch' | 'minor' | 'major'): string {
  const parts = current.split('.').map((n) => parseInt(n, 10));
  while (parts.length < 3) parts.push(0);
  if (kind === 'major') { parts[0] += 1; parts[1] = 0; parts[2] = 0; }
  else if (kind === 'minor') { parts[1] += 1; parts[2] = 0; }
  else { parts[2] += 1; }
  return parts.slice(0, parts[2] ? 3 : 2).join('.');
}

export const useFormsStore = create<Store>((set, get) => ({
  forms: [],
  lookups: [],
  templates: [],
  recentTypes: [],
  dirty: {},
  savedAt: {},
  history: {},

  init: () => {
    const d = load();
    set({ forms: d.forms, lookups: d.lookups, templates: d.templates });
  },

  getForm: (id) => get().forms.find((f) => f.id === id),

  createBlank: (type = 'Custom') => {
    const id = 'form_' + Math.random().toString(36).slice(2, 9);
    const form: FormSchema = {
      id, title: 'Untitled form', type, tags: [], owner: 'Priya Ramanathan',
      language: 'en-GB', timezone: 'Europe/London', status: 'Draft', version: '0.1',
      usedIn: 0, updatedAt: new Date().toISOString(),
      pages: [{ id: uid('p'), title: 'Page 1', sections: [{ id: uid('s'), title: 'Section 1', fields: [] }] }],
      rules: [], versions: [{ version: '0.1', author: 'Priya Ramanathan', status: 'Draft', at: new Date().toISOString().slice(0, 10) }],
      settings: { gpsRequired: false, captureTimestamps: true, captureDevice: true, photoExif: true, offlineMode: true, retentionDays: 365 },
    };
    const next = [form, ...get().forms];
    set({ forms: next });
    persist({ forms: next, lookups: get().lookups, templates: get().templates });
    return id;
  },

  updateForm: (id, mutate) => {
    get().pushHistory(id);
    const next = get().forms.map((f) => f.id === id ? { ...mutate(f), updatedAt: new Date().toISOString() } : f);
    set({ forms: next, dirty: { ...get().dirty, [id]: true } });
    persist({ forms: next, lookups: get().lookups, templates: get().templates });
  },

  replaceForm: (form) => {
    const next = get().forms.map((f) => f.id === form.id ? form : f);
    set({ forms: next });
    persist({ forms: next, lookups: get().lookups, templates: get().templates });
  },

  duplicateForm: (id) => {
    const source = get().getForm(id);
    if (!source) return;
    const newId = 'form_' + Math.random().toString(36).slice(2, 9);
    const copy: FormSchema = { ...source, id: newId, title: source.title + ' (copy)', status: 'Draft', version: '0.1', usedIn: 0, updatedAt: new Date().toISOString() };
    const next = [copy, ...get().forms];
    set({ forms: next });
    persist({ forms: next, lookups: get().lookups, templates: get().templates });
    return newId;
  },

  deleteForm: (id) => {
    const next = get().forms.filter((f) => f.id !== id);
    set({ forms: next });
    persist({ forms: next, lookups: get().lookups, templates: get().templates });
  },

  archiveForm: (id) => get().updateForm(id, (f) => ({ ...f, status: 'Archived' })),

  addField: (formId, pageId, sectionId, type, atIndex) => {
    const newId = uid();
    const defaultLabel: Partial<Record<FieldType, string>> = {
      text: 'Text', textarea: 'Long text', number: 'Number', currency: 'Amount', date: 'Date', time: 'Time', datetime: 'Date & time',
      switch: 'Yes / No / NA', checkbox: 'Checkbox', dropdown: 'Dropdown', multiselect: 'Multi-select', radio: 'Radio', rating: 'Rating',
      photo: 'Photo', multiphoto: 'Photos', video: 'Video', audio: 'Audio note', file: 'File upload', gps: 'GPS location', barcode: 'Barcode scan', signature: 'Signature',
      section: 'Section header', pagebreak: 'Page break', divider: 'Divider', static: 'Instruction text', image: 'Reference image', document: 'Reference document',
      calculation: 'Calculation', lookup: 'Lookup', computed: 'Computed label', subform: 'Sub-form', repeating: 'Repeating group',
      defect: 'Defect entry', element: 'Element reference', standards: 'Standards reference', aiassist: 'AI assist section',
    };
    const label = defaultLabel[type] || 'Field';
    const field: Field = {
      id: newId, type, label, key: slugify(label) + '_' + newId.slice(-3),
      printInReport: true, visibleRoles: ['inspector', 'senior', 'qa', 'admin'],
      visibleDevices: ['mobile', 'tablet', 'desktop'],
      options: ['dropdown', 'multiselect', 'radio'].includes(type) ? [
        { value: 'opt1', label: 'Option 1' }, { value: 'opt2', label: 'Option 2' },
      ] : undefined,
      unit: type === 'number' ? 'mm' : undefined,
      ratingMax: type === 'rating' ? 5 : undefined,
      ratingStyle: type === 'rating' ? 'stars' : undefined,
      maxPhotos: type === 'multiphoto' ? 6 : type === 'photo' ? 1 : undefined,
    };
    get().updateForm(formId, (f) => ({
      ...f,
      pages: f.pages.map((p) => p.id !== pageId ? p : ({
        ...p,
        sections: p.sections.map((s) => s.id !== sectionId ? s : ({
          ...s,
          fields: atIndex === undefined
            ? [...s.fields, field]
            : [...s.fields.slice(0, atIndex), field, ...s.fields.slice(atIndex)],
        })),
      })),
    }));
    const recent = [type, ...get().recentTypes.filter((t) => t !== type)].slice(0, 6);
    set({ recentTypes: recent });
    return newId;
  },

  addFields: (formId, pageId, sectionId, fields) => {
    const cloned = fields.map((f) => ({ ...f, id: uid(), key: slugify(f.label) + '_' + Math.random().toString(36).slice(2, 5) }));
    get().updateForm(formId, (f) => ({
      ...f,
      pages: f.pages.map((p) => p.id !== pageId ? p : ({
        ...p,
        sections: p.sections.map((s) => s.id !== sectionId ? s : ({ ...s, fields: [...s.fields, ...cloned] })),
      })),
    }));
  },

  updateField: (formId, fieldId, patch) => {
    get().updateForm(formId, (f) => ({
      ...f,
      pages: f.pages.map((p) => ({
        ...p,
        sections: p.sections.map((s) => ({
          ...s,
          fields: s.fields.map((fd) => fd.id === fieldId ? { ...fd, ...patch } : fd),
        })),
      })),
    }));
  },

  deleteField: (formId, fieldId) => {
    get().updateForm(formId, (f) => ({
      ...f,
      pages: f.pages.map((p) => ({
        ...p,
        sections: p.sections.map((s) => ({ ...s, fields: s.fields.filter((fd) => fd.id !== fieldId) })),
      })),
    }));
  },

  duplicateField: (formId, fieldId) => {
    get().updateForm(formId, (f) => ({
      ...f,
      pages: f.pages.map((p) => ({
        ...p,
        sections: p.sections.map((s) => {
          const idx = s.fields.findIndex((fd) => fd.id === fieldId);
          if (idx === -1) return s;
          const src = s.fields[idx];
          const dup: Field = { ...src, id: uid(), key: src.key + '_copy', label: src.label + ' (copy)' };
          return { ...s, fields: [...s.fields.slice(0, idx + 1), dup, ...s.fields.slice(idx + 1)] };
        }),
      })),
    }));
  },

  moveField: (formId, fieldId, toPageId, toSectionId, toIndex) => {
    get().updateForm(formId, (f) => {
      let moving: Field | undefined;
      const pages = f.pages.map((p) => ({
        ...p,
        sections: p.sections.map((s) => {
          const idx = s.fields.findIndex((fd) => fd.id === fieldId);
          if (idx === -1) return s;
          moving = s.fields[idx];
          return { ...s, fields: s.fields.filter((fd) => fd.id !== fieldId) };
        }),
      }));
      if (!moving) return f;
      const m = moving;
      return {
        ...f,
        pages: pages.map((p) => p.id !== toPageId ? p : ({
          ...p,
          sections: p.sections.map((s) => {
            if (s.id !== toSectionId) return s;
            const clamped = Math.max(0, Math.min(toIndex, s.fields.length));
            return { ...s, fields: [...s.fields.slice(0, clamped), m, ...s.fields.slice(clamped)] };
          }),
        })),
      };
    });
  },

  addPage: (formId) => get().updateForm(formId, (f) => ({
    ...f, pages: [...f.pages, { id: uid('p'), title: `Page ${f.pages.length + 1}`, sections: [{ id: uid('s'), title: 'Section 1', fields: [] }] }],
  })),
  renamePage: (formId, pageId, title) => get().updateForm(formId, (f) => ({
    ...f, pages: f.pages.map((p) => p.id === pageId ? { ...p, title } : p),
  })),
  deletePage: (formId, pageId) => get().updateForm(formId, (f) => ({
    ...f, pages: f.pages.length > 1 ? f.pages.filter((p) => p.id !== pageId) : f.pages,
  })),
  addSection: (formId, pageId) => get().updateForm(formId, (f) => ({
    ...f, pages: f.pages.map((p) => p.id === pageId ? { ...p, sections: [...p.sections, { id: uid('s'), title: `Section ${p.sections.length + 1}`, fields: [] }] } : p),
  })),
  renameSection: (formId, sectionId, title) => get().updateForm(formId, (f) => ({
    ...f, pages: f.pages.map((p) => ({ ...p, sections: p.sections.map((s) => s.id === sectionId ? { ...s, title } : s) })),
  })),
  deleteSection: (formId, sectionId) => get().updateForm(formId, (f) => ({
    ...f, pages: f.pages.map((p) => ({ ...p, sections: p.sections.filter((s) => s.id !== sectionId) })),
  })),

  saveTemplate: (formId, name, fieldIds) => {
    const form = get().getForm(formId);
    if (!form) return;
    const allFields = form.pages.flatMap((p) => p.sections.flatMap((s) => s.fields));
    const picked = allFields.filter((f) => fieldIds.includes(f.id));
    if (!picked.length) return;
    const t: FieldTemplate = { id: 't_' + Math.random().toString(36).slice(2, 7), name, fields: picked };
    const next = [...get().templates, t];
    set({ templates: next });
    persist({ forms: get().forms, lookups: get().lookups, templates: next });
  },

  upsertLookup: (l) => {
    const existing = get().lookups.find((x) => x.id === l.id);
    const next = existing ? get().lookups.map((x) => x.id === l.id ? l : x) : [...get().lookups, l];
    set({ lookups: next });
    persist({ forms: get().forms, lookups: next, templates: get().templates });
  },

  deleteLookup: (id) => {
    const next = get().lookups.filter((x) => x.id !== id);
    set({ lookups: next });
    persist({ forms: get().forms, lookups: next, templates: get().templates });
  },

  pushHistory: (formId) => {
    const form = get().getForm(formId);
    if (!form) return;
    const h = get().history[formId] || { past: [], future: [] };
    set({ history: { ...get().history, [formId]: { past: [...h.past.slice(-29), JSON.parse(JSON.stringify(form))], future: [] } } });
  },

  undo: (formId) => {
    const h = get().history[formId];
    if (!h || !h.past.length) return;
    const current = get().getForm(formId);
    if (!current) return;
    const prev = h.past[h.past.length - 1];
    const nextForms = get().forms.map((f) => f.id === formId ? prev : f);
    set({
      forms: nextForms,
      history: { ...get().history, [formId]: { past: h.past.slice(0, -1), future: [JSON.parse(JSON.stringify(current)), ...h.future] } },
    });
    persist({ forms: nextForms, lookups: get().lookups, templates: get().templates });
  },

  redo: (formId) => {
    const h = get().history[formId];
    if (!h || !h.future.length) return;
    const current = get().getForm(formId);
    if (!current) return;
    const nxt = h.future[0];
    const nextForms = get().forms.map((f) => f.id === formId ? nxt : f);
    set({
      forms: nextForms,
      history: { ...get().history, [formId]: { past: [...h.past, JSON.parse(JSON.stringify(current))], future: h.future.slice(1) } },
    });
    persist({ forms: nextForms, lookups: get().lookups, templates: get().templates });
  },

  publish: (formId, note, increment = 'minor') => {
    get().updateForm(formId, (f) => {
      const newVersion = incVersion(f.version, increment);
      return {
        ...f,
        status: 'Published',
        version: newVersion,
        versions: [{ version: newVersion, author: f.owner, status: 'Published', at: new Date().toISOString().slice(0, 10), note }, ...f.versions],
      };
    });
  },

  markSaved: (formId) => {
    set({ dirty: { ...get().dirty, [formId]: false }, savedAt: { ...get().savedAt, [formId]: Date.now() } });
  },
}));
