import { Link } from 'react-router-dom';
import type { Report } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { formatDate } from '@/utils/format';

export function IssueTableRow({ report, userName }: { report: Report; userName?: string }) {
  return (
    <tr className="transition-colors hover:bg-slate-50/80">
      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-royal">{report.id}</td>
      <td className="max-w-xs px-4 py-3">
        <p className="truncate text-sm font-medium text-navy-900">{report.title}</p>
        <p className="truncate text-xs text-slate-400">{report.subcategory}</p>
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{report.category}</td>
      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{userName ?? '—'}</td>
      <td className="max-w-[10rem] px-4 py-3">
        <p className="truncate text-sm text-slate-600">{report.locationName}</p>
      </td>
      <td className="px-4 py-3"><PriorityBadge priority={report.priority} /></td>
      <td className="px-4 py-3"><StatusBadge status={report.status} /></td>
      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">{formatDate(report.createdAt)}</td>
      <td className="whitespace-nowrap px-4 py-3 text-right">
        <Link
          to={`/admin/reports/${report.id}`}
          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-royal transition-colors hover:bg-royal/10"
        >
          View
        </Link>
      </td>
    </tr>
  );
}
