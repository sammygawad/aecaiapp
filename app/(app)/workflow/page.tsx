'use client';
import { useState } from 'react';
import { Plus, TriangleAlert as AlertTriangle, CircleCheck as CheckCircle2, Eye, ShieldCheck, MapPin, Download } from 'lucide-react';
import { PageHeader } from '@/components/aec/PageHeader';
import { Card, CardBody, CardHeader, CardTitle, CardSub } from '@/components/aec/Card';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { auditEvents, reports } from '@/lib/mock/data';

const tabs = ['Approvals', 'Automation', 'Audit', 'Sign-off'];

export default function WorkflowPage() {
  const [tab, setTab] = useState(0);

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <PageHeader title="Workflow" subtitle="Approval pipeline, automation rules, audit trail, and sign-off." />

      <div className="flex items-center gap-6 border-b border-ink-200 dark:border-ink-700">
        {tabs.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} className={`py-3 text-sm font-medium border-b-2 -mb-px ${tab === i ? 'border-brand text-ink-900 dark:text-ink-50' : 'border-transparent text-ink-500 hover:text-ink-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && <Approvals />}
      {tab === 1 && <Automation />}
      {tab === 2 && <Audit />}
      {tab === 3 && <SignOff />}
    </div>
  );
}

function Approvals() {
  const stages = [
    { t: 'Field Inspection', c: 7 },
    { t: 'Supervisor Review', c: 4, active: true },
    { t: 'Quality Assurance', c: 3 },
    { t: 'Client Approval', c: 2 },
  ];
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
      <div className="space-y-1">
        {stages.map((s, i) => (
          <div key={s.t} className="relative flex items-center gap-3 p-3">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold ${s.active ? 'bg-brand text-white' : 'bg-ink-200 dark:bg-ink-700 text-ink-700 dark:text-ink-200'}`}>{i + 1}</div>
            {i < stages.length - 1 && <div className="absolute left-[27px] top-12 w-0.5 h-5 bg-ink-200 dark:bg-ink-700" />}
            <div>
              <div className={`text-sm font-medium ${s.active ? 'text-ink-900 dark:text-ink-50' : 'text-ink-700 dark:text-ink-300'}`}>{s.t}</div>
              <div className="text-xs text-ink-500">{s.c} in queue</div>
            </div>
          </div>
        ))}
      </div>
      <Card>
        <CardHeader><div><CardTitle>Supervisor Review — in queue</CardTitle><CardSub>4 inspections awaiting sign-off</CardSub></div></CardHeader>
        <div className="divide-y divide-ink-100 dark:divide-ink-700">
          {reports.slice(0, 4).map((r) => (
            <div key={r.id} className="px-6 py-3 flex items-center gap-4 hover:bg-ink-50 dark:hover:bg-ink-900 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-ink-900 dark:text-ink-50">{r.id}</div>
                <div className="text-xs text-ink-500">{r.site}</div>
              </div>
              <Chip variant="warning" size="sm">Waiting 2d</Chip>
              <div className="ml-auto flex gap-2">
                <Button variant="outline" size="sm"><Eye className="h-3.5 w-3.5" />Review</Button>
                <Button size="sm" pill>Advance</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Automation() {
  const rules = [
    { t: 'Critical defect detected', a: 'Alert assigned supervisor', on: true, last: '2h ago' },
    { t: 'Inspection submitted after 5 pm', a: 'Queue for next-day review', on: true, last: 'yesterday' },
    { t: 'Report pending > 48h', a: 'Escalate to QA lead', on: true, last: '3d ago' },
    { t: 'Engineer overrides AI > 3× in same inspection', a: 'Flag for model review', on: false, last: '1w ago' },
    { t: 'Site has > 5 open critical defects', a: 'Mark for emergency intervention', on: true, last: '6h ago' },
  ];
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><Button size="sm" pill><Plus className="h-4 w-4" />New rule</Button></div>
      {rules.map((r) => (
        <Card key={r.t} className="p-5 flex items-center gap-4">
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${r.on ? 'bg-brand/10 text-brand' : 'bg-ink-100 dark:bg-ink-700 text-ink-500'}`}>
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <div className="font-medium text-sm text-ink-900 dark:text-ink-50">{r.t}</div>
            <div className="text-xs text-ink-500 mt-0.5">Then: {r.a} · Last triggered {r.last}</div>
          </div>
          <button className={`relative h-6 w-11 rounded-full transition-colors ${r.on ? 'bg-brand' : 'bg-ink-300 dark:bg-ink-700'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${r.on ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </Card>
      ))}
    </div>
  );
}

function Audit() {
  return (
    <Card>
      <CardHeader>
        <div><CardTitle>Audit trail</CardTitle><CardSub>Immutable log of every action across the workspace</CardSub></div>
        <Button variant="outline" size="sm"><Download className="h-4 w-4" />Export CSV</Button>
      </CardHeader>
      <div className="divide-y divide-ink-100 dark:divide-ink-700">
        {auditEvents.slice(0, 12).map((e) => (
          <div key={e.id} className="px-6 py-3 flex items-center gap-3 text-sm hover:bg-ink-50 dark:hover:bg-ink-900">
            <div className="h-7 w-7 rounded-full bg-ink-900 dark:bg-ink-700 text-white flex items-center justify-center text-[10px] font-semibold">
              {e.actor.split(' ').map((w) => w[0]).slice(0, 2).join('')}
            </div>
            <span className="text-ink-700 dark:text-ink-200">
              <strong className="text-ink-900 dark:text-ink-50">{e.actor}</strong> {e.action.toLowerCase()} <span className="font-mono text-xs">{e.target}</span>
            </span>
            <span className="flex items-center gap-1 text-xs text-ink-500"><MapPin className="h-3 w-3" />{e.site}</span>
            <span className="ml-auto text-xs text-ink-500">{e.minutesAgo}m ago</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function SignOff() {
  const [reviewed, setReviewed] = useState([false, false, false]);
  const [signed, setSigned] = useState(false);
  const allReviewed = reviewed.every(Boolean);

  return (
    <div className="space-y-4">
      <Card className="p-5 bg-brand/5 border-brand/20 flex gap-3">
        <AlertTriangle className="h-5 w-5 text-brand shrink-0" />
        <div className="text-sm text-ink-800 dark:text-ink-200">
          All AECAI outputs require engineer review and sign-off before issue. Your professional registration applies to the final report.
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><div><CardTitle>Report preview</CardTitle><CardSub>R-3007 · Hammersmith Bridge</CardSub></div></CardHeader>
          <CardBody className="space-y-3 text-sm text-ink-700 dark:text-ink-200">
            <div className="p-4 rounded-lg bg-ink-50 dark:bg-ink-900">
              <h4 className="font-display font-semibold text-ink-900 dark:text-ink-50 mb-1">Summary</h4>
              <p className="text-xs leading-relaxed">Principal inspection carried out 2 May 2026. Three critical defects identified requiring intervention.</p>
            </div>
            <div className="p-4 rounded-lg bg-ink-50 dark:bg-ink-900">
              <h4 className="font-display font-semibold text-ink-900 dark:text-ink-50 mb-1">Findings (3 pending review)</h4>
              <p className="text-xs leading-relaxed">Cracking, spalling, and exposed reinforcement detected by CV; each requires engineer action below.</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><div><CardTitle>Engineer actions</CardTitle><CardSub>Accept, amend, override, or reject each AI finding</CardSub></div></CardHeader>
          <div className="divide-y divide-ink-100 dark:divide-ink-700">
            {['Cracking — Pier 3', 'Spalling — Eastern abutment', 'Exposed reinforcement — Mid-span'].map((f, i) => (
              <div key={f} className="px-6 py-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-sm font-medium text-ink-900 dark:text-ink-50 flex-1">{f}</div>
                  {reviewed[i] ? (
                    <Chip variant="success" size="sm"><CheckCircle2 className="h-3 w-3" />Reviewed</Chip>
                  ) : (
                    <Chip variant="warning" size="sm">Pending</Chip>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" variant={reviewed[i] ? 'ghost' : 'success'} onClick={() => setReviewed(reviewed.map((r, ri) => ri === i ? true : r))}>Accept</Button>
                  <Button size="sm" variant="outline">Amend</Button>
                  <Button size="sm" variant="outline">Override</Button>
                  <Button size="sm" variant="outline">Reject</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-6 flex-wrap">
          <div className="flex-1 min-w-64">
            <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-2">Chartered Engineer</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><div className="text-xs text-ink-500">Name</div><div className="font-medium text-ink-900 dark:text-ink-50">Priya Ramanathan</div></div>
              <div><div className="text-xs text-ink-500">Registration</div><div className="font-medium text-ink-900 dark:text-ink-50 font-mono">MICE 78421</div></div>
              <div><div className="text-xs text-ink-500">Date</div><div className="font-medium text-ink-900 dark:text-ink-50">3 May 2026</div></div>
            </div>
          </div>
          <div className="flex-1 min-w-64">
            <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-2">Signature</div>
            <button onClick={() => setSigned(!signed)} className={`w-full h-24 rounded-xl border-2 ${signed ? 'border-brand bg-brand/5' : 'border-dashed border-ink-300 dark:border-ink-700'} flex items-center justify-center font-display text-2xl italic text-ink-800 dark:text-ink-100`}>
              {signed ? 'Priya Ramanathan' : <span className="text-sm text-ink-400 not-italic font-sans">Tap to sign</span>}
            </button>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between">
          <div className="text-xs text-ink-500">
            {allReviewed && signed ? 'Ready to issue' : `${reviewed.filter(Boolean).length}/3 findings reviewed · signature ${signed ? 'applied' : 'pending'}`}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">Save changes</Button>
            <Button disabled={!allReviewed || !signed} size="sm" pill><ShieldCheck className="h-4 w-4" />Sign and issue</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
