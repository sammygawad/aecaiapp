'use client';
import { useState } from 'react';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { GripVertical, Copy, Trash2, GitBranch, ChevronLeft, ChevronRight, Plus, ChevronDown, Sparkles, Pencil } from 'lucide-react';
import type { Field, FormSchema, Section } from '@/lib/forms/types';
import { useFormsStore } from '@/lib/forms/store';
import { FieldRenderer } from './FieldRenderer';
import { cn } from '@/lib/utils';

type Device = 'mobile' | 'tablet' | 'desktop';

export function Canvas({
  form,
  device,
  selectedId,
  onSelect,
  currentPageId,
  onPageChange,
}: {
  form: FormSchema;
  device: Device;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  currentPageId: string;
  onPageChange: (pageId: string) => void;
}) {
  const addField = useFormsStore((s) => s.addField);
  const deleteField = useFormsStore((s) => s.deleteField);
  const duplicateField = useFormsStore((s) => s.duplicateField);
  const addPage = useFormsStore((s) => s.addPage);
  const renamePage = useFormsStore((s) => s.renamePage);
  const deletePage = useFormsStore((s) => s.deletePage);
  const addSection = useFormsStore((s) => s.addSection);
  const renameSection = useFormsStore((s) => s.renameSection);
  const deleteSection = useFormsStore((s) => s.deleteSection);

  const frameWidth = device === 'mobile' ? 'w-[390px]' : device === 'tablet' ? 'w-[768px]' : 'w-full max-w-[1024px]';
  const framePadding = device === 'mobile' ? 'p-5' : 'p-8';
  const currentPage = form.pages.find((p) => p.id === currentPageId) || form.pages[0];
  const currentIdx = form.pages.findIndex((p) => p.id === currentPage.id);
  const isEmpty = currentPage.sections.every((s) => s.fields.length === 0);

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-ink-50 dark:bg-ink-950">
      {/* Page tabs strip */}
      <div className="shrink-0 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-6 py-2">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin">
          {form.pages.map((p, i) => (
            <PageTab
              key={p.id}
              page={p}
              active={p.id === currentPage.id}
              number={i + 1}
              onClick={() => onPageChange(p.id)}
              onRename={(t: string) => renamePage(form.id, p.id, t)}
              onDelete={form.pages.length > 1 ? () => { deletePage(form.id, p.id); if (p.id === currentPage.id) onPageChange(form.pages[0].id); } : undefined}
            />
          ))}
          <div className="h-5 w-px bg-ink-200 dark:bg-ink-700 mx-1 shrink-0" />
          <button
            onClick={() => addPage(form.id)}
            className="shrink-0 h-8 px-2 rounded-lg border border-dashed border-ink-300 dark:border-ink-700 text-xs text-ink-500 hover:text-brand hover:border-brand inline-flex items-center gap-1"
            title="Add page"
          >
            <Plus className="h-3.5 w-3.5" />Add page
          </button>
        </div>
        <div className="mt-1.5 text-[11px] text-ink-500 truncate">
          {form.title} · {currentPage.title} · Page {currentIdx + 1} of {form.pages.length}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain p-8 flex justify-center">
        <div className={cn('transition-all duration-200 mx-auto', frameWidth)}>
          <div className={cn('bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl shadow-sm', framePadding)}>
            <div className="space-y-4 min-w-0">
              {isEmpty && currentPage.sections.length === 1 ? (
                <EmptyCanvas onAddFirst={(type) => addField(form.id, currentPage.id, currentPage.sections[0].id, type)} />
              ) : (
                currentPage.sections.map((section) => (
                  <SectionBlock
                    key={section.id}
                    formId={form.id}
                    pageId={currentPage.id}
                    section={section}
                    device={device}
                    selectedId={selectedId}
                    onSelect={onSelect}
                    onRename={(t) => renameSection(form.id, section.id, t)}
                    onDelete={currentPage.sections.length > 1 ? () => deleteSection(form.id, section.id) : undefined}
                    onAddField={(type) => addField(form.id, currentPage.id, section.id, type)}
                    onDeleteField={(id) => deleteField(form.id, id)}
                    onDuplicateField={(id) => duplicateField(form.id, id)}
                  />
                ))
              )}

              <button
                onClick={() => addSection(form.id, currentPage.id)}
                className="w-full h-10 rounded-lg border border-dashed border-ink-200 dark:border-ink-700 text-xs text-ink-500 hover:text-brand hover:border-brand flex items-center justify-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />Add section
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyCanvas({ onAddFirst }: { onAddFirst: (t: any) => void }) {
  return (
    <div className="border-2 border-dashed border-ink-200 dark:border-ink-700 rounded-xl py-16 px-8 flex flex-col items-center justify-center text-center">
      <div className="h-12 w-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center mb-4">
        <Plus className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">Start building your form</h3>
      <p className="text-sm text-ink-500 mt-1 max-w-sm">Drag a field from the library, or click any field to add it here.</p>
      <div className="mt-5 flex items-center gap-2">
        <button onClick={() => onAddFirst('text')} className="h-8 px-3 rounded-lg border border-ink-200 dark:border-ink-700 text-xs font-medium text-ink-700 dark:text-ink-200 hover:border-brand hover:text-brand">+ Text</button>
        <button onClick={() => onAddFirst('dropdown')} className="h-8 px-3 rounded-lg border border-ink-200 dark:border-ink-700 text-xs font-medium text-ink-700 dark:text-ink-200 hover:border-brand hover:text-brand">+ Dropdown</button>
        <button onClick={() => onAddFirst('photo')} className="h-8 px-3 rounded-lg border border-ink-200 dark:border-ink-700 text-xs font-medium text-ink-700 dark:text-ink-200 hover:border-brand hover:text-brand">+ Photo</button>
      </div>
    </div>
  );
}

function PageTab({ page, active, number, onClick, onRename, onDelete }: any) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(page.title);
  return (
    <div className={cn(
      'shrink-0 group relative flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-medium border transition-colors',
      active ? 'bg-brand/10 border-brand/30 text-brand' : 'bg-ink-50 dark:bg-ink-800 border-transparent text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-700',
    )}>
      <span className={cn('text-[10px] rounded px-1 tabular-nums', active ? 'bg-brand text-white' : 'bg-ink-200 text-ink-600 dark:bg-ink-700 dark:text-ink-300')}>{number}</span>
      {editing ? (
        <input
          autoFocus value={val}
          onChange={(e) => setVal(e.target.value)}
          onBlur={() => { onRename(val || page.title); setEditing(false); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { onRename(val || page.title); setEditing(false); } if (e.key === 'Escape') setEditing(false); }}
          className="bg-transparent outline-none text-xs font-medium w-28"
        />
      ) : (
        <button onClick={onClick} onDoubleClick={() => setEditing(true)} className="whitespace-nowrap">{page.title}</button>
      )}
      {active && (
        <div className="flex items-center gap-0.5 ml-1 opacity-0 group-hover:opacity-100">
          <button onClick={() => setEditing(true)} className="p-0.5 rounded hover:bg-ink-100 dark:hover:bg-ink-800 text-ink-400"><Pencil className="h-3 w-3" /></button>
          {onDelete && <button onClick={onDelete} className="p-0.5 rounded hover:bg-status-danger/10 text-ink-400 hover:text-status-danger"><Trash2 className="h-3 w-3" /></button>}
        </div>
      )}
    </div>
  );
}

