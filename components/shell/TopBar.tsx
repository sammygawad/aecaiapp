'use client';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Bell, CircleHelp as HelpCircle, Plus, ChevronRight, ChevronLeft, Menu, ExternalLink } from 'lucide-react';
import { useShellStore } from '@/lib/stores/useShellStore';
import { usePreviewStore } from '@/lib/forms/preview-store';
import { Button } from '@/components/aec/Button';
import { useEffect, useState } from 'react';

const labels: Record<string, string> = {
  dashboard: 'Dashboard',
  forms: 'Form Builder',
  dispatch: 'Dispatch',
  inspections: 'Inspections',
  ai: 'AI Features',
  reports: 'Reports',
  workflow: 'Workflow',
  settings: 'Settings',
  notifications: 'Notifications',
};

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setCommand, setNewInspection, setNotifications, setMobileSidebar } = useShellStore();
  const previewStage = usePreviewStore((s) => s.stage);
  const immersive = pathname.startsWith('/inspections') && previewStage !== 'list';
  const parts = pathname.split('/').filter(Boolean);
  const currentLabel = parts.length ? (labels[parts[parts.length - 1]] || parts[parts.length - 1]) : 'Home';
  const canGoBack = parts.length > 1;
  const [crumbOpen, setCrumbOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommand(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setCommand]);

  return (
    <>
      {/* Desktop / tablet top bar */}
      <header className="hidden lg:flex sticky top-0 z-30 h-14 bg-white/80 dark:bg-ink-900/80 backdrop-blur-md border-b border-ink-200 dark:border-ink-800 items-center px-6 gap-4">
        <nav className="flex items-center gap-1.5 text-sm min-w-0">
          <Link href="/dashboard" className="text-ink-500 hover:text-ink-900 dark:hover:text-ink-100">Home</Link>
          {parts.map((p, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-ink-300" />
              <span
                className={
                  i === parts.length - 1
                    ? 'text-ink-900 dark:text-ink-100 font-medium capitalize'
                    : 'text-ink-500 hover:text-ink-900 capitalize'
                }
              >
                {labels[p] || p}
              </span>
            </span>
          ))}
        </nav>

        <button
          onClick={() => setCommand(true)}
          className="flex-1 max-w-md mx-auto flex items-center gap-2 px-3 h-9 rounded-lg bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 text-sm text-ink-500 hover:border-ink-300 transition-colors"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search inspections, sites, defects...</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 h-5 rounded bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 text-[10px] font-mono text-ink-500">⌘K</kbd>
        </button>

        <div className="flex items-center gap-1.5">
          <div className="hidden md:flex items-center gap-2 px-2.5 h-8 rounded-full bg-status-successBg text-status-success text-xs font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
            All systems operational
          </div>
          <button
            onClick={() => setNotifications(true)}
            className="relative h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-600 dark:text-ink-300"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={1.5} />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand ring-2 ring-white dark:ring-ink-900" />
          </button>
          <button className="h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-600 dark:text-ink-300" aria-label="Help">
            <HelpCircle className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <a
            href="https://aecai.co.uk"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-brand text-white text-sm font-semibold hover:bg-brand/90 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Main site
          </a>
          <Button size="sm" pill onClick={() => setNewInspection(true)} className="ml-1">
            <Plus className="h-4 w-4" />
            New Inspection
          </Button>
        </div>
      </header>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 dark:bg-ink-900/95 backdrop-blur-md border-b border-ink-200 dark:border-ink-800">
        {/* Row 1: identity */}
        <div className="h-14 flex items-center px-3 gap-2">
          <button
            onClick={() => setMobileSidebar(true)}
            className="h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-700 dark:text-ink-200"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/dashboard" className="flex-1 flex items-center justify-center" aria-label="AECAI home">
            <img src="/aecai-logo.png" alt="AECAI" className="h-7 w-auto object-contain" />
          </Link>
          <a
            href="https://aecai.co.uk"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-full bg-brand text-white text-[11px] font-semibold transition-opacity duration-200 ${immersive ? 'opacity-0 pointer-events-none' : ''}`}
          >
            <ExternalLink className="h-3 w-3" />
            Main site
          </a>
          <button
            onClick={() => setNotifications(true)}
            className={`relative h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-600 dark:text-ink-300 transition-opacity duration-200 ${immersive ? 'opacity-0 pointer-events-none' : ''}`}
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" strokeWidth={1.5} />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand ring-2 ring-white dark:ring-ink-900" />
          </button>
        </div>
        {/* Row 2: search */}
        <div className="h-12 px-3 pb-2 flex items-center">
          <button
            onClick={() => setCommand(true)}
            className="w-full relative flex items-center h-9 rounded-full bg-ink-100 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 pl-10 pr-4 text-sm text-ink-500 hover:border-ink-300 transition-colors"
          >
            <Search className="absolute left-3 h-4 w-4 text-ink-400" />
            <span className="text-left truncate">Search...</span>
          </button>
        </div>
        {/* Page header strip */}
        <div className="flex items-center gap-2 bg-white dark:bg-ink-900 border-t border-ink-200 dark:border-ink-800 px-4 py-2 relative">
          {canGoBack && (
            <button
              onClick={() => router.back()}
              className="h-7 w-7 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-600"
              aria-label="Back"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => canGoBack && setCrumbOpen((v) => !v)}
            className="text-sm font-semibold text-ink-900 dark:text-ink-50 truncate flex-1 text-left"
          >
            {currentLabel}
          </button>
          {crumbOpen && canGoBack && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setCrumbOpen(false)} />
              <div className="absolute left-4 top-full mt-1 z-50 bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-lg shadow-lg py-1 min-w-[180px]">
                <Link href="/dashboard" onClick={() => setCrumbOpen(false)} className="block px-3 py-1.5 text-xs text-ink-500 hover:bg-ink-50 dark:hover:bg-ink-700">Home</Link>
                {parts.map((p, i) => {
                  const href = '/' + parts.slice(0, i + 1).join('/');
                  const last = i === parts.length - 1;
                  return (
                    <Link key={i} href={href} onClick={() => setCrumbOpen(false)} className={`block px-3 py-1.5 text-xs ${last ? 'text-ink-900 dark:text-ink-50 font-medium' : 'text-ink-500'} hover:bg-ink-50 dark:hover:bg-ink-700 capitalize`}>
                      {labels[p] || p}
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </header>
    </>
  );
}
