'use client';
import { useState } from 'react';
import { Download, Share2, Copy, FileText } from 'lucide-react';
import { PageHeader } from '@/components/aec/PageHeader';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { Card } from '@/components/aec/Card';

const tabs = ['Preview', 'Findings', 'Photos', 'Audit Trail'];

export default function ReportDetail({ params }: { params: { id: string } }) {
  const [tab, setTab] = useState(0);
  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      <PageHeader
        title={`Report ${params.id}`}
        subtitle="Hammersmith Bridge — Bridge Principal Inspection"
        actions={
          <>
            <Chip variant="warning" dot>In Review</Chip>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" />PDF</Button>
            <Button variant="outline" size="sm"><Share2 className="h-4 w-4" />Share</Button>
            <Button variant="outline" size="sm"><Copy className="h-4 w-4" /></Button>
          </>
        }
      />

      <div className="flex items-center gap-6 border-b border-ink-200 dark:border-ink-700 mb-6">
        {tabs.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} className={`py-3 text-sm font-medium border-b-2 -mb-px ${tab === i ? 'border-brand text-ink-900 dark:text-ink-50' : 'border-transparent text-ink-500 hover:text-ink-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <Card className="p-10 max-w-3xl mx-auto">
          <div className="text-center mb-10 pb-8 border-b border-ink-200 dark:border-ink-700">
            <div className="text-[10px] uppercase tracking-widest text-ink-500 font-semibold mb-3">Principal Inspection Report</div>
            <h1 className="font-display text-4xl font-bold text-ink-900 dark:text-ink-50">Hammersmith Bridge</h1>
            <div className="text-sm text-ink-500 mt-2">Reference {params.id} · 2 May 2026</div>
            <div className="mt-6 flex justify-center gap-6 text-xs text-ink-500">
              <span>Prepared by <strong className="text-ink-900 dark:text-ink-50">Priya Ramanathan MICE</strong></span>
              <span>Acme Engineering</span>
            </div>
          </div>
          <div className="space-y-5 text-sm text-ink-800 dark:text-ink-200 leading-relaxed">
            <div>
              <h2 className="font-display font-semibold text-ink-900 dark:text-ink-50 mb-2">1. Executive summary</h2>
              <p>A principal inspection of Hammersmith Bridge was carried out in accordance with DMRB BD 63. Three critical defects were identified; two require intervention within 30 days. Overall structural integrity remains within acceptable limits.</p>
            </div>
            <div>
              <h2 className="font-display font-semibold text-ink-900 dark:text-ink-50 mb-2">2. Methodology</h2>
              <p>Visual inspection supplemented by high-resolution imaging and AECAI CV analysis (model v4.2). All findings reviewed and adjudicated by a chartered engineer prior to issue.</p>
            </div>
            <div>
              <h2 className="font-display font-semibold text-ink-900 dark:text-ink-50 mb-2">3. Findings</h2>
              <p>Cracking observed on pier 3 at multiple locations, widths &lt; 0.3 mm. Spalling noted on the eastern abutment with a combined surface area of approximately 60 cm². Exposed reinforcement detected at mid-span, classified as <strong>Critical</strong>.</p>
            </div>
            <div>
              <h2 className="font-display font-semibold text-ink-900 dark:text-ink-50 mb-2">4. Recommendations</h2>
              <p>Priority repair of exposed reinforcement within 14 days. Non-destructive testing of pier 3 cracking within 30 days. Routine monitoring otherwise.</p>
            </div>
          </div>
        </Card>
      )}

      {tab === 1 && (
        <Card className="divide-y divide-ink-100 dark:divide-ink-700">
          {['Cracking — Pier 3', 'Spalling — Eastern abutment', 'Exposed reinforcement — Mid-span', 'Staining — Deck surface'].map((f, i) => (
            <div key={f} className="p-5 flex items-center gap-4">
              <div className="w-20 h-14 rounded-lg bg-ink-100 dark:bg-ink-700" />
              <div className="flex-1">
                <div className="text-sm font-medium text-ink-900 dark:text-ink-50">{f}</div>
                <div className="text-xs text-ink-500 mt-0.5">Detected at {90 + i * 4}% confidence · Accepted by engineer</div>
              </div>
              <Chip variant={i < 2 ? 'warning' : i === 2 ? 'danger' : 'info'} dot size="sm">
                {i < 2 ? 'Moderate' : i === 2 ? 'Critical' : 'Minor'}
              </Chip>
            </div>
          ))}
        </Card>
      )}

      {tab === 2 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-ink-100 dark:bg-ink-700 overflow-hidden">
              <img src={`https://images.pexels.com/photos/${[162539, 210617, 302769, 162631, 163064, 753336, 631020, 1078983, 1011476, 1670187, 1486974, 1486577][i]}/pexels-photo.jpeg?auto=compress&cs=tinysrgb&w=400`} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      )}

      {tab === 3 && (
        <Card>
          <div className="divide-y divide-ink-100 dark:divide-ink-700">
            {['Report created by Liam O\'Connell', 'Photos uploaded (48)', 'AI detection ran (model v4.2)', 'Engineer review started by Priya Ramanathan', 'Finding override: F-003 severity changed Major → Critical', 'Report moved to In Review'].map((e, i) => (
              <div key={i} className="p-4 flex items-center gap-3 text-sm">
                <div className="h-2 w-2 rounded-full bg-brand" />
                <span className="text-ink-700 dark:text-ink-200 flex-1">{e}</span>
                <span className="text-xs text-ink-500">{6 - i}h ago</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