function SectionBlock({ formId, pageId, section, device, selectedId, onSelect, onRename, onDelete, onAddField, onDeleteField, onDuplicateField }: {
  formId: string; pageId: string; section: Section; device: Device; selectedId: string | null; onSelect: (id: string | null) => void;
  onRename: (t: string) => void; onDelete?: () => void;
  onAddField: (t: any) => void; onDeleteField: (id: string) => void; onDuplicateField: (id: string) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(section.title);
  const { isOver, setNodeRef } = useDroppable({ id: 'section-' + section.id, data: { pageId, sectionId: section.id, index: section.fields.length } });

  return (
    <div className="w-full max-w-full rounded-xl bg-ink-50 dark:bg-ink-800/40 border border-ink-200 dark:border-ink-700">
      <div className="flex items-center gap-2 px-4 py-3 min-w-0">
        <button onClick={() => setCollapsed(!collapsed)} className="shrink-0 text-ink-400"><ChevronDown className={cn('h-4 w-4 transition-transform', collapsed && '-rotate-90')} /></button>
        {editing ? (
          <input autoFocus value={val} onChange={(e) => setVal(e.target.value)} onBlur={() => { onRename(val); setEditing(false); }} onKeyDown={(e) => e.key === 'Enter' && (onRename(val), setEditing(false))} className="flex-1 min-w-0 text-sm font-semibold bg-transparent outline-none" />
        ) : (
          <button onDoubleClick={() => setEditing(true)} className="flex-1 min-w-0 text-sm font-semibold text-ink-900 dark:text-ink-100 text-left truncate">{section.title}</button>
        )}
        {section.aiAssist && <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-brand/10 text-brand text-[10px] font-medium"><Sparkles className="h-3 w-3" />AI</span>}
        <button onClick={() => setEditing(true)} className="p-1 rounded text-ink-400 hover:text-ink-900"><Pencil className="h-3 w-3" /></button>
        {onDelete && <button onClick={onDelete} className="p-1 rounded text-ink-400 hover:text-status-danger"><Trash2 className="h-3 w-3" /></button>}
      </div>
      {!collapsed && (
        <div ref={setNodeRef} className={cn('px-4 pb-4 pt-0 space-y-2 min-h-[80px] min-w-0', isOver && 'bg-brand/5')}>
          {section.fields.length === 0 ? (
            <div className="h-20 rounded-lg border-2 border-dashed border-ink-200 dark:border-ink-700 flex items-center justify-center text-xs text-ink-400">
              Drop fields here or click a library item
            </div>
          ) : (
            section.fields.map((field, idx) => (
              <FieldBlock
                key={field.id}
                field={field}
                selected={selectedId === field.id}
                onSelect={() => onSelect(field.id)}
                onDelete={() => onDeleteField(field.id)}
                onDuplicate={() => onDuplicateField(field.id)}
                pageId={pageId}
                sectionId={section.id}
                index={idx}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function FieldBlock({ field, selected, onSelect, onDelete, onDuplicate, pageId, sectionId, index }: {
  field: Field; selected: boolean; onSelect: () => void; onDelete: () => void; onDuplicate: () => void;
  pageId: string; sectionId: string; index: number;
}) {
  const { attributes, listeners, setNodeRef: dragRef, isDragging } = useDraggable({ id: 'field-' + field.id, data: { source: 'canvas', fieldId: field.id } });
  const { setNodeRef: dropRef, isOver } = useDroppable({ id: 'drop-' + field.id, data: { pageId, sectionId, index } });

  return (
    <div ref={dropRef} className={cn('block w-full min-w-0 transition-all', isOver && 'pt-6')}>
      {isOver && <div className="h-1 bg-brand rounded-full mb-2" />}
      <div
        ref={dragRef}
        onClick={onSelect}
        className={cn(
          'group relative w-full min-w-0 rounded-lg border bg-white dark:bg-ink-900 px-4 py-3 cursor-pointer transition-all',
          selected ? 'border-brand ring-2 ring-brand/20' : 'border-ink-200 dark:border-ink-700 hover:border-ink-300 dark:hover:border-ink-600',
          isDragging && 'opacity-30',
        )}
      >
        <button {...attributes} {...listeners} className="absolute -left-5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing p-0.5" aria-label="Drag to reorder">
          <GripVertical className="h-4 w-4 text-ink-400" />
        </button>
        <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 flex gap-0.5 bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-md shadow-sm">
          <button onClick={(e) => { e.stopPropagation(); onDuplicate(); }} className="h-7 w-7 flex items-center justify-center text-ink-500 hover:text-ink-900 rounded" title="Duplicate"><Copy className="h-3.5 w-3.5" /></button>
          <button onClick={(e) => { e.stopPropagation(); onSelect(); }} className="h-7 w-7 flex items-center justify-center text-ink-500 hover:text-ink-900 rounded" title="Add rule"><GitBranch className="h-3.5 w-3.5" /></button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="h-7 w-7 flex items-center justify-center text-ink-500 hover:text-status-danger rounded" title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
        <label className="block text-sm font-medium text-ink-900 dark:text-ink-100 mb-0.5 pr-24 whitespace-nowrap overflow-hidden text-ellipsis">
          {field.label}
          {field.required && <span className="text-status-danger ml-1">*</span>}
        </label>
        {field.description && <div className="text-[11px] text-ink-500 mb-2 truncate">{field.description}</div>}
        <div className="mt-2 min-w-0">
          <FieldRenderer field={field} />
        </div>
      </div>
    </div>
  );
}
