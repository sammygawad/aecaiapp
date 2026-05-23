'use client';
import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useFormsStore } from '@/lib/forms/store';
import { SettingsSheet } from '@/components/forms/SettingsSheet';

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const init = useFormsStore((s) => s.init);
  const form = useFormsStore((s) => s.getForm(id));

  useEffect(() => { init(); }, [init]);

  if (!form) return <div className="p-8 text-sm text-ink-500">Form not found</div>;
  return <SettingsSheet open onClose={() => router.push(`/forms/${id}`)} form={form} />;
}
