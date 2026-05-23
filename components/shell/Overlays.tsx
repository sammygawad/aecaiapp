'use client';
import { useShellStore } from '@/lib/stores/useShellStore';
import { X, Search, Bell, Sparkles, TriangleAlert as AlertTriangle, Info, ChevronRight, FileText, Check, Plus, Eye, Send } from 'lucide-react';
import { sites, teams, defects, notifications as notifs } from '@/lib/mock/data';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { useEffect, useMemo, useState } from 'react';
import { useFormsStore } from '@/lib/forms/store';
import { useInspectionsStore } from '@/lib/stores/useInspectionsStore';

export function Overlays() {
  const { commandOpen, setCommand, newInspectionOpen, setNewInspection, notificationsOpen, setNotifications } = useShellStore();

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setCommand(false); setNewInspection(false); setNotifications(false); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [setCommand, setNewInspection, setNotifications]);

  return (
    <>
      {commandOpen && <CommandPalette onClose={() => setCommand(false)} />}
      {newInspectionOpen && <NewInspection onClose={() => setNewInspection(false)} />}
      {notificationsOpen && <NotificationsPanel onClose={() => setNotifications(false)} />}
    </>
  );
}

function Backdrop({ onClose, children }: any) {
  return (
    <div
      className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm flex items-start justify-center pt-24 px-4 animate-fade-in"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl">{children}</div>
    </div>
  );
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const lower = q.toLowerCase();
  const match = (s: string) => s.toLowerCase().includes(lower);

  const pages = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Form Builder', href: '/forms' },
    { name: 'Dispatch', href: '/dispatch' },
    { name: 'Inspections', href: '/inspections' },
    { name: 'AI Features', href: '/ai' },
    { name: 'Reports', href: '/reports' },
    { name: 'Workflow', href: '/workflow' },
    { name: 'Settings', href: '/settings' },
  ].filter((p) => !q || match(p.name));

  return (
    <Backdrop onClose={onClose}>
      <div className="bg-white dark:bg-ink-800 rounded-2xl shadow-2xl border border-ink-200 dark:border-ink-700 overflow-hidden animate-slide-up">
        <div className="flex items-center gap-3 px-4 h-14 border-b border-ink-200 dark:border-ink-700">
          <Search className="h-4 w-4 text-ink-400" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search inspections, sites, defects, reports, teams..."
            className="flex-1 bg-transparent outline-none text-sm text-ink-900 dark:text-ink-100 placeholder:text-ink-400"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-ink-100 dark:bg-ink-700 text-ink-500">ESC</kbd>
        </div>
        <div className="max-h-96 overflow-y-auto scrollbar-thin py-2">
          <Group title="Pages">
            {pages.map((p) => (
              <Link key={p.href} href={p.href} onClick={onClose} className="flex items-center justify-between px-4 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-700">
                <span className="text-ink-900 dark:text-ink-100">{p.name}</span>
                <ChevronRight className="h-3.5 w-3.5 text-ink-400" />
              </Link>
            ))}
          </Group>
          {(!q || sites.some((s) => match(s.name))) && (
            <Group title="Sites">
              {sites.filter((s) => !q || match(s.name)).slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center justify-between px-4 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-700 cursor-pointer">
                  <span className="text-ink-900 dark:text-ink-100">{s.name}</span>
                  <span className="text-xs text-ink-500">{s.region}</span>
                </div>
              ))}
            </Group>
          )}
          {(!q || defects.some((d) => match(d.id) || match(d.type))) && (
            <Group title="Defects">
              {defects.filter((d) => !q || match(d.id) || match(d.type)).slice(0, 5).map((d) => (
                <div key={d.id} className="flex items-center justify-between px-4 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-700 cursor-pointer">
                  <span className="text-ink-900 dark:text-ink-100">{d.id} · {d.type}</span>
                  <Chip variant={d.severity === 'Critical' ? 'danger' : d.severity === 'High' ? 'warning' : 'neutral'} size="sm">{d.severity}</Chip>
                </div>
              ))}
            </Group>
          )}
        </div>
      </div>
    </Backdrop>
  );
}

