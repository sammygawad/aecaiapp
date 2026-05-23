'use client';
import { Plus, MapPin } from 'lucide-react';
import { PageHeader } from '@/components/aec/PageHeader';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { Card, CardHeader, CardTitle, CardSub } from '@/components/aec/Card';
import { teams } from '@/lib/mock/data';
import { useEffect } from 'react';
import { useFormsStore } from '@/lib/forms/store';
import { useInspectionsStore } from '@/lib/stores/useInspectionsStore';

export default function DispatchPage() {
  const forms = useFormsStore((s) => s.forms);
  const initForms = useFormsStore((s) => s.init);
  const init = useInspectionsStore((s) => s.init);
  const items = useInspectionsStore((s) => s.inspections);

  useEffect(() => { initForms(); }, [initForms]);
  useEffect(() => { if (forms.length) init(forms); }, [forms, init]);

  const columns = [
    { key: 'Pending' as const, title: 'Pending' },
    { key: 'In Progress' as const, title: 'In Progress' },
    { key: 'Submitted' as const, title: 'Submitted' },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <PageHeader
        title="Dispatch"
        subtitle="Assign jobs to field teams and monitor progress."
        actions={<Button pill size="sm"><Plus className="h-4 w-4" />Assign new job</Button>}
      />

      {/* Team roster */}
      <div>
        <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-3">Team roster</div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
          {teams.map((t) => (
            <Card key={t.id} className="min-w-56 p-4 cursor-pointer hover:border-brand/50">
              <div className="flex items-start justify-between mb-3">
                <div className="h-9 w-9 rounded-xl bg-ink-900 dark:bg-ink-700 text-white flex items-center justify-center text-xs font-semibold">
                  {t.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </div>
                <Chip variant={t.status === 'Available' ? 'success' : t.status === 'Busy' ? 'warning' : 'neutral'} dot size="sm">{t.status}</Chip>
              </div>
              <div className="font-medium text-sm text-ink-900 dark:text-ink-100 leading-tight">{t.name}</div>
              <div className="mt-2 flex items-center gap-3 text-xs text-ink-500">
                <span>{t.members} members</span>
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{t.region}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Kanban */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {columns.map((col) => {
          const colItems = items.filter((i) => i.status === col.key);
          return (
            <div key={col.key} className="bg-ink-100 dark:bg-ink-800 rounded-2xl p-3">
              <div className="flex items-center justify-between px-2 py-2 mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-display font-semibold text-sm text-ink-900 dark:text-ink-50">{col.title}</span>
                  <span className="text-xs text-ink-500 bg-white dark:bg-ink-900 px-2 py-0.5 rounded-full">{colItems.length}</span>
                </div>
                <button className="h-6 w-6 rounded hover:bg-white dark:hover:bg-ink-900 text-ink-500"><Plus className="h-3.5 w-3.5 mx-auto" /></button>
              </div>
              <div className="space-y-2">
                {colItems.map((i) => (
                  <Card key={i.id} className="p-3 cursor-pointer hover:shadow-sm relative overflow-hidden">
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${i.priority === 'Critical' ? 'bg-status-danger' : i.priority === 'High' ? 'bg-status-warning' : i.priority === 'Medium' ? 'bg-status-info' : 'bg-status-success'}`} />
                    <div className="pl-2">
                      <div className="text-xs font-mono text-ink-500">{i.id}</div>
                      <div className="font-medium text-sm text-ink-900 dark:text-ink-100 mt-0.5 leading-snug">{i.formTitle}</div>
                      <div className="text-xs text-ink-500 mt-1">{i.site}</div>
                      <div className="mt-3 flex items-center justify-between">
                        <Chip variant="neutral" size="sm">{i.team.split(' ')[0]}</Chip>
                        <span className={`text-xs ${i.dueInDays < 0 ? 'text-status-danger' : 'text-ink-500'}`}>
                          {i.dueInDays < 0 ? `Overdue ${Math.abs(i.dueInDays)}d` : i.dueInDays === 0 ? 'Due today' : `Due ${i.dueInDays}d`}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
                {colItems.length === 0 && (
                  <div className="text-center text-xs text-ink-400 py-6">No jobs in this stage</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <div><CardTitle>Schedule timeline</CardTitle><CardSub>Next 7 days across all teams</CardSub></div>
        </CardHeader>
        <div className="overflow-x-auto">
          <div className="min-w-[800px] p-6 pt-0">
            <div className="grid grid-cols-[160px_repeat(7,1fr)] gap-px bg-ink-100 dark:bg-ink-700 rounded-lg overflow-hidden text-xs">
              <div className="bg-white dark:bg-ink-800 p-2 font-medium text-ink-500">Team</div>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
                <div key={d} className={`bg-white dark:bg-ink-800 p-2 text-center font-medium ${i === 2 ? 'text-brand' : 'text-ink-500'}`}>{d}</div>
              ))}
              {teams.slice(0, 6).map((t, ti) => (
                <>
                  <div key={t.id} className="bg-white dark:bg-ink-800 p-2 text-ink-700 dark:text-ink-200 truncate">{t.name}</div>
                  {Array.from({ length: 7 }).map((_, di) => {
                    const has = (ti + di) % 3 === 0;
                    const inProg = (ti + di) % 4 === 0;
                    const overdue = (ti + di) % 11 === 0;
                    return (
                      <div key={di} className="bg-white dark:bg-ink-800 p-1.5 h-12">
                        {has && (
                          <div className={`h-full rounded-md ${overdue ? 'bg-status-danger/90' : inProg ? 'bg-brand' : 'bg-ink-400'} text-white text-[10px] font-medium px-2 flex items-center truncate`}>
                            {overdue ? 'Overdue' : inProg ? 'Active' : 'Scheduled'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
