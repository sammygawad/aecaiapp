'use client';
import { PageHeader } from '@/components/aec/PageHeader';
import { InspectorApp } from '@/components/field-preview/InspectorApp';
import { SidePanel } from '@/components/field-preview/SidePanel';
import { useEffect, useState } from 'react';
import { LayoutGrid, Apple, Smartphone, X } from 'lucide-react';
import { usePreviewStore } from '@/lib/forms/preview-store';

export default function InspectionsPage() {
  const [isMobile, setIsMobile] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const reset = usePreviewStore((s) => s.reset);
  const stage = usePreviewStore((s) => s.stage);
  const immersive = stage !== 'list';

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const up = () => setIsMobile(mq.matches);
    up();
    mq.addEventListener('change', up);
    return () => mq.removeEventListener('change', up);
  }, []);

  useEffect(() => {
    document.title = 'Inspections preview · AECAI';
    return () => { reset(); };
  }, [reset]);

  useEffect(() => {
    if (immersive) setControlsOpen(false);
  }, [immersive]);

  if (isMobile) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-ink-50">
        <div
          className={`bg-brand/10 text-brand text-[10px] font-semibold px-3 py-2 flex items-center gap-2 justify-center transition-all duration-200 ${immersive ? 'opacity-0 -translate-y-2 h-0 py-0 overflow-hidden pointer-events-none' : 'opacity-100'}`}
        >
          <Apple className="h-3 w-3" />
          <span>You're previewing the AECAI Field App</span>
          <Smartphone className="h-3 w-3" />
        </div>
        <div
          className={`px-3 py-2 flex justify-center transition-all duration-200 ${immersive ? 'opacity-0 -translate-y-2 h-0 py-0 overflow-hidden pointer-events-none' : 'opacity-100'}`}
        >
          <button
            onClick={() => setControlsOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white border border-ink-200 text-ink-700 text-xs font-semibold shadow-sm hover:border-ink-300"
            aria-label="Choose form"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-brand" />
            Forms
            <span className="text-ink-400 text-[10px]">▾</span>
          </button>
        </div>
        <div className="flex-1 min-h-0">
          <InspectorApp fullBleed />
        </div>
        {controlsOpen && (
          <div className="fixed inset-0 z-40" onClick={() => setControlsOpen(false)}>
            <div className="absolute inset-0 bg-ink-900/40 animate-fade-in" />
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-0 inset-x-0 max-h-[85vh] overflow-y-auto bg-white rounded-t-2xl animate-slide-up"
            >
              <div className="sticky top-0 flex items-center justify-between px-5 h-12 border-b border-ink-200 bg-white">
                <span className="font-display font-semibold text-ink-900">Preview controls</span>
                <button
                  onClick={() => setControlsOpen(false)}
                  className="h-8 w-8 rounded-lg hover:bg-ink-100 flex items-center justify-center text-ink-500"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4">
                <SidePanel />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
      <PageHeader title="Inspections" subtitle="Field-facing inspection app preview" />

      <div className="grid grid-cols-1 xl:grid-cols-[auto_1fr] gap-8 items-start">
        <div className="flex justify-center xl:sticky xl:top-24">
          <div>
            <div className="mx-auto w-full max-w-sm bg-ink-900 rounded-[44px] p-2.5 shadow-2xl" style={{ aspectRatio: '9 / 19.5' }}>
              <div className="w-full h-full bg-white dark:bg-ink-900 rounded-[36px] overflow-hidden relative">
                <InspectorApp />
              </div>
            </div>
            <p className="text-center text-[11px] text-ink-500 mt-3">AECAI Field App — preview running in your browser</p>
          </div>
        </div>
        <SidePanel />
      </div>
    </div>
  );
}
