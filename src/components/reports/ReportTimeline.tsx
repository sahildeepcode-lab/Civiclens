import { CircleCheck, CircleDashed, Clock, SearchCheck, XCircle } from 'lucide-react';
import type { Report, ReportStatus } from '@/types';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/utils/cn';

const iconFor = (status: ReportStatus) => {
  switch (status) {
    case 'pending':
      return Clock;
    case 'under_review':
      return SearchCheck;
    case 'in_progress':
      return CircleDashed;
    case 'resolved':
      return CircleCheck;
    case 'rejected':
      return XCircle;
  }
};

const iconColor: Record<ReportStatus, string> = {
  pending: 'bg-amber-100 text-amber-600 ring-amber-200',
  under_review: 'bg-sky-100 text-sky-600 ring-sky-200',
  in_progress: 'bg-blue-100 text-blue-600 ring-blue-200',
  resolved: 'bg-emerald-100 text-emerald-600 ring-emerald-200',
  rejected: 'bg-rose-100 text-rose-600 ring-rose-200',
};

export function ReportTimeline({ report }: { report: Report }) {
  const entries = [...report.statusHistory].reverse();
  return (
    <ol className="relative space-y-6 border-l border-slate-200 pl-6">
      {entries.map((e) => {
        const Icon = iconFor(e.status);
        return (
          <li key={e.id} className="relative animate-fade-in">
            <span
              className={cn(
                'absolute -left-[41px] flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white',
                iconColor[e.status]
              )}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold capitalize text-navy-900">
                  {e.status.replace('_', ' ')}
                </p>
                <p className="text-xs text-slate-400">{formatDateTime(e.createdAt)}</p>
              </div>
              <p className="mt-1 text-sm text-slate-600">{e.note}</p>
              <p className="mt-2 text-xs font-medium text-slate-400">by {e.updatedBy}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
