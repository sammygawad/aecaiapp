'use client';
import { useState } from 'react';
import { Bell, Sparkles, TriangleAlert as AlertTriangle, Info, CheckCheck, Archive } from 'lucide-react';
import { PageHeader } from '@/components/aec/PageHeader';
import { Card } from '@/components/aec/Card';
import { Button } from '@/components/aec/Button';
import { notifications } from '@/lib/mock/data';

const tabs = ['All', 'Mentions', 'System', 'AI'];

export default function NotificationsPage() {
  const [tab, setTab] = useState(0);
  const filtered = tab === 0 ? notifications : notifications.filter((n) => n.type === tabs[tab]);

  return (
    <div className="p-6 lg:p-8 max-w-[900px] mx-auto">
      <PageHeader title="Notifications" subtitle="Stay on top of detections, mentions, and system events." />

      <Card>
        <div className="flex items-center justify-between px-6 py-3 border-b border-ink-200 dark:border-ink-700">
          <div className="flex items-center gap-5 text-sm">
            {tabs.map((t, i) => (
              <button key={t} onClick={() => setTab(i)} className={`py-1 border-b-2 -mb-[13px] ${tab === i ? 'border-brand text-ink-900 dark:text-ink-50 font-medium' : 'border-transparent text-ink-500'}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <Button variant="ghost" size="sm"><CheckCheck className="h-3.5 w-3.5" />Mark all read</Button>
            <Button variant="ghost" size="sm"><Archive className="h-3.5 w-3.5" />Archive</Button>
          </div>
        </div>

        <div className="divide-y divide-ink-100 dark:divide-ink-700">
          {filtered.map((n) => (
            <div key={n.id} className="flex gap-4 p-5 hover:bg-ink-50 dark:hover:bg-ink-900 cursor-pointer">
              <input type="checkbox" className="accent-brand mt-1.5" />
              <div className="h-9 w-9 rounded-lg bg-brand/10 text-brand flex items-center justify-center shrink-0">
                {n.type === 'AI' ? <Sparkles className="h-4 w-4" /> : n.type === 'System' ? <Info className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-medium text-ink-900 dark:text-ink-50">{n.title}</div>
                  {n.unread && <span className="h-1.5 w-1.5 rounded-full bg-brand mt-1.5 shrink-0" />}
                </div>
                <div className="text-sm text-ink-500 mt-0.5">{n.body}</div>
                <div className="text-xs text-ink-400 mt-1">{n.minutesAgo}m ago</div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Bell className="h-10 w-10 text-ink-300 mb-3" />
              <div className="font-display font-semibold text-ink-900 dark:text-ink-50">All caught up</div>
              <div className="text-sm text-ink-500 mt-1">No notifications in this category.</div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
