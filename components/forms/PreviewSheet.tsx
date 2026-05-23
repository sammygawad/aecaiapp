'use client';
import { useState } from 'react';
import { Smartphone, Tablet, Monitor, ChevronLeft, ChevronRight } from 'lucide-react';
import type { FormSchema } from '@/lib/forms/types';
import { FieldRenderer } from './FieldRenderer';
import { Sheet } from './Sheet';
import { cn } from '@/lib/utils';

export function PreviewSheet({ open, onClose, form }: { open: boolean; onClose: () => void; form: FormSchema }) {
  const [device, setDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [pageIdx, setPageIdx] = useState(0);
  const page = form.pages[pageIdx];

  const width = device === 'mobile' ? 'w-[390px]' : device === 'tablet' ? 'w-[768px]' : 'w-[1024px]';

  return (
    <Sheet open={open} onClose={onClose} title={`Preview: ${form.title}`} description="Read-only render as inspectors see it" width="full">
      <div className="p-6 bg-ink-50 dark:bg-ink-950 min-h-full">
        <div className="flex items-center justify-center mb-4 gap-2">
          <div className="flex items-center bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-lg p-0.5">
            {[
              { k: 'mobile', icon: Smartphone },
              { k: 'tablet', icon: Tablet },
              { k: 'desktop', icon: Monitor },
            ].map(({ k, icon: I }) => (
              <button key={k} onClick={() => setDevice(k as any)} className={cn('h-7 w-7 rounded flex items-center justify-center', device === k ? 'bg-ink-900 dark:bg-ink-700 text-white' : 'text-ink-500')}><I className="h-3.5 w-3.5" /></button>
            ))}
          </div>
        </div>
        <div className={cn('mx-auto bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl shadow-sm transition-all', width, 'max-w-full')}>
          <div className="h-10 border-b border-ink-200 dark:border-ink-700 flex items-center justify-between px-4">
            <button disabled={pageIdx === 0} onClick={() => setPageIdx(pageIdx - 1)} className="text-ink-500 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
            <span className="text-xs font-medium text-ink-700 dark:text-ink-200 truncate">{page.title} · {pageIdx + 1} of {form.pages.length}</span>
            <button disabled={pageIdx === form.pages.length - 1} onClick={() => setPageIdx(pageIdx + 1)} className="text-ink-500 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
          </div>
          <div className="p-5 space-y-4">
            {page.sections.map((s) => (
              <div key={s.id} className="space-y-3">
                <h4 className="font-display text-sm font-semibold text-ink-900 dark:text-ink-50">{s.title}</h4>
                {s.fields.map((f) => (
                  <div key={f.id}>
                    <div className="text-sm font-medium text-ink-900 dark:text-ink-100 mb-1">
                      {f.label}{f.required && <span className="text-status-danger ml-1">*</span>}
                    </div>
                    {f.description && <div className="text-[11px] text-ink-500 mb-2">{f.description}</div>}
                    <FieldRenderer field={f} device={device} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
