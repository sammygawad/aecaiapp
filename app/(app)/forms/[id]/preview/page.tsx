'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft, Smartphone, Tablet, Monitor, ChevronRight } from 'lucide-react';
import { useFormsStore } from '@/lib/forms/store';
import { FieldRenderer } from '@/components/forms/FieldRenderer';
import { cn } from '@/lib/utils';

export default function PreviewPage() {
  const params = useParams();
  const id = params?.id as string;
  const init = useFormsStore((s) => s.init);
  const form = useFormsStore((s) => s.getForm(id));
  const [device, setDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => { init(); }, [init]);

  if (!form) return <div className="p-8 text-sm text-ink-500">Form not found</div>;

  const page = form.pages[pageIdx];
  const width = device === 'mobile' ? 'w-[390px]' : device === 'tablet' ? 'w-[768px]' : 'w-[1024px]';

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-ink-50 dark:bg-ink-950">
      <div className="h-14 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex items-center px-4 gap-3">
        <Link href={`/forms/${id}`} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500"><ChevronLeft className="h-4 w-4" /></Link>
        <div className="flex-1 font-display text-sm font-semibold text-ink-900 dark:text-ink-50 truncate">Preview — {form.title}</div>
        <div className="flex items-center bg-ink-100 dark:bg-ink-800 rounded-lg p-0.5">
          {[{ k: 'mobile', I: Smartphone }, { k: 'tablet', I: Tablet }, { k: 'desktop', I: Monitor }].map(({ k, I }) => (
            <button key={k} onClick={() => setDevice(k as any)} className={cn('h-7 w-7 rounded flex items-center justify-center', device === k ? 'bg-white dark:bg-ink-700 text-ink-900 shadow-sm' : 'text-ink-500')}><I className="h-3.5 w-3.5" /></button>
          ))}
        </div>
      </div>

      <div className="p-8 flex justify-center">
        <div className={cn('transition-all bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl shadow-sm', width, 'max-w-full')}>
          <div className="h-10 border-b border-ink-200 dark:border-ink-700 flex items-center justify-between px-4">
            <button disabled={pageIdx === 0} onClick={() => setPageIdx(pageIdx - 1)} className="text-ink-500 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
            <span className="text-xs font-medium text-ink-700 dark:text-ink-200">{page.title} · {pageIdx + 1} of {form.pages.length}</span>
            <button disabled={pageIdx === form.pages.length - 1} onClick={() => setPageIdx(pageIdx + 1)} className="text-ink-500 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
          </div>
          <div className="p-6 space-y-4">
            {page.sections.map((s) => (
              <div key={s.id} className="space-y-3">
                <h4 className="font-display text-sm font-semibold text-ink-900 dark:text-ink-50">{s.title}</h4>
                {s.fields.map((f) => (
                  <div key={f.id}>
                    <div className="text-sm font-medium text-ink-900 dark:text-ink-100 mb-1">{f.label}{f.required && <span className="text-status-danger ml-1">*</span>}</div>
                    {f.description && <div className="text-[11px] text-ink-500 mb-2">{f.description}</div>}
                    <FieldRenderer field={f} device={device} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
