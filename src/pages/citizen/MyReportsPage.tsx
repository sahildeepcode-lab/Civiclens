import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search, SearchX } from 'lucide-react';
import type { Report, ReportCategory, ReportStatus } from '@/types';
import { REPORT_CATEGORIES, REPORT_STATUSES } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useMyReports } from '@/hooks/useReports';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { STATUS_LABELS, formatDate } from '@/utils/format';

type SortKey = 'newest' | 'oldest' | 'priority' | 'title';

export function MyReportsPage() {
  const { user } = useAuth();
  const { reports, loading, error } = useMyReports();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'' | ReportCategory>('');
  const [status, setStatus] = useState<'' | ReportStatus>('');
  const [sort, setSort] = useState<SortKey>('newest');

  const myReports = useMemo(() => (user ? reports.filter((r) => r.userId === user.id) : []), [reports, user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const priorityRank = { low: 0, medium: 1, high: 2, critical: 3 };
    let list = myReports.filter((r) => {
      if (q && !(r.title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.locationName.toLowerCase().includes(q))) return false;
      if (category && r.category !== category) return false;
      if (status && r.status !== status) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case 'oldest': return +new Date(a.createdAt) - +new Date(b.createdAt);
        case 'priority': return priorityRank[b.priority] - priorityRank[a.priority];
        case 'title': return a.title.localeCompare(b.title);
        default: return +new Date(b.createdAt) - +new Date(a.createdAt);
      }
    });
    return list;
  }, [myReports, query, category, status, sort]);

  return (
    <div className="mx-auto max-w-6xl animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">My Reports</h1>
          <p className="mt-1.5 text-slate-600">Track every issue you have reported.</p>
        </div>
        <Link to="/dashboard/report"><Button>Report an issue</Button></Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, report ID or location..."
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/40"
          />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value as '' | ReportCategory)} className="sm:w-48" aria-label="Filter by category">
          <option value="">All categories</option>
          {REPORT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value as '' | ReportStatus)} className="sm:w-44" aria-label="Filter by status">
          <option value="">All statuses</option>
          {REPORT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="sm:w-44" aria-label="Sort reports">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="priority">Highest priority</option>
          <option value="title">Title A–Z</option>
        </Select>
      </div>

      {loading ? (
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
          <SkeletonRows rows={5} />
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white shadow-card">
          <EmptyState
            icon={<FileText className="h-7 w-7" />}
            title="Could not load reports"
            message={error}
          />
        </div>
      ) : filtered.length ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
          <div className="hidden md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-off-white text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5 font-semibold">Report</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Location</th>
                  <th className="px-5 py-3.5 font-semibold">Priority</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="max-w-xs px-5 py-4">
                      <Link to={`/dashboard/reports/${r.id}`} className="block">
                        <p className="truncate font-semibold text-navy-900 hover:text-royal">{r.title}</p>
                        <p className="text-xs font-medium text-royal">{r.id}</p>
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{r.category}</td>
                    <td className="max-w-[12rem] px-5 py-4"><p className="truncate text-slate-600">{r.locationName}</p></td>
                    <td className="px-5 py-4"><PriorityBadge priority={r.priority} /></td>
                    <td className="px-5 py-4"><StatusBadge status={r.status} /></td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">{formatDate(r.createdAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <Link to={`/dashboard/reports/${r.id}`} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-royal transition-colors hover:bg-royal/10">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {filtered.map((r) => (
              <li key={r.id}>
                <Link to={`/dashboard/reports/${r.id}`} className="block px-5 py-4 transition-colors hover:bg-slate-50">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-royal">{r.id}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1.5 font-semibold text-navy-900">{r.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{r.category} · {r.locationName}</p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <PriorityBadge priority={r.priority} />
                    <span className="text-xs text-slate-400">{formatDate(r.createdAt)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white shadow-card">
          <EmptyState
            icon={myReports.length ? <SearchX className="h-7 w-7" /> : <FileText className="h-7 w-7" />}
            title={myReports.length ? 'No reports match your filters' : 'No reports yet'}
            message={
              myReports.length
                ? 'Try clearing the search or widening the filters.'
                : 'When you report an issue it will appear here with its full history.'
            }
            action={
              myReports.length ? (
                <Button variant="secondary" onClick={() => { setQuery(''); setCategory(''); setStatus(''); }}>
                  Clear filters
                </Button>
              ) : (
                <Link to="/dashboard/report"><Button>Report your first issue</Button></Link>
              )
            }
          />
        </div>
      )}
    </div>
  );
}
