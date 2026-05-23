'use client';
import { useState } from 'react';
import { PageHeader } from '@/components/aec/PageHeader';
import { Card, CardHeader, CardTitle, CardSub, CardBody } from '@/components/aec/Card';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { users } from '@/lib/mock/data';
import { useInspectionsStore } from '@/lib/stores/useInspectionsStore';
import { RotateCcw } from 'lucide-react';

const tabs = ['Account', 'Workspace', 'Team', 'Billing', 'Integrations', 'API Keys', 'Notifications'];

export default function SettingsPage() {
  const [tab, setTab] = useState(0);
  return (
    <div className="p-6 lg:p-8 max-w-[1200px] mx-auto">
      <PageHeader title="Settings" subtitle="Configure your account, workspace, team, and integrations." />
      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6">
        <nav className="space-y-0.5">
          {tabs.map((t, i) => (
            <button key={t} onClick={() => setTab(i)} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${tab === i ? 'bg-brand/5 text-brand' : 'text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800'}`}>
              {t}
            </button>
          ))}
        </nav>
        <div className="space-y-4">
          {tab === 0 && (
            <Card>
              <CardHeader><div><CardTitle>Account</CardTitle><CardSub>Your personal profile and security</CardSub></div></CardHeader>
              <CardBody className="space-y-4 max-w-md">
                <Row k="Name"><input defaultValue="Priya Ramanathan" className="input" /></Row>
                <Row k="Email"><input defaultValue="priya@acmeeng.co.uk" className="input" /></Row>
                <Row k="Role"><Chip variant="brand">Chartered Engineer</Chip></Row>
                <Row k="Two-factor"><Button variant="outline" size="sm">Enable 2FA</Button></Row>
                <div className="pt-3"><Button size="sm">Save changes</Button></div>
              </CardBody>
            </Card>
          )}
          {tab === 1 && <WorkspaceTab />}
          {tab === 2 && (
            <Card>
              <CardHeader>
                <div><CardTitle>Team</CardTitle><CardSub>Members and their roles</CardSub></div>
                <Button size="sm" pill>Invite member</Button>
              </CardHeader>
              <div className="divide-y divide-ink-100 dark:divide-ink-700">
                {users.map((u) => (
                  <div key={u.id} className="px-6 py-3 flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-ink-900 dark:bg-ink-700 text-white text-xs font-semibold flex items-center justify-center">{u.initials}</div>
                    <div className="flex-1"><div className="text-sm font-medium text-ink-900 dark:text-ink-50">{u.name}</div><div className="text-xs text-ink-500">{u.role}</div></div>
                    <Chip size="sm" variant="neutral">{u.role}</Chip>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {tab === 3 && (
            <Card>
              <CardHeader><div><CardTitle>Billing</CardTitle><CardSub>Acme Engineering — Growth plan</CardSub></div></CardHeader>
              <CardBody>
                <div className="p-5 rounded-xl bg-brand/5 border border-brand/20 mb-4">
                  <div className="text-xs uppercase tracking-wider text-brand font-semibold">Current plan</div>
                  <div className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50 mt-1">Growth · £420/mo</div>
                  <div className="text-sm text-ink-500 mt-1">Includes 10 seats, 2,500 AI detections/mo</div>
                </div>
                <Button variant="outline">Manage billing</Button>
              </CardBody>
            </Card>
          )}
          {tab === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['Microsoft 365', 'Google Workspace', 'Slack', 'Microsoft Teams', 'ProCore', 'Autodesk BIM 360', 'Asite'].map((i) => (
                <Card key={i} className="p-4 flex items-center justify-between">
                  <div><div className="font-medium text-sm text-ink-900 dark:text-ink-50">{i}</div><div className="text-xs text-ink-500">Not connected</div></div>
                  <Button size="sm" variant="outline">Connect</Button>
                </Card>
              ))}
            </div>
          )}
          {tab === 5 && (
            <Card>
              <CardHeader><div><CardTitle>API keys</CardTitle><CardSub>Treat keys as secrets. Rotate regularly.</CardSub></div><Button size="sm" pill>Generate</Button></CardHeader>
              <CardBody>
                <div className="p-3 rounded-lg bg-ink-50 dark:bg-ink-900 font-mono text-xs text-ink-700 dark:text-ink-200">sk_live_••••••••••••••••••••5a3f</div>
              </CardBody>
            </Card>
          )}
          {tab === 6 && (
            <Card>
              <CardHeader><div><CardTitle>Notification preferences</CardTitle><CardSub>Per event, per channel</CardSub></div></CardHeader>
              <div className="divide-y divide-ink-100 dark:divide-ink-700 text-sm">
                {['Critical defect detected', 'Report awaiting sign-off', 'Weekly summary', 'Mentions'].map((e) => (
                  <div key={e} className="px-6 py-3 flex items-center justify-between">
                    <span>{e}</span>
                    <div className="flex gap-4 text-xs">
                      <label className="flex items-center gap-1.5"><input type="checkbox" defaultChecked className="accent-brand" />Email</label>
                      <label className="flex items-center gap-1.5"><input type="checkbox" defaultChecked className="accent-brand" />In-app</label>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
      <style jsx>{`
        .input { width: 100%; height: 2.5rem; padding: 0 0.75rem; border-radius: 0.5rem; border: 1px solid #E4E4E7; background: white; font-size: 0.875rem; }
      `}</style>
    </div>
  );
}

function Row({ k, children }: any) {
  return (
    <div>
      <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-1.5">{k}</label>
      {children}
    </div>
  );
}

function WorkspaceTab() {
  const resetWorkspace = useInspectionsStore((s) => s.resetWorkspace);
  const count = useInspectionsStore((s) => s.inspections.length);
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Card>
        <CardHeader><div><CardTitle>Workspace</CardTitle><CardSub>Branding applied across reports</CardSub></div></CardHeader>
        <CardBody className="space-y-4 max-w-md">
          <Row k="Name"><input defaultValue="Acme Engineering" className="input" /></Row>
          <Row k="Subdomain"><input defaultValue="acme" className="input" /></Row>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Sample data</CardTitle><CardSub>Reset workspace to the original seed inspections and forms</CardSub></div></CardHeader>
        <CardBody className="space-y-3 max-w-md">
          <div className="text-xs text-ink-500">
            You currently have <span className="font-semibold text-ink-900 dark:text-ink-50">{count} inspection{count === 1 ? '' : 's'}</span>. Resetting will clear all locally stored inspections and forms and repopulate the default demo data.
          </div>
          {confirming ? (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setConfirming(false)}>Cancel</Button>
              <Button size="sm" onClick={() => { resetWorkspace(); setConfirming(false); setTimeout(() => window.location.reload(), 200); }}>
                <RotateCcw className="h-3.5 w-3.5" /> Confirm reset
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setConfirming(true)}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset workspace data
            </Button>
          )}
        </CardBody>
      </Card>
    </>
  );
}
