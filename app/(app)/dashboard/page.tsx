'use client';
import { File as FileEdit, Users, FileText, Sparkles, TriangleAlert as AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react';
import { KpiCard } from '@/components/aec/KpiCard';
import { Card, CardHeader, CardBody, CardTitle, CardSub } from '@/components/aec/Card';
import { Chip } from '@/components/aec/Chip';
import { Button } from '@/components/aec/Button';
import { activitySeries, defects } from '@/lib/mock/data';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useState } from 'react';
import dynamic from 'next/dynamic';

const SitesMap = dynamic(() => import('@/components/aec/SitesMap').then((m) => m.SitesMap), {
  ssr: false,
  loading: () => <div className="h-80 rounded-xl bg-ink-100 dark:bg-ink-800 animate-pulse" />,
});

export default function DashboardPage() {
  const [range, setRange] = useState('7D');
  const criticalOpen = defects.filter((d) => d.status === 'Open').sort((a, b) => {
    const order = { Critical: 0, High: 1, Medium: 2, Low: 3 } as const;
    return order[a.severity] - order[b.severity];
  }).slice(0, 8);

  return (
    <div className="pt-6 pb-4 px-4 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900 dark:text-ink-50">Dashboard</h1>
          <p className="text-sm text-ink-500 mt-1">Live operations across all sites and teams.</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-lg p-0.5 overflow-x-auto flex-1 sm:flex-none">
            {['7D', '30D', '90D', 'All'].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors shrink-0 ${range === r ? 'bg-ink-900 text-white dark:bg-ink-700' : 'text-ink-500 hover:text-ink-900'}`}
              >
                {r}
              </button>
            ))}
          </div>
          <span className="text-xs text-ink-500 hidden md:inline">Updated 2 min ago</span>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 shrink-0"><RefreshCw className="h-3.5 w-3.5" /></Button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={FileEdit} label="Active Forms" value="18" delta={4.2} sub="vs last 7 days" />
        <KpiCard icon={Users} label="Field Teams" value="10" delta={0} sub="4 available · 3 busy · 3 offline" />
        <KpiCard icon={FileText} label="Reports Generated" value="147" delta={12.4} sub="vs last 7 days" />
        <KpiCard icon={Sparkles} label="AI Detections" value="1,284" delta={22.3} sub="vs last 7 days" brand />
      </div>

      {/* Row 2: chart + insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Inspection activity</CardTitle>
              <CardSub>Inspections completed per day — current vs previous period</CardSub>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand" /> Current</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ink-300" /> Previous</span>
            </div>
          </CardHeader>
          <CardBody>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activitySeries}>
                  <CartesianGrid stroke="#E4E4E7" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9A9AA0' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9A9AA0' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E4E4E7' }} />
                  <Line type="monotone" dataKey="current" stroke="#F2753D" strokeWidth={2.5} dot={{ r: 3, fill: '#F2753D' }} />
                  <Line type="monotone" dataKey="previous" stroke="#C8C8CC" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>AI insights</CardTitle>
              <CardSub>Engineer-review still required</CardSub>
            </div>
          </CardHeader>
          <CardBody className="space-y-3">
            {[
              { border: 'border-status-danger', icon: AlertTriangle, colour: 'text-status-danger', title: '3 new critical defects flagged', body: 'Hammersmith Bridge — last hour', t: '1h' },
              { border: 'border-status-warning', icon: AlertTriangle, colour: 'text-status-warning', title: 'Beam B-12 due for re-inspection', body: 'Scheduled in 4 days at Cardiff Bay', t: '3h' },
              { border: 'border-brand', icon: Sparkles, colour: 'text-brand', title: 'Quality score holding at 94%', body: '30-day rolling average across sites', t: '5h' },
              { border: 'border-status-info', icon: TrendingUp, colour: 'text-status-info', title: 'Inspection frequency up 22%', body: 'Week-on-week across all teams', t: '1d' },
            ].map((i, idx) => (
              <div key={idx} className={`flex gap-3 p-3 border-l-2 ${i.border} bg-ink-50 dark:bg-ink-900 rounded-r-lg`}>
                <i.icon className={`h-4 w-4 shrink-0 mt-0.5 ${i.colour}`} strokeWidth={1.8} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-ink-900 dark:text-ink-100">{i.title}</div>
                  <div className="text-xs text-ink-500 mt-0.5">{i.body}</div>
                </div>
                <span className="text-[10px] text-ink-400">{i.t}</span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Sites map placeholder */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Sites</CardTitle>
            <CardSub>12 active sites across the UK</CardSub>
          </div>
          <Chip variant="brand" dot>4 with open criticals</Chip>
        </CardHeader>
        <CardBody>
          <SitesMap />
        </CardBody>
      </Card>

      {/* Open defects table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Open critical defects</CardTitle>
            <CardSub>Ranked by severity, then age. Engineer review required.</CardSub>
          </div>
          <div className="flex gap-2">
            <Chip variant="danger" dot size="sm">Critical</Chip>
            <Chip variant="warning" dot size="sm">High</Chip>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink-500 border-t border-ink-200 dark:border-ink-700">
                <th className="px-6 py-3 font-medium">Defect</th>
                <th className="px-6 py-3 font-medium">Type</th>
                <th className="px-6 py-3 font-medium">Site</th>
                <th className="px-6 py-3 font-medium">Severity</th>
                <th className="px-6 py-3 font-medium">Age</th>
                <th className="px-6 py-3 font-medium">Engineer</th>
                <th className="px-6 py-3 font-medium text-right">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-700">
              {criticalOpen.map((d) => (
                <tr key={d.id} className="hover:bg-ink-50 dark:hover:bg-ink-900 cursor-pointer">
                  <td className="px-6 py-3 font-medium text-ink-900 dark:text-ink-100">{d.id}</td>
                  <td className="px-6 py-3 text-ink-700 dark:text-ink-200">{d.type}</td>
                  <td className="px-6 py-3 text-ink-700 dark:text-ink-200">{d.site}</td>
                  <td className="px-6 py-3">
                    <Chip variant={d.severity === 'Critical' ? 'danger' : d.severity === 'High' ? 'warning' : 'info'} dot size="sm">{d.severity}</Chip>
                  </td>
                  <td className="px-6 py-3 text-ink-500 tabular-nums">{d.ageDays}d</td>
                  <td className="px-6 py-3 text-ink-700 dark:text-ink-200">{d.engineer}</td>
                  <td className="px-6 py-3 text-right tabular-nums text-ink-700 dark:text-ink-200">{d.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-3 border-t border-ink-200 dark:border-ink-700 text-xs text-ink-500 flex items-center justify-between">
          Showing 1–{criticalOpen.length} of {defects.filter((d) => d.status === 'Open').length}
          <Button variant="ghost" size="sm">View all</Button>
        </div>
      </Card>
    </div>
  );
}
