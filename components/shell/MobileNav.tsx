'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, File as FileEdit, Send, ClipboardList, Sparkles, FileText, GitBranch, MoveHorizontal as MoreHorizontal, Plus, X, Bell, Settings } from 'lucide-react';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useShellStore } from '@/lib/stores/useShellStore';
import { usePreviewStore } from '@/lib/forms/preview-store';
import { Sidebar } from './Sidebar';

const primaryItems = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/inspections', label: 'Field', icon: ClipboardList },
  { href: '/forms', label: 'Forms', icon: FileEdit },
  { href: '/ai', label: 'AI', icon: Sparkles },
];

const moreItems = [
  { href: '/dispatch', label: 'Dispatch', icon: Send },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/workflow', label: 'Workflow', icon: GitBranch },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const hideFabOn = ['/settings', '/notifications', '/login', '/signup'];

export function MobileNav() {
  const pathname = usePathname();
  const { setMobileMore, mobileMoreOpen, mobileSidebarOpen, setMobileSidebar, setNewInspection } = useShellStore();
  const previewStage = usePreviewStore((s) => s.stage);
  const immersive = pathname.startsWith('/inspections') && previewStage !== 'list';
  const moreActive = moreItems.some((i) => pathname.startsWith(i.href));

  useEffect(() => {
    setMobileSidebar(false);
    setMobileMore(false);
  }, [pathname, setMobileSidebar, setMobileMore]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileSidebar(false);
        setMobileMore(false);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [setMobileSidebar, setMobileMore]);

  const hideFab = hideFabOn.some((p) => pathname.startsWith(p)) || /^\/forms\/[^/]+/.test(pathname) || immersive;

  return (
    <>
      <nav
        className={cn(
          'lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-ink-900/95 backdrop-blur-md border-t border-ink-200 dark:border-ink-800 flex items-stretch justify-around h-16 px-2 transition-all duration-200',
          immersive && 'opacity-0 translate-y-2 pointer-events-none',
        )}
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {primaryItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'relative flex-1 flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium min-w-0',
                active ? 'text-brand' : 'text-ink-500',
              )}
            >
              {active && <span className="absolute top-1 h-1 w-1 rounded-full bg-brand" />}
              <Icon className="h-5 w-5" strokeWidth={1.5} />
              <span className="truncate max-w-full">{label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setMobileMore(true)}
          className={cn(
            'relative flex-1 flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium min-w-0',
            moreActive ? 'text-brand' : 'text-ink-500',
          )}
        >
          {moreActive && <span className="absolute top-1 h-1 w-1 rounded-full bg-brand" />}
          <MoreHorizontal className="h-5 w-5" strokeWidth={1.5} />
          <span>More</span>
        </button>
      </nav>

      {!hideFab && (
        <button
          onClick={() => setNewInspection(true)}
          className="lg:hidden fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full bg-brand text-white shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center justify-center animate-slide-up"
          aria-label="New inspection"
          style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        >
          <Plus className="h-6 w-6" />
        </button>
      )}

      {/* Sidebar drawer */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileSidebar(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] animate-slide-in-left shadow-2xl">
            <Sidebar mobile onNavigate={() => setMobileSidebar(false)} />
          </div>
        </div>
      )}

      {/* More sheet */}
      {mobileMoreOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileMore(false)}
          />
          <div className="absolute bottom-0 inset-x-0 bg-white dark:bg-ink-900 rounded-t-2xl shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between px-5 h-12 border-b border-ink-200 dark:border-ink-800">
              <span className="font-display font-semibold text-ink-900 dark:text-ink-50">More</span>
              <button
                onClick={() => setMobileMore(false)}
                className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="py-2"
              style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.5rem)' }}
            >
              {moreItems.map(({ href, label, icon: Icon }) => {
                const active = pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileMore(false)}
                    className={cn(
                      'flex items-center gap-3 px-5 py-3 text-sm',
                      active ? 'text-brand bg-brand/5' : 'text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800',
                    )}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                    <span className="font-medium">{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
