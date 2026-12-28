import { PRIORITY_LABELS, PRIORITY_STYLES } from '@/utils/format';
import type { ReportPriority } from '@/types';
import { cn } from '@/utils/cn';

export function PriorityBadge({ priority, className }: { priority: ReportPriority; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        PRIORITY_STYLES[priority],
        className
      )}
    >
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
