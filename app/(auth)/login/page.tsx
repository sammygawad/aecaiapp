'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/aec/Button';
import { FormEvent } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const submit = (e: FormEvent) => { e.preventDefault(); router.push('/dashboard'); };
  return (
    <div className="w-full max-w-md bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-2xl p-10">
      <div className="flex flex-col items-center mb-8">
        <img src="/aecai-logo.png" alt="AECAI" className="h-12 w-12 object-contain mb-3" />
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50">Sign in to AECAI</h1>
        <p className="text-sm text-ink-500 mt-1">Inspection intelligence for engineers</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Email</label>
          <input type="email" required defaultValue="priya@acmeeng.co.uk" className="mt-1 w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" />
        </div>
        <div>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Password</label>
          <input type="password" required defaultValue="••••••••" className="mt-1 w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" />
        </div>
        <Button type="submit" pill className="w-full" size="lg">Sign in</Button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-ink-400">
        <div className="flex-1 h-px bg-ink-200 dark:bg-ink-700" /> OR <div className="flex-1 h-px bg-ink-200 dark:bg-ink-700" />
      </div>
      <Button variant="outline" className="w-full" size="lg">Continue with Microsoft 365</Button>
      <p className="text-center text-sm text-ink-500 mt-6">
        No account? <Link href="/signup" className="text-brand font-medium">Create one</Link>
      </p>
    </div>
  );
}
