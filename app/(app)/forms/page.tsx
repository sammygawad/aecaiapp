'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Sparkles, Search, Grid3x3, Rows3, MoveHorizontal as MoreHorizontal, Copy, Eye, Share2, Archive, Trash2, History, Download, FileDown, Database } from 'lucide-react';
import { PageHeader } from '@/components/aec/PageHeader';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { Card } from '@/components/aec/Card';
import { useFormsStore } from '@/lib/forms/store';
import { cn } from '@/lib/utils';
import { AIConvertSheet } from '@/components/forms/AIConvertSheet';

export default function FormsListPage() {
  const router = useRouter();
  const init = useFormsStore((s) => s.init);
  const forms = useFormsStore((s) => s.forms);
  const duplicate = useFormsStore((s) => s.duplicateForm);
  const archive = useFormsStore((s) => s.archiveForm);
  const del = useFormsStore((s) => s.deleteForm);
  const createBlank = useFormsStore((s) => s.createBlank);

  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [q, setQ] = useState('');
  const [types, setTypes] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [owner, setOwner] = useState<string>('');
  const [aiOpen, setAiOpen] = useState(false);

  useEffect(() => { init(); }, [init]);

  const owners = Array.from(new Set(forms.map((f) => f.owner)));

  const filtered = forms.filter((f) => {
    if (q && !f.title.toLowerCase().includes(q.toLowerCase())) return false;
    if (types.length && !types.includes(f.type)) return false;
    if (statuses.length && !statuses.includes(f.status)) return false;
    if (owner && f.owner !== owner) return false;
    return true;
  });

  const toggle = (arr: string[], v: string, set: (a: string[]) => void) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const onCreate = () => {
    const id = createBlank('Custom');
    router.push(`/forms/${id}`);
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto space-y-5">
      <PageHeader
        title="Forms"
        subtitle="Design inspection forms used by your field engineers."
        actions={
          <>
            <Link href="/forms/lookups" className="text-sm text-ink-500 hover:text-ink-900 dark:hover:text-ink-100 inline-flex items-center gap-1.5 mr-2">
              <Database className="h-3.5 w-3.5" />Lookup lists
            </Link>
            <Button variant="outline" size="md" onClick={() => setAiOpen(true)}><Sparkles className="h-4 w-4 text-brand" />AI Convert</Button>
            <Button size="md" onClick={onCreate}><Plus className="h-4 w-4" />New form</Button>
          </>
        }
      />

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search forms..." className="w-full h-9 pl-9 pr-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" />
          </div>
          <div className="flex items-center gap-1">
            {['Bridge', 'Building', 'Tunnel', 'Custom'].map((t) => (
              <button key={t} onClick={() => toggle(types, t, setTypes)} className={cn('px-2.5 py-1.5 rounded-md text-xs font-medium border', types.includes(t) ? 'bg-brand/10 border-brand text-brand' : 'border-ink-200 dark:border-ink-700 text-ink-600 hover:border-ink-300')}>{t}</button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {['Draft', 'Published', 'Archived'].map((s) => (
              <button key={s} onClick={() => toggle(statuses, s, setStatuses)} className={cn('px-2.5 py-1.5 rounded-md text-xs font-medium border', statuses.includes(s) ? 'bg-ink-900 border-ink-900 text-white dark:bg-ink-700 dark:border-ink-700' : 'border-ink-200 dark:border-ink-700 text-ink-600 hover:border-ink-300')}>{s}</button>
            ))}
          </div>
          <select value={owner} onChange={(e) => setOwner(e.target.value)} className="h-9 px-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs">
            <option value="">All owners</option>
            {owners.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          <div className="ml-auto flex items-center bg-ink-100 dark:bg-ink-800 rounded-lg p-0.5">
            <button onClick={() => setView('grid')} className={cn('h-7 w-7 rounded flex items-center justify-center', view === 'grid' ? 'bg-white dark:bg-ink-700 text-ink-900 dark:text-ink-50 shadow-sm' : 'text-ink-500')}><Grid3x3 className="h-3.5 w-3.5" /></button>
            <button onClick={() => setView('table')} className={cn('h-7 w-7 rounded flex items-center justify-center', view === 'table' ? 'bg-white dark:bg-ink-700 text-ink-900 dark:text-ink-50 shadow-sm' : 'text-ink-500')}><Rows3 className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="py-20 text-center">
          <div className="max-w-sm mx-auto space-y-4">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-brand/10 text-brand flex items-center justify-center"><Sparkles className="h-6 w-6" /></div>
            <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50">Build your first inspection form</h3>
            <p className="text-sm text-ink-500">Design a form from scratch, or let AECAI convert a paper form for you.</p>
            <div className="flex items-center justify-center gap-2">
              <Button size="md" onClick={onCreate}>Start blank</Button>
              <Button size="md" variant="outline" onClick={() => setAiOpen(true)}>Convert from paper</Button>
            </div>
          </div>
        </Card>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((f) => (
            <FormCard key={f.id} form={f} onDuplicate={() => duplicate(f.id)} onArchive={() => archive(f.id)} onDelete={() => del(f.id)} />
          ))}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-ink-500 border-b border-ink-200 dark:border-ink-700">
                  <th className="px-5 py-3 font-medium">Form</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Version</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Owner</th>
                  <th className="px-5 py-3 font-medium">Updated</th>
                  <th className="px-5 py-3 font-medium text-right">Used in</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                {filtered.map((f) => (
                  <tr key={f.id} className="hover:bg-ink-50 dark:hover:bg-ink-900/40">
                    <td className="px-5 py-3">
                      <Link href={`/forms/${f.id}`} className="font-medium text-ink-900 dark:text-ink-100 hover:text-brand">{f.title}</Link>
                    </td>
                    <td className="px-5 py-3 text-ink-600 dark:text-ink-300">{f.type}</td>
                    <td className="px-5 py-3 tabular-nums text-ink-500">v{f.version}</td>
                    <td className="px-5 py-3"><StatusChip status={f.status} /></td>
                    <td className="px-5 py-3 text-ink-600 dark:text-ink-300">{f.owner}</td>
                    <td className="px-5 py-3 text-ink-500">{new Date(f.updatedAt).toLocaleDateString()}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-ink-600 dark:text-ink-300">{f.usedIn}</td>
                    <td className="px-5 py-3 text-right"><RowMenu onDuplicate={() => duplicate(f.id)} onArchive={() => archive(f.id)} onDelete={() => del(f.id)} formId={f.id} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <AIConvertSheet open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}

function StatusChip({ status }: { status: string }) {
  const map: Record<string, any> = {
    Published: { variant: 'success', label: 'Published' },
    Draft: { variant: 'warning', label: 'Draft' },
    Archived: { variant: 'neutral', label: 'Archived' },
  };
  const m = map[status] || map.Draft;
  return <Chip variant={m.variant} size="sm" dot>{m.label}</Chip>;
}

function FormCard({ form, onDuplicate, onArchive, onDelete }: any) {
  return (
    <Card className="p-5 group hover:border-ink-300 dark:hover:border-ink-600 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Link href={`/forms/${form.id}`} className="font-display text-base font-semibold text-ink-900 dark:text-ink-50 hover:text-brand block truncate">{form.title}</Link>
          <div className="text-xs text-ink-500 mt-0.5 line-clamp-2">{form.description || 'No description.'}</div>
        </div>
        <RowMenu formId={form.id} onDuplicate={onDuplicate} onArchive={onArchive} onDelete={onDelete} />
      </div>
      <div className="flex items-center gap-2 mt-4">
        <Chip variant="neutral" size="sm">{form.type}</Chip>
        <StatusChip status={form.status} />
        <span className="text-[11px] text-ink-500 tabular-nums ml-auto">v{form.version}</span>
      </div>
      <div className="flex items-center justify-between text-xs text-ink-500 pt-4 mt-4 border-t border-ink-100 dark:border-ink-700">
        <span>{form.owner}</span>
        <Link href={`/inspections?form=${form.id}`} className="hover:text-brand">Used in {form.usedIn}</Link>
      </div>
    </Card>
  );
}

function RowMenu({ formId, onDuplicate, onArchive, onDelete }: any) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="h-7 w-7 rounded hover:bg-ink-100 dark:hover:bg-ink-800 text-ink-500 flex items-center justify-center"><MoreHorizontal className="h-4 w-4" /></button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-50 w-44 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-lg shadow-lg py-1 text-sm">
            <MenuItem icon={Eye} label="Preview" href={`/forms/${formId}/preview`} onClick={() => setOpen(false)} />
            <MenuItem icon={Copy} label="Duplicate" onClick={() => { onDuplicate(); setOpen(false); }} />
            <MenuItem icon={Share2} label="Share" onClick={() => setOpen(false)} />
            <MenuItem icon={History} label="Version history" href={`/forms/${formId}/versions`} onClick={() => setOpen(false)} />
            <MenuItem icon={FileDown} label="Export JSON" onClick={() => setOpen(false)} />
            <MenuItem icon={Download} label="Export PDF spec" onClick={() => setOpen(false)} />
            <div className="h-px bg-ink-100 dark:bg-ink-800 my-1" />
            <MenuItem icon={Archive} label="Archive" onClick={() => { onArchive(); setOpen(false); }} />
            <MenuItem icon={Trash2} label="Delete" danger onClick={() => { if (confirm('Delete this form?')) onDelete(); setOpen(false); }} />
          </div>
        </>
      )}
    </div>
  );
}

function MenuItem({ icon: Icon, label, onClick, danger, href }: any) {
  const cls = cn('w-full text-left flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-ink-50 dark:hover:bg-ink-800', danger ? 'text-status-danger' : 'text-ink-700 dark:text-ink-200');
  if (href) return <Link href={href} onClick={onClick} className={cls}><Icon className="h-3.5 w-3.5" />{label}</Link>;
  return <button onClick={onClick} className={cls}><Icon className="h-3.5 w-3.5" />{label}</button>;
}
