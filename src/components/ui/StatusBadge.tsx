import { STATUS_LABELS, STATUS_STYLES, STATUS_DOT } from '@/utils/format';
import type { ReportStatus } from '@/types';
import { cn } from '@/utils/cn';

export function StatusBadge({ status, className }: { status: ReportStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        STATUS_STYLES[status],
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
}
