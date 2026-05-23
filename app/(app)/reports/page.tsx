'use client';
import Link from 'next/link';
import { Plus, Search, Download, Share2, Copy, Archive } from 'lucide-react';
import { PageHeader } from '@/components/aec/PageHeader';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { Card } from '@/components/aec/Card';
import { KpiCard } from '@/components/aec/KpiCard';
import { FileText, Clock, CircleCheck as CheckCircle2, Timer } from 'lucide-react';
import { reports } from '@/lib/mock/data';

export default function ReportsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
      <PageHeader
        title="Reports"
        subtitle="Library of inspection reports — drafts, in review, approved, and published."
        actions={<Button variant="outline" size="sm"><Plus className="h-4 w-4" />New report</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={FileText} label="Total reports" value="147" delta={8.1} />
        <KpiCard icon={Clock} label="This month" value="32" delta={12.4} />
        <KpiCard icon={CheckCircle2} label="Pending approval" value="9" delta={-3.2} />
        <KpiCard icon={Timer} label="Avg generation" value="3.2m" delta={-18.5} sub="faster than last month" />
      </div>

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <div className="flex items-center gap-2 h-10 px-3 rounded-lg bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 flex-1 min-w-64 max-w-sm">
          <Search className="h-4 w-4 text-ink-400" />
          <input placeholder="Search reports..." className="flex-1 bg-transparent outline-none text-sm" />
        </div>
        {['Inspection', 'Compliance', 'Audit', 'Defect'].map((t) => (
          <Chip key={t} variant="neutral">{t}</Chip>
        ))}
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink-500">
                <th className="px-6 py-3 font-medium">Report</th>
                <th className="px-6 py-3 font-medium">Type</th>
                <th className="px-6 py-3 font-medium">Site</th>
                <th className="px-6 py-3 font-medium">Author</th>
                <th className="px-6 py-3 font-medium">Generated</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-700">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-ink-50 dark:hover:bg-ink-900 group">
                  <td className="px-6 py-3">
                    <Link href={`/reports/${r.id}`} className="text-ink-900 dark:text-ink-50 font-medium hover:text-brand">{r.id}</Link>
                    <div className="text-xs text-ink-500 truncate max-w-xs">{r.title}</div>
                  </td>
                  <td className="px-6 py-3"><Chip size="sm" variant="neutral">{r.type}</Chip></td>
                  <td className="px-6 py-3 text-ink-700 dark:text-ink-200 truncate max-w-[140px]">{r.site}</td>
                  <td className="px-6 py-3 text-ink-700 dark:text-ink-200">{r.author}</td>
                  <td className="px-6 py-3 text-ink-500">{r.generatedDays === 0 ? 'today' : `${r.generatedDays}d ago`}</td>
                  <td className="px-6 py-3">
                    <Chip size="sm" dot variant={r.status === 'Published' ? 'success' : r.status === 'Approved' ? 'success' : r.status === 'In Review' ? 'warning' : 'info'}>{r.status}</Chip>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex justify-end gap-0.5 opacity-0 group-hover:opacity-100">
                      <IconBtn><Download className="h-3.5 w-3.5" /></IconBtn>
                      <IconBtn><Share2 className="h-3.5 w-3.5" /></IconBtn>
                      <IconBtn><Copy className="h-3.5 w-3.5" /></IconBtn>
                      <IconBtn><Archive className="h-3.5 w-3.5" /></IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-3 border-t border-ink-200 dark:border-ink-700 text-xs text-ink-500">
          Showing 1–{reports.length} of {reports.length}
        </div>
      </Card>
    </div>
  );
}

function IconBtn({ children }: any) {
  return <button className="h-7 w-7 rounded-md text-ink-500 hover:bg-white dark:hover:bg-ink-700 hover:text-ink-900 dark:hover:text-ink-50 flex items-center justify-center">{children}</button>;
}
