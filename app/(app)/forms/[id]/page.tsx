'use client';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { DndContext, PointerSensor, KeyboardSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { ChevronLeft, Undo2, Redo2, Smartphone, Tablet, Monitor, Eye, GitBranch, Settings, Sparkles, Keyboard, MoveHorizontal as MoreHorizontal, Plus, X, Save, Upload } from 'lucide-react';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { useFormsStore } from '@/lib/forms/store';
import { Library } from '@/components/forms/Library';
import { Canvas } from '@/components/forms/Canvas';
import { Properties } from '@/components/forms/Properties';
import { PreviewSheet } from '@/components/forms/PreviewSheet';
import { PublishDialog } from '@/components/forms/PublishDialog';
import { SettingsSheet } from '@/components/forms/SettingsSheet';
import { cn } from '@/lib/utils';

type Device = 'mobile' | 'tablet' | 'desktop';

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const init = useFormsStore((s) => s.init);
  const form = useFormsStore((s) => s.getForm(id));
  const update = useFormsStore((s) => s.updateForm);
  const addField = useFormsStore((s) => s.addField);
  const moveField = useFormsStore((s) => s.moveField);
  const deleteField = useFormsStore((s) => s.deleteField);
  const duplicateField = useFormsStore((s) => s.duplicateField);
  const undo = useFormsStore((s) => s.undo);
  const redo = useFormsStore((s) => s.redo);
  const publish = useFormsStore((s) => s.publish);
  const markSaved = useFormsStore((s) => s.markSaved);
  const dirty = useFormsStore((s) => s.dirty[id]);
  const savedAt = useFormsStore((s) => s.savedAt[id]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>('desktop');
  const [currentPageId, setCurrentPageId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileTab, setMobileTab] = useState<'build' | 'preview' | 'rules' | 'settings'>('build');
  const [mobileLibraryOpen, setMobileLibraryOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const saveTimer = useRef<NodeJS.Timeout | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor));

  useEffect(() => { init(); }, [init]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const up = () => {
      setIsMobile(mq.matches);
      if (mq.matches) setDevice('mobile');
    };
    up();
    mq.addEventListener('change', up);
    return () => mq.removeEventListener('change', up);
  }, []);

  useEffect(() => {
    if (form && !currentPageId) setCurrentPageId(form.pages[0]?.id || null);
  }, [form, currentPageId]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Autosave
  useEffect(() => {
    if (!dirty || !form) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => markSaved(id), 1500);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [dirty, form, id, markSaved]);

  // Warn on navigate
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  // Shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === 's') { e.preventDefault(); markSaved(id); }
      else if (mod && e.shiftKey && e.key.toLowerCase() === 'p') { e.preventDefault(); setPublishOpen(true); }
      else if (mod && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(id); }
      else if (mod && (e.key === 'Z' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); redo(id); }
      else if (mod && e.key === 'd' && selectedId) { e.preventDefault(); duplicateField(id, selectedId); }
      else if ((e.key === 'Backspace' || e.key === 'Delete') && selectedId) { e.preventDefault(); deleteField(id, selectedId); setSelectedId(null); }
      else if (mod && e.key === 'p') { e.preventDefault(); setPreviewOpen((v) => !v); }
      else if (e.key === 'Escape') { setSelectedId(null); setPreviewOpen(false); setPublishOpen(false); setSettingsOpen(false); setShortcutsOpen(false); }
      else if (mod && e.key === '1') { e.preventDefault(); setDevice('mobile'); }
      else if (mod && e.key === '2') { e.preventDefault(); setDevice('tablet'); }
      else if (mod && e.key === '3') { e.preventDefault(); setDevice('desktop'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id, selectedId, undo, redo, duplicateField, deleteField, markSaved]);

  if (!form) {
    return (
      <div className="h-full flex items-center justify-center p-12 text-center">
        <div className="space-y-3">
          <div className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50">Form not found</div>
          <Link href="/forms" className="text-brand text-sm">Back to forms</Link>
        </div>
      </div>
    );
  }

  const currentPage = form.pages.find((p) => p.id === currentPageId) || form.pages[0];
  const selected = selectedId ? form.pages.flatMap((p) => p.sections.flatMap((s) => s.fields)).find((f) => f.id === selectedId) : null;

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over) return;
    const from = active.data.current as any;
    const to = over.data.current as any;
    if (!to?.pageId || !to?.sectionId) return;
    if (from?.source === 'library') {
      const newId = addField(id, to.pageId, to.sectionId, from.type, to.index);
      setSelectedId(newId);
    } else if (from?.source === 'canvas') {
      moveField(id, from.fieldId, to.pageId, to.sectionId, to.index);
    }
  };

  const savedLabel = savedAt ? `Saved ${Math.max(1, Math.round((now - savedAt) / 1000))}s ago` : dirty ? 'Saving…' : 'Saved';

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-white dark:bg-ink-950">
      {/* Toolbar (desktop) */}
      <div className="hidden md:flex h-14 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 items-center px-4 gap-3 shrink-0">
        <Link href="/forms" className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500" aria-label="Back"><ChevronLeft className="h-4 w-4" /></Link>
        <div className="min-w-0 flex-1 flex items-center gap-2">
          <input
            value={form.title}
            onChange={(e) => update(id, (f) => ({ ...f, title: e.target.value }))}
            className="font-display text-lg font-semibold bg-transparent outline-none text-ink-900 dark:text-ink-50 px-1.5 py-0.5 rounded hover:bg-ink-50 dark:hover:bg-ink-800 focus:bg-ink-50 dark:focus:bg-ink-800 min-w-[200px] max-w-[420px]"
          />
          <Chip variant="neutral" size="sm">{form.type}</Chip>
          <Link href={`/forms/${id}/versions`}>
            <Chip variant={form.status === 'Published' ? 'success' : 'warning'} size="sm" dot>v{form.version} {form.status}</Chip>
          </Link>
          <span className="text-[11px] text-ink-500">{savedLabel}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => undo(id)} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 text-ink-500 flex items-center justify-center" title="Undo (⌘Z)"><Undo2 className="h-4 w-4" /></button>
          <button onClick={() => redo(id)} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 text-ink-500 flex items-center justify-center" title="Redo (⌘⇧Z)"><Redo2 className="h-4 w-4" /></button>
          <div className="mx-2 flex items-center bg-ink-100 dark:bg-ink-800 rounded-lg p-0.5">
            {[{ k: 'mobile', I: Smartphone }, { k: 'tablet', I: Tablet }, { k: 'desktop', I: Monitor }].map(({ k, I }) => (
              <button key={k} onClick={() => setDevice(k as Device)} className={cn('h-7 w-7 rounded flex items-center justify-center', device === k ? 'bg-white dark:bg-ink-700 text-ink-900 dark:text-ink-50 shadow-sm' : 'text-ink-500')}><I className="h-3.5 w-3.5" /></button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}><Eye className="h-3.5 w-3.5" />Preview</Button>
          <Link href={`/forms/${id}/rules`}>
            <Button variant="outline" size="sm"><GitBranch className="h-3.5 w-3.5" />Rules{form.rules.length > 0 && <span className="ml-1 text-[10px] bg-brand text-white rounded-full px-1.5 py-0.5">{form.rules.length}</span>}</Button>
          </Link>
          <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}><Settings className="h-3.5 w-3.5" />Settings</Button>
          <Button variant="outline" size="sm" onClick={() => markSaved(id)}>Save draft</Button>
          <Button size="sm" onClick={() => setPublishOpen(true)}>Publish</Button>
        </div>
      </div>

      {/* Mobile toolbar */}
      <div className="md:hidden h-12 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex items-center px-2 gap-1 shrink-0">
        <Link href="/forms" className="h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500" aria-label="Back"><ChevronLeft className="h-4 w-4" /></Link>
        <div className="min-w-0 flex-1">
          <input
            value={form.title}
            onChange={(e) => update(id, (f) => ({ ...f, title: e.target.value }))}
            style={{ fontSize: '16px' }}
            className="w-full font-display font-semibold bg-transparent outline-none text-ink-900 dark:text-ink-50 truncate"
          />
          <div className="text-[10px] text-ink-500 flex items-center gap-1.5">
            <span>v{form.version}</span>
            <span className={form.status === 'Published' ? 'text-status-success' : 'text-status-warning'}>·{form.status}</span>
            <span>·{savedLabel}</span>
          </div>
        </div>
        <button onClick={() => setMobileMoreOpen(true)} className="h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-600" aria-label="More">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Mobile segmented control */}
      <div className="md:hidden shrink-0 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-2 py-2">
        <div className="grid grid-cols-4 bg-ink-100 dark:bg-ink-800 rounded-lg p-0.5">
          {(['build', 'preview', 'rules', 'settings'] as const).map((t) => (
            <button
              key={t}
              onClick={() => { if (t === 'rules') router.push(`/forms/${id}/rules`); else setMobileTab(t); }}
              className={cn(
                'h-8 rounded-md text-[11px] font-semibold capitalize',
                mobileTab === t ? 'bg-white dark:bg-ink-700 text-ink-900 dark:text-ink-50 shadow-sm' : 'text-ink-500',
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="md:hidden flex-1 flex flex-col min-h-0 relative">
        {mobileTab === 'build' && (
          <DndContext sensors={sensors} onDragEnd={onDragEnd}>
            <Canvas
              form={form}
              device="mobile"
              selectedId={selectedId}
              onSelect={setSelectedId}
              currentPageId={currentPage?.id || ''}
              onPageChange={setCurrentPageId}
            />
            <div className="shrink-0 border-t border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 p-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.75rem)' }}>
              <button
                onClick={() => setMobileLibraryOpen(true)}
                className="w-full h-11 rounded-xl bg-brand text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Plus className="h-4 w-4" /> Add field
              </button>
            </div>
          </DndContext>
        )}

        {mobileTab === 'preview' && (
          <div className="flex-1 overflow-y-auto bg-ink-50 dark:bg-ink-950 p-4">
            <div className="mx-auto max-w-sm bg-white dark:bg-ink-900 rounded-2xl border border-ink-200 dark:border-ink-700 p-4">
              <div className="text-[10px] uppercase tracking-wider font-semibold text-brand bg-brand/10 rounded-md px-2 py-1 inline-block mb-3">Preview mode</div>
              <div className="font-display font-semibold text-ink-900 dark:text-ink-50 mb-2">{form.title}</div>
              <p className="text-xs text-ink-500 mb-4">Open the full preview to interact with fields as an inspector.</p>
              <button onClick={() => setPreviewOpen(true)} className="w-full h-10 rounded-lg bg-brand text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
                <Eye className="h-4 w-4" /> Launch interactive preview
              </button>
            </div>
          </div>
        )}

        {mobileTab === 'settings' && (
          <div className="flex-1 overflow-y-auto bg-white dark:bg-ink-900 p-4">
            <div className="mx-auto max-w-md space-y-4">
              <p className="text-xs text-ink-500">Configure form settings — tap to open the full settings panel.</p>
              <button onClick={() => setSettingsOpen(true)} className="w-full h-11 rounded-xl bg-brand text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
                <Settings className="h-4 w-4" /> Open settings
              </button>
              <div className="rounded-lg border border-ink-200 dark:border-ink-700 p-3">
                <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">Current configuration</div>
                <div className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-ink-500">Type</span><span className="text-ink-900 dark:text-ink-50 font-medium">{form.type}</span></div>
                  <div className="flex justify-between"><span className="text-ink-500">Version</span><span className="text-ink-900 dark:text-ink-50 font-medium">v{form.version}</span></div>
                  <div className="flex justify-between"><span className="text-ink-500">Pages</span><span className="text-ink-900 dark:text-ink-50 font-medium">{form.pages.length}</span></div>
                  <div className="flex justify-between"><span className="text-ink-500">Rules</span><span className="text-ink-900 dark:text-ink-50 font-medium">{form.rules.length}</span></div>
                  <div className="flex justify-between"><span className="text-ink-500">Offline mode</span><span className="text-ink-900 dark:text-ink-50 font-medium">{form.settings.offlineMode ? 'Enabled' : 'Disabled'}</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile properties bottom sheet */}
        {selected && mobileTab === 'build' && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={() => setSelectedId(null)} />
            <div className="absolute bottom-0 inset-x-0 max-h-[85vh] bg-white dark:bg-ink-900 rounded-t-2xl flex flex-col animate-slide-up">
              <div className="shrink-0 flex items-center justify-between px-4 h-12 border-b border-ink-200 dark:border-ink-700">
                <div className="font-display font-semibold text-ink-900 dark:text-ink-50 text-sm">Field properties</div>
                <button onClick={() => setSelectedId(null)} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500" aria-label="Close">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <Properties form={form} field={selected} onClose={() => setSelectedId(null)} />
              </div>
            </div>
          </div>
        )}

        {/* Mobile library bottom sheet */}
        {mobileLibraryOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={() => setMobileLibraryOpen(false)} />
            <div className="absolute bottom-0 inset-x-0 h-[85vh] bg-white dark:bg-ink-900 rounded-t-2xl flex flex-col animate-slide-up">
              <div className="shrink-0 flex items-center justify-between px-4 h-12 border-b border-ink-200 dark:border-ink-700">
                <div className="font-display font-semibold text-ink-900 dark:text-ink-50 text-sm">Add a field</div>
                <button onClick={() => setMobileLibraryOpen(false)} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500" aria-label="Close">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <DndContext sensors={sensors} onDragEnd={onDragEnd}>
                  <Library
                    formId={id}
                    onAdd={(t) => {
                      if (currentPage) {
                        const newId = addField(id, currentPage.id, currentPage.sections[0].id, t);
                        setSelectedId(newId);
                        setMobileLibraryOpen(false);
                      }
                    }}
                  />
                </DndContext>
              </div>
            </div>
          </div>
        )}

        {/* Mobile overflow action sheet */}
        {mobileMoreOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={() => setMobileMoreOpen(false)} />
            <div className="absolute bottom-0 inset-x-0 bg-white dark:bg-ink-900 rounded-t-2xl animate-slide-up" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
              <div className="flex items-center justify-between px-5 h-12 border-b border-ink-200 dark:border-ink-700">
                <div className="font-display font-semibold text-ink-900 dark:text-ink-50 text-sm">More</div>
                <button onClick={() => setMobileMoreOpen(false)} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500" aria-label="Close"><X className="h-4 w-4" /></button>
              </div>
              <div className="py-2">
                {[
                  { label: 'Undo', icon: Undo2, onClick: () => { undo(id); setMobileMoreOpen(false); } },
                  { label: 'Redo', icon: Redo2, onClick: () => { redo(id); setMobileMoreOpen(false); } },
                  { label: 'Preview', icon: Eye, onClick: () => { setPreviewOpen(true); setMobileMoreOpen(false); } },
                  { label: 'Rules', icon: GitBranch, onClick: () => { router.push(`/forms/${id}/rules`); } },
                  { label: 'Settings', icon: Settings, onClick: () => { setSettingsOpen(true); setMobileMoreOpen(false); } },
                  { label: 'Save draft', icon: Save, onClick: () => { markSaved(id); setMobileMoreOpen(false); } },
                  { label: 'Publish', icon: Upload, onClick: () => { setPublishOpen(true); setMobileMoreOpen(false); } },
                ].map((a) => (
                  <button key={a.label} onClick={a.onClick} className="w-full flex items-center gap-3 px-5 py-3 text-sm text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800">
                    <a.icon className="h-4 w-4 text-ink-500" />
                    <span className="font-medium">{a.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="hidden md:flex flex-1 overflow-hidden min-h-0">
        <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 border-r border-ink-200 dark:border-ink-700 flex-col min-h-0">
          <DndContext sensors={sensors} onDragEnd={onDragEnd}>
            <Library formId={id} onAdd={(t) => { if (currentPage) { const newId = addField(id, currentPage.id, currentPage.sections[0].id, t); setSelectedId(newId); } }} />
          </DndContext>
        </aside>

        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <Canvas
            form={form}
            device={device}
            selectedId={selectedId}
            onSelect={setSelectedId}
            currentPageId={currentPage?.id || ''}
            onPageChange={setCurrentPageId}
          />
        </DndContext>

        <aside
          className={cn(
            'hidden lg:flex shrink-0 border-l border-ink-200 dark:border-ink-700 flex-col bg-white dark:bg-ink-900 transition-all duration-200 min-h-0',
            selected ? 'lg:w-80 xl:w-96' : 'w-12',
          )}
        >
          {selected ? (
            <Properties form={form} field={selected} onClose={() => setSelectedId(null)} />
          ) : (
            <div className="flex-1 flex flex-col items-center pt-5 gap-3 text-ink-400" title="Select a field to edit its properties">
              <Sparkles className="h-4 w-4" />
              <div className="[writing-mode:vertical-rl] rotate-180 text-[11px] tracking-wide text-ink-500">Select a field</div>
            </div>
          )}
        </aside>
      </div>

      <button onClick={() => setShortcutsOpen(true)} className="hidden md:flex fixed bottom-6 right-6 h-10 w-10 rounded-full bg-ink-900 dark:bg-ink-700 text-white shadow-lg hover:scale-105 transition-transform items-center justify-center" title="Keyboard shortcuts"><Keyboard className="h-4 w-4" /></button>

      <PreviewSheet open={previewOpen} onClose={() => setPreviewOpen(false)} form={form} />
      <PublishDialog open={publishOpen} onClose={() => setPublishOpen(false)} form={form} onPublish={(note, inc) => publish(id, note, inc)} />
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} form={form} />

      {shortcutsOpen && <ShortcutsOverlay onClose={() => setShortcutsOpen(false)} />}
    </div>
  );
}

function ShortcutsOverlay({ onClose }: { onClose: () => void }) {
  const keys = [
    ['⌘ S', 'Save draft'],
    ['⌘ ⇧ P', 'Publish'],
    ['⌘ Z / ⌘ ⇧ Z', 'Undo / Redo'],
    ['⌘ D', 'Duplicate field'],
    ['⌫ / Del', 'Delete field'],
    ['⌘ P', 'Toggle preview'],
    ['⌘ /', 'Focus search'],
    ['⌘ 1 / 2 / 3', 'Mobile / Tablet / Desktop'],
    ['Esc', 'Deselect / close'],
  ];
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl shadow-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">Keyboard shortcuts</h3>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-900 text-lg">×</button>
        </div>
        <div className="space-y-1.5">
          {keys.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between text-sm">
              <span className="text-ink-700 dark:text-ink-200">{v}</span>
              <kbd className="px-2 py-0.5 rounded bg-ink-100 dark:bg-ink-800 text-[11px] font-mono text-ink-700 dark:text-ink-200">{k}</kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
