import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCheck, Tag } from 'lucide-react';
import type { AppNotification } from '@/types';
import { useMyNotifications } from '@/hooks/useNotifications';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';

const typeStyles: Record<AppNotification['type'], { dot: string; label: string }> = {
  status_change: { dot: 'bg-blue-500', label: 'Status update' },
  new_report: { dot: 'bg-emerald-500', label: 'New report' },
  assignment: { dot: 'bg-amber-500', label: 'Assignment' },
  system: { dot: 'bg-slate-400', label: 'System' },
};

export function NotificationsPage() {
  const { notifications, unreadCount, loading, error, markRead, markAllRead } = useMyNotifications();

  return (
    <div className="mx-auto max-w-3xl animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Notifications</h1>
          <p className="mt-1.5 text-slate-600">
            {unreadCount ? `${unreadCount} unread update${unreadCount > 1 ? 's' : ''}` : 'You are all caught up.'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" onClick={() => { void markAllRead().catch(() => {}); }}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>

      {loading ? (
        <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <SkeletonRows rows={5} />
        </div>
      ) : error ? (
        <Card className="mt-8">
          <EmptyState
            icon={<AlertTriangle className="h-7 w-7" />}
            title="Could not load notifications"
            message={error}
          />
        </Card>
      ) : notifications.length ? (
        <Card className="mt-8 divide-y divide-slate-100">
          {notifications.map((n) => {
            const meta = typeStyles[n.type];
            const body = (
              <div className="flex items-start gap-4 px-5 py-4 transition-colors hover:bg-slate-50/80 sm:px-6">
                <span className={cn('mt-2 h-2.5 w-2.5 shrink-0 rounded-full', meta.dot, !n.isRead && 'ring-4 ring-royal/15')} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={cn('text-sm', n.isRead ? 'font-medium text-slate-700' : 'font-semibold text-navy-900')}>
                      {n.title}
                    </p>
                    {!n.isRead && (
                      <span className="rounded-full bg-royal/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-royal">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Tag className="h-3 w-3" /> {meta.label}
                    </span>
                    {n.reportId && (
                      <Link to={`/dashboard/reports/${n.reportId}`} className="font-semibold text-royal hover:text-royal-dark">
                        View report
                      </Link>
                    )}
                    <span>{timeAgo(n.createdAt)}</span>
                  </div>
                </div>
                {!n.isRead && (
                  <button
                    onClick={() => { void markRead(n.id).catch(() => {}); }}
                    className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-royal transition-colors hover:bg-royal/10"
                  >
                    Mark read
                  </button>
                )}
              </div>
            );
            return n.reportId ? (
              <Link key={n.id} to={`/dashboard/reports/${n.reportId}`} className="block">
                {body}
              </Link>
            ) : (
              <div key={n.id}>{body}</div>
            );
          })}
        </Card>
      ) : (
        <Card className="mt-8">
          <EmptyState
            icon={<Bell className="h-7 w-7" />}
            title="No notifications yet"
            message="Updates about your reports will appear here the moment something changes."
          />
        </Card>
      )}
    </div>
  );
}
