import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronLeft, ChevronRight, FileText, Search, SearchX } from 'lucide-react';
import type { Report, ReportCategory, ReportPriority, ReportStatus } from '@/types';
import { REPORT_CATEGORIES, REPORT_PRIORITIES, REPORT_STATUSES } from '@/types';
import { useAllReports, useCitizens } from '@/hooks/useReports';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { Select } from '@/components/ui/Input';
import { PRIORITY_LABELS, STATUS_LABELS, formatDate } from '@/utils/format';
import { PRIORITY_ORDER } from '@/data/mockData';
import { cn } from '@/utils/cn';

type SortCol = 'id' | 'title' | 'category' | 'citizen' | 'location' | 'priority' | 'status' | 'createdAt';
const PAGE_SIZE = 8;

export function AdminReportsPage() {
  const { reports, loading, error } = useAllReports();
  const { users } = useCitizens();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'' | ReportCategory>('');
  const [status, setStatus] = useState<'' | ReportStatus>('');
  const [priority, setPriority] = useState<'' | ReportPriority>('');
  const [sortCol, setSortCol] = useState<SortCol>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = reports.filter((r) => {
      if (q && !(r.title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.locationName.toLowerCase().includes(q))) return false;
      if (category && r.category !== category) return false;
      if (status && r.status !== status) return false;
      if (priority && r.priority !== priority) return false;
      return true;
    });
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortCol) {
        case 'priority': return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * dir;
        case 'createdAt': return (+new Date(a.createdAt) - +new Date(b.createdAt)) * dir;
        case 'citizen': {
          const an = users.find((u) => u.id === a.userId)?.name ?? '';
          const bn = users.find((u) => u.id === b.userId)?.name ?? '';
          return an.localeCompare(bn) * dir;
        }
        default: {
          const av = String(a[sortCol as keyof Report] ?? '');
          const bv = String(b[sortCol as keyof Report] ?? '');
          return av.localeCompare(bv) * dir;
        }
      }
    });
  }, [reports, users, query, category, status, priority, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const setSorting = (col: SortCol) => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const Th = ({ col, children, className }: { col?: SortCol; children: React.ReactNode; className?: string }) => (
    <th className={cn('px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500', className)}>
      {col ? (
        <button
          onClick={() => setSorting(col)}
          className="inline-flex items-center gap-1 transition-colors hover:text-navy-900"
        >
          {children}
          {sortCol === col && <span aria-hidden>{sortDir === 'asc' ? '↑' : '↓'}</span>}
        </button>
      ) : (
        children
      )}
    </th>
  );

  return (
    <div className="mx-auto max-w-7xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">All Reports</h1>
        <p className="mt-1.5 text-slate-600">Search, filter and manage every citizen report.</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search by report ID, issue or location..."
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/40"
          />
        </div>
        <Select value={category} onChange={(e) => { setCategory(e.target.value as '' | ReportCategory); setPage(1); }} className="lg:w-44" aria-label="Category filter">
          <option value="">All categories</option>
          {REPORT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={status} onChange={(e) => { setStatus(e.target.value as '' | ReportStatus); setPage(1); }} className="lg:w-40" aria-label="Status filter">
          <option value="">All statuses</option>
          {REPORT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </Select>
        <Select value={priority} onChange={(e) => { setPriority(e.target.value as '' | ReportPriority); setPage(1); }} className="lg:w-40" aria-label="Priority filter">
          <option value="">All priorities</option>
          {REPORT_PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
        </Select>
      </div>

      {loading ? (
        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <SkeletonRows rows={6} />
        </div>
      ) : error ? (
        <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white shadow-card">
          <EmptyState
            icon={<AlertTriangle className="h-7 w-7" />}
            title="Could not load reports"
            message={error}
          />
        </div>
      ) : (
        <>
          <p className="mt-4 text-sm text-slate-500">
            {filtered.length} report{filtered.length !== 1 && 's'} found
          </p>

          {paged.length ? (
            <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[64rem] text-left text-sm">
                  <thead className="bg-off-white">
                    <tr className="border-b border-slate-200">
                      <Th col="id">Report ID</Th>
                      <Th col="title">Issue</Th>
                      <Th col="category">Category</Th>
                      <Th col="citizen">Citizen</Th>
                      <Th col="location">Location</Th>
                      <Th col="priority">Priority</Th>
                      <Th col="status">Status</Th>
                      <Th col="createdAt">Submitted</Th>
                      <Th className="text-right">Actions</Th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paged.map((r) => {
                      const citizen = users.find((u) => u.id === r.userId);
                      return (
                        <tr key={r.id} className="transition-colors hover:bg-slate-50/80">
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs font-bold text-royal">{r.id}</td>
                          <td className="max-w-[16rem] px-4 py-3.5">
                            <p className="truncate font-semibold text-navy-900">{r.title}</p>
                            <p className="text-xs text-slate-400">{r.subcategory}</p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{r.category}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{citizen?.name ?? 'Unknown'}</td>
                          <td className="max-w-[12rem] px-4 py-3.5"><p className="truncate text-slate-600">{r.locationName}</p></td>
                          <td className="px-4 py-3.5"><PriorityBadge priority={r.priority} /></td>
                          <td className="px-4 py-3.5"><StatusBadge status={r.status} /></td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">{formatDate(r.createdAt)}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <Link to={`/admin/reports/${r.id}`} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-royal transition-colors hover:bg-royal/10">
                              Manage
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
                <p className="text-xs text-slate-500">
                  Page {safePage} of {totalPages} · showing {paged.length} of {filtered.length}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage >= totalPages}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white shadow-card">
              {reports.length === 0 ? (
                <EmptyState
                  icon={<FileText className="h-7 w-7" />}
                  title="No reports yet"
                  message="Citizen reports will appear here once they are submitted."
                />
              ) : (
                <EmptyState
                  icon={<SearchX className="h-7 w-7" />}
                  title="No reports match your filters"
                  message="Adjust the search or clear filters to see more reports."
                  action={
                    <button
                      onClick={() => { setQuery(''); setCategory(''); setStatus(''); setPriority(''); setPage(1); }}
                      className="inline-flex items-center gap-2 rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white hover:bg-royal-dark"
                    >
                      <FileText className="h-4 w-4" /> Clear filters
                    </button>
                  }
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
