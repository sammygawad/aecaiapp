'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, File as FileEdit, Send, ClipboardList, Sparkles, FileText, GitBranch, Bell, Settings, ChevronsLeft, ChevronsRight, ChevronDown, Sun, Moon, LogOut } from 'lucide-react';
import { useShellStore } from '@/lib/stores/useShellStore';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

const primary = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/forms', label: 'Form Builder', icon: FileEdit },
  { href: '/dispatch', label: 'Dispatch', icon: Send },
  { href: '/inspections', label: 'Inspections', icon: ClipboardList },
  { href: '/ai', label: 'AI Features', icon: Sparkles },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/workflow', label: 'Workflow', icon: GitBranch },
];

const secondary = [
  { href: '/notifications', label: 'Notifications', icon: Bell, badge: true },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void } = {}) {
  const { sidebarCollapsed, toggleSidebar } = useShellStore();
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('aecai-theme');
    if (stored === 'dark') { document.documentElement.classList.add('dark'); setDark(true); }
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('aecai-theme', next ? 'dark' : 'light');
  };

  const collapsed = mobile ? false : sidebarCollapsed;

  return (
    <aside
      className={cn(
        'flex flex-col bg-white border-r border-ink-200 dark:bg-ink-900 dark:border-ink-800 h-screen',
        mobile ? 'w-full' : cn('hidden lg:flex sticky top-0 transition-all', sidebarCollapsed ? 'w-16' : 'w-64'),
      )}
    >
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-ink-200 dark:border-ink-800">
        <Link href="/dashboard" className="flex items-center">
          <img src="/aecai-logo.png" alt="AECAI" className={cn('object-contain', collapsed ? 'h-8 w-8' : 'h-8 w-auto')} />
        </Link>
      </div>

      {/* Workspace switcher */}
      {!collapsed && (
        <div className="p-3 border-b border-ink-200 dark:border-ink-800">
          <button className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
            <div className="h-7 w-7 rounded-md bg-brand flex items-center justify-center text-white text-xs font-semibold">AE</div>
            <div className="flex-1 text-left min-w-0">
              <div className="text-sm font-medium text-ink-900 dark:text-ink-100 truncate">Acme Engineering</div>
              <div className="text-[10px] text-ink-500">Free plan</div>
            </div>
            <ChevronDown className="h-4 w-4 text-ink-400" />
          </button>
        </div>
      )}

      {/* Primary nav */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3">
        <div className="px-3 space-y-0.5">
          {primary.map((item) => (
            <NavItem key={item.href} {...item} active={pathname.startsWith(item.href)} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
        </div>
        <div className="px-3 mt-6 space-y-0.5">
          {!collapsed && (
            <div className="px-3 pb-2 text-[10px] uppercase tracking-wider text-ink-400 font-semibold">Account</div>
          )}
          {secondary.map((item) => (
            <NavItem key={item.href} {...item} active={pathname.startsWith(item.href)} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-ink-200 dark:border-ink-800 p-3 space-y-2">
        <div className="flex items-center gap-1">
          <button
            onClick={toggleTheme}
            className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-600 dark:text-ink-300"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {!mobile && (
            <button
              onClick={toggleSidebar}
              className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-600 dark:text-ink-300 ml-auto"
              aria-label="Collapse sidebar"
            >
              {sidebarCollapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
            </button>
          )}
        </div>
        {!collapsed && (
          <div className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-ink-50 dark:hover:bg-ink-800 cursor-pointer">
            <div className="h-8 w-8 rounded-full bg-ink-900 dark:bg-ink-700 flex items-center justify-center text-white text-xs font-semibold">PR</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-ink-900 dark:text-ink-100 truncate">Priya Ramanathan</div>
              <div className="text-[10px] text-ink-500">Chartered Engineer</div>
            </div>
            <Link href="/login" className="text-ink-400 hover:text-ink-700 dark:hover:text-ink-200" aria-label="Sign out">
              <LogOut className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}

function NavItem({ href, label, icon: Icon, active, collapsed, badge, onNavigate }: any) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        'relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
        active
          ? 'bg-brand/5 text-brand'
          : 'text-ink-700 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-ink-100',
        collapsed && 'justify-center',
      )}
    >
      {active && <span className="absolute left-0 top-1 bottom-1 w-0.5 bg-brand rounded-r" />}
      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
      {!collapsed && <span className="flex-1">{label}</span>}
      {!collapsed && badge && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
    </Link>
  );
}