function Group({ title, children }: any) {
  return (
    <div className="py-1">
      <div className="px-4 py-1 text-[10px] uppercase tracking-wider text-ink-400 font-semibold">{title}</div>
      {children}
    </div>
  );
}

function NewInspection({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const forms = useFormsStore((s) => s.forms);
  const initForms = useFormsStore((s) => s.init);
  const addInspection = useInspectionsStore((s) => s.addInspection);
  const initInspections = useInspectionsStore((s) => s.init);

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [formId, setFormId] = useState('');
  const [showDrafts, setShowDrafts] = useState(false);
  const [query, setQuery] = useState('');
  const [siteId, setSiteId] = useState(sites[0]?.id || '');
  const [scheduledFor, setScheduledFor] = useState(new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [teamId, setTeamId] = useState(teams[0]?.id || '');
  const [dueInDays, setDueInDays] = useState(3);
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => { initForms(); }, [initForms]);
  useEffect(() => { if (forms.length) initInspections(forms); }, [forms, initInspections]);

  const filtered = useMemo(() => {
    const list = forms.filter((f) => f.status !== 'Archived');
    const published = list.filter((f) => f.status === 'Published');
    const drafts = list.filter((f) => f.status === 'Draft');
    const chosen = showDrafts ? [...published, ...drafts] : published;
    const q = query.trim().toLowerCase();
    return q ? chosen.filter((f) => f.title.toLowerCase().includes(q) || f.type.toLowerCase().includes(q)) : chosen;
  }, [forms, showDrafts, query]);

  const selectedForm = forms.find((f) => f.id === formId);
  const site = sites.find((s) => s.id === siteId);
  const team = teams.find((t) => t.id === teamId);
  const fieldCount = (f: typeof forms[number]) => f.pages.reduce((n, p) => n + p.sections.reduce((m, s) => m + s.fields.length, 0), 0);

  const handleCreate = () => {
    if (!selectedForm || !site || !team) return;
    const insp = addInspection({
      form: selectedForm,
      site: site.name,
      siteId: site.id,
      team: team.name,
      teamId: team.id,
      priority,
      scheduledFor: new Date(scheduledFor).toISOString(),
      dueInDays,
    });
    setCreatedId(insp.id);
    setStep(5);
  };

  const openInField = () => {
    if (!createdId) return;
    try { sessionStorage.setItem('aecai-open-inspection', createdId); } catch {}
    onClose();
    router.push('/inspections');
  };

  const goDispatch = () => {
    onClose();
    router.push('/dispatch');
  };

  const canContinue = step === 1 ? !!formId : step === 2 ? !!siteId : step === 3 ? !!teamId : true;

  return (
    <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl bg-white dark:bg-ink-800 rounded-2xl shadow-2xl border border-ink-200 dark:border-ink-700 animate-slide-up flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 h-14 border-b border-ink-200 dark:border-ink-700 shrink-0">
          <div>
            <div className="font-display font-semibold text-ink-900 dark:text-ink-50">
              {step === 5 ? 'Inspection created' : 'New inspection'}
            </div>
            {step !== 5 && <div className="text-xs text-ink-500">Step {step} of 4</div>}
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-700 flex items-center justify-center text-ink-500">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {step === 1 && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Select form</label>
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search your forms..."
                    className="w-full h-9 pl-9 pr-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm"
                  />
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs text-ink-600 dark:text-ink-300 cursor-pointer">
                  <input type="checkbox" checked={showDrafts} onChange={(e) => setShowDrafts(e.target.checked)} className="accent-brand" />
                  Include drafts
                </label>
              </div>
              {filtered.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-ink-200 dark:border-ink-700 p-8 text-center">
                  <FileText className="h-6 w-6 text-ink-400 mx-auto" />
                  <div className="text-sm font-semibold text-ink-900 dark:text-ink-50 mt-2">No forms available</div>
                  <p className="text-xs text-ink-500 mt-1">
                    {forms.length === 0 ? 'Create your first form to start inspecting.' : 'Try including drafts or clearing your search.'}
                  </p>
                  <Link href="/forms/new" onClick={onClose} className="inline-flex items-center gap-1.5 mt-3 px-3 h-9 rounded-lg bg-brand text-white text-xs font-semibold">
                    <Plus className="h-3.5 w-3.5" /> Create a form
                  </Link>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-thin pr-1">
                  {filtered.map((f) => {
                    const active = formId === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFormId(f.id)}
                        className={`w-full text-left p-3 rounded-lg border-2 transition-colors ${active ? 'border-brand bg-brand/5 ring-1 ring-brand/30' : 'border-ink-200 dark:border-ink-700 hover:border-ink-300 dark:hover:border-ink-600'}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${active ? 'border-brand bg-brand text-white' : 'border-ink-300'}`}>
                            {active && <Check className="h-3 w-3" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-ink-900 dark:text-ink-50 truncate">{f.title}</span>
                              <Chip variant="neutral" size="sm">{f.type}</Chip>
                              <Chip variant={f.status === 'Published' ? 'success' : 'warning'} size="sm" dot>v{f.version} {f.status}</Chip>
                            </div>
                            <div className="text-[11px] text-ink-500 mt-1">
                              {fieldCount(f)} fields · {f.pages.length} pages · Updated {new Date(f.updatedAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Site & schedule</label>
              <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm">
                {sites.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.region}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[11px] text-ink-500 mb-1">Scheduled date</div>
                  <input type="date" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" />
                </div>
                <div>
                  <div className="text-[11px] text-ink-500 mb-1">Due in (days)</div>
                  <input type="number" value={dueInDays} onChange={(e) => setDueInDays(parseInt(e.target.value) || 0)} className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" />
                </div>
              </div>
              <div>
                <div className="text-[11px] text-ink-500 mb-1">Priority</div>
                <div className="grid grid-cols-4 gap-1">
                  {(['Low', 'Medium', 'High', 'Critical'] as const).map((p) => (
                    <button key={p} type="button" onClick={() => setPriority(p)} className={`h-9 rounded-lg text-xs font-semibold ${priority === p ? 'bg-brand text-white' : 'bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200'}`}>{p}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Assign team</label>
              <select value={teamId} onChange={(e) => setTeamId(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm">
                {teams.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.region} ({t.members} members, {t.status})</option>)}
              </select>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Review</label>
              <div className="p-4 rounded-lg bg-ink-50 dark:bg-ink-900 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-ink-500">Form</span><span className="text-ink-900 dark:text-ink-100 font-medium text-right">{selectedForm?.title}</span></div>
                <div className="flex justify-between"><span className="text-ink-500">Version</span><span className="text-ink-900 dark:text-ink-100">v{selectedForm?.version}</span></div>
                <div className="flex justify-between"><span className="text-ink-500">Site</span><span className="text-ink-900 dark:text-ink-100 text-right">{site?.name}</span></div>
                <div className="flex justify-between"><span className="text-ink-500">Scheduled</span><span className="text-ink-900 dark:text-ink-100">{new Date(scheduledFor).toLocaleDateString()}</span></div>
                <div className="flex justify-between"><span className="text-ink-500">Priority</span><span className="text-ink-900 dark:text-ink-100">{priority}</span></div>
                <div className="flex justify-between"><span className="text-ink-500">Team</span><span className="text-ink-900 dark:text-ink-100 text-right">{team?.name}</span></div>
              </div>
              <div className="p-3 rounded-lg border border-brand/30 bg-brand/5 flex items-start gap-2 text-[11px] text-ink-700 dark:text-ink-200">
                <Info className="h-3.5 w-3.5 text-brand mt-0.5 shrink-0" />
                <span>The form schema is snapshotted now — later edits to <span className="font-semibold">{selectedForm?.title}</span> will not affect this inspection.</span>
              </div>
            </div>
          )}

          {step === 5 && createdId && (
            <div className="space-y-4 text-center">
              <div className="h-14 w-14 rounded-full bg-status-successBg text-status-success flex items-center justify-center mx-auto">
                <Check className="h-7 w-7" />
              </div>
              <div>
                <div className="font-display font-bold text-lg text-ink-900 dark:text-ink-50">Inspection {createdId} created</div>
                <p className="text-sm text-ink-500 mt-1">{selectedForm?.title} at {site?.name} — assigned to {team?.name}.</p>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <button onClick={openInField} className="w-full h-11 rounded-xl bg-brand text-white text-sm font-semibold inline-flex items-center justify-center gap-2">
                  <Eye className="h-4 w-4" /> Open in field app preview
                </button>
                <button onClick={goDispatch} className="w-full h-11 rounded-xl border border-ink-200 dark:border-ink-700 text-sm font-medium text-ink-700 dark:text-ink-200 inline-flex items-center justify-center gap-2">
                  <Send className="h-4 w-4" /> View in dispatch
                </button>
              </div>
            </div>
          )}
        </div>

        {step !== 5 && (
          <div className="flex items-center justify-between px-6 h-16 border-t border-ink-200 dark:border-ink-700 shrink-0">
            <Button variant="ghost" size="sm" onClick={() => (step === 1 ? onClose() : setStep((step - 1) as 1 | 2 | 3))}>
              {step === 1 ? 'Cancel' : 'Back'}
            </Button>
            <Button
              size="sm"
              pill
              disabled={!canContinue}
              onClick={() => {
                if (step === 4) handleCreate();
                else setStep((step + 1) as 2 | 3 | 4);
              }}
            >
              {step === 4 ? 'Create inspection' : 'Continue'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function NotificationsPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0 bg-ink-900/20 animate-fade-in" />
      <div onClick={(e) => e.stopPropagation()} className="absolute right-4 top-16 w-96 max-h-[calc(100vh-6rem)] bg-white dark:bg-ink-800 rounded-2xl border border-ink-200 dark:border-ink-700 shadow-2xl flex flex-col animate-slide-up">
        <div className="flex items-center justify-between px-5 h-12 border-b border-ink-200 dark:border-ink-700">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-ink-600 dark:text-ink-300" />
            <span className="font-display font-semibold text-sm text-ink-900 dark:text-ink-50">Notifications</span>
          </div>
          <button onClick={onClose} className="h-7 w-7 rounded-md hover:bg-ink-100 dark:hover:bg-ink-700 flex items-center justify-center">
            <X className="h-3.5 w-3.5 text-ink-500" />
          </button>
        </div>
        <div className="flex items-center gap-4 px-5 h-10 border-b border-ink-200 dark:border-ink-700 text-xs">
          {['All', 'Mentions', 'System', 'AI'].map((t, i) => (
            <button key={t} className={i === 0 ? 'text-ink-900 dark:text-ink-50 font-medium border-b-2 border-brand -mb-px h-full' : 'text-ink-500'}>
              {t}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-ink-100 dark:divide-ink-700">
          {notifs.map((n) => (
            <div key={n.id} className="p-4 hover:bg-ink-50 dark:hover:bg-ink-900 cursor-pointer flex gap-3">
              <div className="h-8 w-8 rounded-lg bg-brand/10 text-brand flex items-center justify-center shrink-0">
                {n.type === 'AI' ? <Sparkles className="h-4 w-4" /> : n.type === 'System' ? <Info className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-medium text-ink-900 dark:text-ink-100">{n.title}</div>
                  {n.unread && <span className="h-1.5 w-1.5 rounded-full bg-brand mt-1.5 shrink-0" />}
                </div>
                <div className="text-xs text-ink-500 mt-0.5">{n.body}</div>
                <div className="text-[10px] text-ink-400 mt-1">{n.minutesAgo}m ago</div>
              </div>
            </div>
          ))}
        </div>
        <Link href="/notifications" onClick={onClose} className="border-t border-ink-200 dark:border-ink-700 text-center py-3 text-xs text-brand font-medium hover:bg-ink-50 dark:hover:bg-ink-900">
          View all
        </Link>
      </div>
    </div>
  );
}
