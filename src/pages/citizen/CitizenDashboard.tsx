import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Bell, CheckCircle2, Clock, FileText, Lightbulb, MapPinPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useMyReports } from '@/hooks/useReports';
import { useMyNotifications } from '@/hooks/useNotifications';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { STATUS_LABELS, formatDate, timeAgo } from '@/utils/format';

const guidance = [
  'Take the photo as close as you safely can — it helps the AI classify correctly.',
  'Drop the pin exactly where the problem is, not where you are standing.',
  'Add anything crews should know: locked gates, time of day, nearby landmarks.',
];

export function CitizenDashboard() {
  const { user } = useAuth();
  const { reports, loading } = useMyReports();
  const myReports = useMemo(() => (user ? reports.filter((r) => r.userId === user.id) : []), [reports, user]);
  const stats = useMemo(
    () => ({
      total: myReports.length,
      pending: myReports.filter((r) => r.status === 'pending' || r.status === 'under_review').length,
      inProgress: myReports.filter((r) => r.status === 'in_progress').length,
      resolved: myReports.filter((r) => r.status === 'resolved').length,
    }),
    [myReports]
  );
  const { notifications } = useMyNotifications();
  const recentNotifications = notifications.slice(0, 3);
  const activity = useMemo(
    () =>
      myReports
        .flatMap((r) =>
          r.statusHistory.map((h) => ({
            id: `${r.id}-${h.id}`,
            actor: h.updatedBy,
            message:
              h.status === 'pending'
                ? `submitted "${r.title}".`
                : `updated "${r.title}" to ${STATUS_LABELS[h.status]}${h.note ? ` — ${h.note}` : ''}.`,
            createdAt: h.createdAt,
          }))
        )
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
        .slice(0, 4),
    [myReports]
  );

  return (
    <div className="mx-auto max-w-6xl animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Welcome back, {user?.name.split(' ')[0]}
          </h1>
          <p className="mt-1.5 text-slate-600">Here is what is happening with your reports.</p>
        </div>
        <Link to="/dashboard/report">
          <Button size="lg"><MapPinPlus className="h-4 w-4" /> Quick Report</Button>
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Reports" value={stats.total} icon={FileText} tone="blue" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} tone="amber" />
        <StatCard label="In Progress" value={stats.inProgress} icon={Activity} tone="sky" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="emerald" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-navy-900">Recent reports</h2>
            <Link to="/dashboard/reports" className="text-sm font-semibold text-royal hover:text-royal-dark">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="px-6 py-5">
              <SkeletonRows rows={4} />
            </div>
          ) : myReports.length ? (
            <div className="divide-y divide-slate-100">
              {myReports.slice(0, 5).map((r) => (
                <Link
                  key={r.id}
                  to={`/dashboard/reports/${r.id}`}
                  className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-slate-50"
                >
                  {r.imageUrls[0] ? (
                    <img src={r.imageUrls[0]} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <FileText className="h-5 w-5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-900">{r.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {r.id} · {r.category} · {formatDate(r.createdAt)}
                    </p>
                  </div>
                  <div className="hidden sm:block"><PriorityBadge priority={r.priority} /></div>
                  <StatusBadge status={r.status} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="h-7 w-7" />}
              title="No reports yet"
              message="When you report an issue it will appear here with its full status history."
              action={
                <Link to="/dashboard/report"><Button>Report your first issue</Button></Link>
              }
            />
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-navy-900">Notifications</h2>
              <Link to="/dashboard/notifications" className="text-sm font-semibold text-royal hover:text-royal-dark">
                View all
              </Link>
            </div>
            {recentNotifications.length ? (
              <ul className="divide-y divide-slate-100">
                {recentNotifications.map((n) => (
                  <li key={n.id} className="px-5 py-3.5">
                    <div className="flex items-start gap-2.5">
                      {!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-royal" />}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-navy-900">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{n.message}</p>
                        <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.createdAt)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-5 py-8 text-center text-sm text-slate-500">
                <Bell className="mx-auto h-6 w-6 text-slate-300" />
                <p className="mt-2">No notifications yet.</p>
              </div>
            )}
          </Card>

          <Card>
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
                <Lightbulb className="h-4 w-4 text-amber-500" /> Reporting tips
              </h2>
            </div>
            <ul className="space-y-3 px-5 py-4">
              {guidance.map((g) => (
                <li key={g} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal" />
                  {g}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
            <Activity className="h-4 w-4 text-royal" /> Recent activity
          </h2>
        </div>
        <ul className="divide-y divide-slate-100">
          {activity.length ? (
            activity.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-6 py-3.5 text-sm">
                <span className="h-2 w-2 shrink-0 rounded-full bg-royal" />
                <p className="min-w-0 flex-1 truncate text-slate-600">
                  <span className="font-medium text-navy-900">{a.actor}</span> {a.message}
                </p>
                <span className="shrink-0 text-xs text-slate-400">{timeAgo(a.createdAt)}</span>
              </li>
            ))
          ) : (
            <li className="px-6 py-8 text-center text-sm text-slate-500">
              Updates on your reports will appear here.
            </li>
          )}
        </ul>
      </Card>
    </div>
  );
}
