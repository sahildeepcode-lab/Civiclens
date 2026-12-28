import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FileText,
  Eye,
  FolderKanban,
  Loader2,
  SearchCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ReportStatus } from '@/types';
import { useAllReports, useCitizens, useRecentActivity } from '@/hooks/useReports';
import { StatCard } from '@/components/dashboard/StatCard';
import { ChartCard } from '@/components/dashboard/ChartCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard, SkeletonRows } from '@/components/ui/Skeleton';
import { CATEGORY_COLORS, PRIORITY_ORDER } from '@/data/mockData';
import { STATUS_LABELS, timeAgo } from '@/utils/format';

const STATUS_PIE_COLORS: Record<string, string> = {
  pending: '#F59E0B',
  under_review: '#0EA5E9',
  in_progress: '#2563EB',
  resolved: '#10B981',
  rejected: '#F43F5E',
};

export function AdminDashboard() {
  const { reports, loading, error } = useAllReports();
  const { users } = useCitizens();
  const { activity } = useRecentActivity(5);

  const stats = useMemo(() => {
    const byStatus = (s: ReportStatus) => reports.filter((r) => r.status === s).length;
    return {
      total: reports.length,
      pending: byStatus('pending'),
      underReview: byStatus('under_review'),
      inProgress: byStatus('in_progress'),
      resolved: byStatus('resolved'),
      critical: reports.filter(
        (r) => r.priority === 'critical' && r.status !== 'resolved' && r.status !== 'rejected'
      ).length,
    };
  }, [reports]);

  const highPriority = useMemo(
    () =>
      reports
        .filter((r) => r.status !== 'resolved' && r.status !== 'rejected')
        .sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority])
        .slice(0, 5),
    [reports]
  );

  const byCategory = useMemo(() => {
    const counts = new Map<string, number>();
    reports.forEach((r) => counts.set(r.category, (counts.get(r.category) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [reports]);

  const overTime = useMemo(() => {
    const weeks = new Map<string, { reports: number; resolved: number }>();
    const weekKey = (iso: string) => {
      const d = new Date(iso);
      d.setDate(d.getDate() - d.getDay());
      return `${d.getMonth() + 1}/${d.getDate()}`;
    };
    reports.forEach((r) => {
      const key = weekKey(r.createdAt);
      const cur = weeks.get(key) ?? { reports: 0, resolved: 0 };
      cur.reports += 1;
      weeks.set(key, cur);
    });
    reports
      .filter((r) => r.status === 'resolved')
      .forEach((r) => {
        const key = weekKey(r.updatedAt);
        const cur = weeks.get(key) ?? { reports: 0, resolved: 0 };
        cur.resolved += 1;
        weeks.set(key, cur);
      });
    return Array.from(weeks.entries())
      .sort((a, b) => {
        const [am, ad] = a[0].split('/').map(Number);
        const [bm, bd] = b[0].split('/').map(Number);
        return am * 31 + ad - (bm * 31 + bd);
      })
      .map(([week, v]) => ({ week: `Wk of ${week}`, reports: v.reports, resolved: v.resolved }));
  }, [reports]);

  const statusDist = useMemo(
    () =>
      (Object.keys(STATUS_LABELS) as Array<keyof typeof STATUS_LABELS>).map((s) => ({
        name: STATUS_LABELS[s],
        value: reports.filter((r) => r.status === s).length,
      })),
    [reports]
  );

  const geo = useMemo(() => {
    const counts = new Map<string, number>();
    reports.forEach((r) => {
      const district = r.locationName.split(',').pop()?.trim() ?? 'Unknown';
      counts.set(district, (counts.get(district) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [reports]);

  const tooltipStyle = {
    borderRadius: '0.75rem',
    border: '1px solid #E2E8F0',
    boxShadow: '0 4px 16px rgba(16,29,54,0.08)',
    fontSize: '12px',
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Operations Overview</h1>
          <p className="mt-1.5 text-slate-600">City-wide picture of reports, priorities and resolution performance.</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <Card className="mt-6 px-6 py-5">
          <SkeletonRows rows={6} />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          icon={<AlertTriangle className="h-7 w-7" />}
          title="Could not load the dashboard"
          message={error}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Operations Overview</h1>
          <p className="mt-1.5 text-slate-600">City-wide picture of reports, priorities and resolution performance.</p>
        </div>
        <Link to="/admin/reports" className="group inline-flex items-center gap-1.5 rounded-xl bg-royal px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-royal-dark">
          Manage reports <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Reports" value={stats.total} icon={FileText} tone="blue" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} tone="amber" />
        <StatCard label="Under Review" value={stats.underReview} icon={SearchCheck} tone="sky" />
        <StatCard label="In Progress" value={stats.inProgress} icon={Loader2} tone="navy" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Critical Priority" value={stats.critical} icon={AlertTriangle} tone="rose" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Reports by Category" subtitle="Live report data">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory} layout="vertical" margin={{ left: 40, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
              <Bar dataKey="value" name="Reports" radius={[0, 6, 6, 0]} barSize={16}>
                {byCategory.map((entry) => (
                  <Cell key={entry.name} fill={(CATEGORY_COLORS as Record<string, string>)[entry.name] ?? '#2563EB'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Reports Over Time" subtitle="Weekly intake vs resolutions">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={overTime} margin={{ left: -18, right: 12, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="reports" name="Reported" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3, fill: '#2563EB' }} />
              <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3, fill: '#10B981' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Status Distribution" subtitle="All reports by current status">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusDist} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="82%" paddingAngle={3} strokeWidth={2}>
                {statusDist.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_PIE_COLORS[Object.entries(STATUS_LABELS).find(([, l]) => l === entry.name)?.[0] ?? ''] ?? '#2563EB'} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Geographic Issue Distribution" subtitle="Reports per district">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={geo} margin={{ left: -22, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
              <Bar dataKey="value" name="Reports" fill="#60A5FA" radius={[6, 6, 0, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-navy-900">Recent reports</h2>
            <Link to="/admin/reports" className="text-sm font-semibold text-royal hover:text-royal-dark">View all</Link>
          </div>
          {reports.length ? (
            <ul className="divide-y divide-slate-100">
              {reports.slice(0, 5).map((r) => {
                const citizen = users.find((u) => u.id === r.userId);
                return (
                  <li key={r.id}>
                    <Link to={`/admin/reports/${r.id}`} className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-slate-50">
                      {r.imageUrls[0] ? (
                        <img src={r.imageUrls[0]} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                          <FileText className="h-5 w-5" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy-900">{r.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {r.id} · {citizen?.name ?? 'Unknown'} · {timeAgo(r.createdAt)}
                        </p>
                      </div>
                      <PriorityBadge priority={r.priority} className="hidden sm:inline-flex" />
                      <StatusBadge status={r.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              icon={<FileText className="h-7 w-7" />}
              title="No reports yet"
              message="Citizen reports will appear here as soon as they are submitted."
            />
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
                <AlertTriangle className="h-4 w-4 text-rose-500" /> High-priority open issues
              </h2>
            </div>
            {highPriority.length ? (
              <ul className="divide-y divide-slate-100">
                {highPriority.map((r) => (
                  <li key={r.id}>
                    <Link to={`/admin/reports/${r.id}`} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50">
                      <PriorityBadge priority={r.priority} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-navy-900">{r.title}</p>
                        <p className="text-xs text-slate-400">{r.locationName}</p>
                      </div>
                      <Eye className="h-4 w-4 shrink-0 text-slate-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center text-sm text-slate-500">No open high-priority issues.</p>
            )}
          </Card>

          <Card>
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
                <FolderKanban className="h-4 w-4 text-royal" /> Recent admin activity
              </h2>
            </div>
            {activity.length ? (
              <ul className="divide-y divide-slate-100">
                {activity.map((a) => (
                  <li key={a.id} className="px-5 py-3.5">
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-navy-900">{a.actor}</span> {a.message}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{timeAgo(a.createdAt)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center text-sm text-slate-500">No recent activity yet.</p>
            )}
          </Card>
        </div>
      </div>

      <p className="mt-6 flex items-center gap-2 text-xs text-slate-400">
        <BarChart3 className="h-3.5 w-3.5" /> All charts reflect live report data stored in Supabase.
      </p>
    </div>
  );
}
