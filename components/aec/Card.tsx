import { cn } from '@/lib/utils';
import { HTMLAttributes } from 'react';

export function Card({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-white border border-ink-200 rounded-2xl dark:bg-ink-800 dark:border-ink-700',
        className,
      )}
      {...p}
    />
  );
}

export function CardHeader({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-6 pt-6 pb-4 flex items-start justify-between', className)} {...p} />;
}
export function CardBody({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-6 pb-6', className)} {...p} />;
}
export function CardTitle({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <h3 className={cn('font-display text-base font-semibold text-ink-900 dark:text-ink-50', className)} {...p} />;
}
export function CardSub({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <p className={cn('text-xs text-ink-500 mt-0.5', className)} {...p} />;
}
