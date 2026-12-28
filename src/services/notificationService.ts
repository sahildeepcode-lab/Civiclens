import type { AppNotification, ReportStatus } from '@/types';
import { DEMO_ADMIN_NOTIFICATIONS, DEMO_NOTIFICATIONS } from '@/data/mockData';
import { reportStore } from '@/services/reportService';
import { uid } from '@/utils/id';
import { STATUS_LABELS } from '@/utils/format';

/**
 * Demo notification service. Notifications live in memory and are seeded from
 * the demo dataset; in production this module would subscribe to a realtime
 * feed from the backend.
 */
const NOTIFY_KEY = 'civiclens.notifications.v1';

type Listener = () => void;

const load = (): AppNotification[] => {
  try {
    const raw = localStorage.getItem(NOTIFY_KEY);
    if (raw) return JSON.parse(raw) as AppNotification[];
  } catch {
    // fall through to seed
  }
  return [...DEMO_NOTIFICATIONS, ...DEMO_ADMIN_NOTIFICATIONS];
};

const save = (items: AppNotification[]) => {
  try {
    localStorage.setItem(NOTIFY_KEY, JSON.stringify(items));
  } catch {
    // best-effort
  }
};

class NotificationStore {
  private items: AppNotification[] = load();
  private listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    save(this.items);
    this.listeners.forEach((l) => l());
  }

  getAll(): AppNotification[] {
    return [...this.items].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }

  getForUser(userId: string): AppNotification[] {
    return this.getAll().filter((n) => n.userId === userId);
  }

  markRead(id: string) {
    this.items = this.items.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    this.emit();
  }

  markAllRead(userId: string) {
    this.items = this.items.map((n) => (n.userId === userId ? { ...n, isRead: true } : n));
    this.emit();
  }

  notify(input: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>) {
    this.items = [
      { ...input, id: uid('n'), isRead: false, createdAt: new Date().toISOString() },
      ...this.items,
    ];
    this.emit();
  }

  /** Create a notification for a report's owner and all authority users. */
  notifyStatusChange(reportId: string, status: ReportStatus, actor: string) {
    const report = reportStore.getById(reportId);
    if (!report) return;
    const label = STATUS_LABELS[status] ?? 'Updated';
    const title = `Report ${label}`;
    const message = `${reportId}: "${report.title}" was updated by ${actor}.`;
    this.notify({ userId: report.userId, title, message, type: 'status_change', reportId });
    reportStore
      .getUsers()
      .filter((u) => u.role === 'authority')
      .forEach((u) =>
        this.notify({ userId: u.id, title: `Report ${label}`, message, type: 'status_change', reportId })
      );
  }
}

export const notificationStore = new NotificationStore();
