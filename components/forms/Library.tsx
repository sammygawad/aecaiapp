'use client';
import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Search, Clock, Bookmark } from 'lucide-react';
import { library, allLibraryItems, libraryItemFor } from '@/lib/forms/registry';
import { useFormsStore } from '@/lib/forms/store';
import { cn } from '@/lib/utils';
import type { FieldType } from '@/lib/forms/types';

function LibraryItemButton({ type, label, icon: Icon, tip, onAdd }: any) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: 'lib-' + type, data: { source: 'library', type } });
  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onAdd(type)}
      title={tip}
      className={cn(
        'w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-ink-700 dark:text-ink-200 border border-transparent hover:bg-ink-50 hover:border-ink-200 dark:hover:bg-ink-800 dark:hover:border-ink-700 cursor-grab active:cursor-grabbing transition-colors',
        isDragging && 'opacity-40',
      )}
    >
      <Icon className="h-4 w-4 shrink-0 text-ink-500" strokeWidth={1.5} />
      <span className="truncate text-left flex-1">{label}</span>
    </button>
  );
}

export function Library({ onAdd, formId }: { onAdd: (type: FieldType) => void; formId: string }) {
  const [q, setQ] = useState('');
  const recent = useFormsStore((s) => s.recentTypes);
  const templates = useFormsStore((s) => s.templates);
  const form = useFormsStore((s) => s.getForm(formId));
  const addFields = useFormsStore((s) => s.addFields);

  const ql = q.trim().toLowerCase();
  const filtered = ql ? library.map((c) => ({ ...c, items: c.items.filter((i) => i.label.toLowerCase().includes(ql)) })).filter((c) => c.items.length) : library;

  const firstPage = form?.pages[0];
  const firstSection = firstPage?.sections[0];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-ink-900">
      <div className="p-3 border-b border-ink-200 dark:border-ink-800">
        <div className="relative">
          <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search fields..."
            className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-xs focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-5">
        {filtered.map((cat) => (
          <div key={cat.title}>
            <div className="text-[10px] uppercase tracking-wider text-ink-400 font-semibold px-1 mb-1.5">{cat.title}</div>
            <div className="space-y-0.5">
              {cat.items.map((i) => <LibraryItemButton key={i.type} {...i} onAdd={onAdd} />)}
            </div>
          </div>
        ))}
        {recent.length > 0 && !ql && (
          <div>
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-ink-400 font-semibold px-1 mb-1.5"><Clock className="h-3 w-3" />Recently used</div>
            <div className="space-y-0.5">
              {recent.map((t) => {
                const item = libraryItemFor(t);
                return <LibraryItemButton key={t} {...item} onAdd={onAdd} />;
              })}
            </div>
          </div>
        )}
        {templates.length > 0 && !ql && (
          <div>
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-ink-400 font-semibold px-1 mb-1.5"><Bookmark className="h-3 w-3" />Saved templates</div>
            <div className="space-y-0.5">
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => firstPage && firstSection && addFields(formId, firstPage.id, firstSection.id, t.fields)}
                  className="w-full text-left px-2.5 py-2 rounded-lg border border-dashed border-ink-200 dark:border-ink-700 hover:border-brand hover:bg-brand/5 transition-colors"
                >
                  <div className="text-xs font-medium text-ink-800 dark:text-ink-100">{t.name}</div>
                  <div className="text-[10px] text-ink-500 mt-0.5">{t.fields.length} fields</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
