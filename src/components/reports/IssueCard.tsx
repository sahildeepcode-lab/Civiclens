import { Link } from 'react-router-dom';
import { MapPin, Clock, Sparkles } from 'lucide-react';
import type { Report } from '@/types';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { CATEGORY_DOT_COLORS } from '@/components/reports/categoryMeta';
import { formatDate, timeAgo } from '@/utils/format';

export function IssueCard({ report, to }: { report: Report; to?: string }) {
  const href = to ?? `/explore?report=${report.id}`;
  return (
    <Card hover className="group overflow-hidden">
      <Link to={href} className="block">
        <div className="relative h-44 overflow-hidden bg-slate-100">
          {report.imageUrls[0] ? (
            <img
              src={report.imageUrls[0]}
              alt={report.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-300">
              <MapPin className="h-10 w-10" />
            </div>
          )}
          <div className="absolute left-3 top-3">
            <StatusBadge status={report.status} className="shadow-sm backdrop-blur" />
          </div>
          <div className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-navy-900 shadow-sm backdrop-blur">
            {report.id}
          </div>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className={('h-2 w-2 rounded-full ') + CATEGORY_DOT_COLORS[report.category]} />
            {report.category}
            <span aria-hidden>·</span>
            <Clock className="h-3 w-3" />
            {timeAgo(report.createdAt)}
          </div>
          <h3 className="mt-2 line-clamp-2 text-[15px] font-semibold leading-snug text-navy-900 transition-colors group-hover:text-royal">
            {report.title}
          </h3>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{report.locationName}</span>
          </p>
          <div className="mt-3 flex items-center justify-between">
            <PriorityBadge priority={report.priority} />
            {report.aiConfidence > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-royal">
                <Sparkles className="h-3.5 w-3.5" />
                AI {report.aiConfidence}%
              </span>
            )}
          </div>
        </div>
      </Link>
    </Card>
  );
}

export function IssueCardGrid({ reports }: { reports: Report[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {reports.map((r) => (
        <div key={r.id} className="animate-fade-in">
          <IssueCard report={r} />
        </div>
      ))}
    </div>
  );
}

export function IssueCardDate({ report }: { report: Report }) {
  return <span>{formatDate(report.createdAt)}</span>;
}
