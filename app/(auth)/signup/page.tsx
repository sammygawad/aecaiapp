'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/aec/Button';
import { FormEvent } from 'react';

export default function SignupPage() {
  const router = useRouter();
  const submit = (e: FormEvent) => { e.preventDefault(); router.push('/dashboard'); };
  return (
    <div className="w-full max-w-md bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-2xl p-10">
      <div className="flex flex-col items-center mb-8">
        <img src="/aecai-logo.png" alt="AECAI" className="h-12 w-12 object-contain mb-3" />
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50">Create your account</h1>
        <p className="text-sm text-ink-500 mt-1">Start inspecting in minutes</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="text-sm font-medium text-ink-700 dark:text-ink-200">Full name</label>
          <input required className="mt-1 w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" /></div>
        <div><label className="text-sm font-medium text-ink-700 dark:text-ink-200">Work email</label>
          <input type="email" required className="mt-1 w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" /></div>
        <div><label className="text-sm font-medium text-ink-700 dark:text-ink-200">Password</label>
          <input type="password" required className="mt-1 w-full h-10 px-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm" /></div>
        <Button type="submit" pill className="w-full" size="lg">Create account</Button>
      </form>
      <p className="text-center text-sm text-ink-500 mt-6">
        Already have one? <Link href="/login" className="text-brand font-medium">Sign in</Link>
      </p>
    </div>
  );
}
