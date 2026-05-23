'use client';
import { useState } from 'react';
import { Sparkles, Upload, Check, X, FileText, TrendingUp } from 'lucide-react';
import { PageHeader } from '@/components/aec/PageHeader';
import { Card, CardHeader, CardBody, CardTitle, CardSub } from '@/components/aec/Card';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { severitySeries, defects } from '@/lib/mock/data';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const tabs = ['Defect Detection', 'Severity Grading', 'Auto-Draft Reports', 'Detection Feed'];

export default function AIPage() {
  const [tab, setTab] = useState(0);
  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <PageHeader title="AI Features" subtitle="Computer vision and language models that accelerate your inspections — under engineer review." />

      <div className="flex items-center gap-6 border-b border-ink-200 dark:border-ink-700">
        {tabs.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            className={`py-3 text-sm font-medium border-b-2 -mb-px ${tab === i ? 'border-brand text-ink-900 dark:text-ink-50' : 'border-transparent text-ink-500 hover:text-ink-700'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && <DefectDetection />}
      {tab === 1 && <SeverityGrading />}
      {tab === 2 && <AutoDraft />}
      {tab === 3 && <DetectionFeed />}
    </div>
  );
}

function DefectDetection() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2">
        <CardHeader>
          <div><CardTitle>Live demo</CardTitle><CardSub>Upload an image to run the current detection model</CardSub></div>
        </CardHeader>
        <CardBody>
          <div className="aspect-video rounded-xl bg-ink-100 dark:bg-ink-900 relative overflow-hidden border border-ink-200 dark:border-ink-700">
            <img src="/images_spalling_annotated.png" alt="Annotated defect detection" className="absolute inset-0 w-full h-full object-contain" />
          </div>
          <Button variant="outline" size="sm" className="mt-4"><Upload className="h-4 w-4" />Upload new image</Button>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Model status</CardTitle><CardSub>Engineer review is required</CardSub></div></CardHeader>
        <CardBody className="space-y-3">
          <Stat k="Model" v="aecai-cv-4.2" />
          <Stat k="Accuracy" v="94.2%" />
          <Stat k="Detections / mo" v="1,284" />
          <Stat k="Last trained" v="6 days ago" />
          <Button className="w-full mt-2" variant="outline" size="sm">Re-train on latest data</Button>
        </CardBody>
      </Card>
      <Card className="lg:col-span-3">
        <CardHeader><div><CardTitle>Detected findings</CardTitle><CardSub>Each detection requires engineer action</CardSub></div></CardHeader>
        <div className="divide-y divide-ink-100 dark:divide-ink-700">
          {defects.slice(0, 4).map((d) => (
            <div key={d.id} className="flex items-center gap-4 px-6 py-3 hover:bg-ink-50 dark:hover:bg-ink-900">
              <div className="w-16 h-12 rounded-lg bg-ink-100 dark:bg-ink-700" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-ink-900 dark:text-ink-50">{d.id} · {d.type}</div>
                <div className="text-xs text-ink-500">{d.site} · {d.confidence}% confidence</div>
              </div>
              <Chip variant={d.severity === 'Critical' ? 'danger' : d.severity === 'High' ? 'warning' : 'info'} dot size="sm">{d.severity}</Chip>
              <div className="flex gap-1">
                <Button size="sm" variant="success"><Check className="h-3.5 w-3.5" />Accept</Button>
                <Button size="sm" variant="outline">Override</Button>
                <Button size="sm" variant="outline"><X className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return <div className="flex items-center justify-between text-sm"><span className="text-ink-500">{k}</span><span className="font-medium text-ink-900 dark:text-ink-50 tabular-nums">{v}</span></div>;
}

function SeverityGrading() {
  return (
    <div className="space-y-4">
      <Card className="p-5 bg-brand/5 border-brand/20">
        <p className="text-sm text-ink-800 dark:text-ink-200">
          Each detected defect is automatically graded into one of five tiers: <strong>Cosmetic / Minor / Moderate / Major / Critical</strong>.
          Thresholds follow DMRB BD 63 and CS 450 severity rubrics. Engineer may override any grade.
        </p>
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Severity distribution by site</CardTitle><CardSub>Open defects, top 8 sites</CardSub></div></CardHeader>
        <CardBody>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severitySeries}>
                <CartesianGrid stroke="#E4E4E7" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="site" tick={{ fontSize: 11, fill: '#9A9AA0' }} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9A9AA0' }} axisLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Cosmetic" stackId="a" fill="#C8C8CC" />
                <Bar dataKey="Minor" stackId="a" fill="#9A9AA0" />
                <Bar dataKey="Moderate" stackId="a" fill="#F4843F" />
                <Bar dataKey="Major" stackId="a" fill="#D85E26" />
                <Bar dataKey="Critical" stackId="a" fill="#DC2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function AutoDraft() {
  return (
    <Card>
      <CardHeader>
        <div><CardTitle>Auto-draft reports</CardTitle><CardSub>Generate a first-draft report from any reviewed inspection</CardSub></div>
        <Button size="sm" pill><Sparkles className="h-4 w-4" />Generate draft</Button>
      </CardHeader>
      <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-ink-100 dark:divide-ink-700 border-t border-ink-200 dark:border-ink-700">
        <div className="p-6 space-y-3">
          <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">Source inspection</div>
          <div className="text-sm space-y-2">
            <KV k="Site" v="Hammersmith Bridge" />
            <KV k="Form" v="Bridge Principal Inspection" />
            <KV k="Inspector" v="Liam O'Connell" />
            <KV k="Photos" v="48" />
            <KV k="Findings" v="7 (3 critical)" />
          </div>
        </div>
        <div className="p-6">
          <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-3">Generated draft</div>
          <div className="prose prose-sm max-w-none text-sm text-ink-800 dark:text-ink-200 space-y-2">
            <h4 className="font-display font-semibold text-ink-900 dark:text-ink-50">Summary</h4>
            <p>Principal inspection carried out at Hammersmith Bridge on 2 May 2026. Three critical defects identified on pier 3 and the southern bearing plate.</p>
            <h4 className="font-display font-semibold text-ink-900 dark:text-ink-50">Findings</h4>
            <p>Cracking detected with &lt;0.3 mm width at four locations. Spalling observed on the eastern abutment (60 cm² area). Exposed reinforcement identified at mid-span, requiring urgent intervention.</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

function KV({ k, v }: any) {
  return <div className="flex justify-between"><span className="text-ink-500">{k}</span><span className="text-ink-900 dark:text-ink-50">{v}</span></div>;
}

function DetectionFeed() {
  return (
    <Card>
      <CardHeader><div><CardTitle>Detection feed</CardTitle><CardSub>Live stream of CV detections across the workspace</CardSub></div></CardHeader>
      <div className="divide-y divide-ink-100 dark:divide-ink-700">
        {defects.slice(0, 12).map((d) => (
          <div key={d.id} className="flex items-center gap-4 px-6 py-3 hover:bg-ink-50 dark:hover:bg-ink-900 cursor-pointer">
            <div className="w-14 h-10 rounded bg-ink-100 dark:bg-ink-700" />
            <Chip variant="brand" size="sm">{d.type}</Chip>
            <span className="text-sm text-ink-500 tabular-nums">{d.confidence}%</span>
            <span className="text-sm text-ink-700 dark:text-ink-200 flex-1 truncate">{d.site}</span>
            <Chip variant={d.severity === 'Critical' ? 'danger' : 'neutral'} size="sm">{d.severity}</Chip>
            <Chip variant={d.status === 'Resolved' ? 'success' : 'warning'} size="sm">
              {d.status === 'Resolved' ? 'Accepted' : 'Pending review'}
            </Chip>
          </div>
        ))}
      </div>
    </Card>
  );
}
