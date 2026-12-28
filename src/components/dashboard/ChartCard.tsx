import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

export function ChartCard({
  title,
  subtitle,
  children,
  className,
  height = 280,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  height?: number;
}) {
  return (
    <Card className={cn('p-5 sm:p-6', className)}>
      <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
      <div className="mt-4" style={{ height }}>
        {children}
      </div>
    </Card>
  );
}
