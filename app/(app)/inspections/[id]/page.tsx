'use client';
import Link from 'next/link';
import { X, Camera, MapPin, Mic, CloudOff } from 'lucide-react';
import { Button } from '@/components/aec/Button';

export default function ActiveInspection({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-full bg-ink-50 dark:bg-ink-900 p-6 flex justify-center">
      <div className="w-full max-w-lg bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-2xl overflow-hidden">
        <div className="h-12 flex items-center px-5 border-b border-ink-200 dark:border-ink-700">
          <Link href="/inspections" className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-700 flex items-center justify-center"><X className="h-4 w-4" /></Link>
          <div className="flex-1 mx-3 min-w-0">
            <div className="text-sm font-medium text-ink-900 dark:text-ink-50 truncate">Hammersmith Bridge</div>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-1 flex-1 bg-ink-100 dark:bg-ink-900 rounded-full overflow-hidden"><div className="h-full bg-brand rounded-full w-1/2" /></div>
              <span className="text-[10px] text-ink-500">12 / 24</span>
            </div>
          </div>
        </div>

        <div className="px-4 py-2 bg-status-warningBg/50 border-b border-status-warning/20 flex items-center gap-2 text-xs text-status-warning">
          <CloudOff className="h-3.5 w-3.5" /> Working offline. Changes will sync when reconnected.
        </div>

        <div className="p-5 space-y-5">
          <Field label="Inspector name" required><input defaultValue="Liam O'Connell" className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" /></Field>
          <Field label="Inspection date" required><input type="date" defaultValue="2026-05-03" className="w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" /></Field>
          <Field label="Site location">
            <div className="h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-900 text-sm flex items-center gap-2 text-ink-700 dark:text-ink-200">
              <MapPin className="h-4 w-4 text-brand" /> 51.488, -0.231 <span className="ml-auto text-xs text-ink-500">auto-detected</span>
            </div>
          </Field>
          <Field label="Overall condition photo" required>
            <button className="w-full h-32 rounded-lg border-2 border-dashed border-ink-300 dark:border-ink-700 flex flex-col items-center justify-center gap-1.5 text-ink-500 hover:border-brand hover:text-brand">
              <Camera className="h-6 w-6" />
              <span className="text-sm font-medium">Tap to capture</span>
              <span className="text-[10px]">GPS + timestamp auto-applied</span>
            </button>
          </Field>
          <Field label="Voice note">
            <button className="w-full h-12 rounded-lg border border-ink-200 dark:border-ink-700 flex items-center justify-center gap-2 text-sm text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-900">
              <Mic className="h-4 w-4" /> Hold to record
            </button>
          </Field>
          <Field label="General observations"><textarea rows={4} className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" /></Field>
        </div>

        <div className="sticky bottom-0 p-4 border-t border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 flex gap-2">
          <Button variant="outline" className="flex-1">Save draft</Button>
          <Button className="flex-1" pill>Submit for review</Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, required, children }: any) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink-700 dark:text-ink-200 mb-1.5">
        {label} {required && <span className="text-status-danger">*</span>}
      </label>
      {children}
    </div>
  );
}
