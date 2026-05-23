import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from './Card';

export function KpiCard({
  icon: Icon,
  label,
  value,
  delta,
  sub,
  brand,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  delta?: number;
  sub?: string;
  brand?: boolean;
}) {
  const positive = (delta ?? 0) >= 0;
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div
          className={cn(
            'h-9 w-9 rounded-xl flex items-center justify-center',
            brand ? 'bg-brand/10 text-brand' : 'bg-ink-100 text-ink-900 dark:bg-ink-700 dark:text-ink-100',
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.5} />
        </div>
        {delta !== undefined && (
          <span
            className={cn(
              'inline-flex items-center gap-1 text-xs font-medium',
              positive ? 'text-status-success' : 'text-status-danger',
            )}
          >
            {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {Math.abs(delta).toFixed(1)}%
          </span>
        )}
      </div>
      <div className="mt-6 min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-ink-500 font-medium">{label}</div>
        <div
          className={cn(
            'font-display text-4xl font-bold tabular-nums mt-1 px-1 -mx-1 min-w-0 overflow-visible',
            brand ? 'text-brand' : 'text-ink-900 dark:text-ink-50',
          )}
        >
          {value}
        </div>
        {sub && <div className="text-xs text-ink-500 mt-2">{sub}</div>}
      </div>
    </Card>
  );
}
