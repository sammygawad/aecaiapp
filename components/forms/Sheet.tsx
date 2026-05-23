'use client';
import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sheet({ open, onClose, title, description, children, width = 'lg', footer }: {
  open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode;
  width?: 'md' | 'lg' | 'xl' | 'full'; footer?: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const widths = { md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-[95vw]' };
  return (
    <div className="fixed inset-0 z-[60] flex">
      <div className="flex-1 bg-ink-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('h-full w-full bg-white dark:bg-ink-900 border-l border-ink-200 dark:border-ink-700 flex flex-col animate-in slide-in-from-right duration-200', widths[width])}>
        <div className="h-14 border-b border-ink-200 dark:border-ink-700 flex items-center justify-between px-5 shrink-0">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-ink-50 truncate">{title}</h3>
            {description && <p className="text-[11px] text-ink-500 truncate">{description}</p>}
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center"><X className="h-4 w-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin">{children}</div>
        {footer && <div className="h-14 border-t border-ink-200 dark:border-ink-700 flex items-center justify-end gap-2 px-5 shrink-0">{footer}</div>}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, size = 'md' }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative w-full bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl shadow-xl', sizes[size])}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-200 dark:border-ink-700">
          <h3 className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">{title}</h3>
          <button onClick={onClose} className="h-8 w-8 rounded-lg text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-5 max-h-[70vh] overflow-y-auto">{children}</div>
        {footer && <div className="px-5 py-3 border-t border-ink-200 dark:border-ink-700 flex items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
