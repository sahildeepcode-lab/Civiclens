import { supabase } from '@/lib/supabase';
import type { AppNotification, NotificationType } from '@/types';

/**
 * Supabase-backed notification store for the signed-in citizen.
 *
 * Notifications are created by database triggers (never from the client);
 * RLS restricts every read/update here to the authenticated user's own rows.
 * A tiny in-memory pub/sub keeps the sidebar badge and pages in sync.
 */

const TYPES = new Set<NotificationType>(['status_change', 'new_report', 'assignment', 'system']);

interface NotificationRow {
  id: string;
  user_id: string;
  report_id: string | null;
  title: string;
  message: string;
  type: string | null;
  is_read: boolean;
  created_at: string;
}

type Listener = () => void;

const mapRow = (row: NotificationRow): AppNotification => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  message: row.message,
  type: TYPES.has(row.type as NotificationType) ? (row.type as NotificationType) : 'system',
  isRead: row.is_read,
  reportId: row.report_id ?? undefined,
  createdAt: row.created_at,
});

class CitizenNotificationStore {
  private items: AppNotification[] = [];
  private listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  getAll(): AppNotification[] {
    return this.items;
  }

  /** Load the authenticated user's notifications (RLS scopes the rows). */
  async load(): Promise<void> {
    const { data, error } = await supabase
      .from('notifications')
      .select('id, user_id, report_id, title, message, type, is_read, created_at')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message || 'Could not load notifications.');
    this.items = ((data ?? []) as NotificationRow[]).map(mapRow);
    this.emit();
  }

  async markRead(id: string): Promise<void> {
    const current = this.items.find((n) => n.id === id);
    if (!current || current.isRead) return;
    this.items = this.items.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    this.emit();
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    if (error) throw new Error(error.message || 'Could not update the notification.');
  }

  async markAllRead(): Promise<void> {
    if (!this.items.some((n) => !n.isRead)) return;
    this.items = this.items.map((n) => (n.isRead ? n : { ...n, isRead: true }));
    this.emit();
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    if (error) throw new Error(error.message || 'Could not update notifications.');
  }

  clear(): void {
    this.items = [];
    this.emit();
  }
}

export const citizenNotificationStore = new CitizenNotificationStore();
