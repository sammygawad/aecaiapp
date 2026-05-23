import { Sidebar } from '@/components/shell/Sidebar';
import { TopBar } from '@/components/shell/TopBar';
import { MobileNav } from '@/components/shell/MobileNav';
import { Overlays } from '@/components/shell/Overlays';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-ink-50 dark:bg-ink-900">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto pb-24 lg:pb-0">{children}</main>
      </div>
      <MobileNav />
      <Overlays />
    </div>
  );
}
