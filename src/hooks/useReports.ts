import { useCallback, useEffect, useState } from 'react';
import { reportStore } from '@/services/reportService';
import { citizenReportService } from '@/services/citizenReportService';
import { adminReportService } from '@/services/adminReportService';
import { publicReportService } from '@/services/publicReportService';
import type { AdminReport, Department } from '@/services/adminReportService';
import { useAuth } from '@/context/AuthContext';
import type { ActivityEntry, Report, User } from '@/types';

export function useReports(): Report[] {
  const [reports, setReports] = useState<Report[]>(() => reportStore.getAll());
  useEffect(() => reportStore.subscribe(() => setReports(reportStore.getAll())), []);
  return reports;
}

export function useUsers(): User[] {
  const [users, setUsers] = useState<User[]>(() => reportStore.getUsers());
  useEffect(() => reportStore.subscribe(() => setUsers(reportStore.getUsers())), []);
  return users;
}

interface MyReportsResult {
  reports: Report[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

/** Load the signed-in citizen's real reports from Supabase. */
export function useMyReports(): MyReportsResult {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!user) {
      setReports([]);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    citizenReportService
      .listMyReports()
      .then((data) => {
        if (active) setReports(data);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load your reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return { reports, loading, error, refresh };
}

interface Resource<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

/** Generic Supabase loader with loading/error/refresh handling. */
function useSupabaseResource<T>(load: () => Promise<T>, fallback: T): Resource<T> {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    load()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // `load` is intentionally omitted: it is recreated per render and would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  return { data, loading, error, refresh };
}

/** Every report in the system (admin console). */
export function useAllReports(): {
  reports: AdminReport[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
} {
  const { data, loading, error, refresh } = useSupabaseResource<AdminReport[]>(
    () => adminReportService.listReports(),
    []
  );
  return { reports: data, loading, error, refresh };
}

/**
 * Public-safe report feed for the Explore page. Row visibility is governed by
 * the existing `reports` RLS policy; only public-safe fields are selected.
 */
export function usePublicReports(): {
  reports: Report[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
} {
  const { data, loading, error, refresh } = useSupabaseResource<Report[]>(
    () => publicReportService.listPublicReports(),
    []
  );
  return { reports: data, loading, error, refresh };
}

/** Directory of user profiles, used to resolve report owners. */
export function useCitizens(): { users: User[]; loading: boolean; error: string | null } {
  const { data, loading, error } = useSupabaseResource<User[]>(
    () => adminReportService.listProfiles(),
    []
  );
  return { users: data, loading, error };
}

/** Departments available for assignment. */
export function useDepartments(): {
  departments: Department[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
} {
  const { data, loading, error, refresh } = useSupabaseResource<Department[]>(
    () => adminReportService.listDepartments(),
    []
  );
  return { departments: data, loading, error, refresh };
}

/** Recent report history entries rendered as an admin activity feed. */
export function useRecentActivity(limit = 5): {
  activity: ActivityEntry[];
  loading: boolean;
  error: string | null;
} {
  const { data, loading, error } = useSupabaseResource<ActivityEntry[]>(
    () => adminReportService.listRecentActivity(limit),
    []
  );
  return { activity: data, loading, error };
}
