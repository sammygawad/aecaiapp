'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFormsStore } from '@/lib/forms/store';

export default function NewFormPage() {
  const router = useRouter();
  const createBlank = useFormsStore((s) => s.createBlank);

  useEffect(() => {
    const id = createBlank('Custom');
    router.replace(`/forms/${id}`);
  }, [createBlank, router]);

  return <div className="p-8 text-sm text-ink-500">Creating new form...</div>;
}
