import { useCallback, useEffect, useMemo, useState } from 'react';
import { citizenNotificationStore } from '@/services/citizenNotificationService';
import { useAuth } from '@/context/AuthContext';
import type { AppNotification } from '@/types';

interface MyNotificationsResult {
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

/** Load the signed-in citizen's real notifications from Supabase (RLS-scoped). */
export function useMyNotifications(): MyNotificationsResult {
  const { user } = useAuth();
  const [items, setItems] = useState<AppNotification[]>(() => citizenNotificationStore.getAll());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  // Stay in sync with the shared store (keeps the sidebar badge live).
  useEffect(() => {
    const sync = () => setItems(citizenNotificationStore.getAll());
    sync();
    return citizenNotificationStore.subscribe(sync);
  }, []);

  useEffect(() => {
    if (!user) {
      citizenNotificationStore.clear();
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    citizenNotificationStore
      .load()
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load notifications.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  const markRead = useCallback((id: string) => citizenNotificationStore.markRead(id), []);
  const markAllRead = useCallback(() => citizenNotificationStore.markAllRead(), []);
  const unreadCount = useMemo(() => items.filter((n) => !n.isRead).length, [items]);

  return { notifications: items, unreadCount, loading, error, refresh, markRead, markAllRead };
}
