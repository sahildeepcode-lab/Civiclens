import type { ActivityEntry, Report, ReportStatus, StatusHistoryEntry, User } from '@/types';
import { DEMO_ACTIVITY, DEMO_REPORTS, DEMO_USERS, PRIORITY_ORDER } from '@/data/mockData';
import { uid } from '@/utils/id';

/**
 * Demo data store. Holds the single source of truth for reports shared across
 * the citizen dashboard, admin console and public explorer, with localStorage
 * persistence. Swap this module for Supabase queries in production.
 */
const REPORTS_KEY = 'civiclens.reports.v1';
const USERS_KEY = 'civiclens.users.v1';

type Listener = () => void;

const loadReports = (): Report[] => {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    if (raw) return JSON.parse(raw) as Report[];
  } catch {
    // fall through to seed
  }
  return [...DEMO_REPORTS];
};

const saveReports = (reports: Report[]) => {
  try {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // persistence is best-effort in the demo
  }
};

const loadUsers = (): User[] => {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw) as User[];
  } catch {
    // fall through to seed
  }
  return [...DEMO_USERS];
};

const saveUsers = (users: User[]) => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // persistence is best-effort in the demo
  }
};

class ReportStore {
  private reports: Report[] = loadReports();
  private users: User[] = loadUsers();
  private listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    saveReports(this.reports);
    this.listeners.forEach((l) => l());
  }

  getAll(): Report[] {
    return [...this.reports].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }

  getById(id: string): Report | undefined {
    return this.reports.find((r) => r.id === id);
  }

  getByUserId(userId: string): Report[] {
    return this.getAll().filter((r) => r.userId === userId);
  }

  getUsers(): User[] {
    return [...this.users];
  }

  getUserById(id: string): User | undefined {
    return this.users.find((u) => u.id === id);
  }

  addReport(input: Omit<Report, 'statusHistory' | 'updatedAt' | 'createdAt'> & { createdAt?: string }): Report {
    const now = input.createdAt ?? new Date().toISOString();
    const entry: StatusHistoryEntry = {
      id: uid('h'),
      status: input.status,
      note: 'Report submitted and awaiting triage.',
      updatedBy: 'System',
      createdAt: now,
    };
    const report: Report = {
      ...input,
      createdAt: now,
      updatedAt: now,
      statusHistory: [entry],
    };
    this.reports = [report, ...this.reports];
    this.emit();
    return report;
  }

  updateReport(
    id: string,
    updates: Partial<
      Pick<
        Report,
        'status' | 'priority' | 'assignedDepartment' | 'adminNotes' | 'resolutionEvidence' | 'title' | 'description' | 'category' | 'subcategory'
      >
    >,
    actor: string,
    note?: string
  ): Report | undefined {
    const existing = this.reports.find((r) => r.id === id);
    if (!existing) return undefined;
    const now = new Date().toISOString();
    let history = existing.statusHistory;
    if (updates.status && updates.status !== existing.status) {
      history = [
        ...history,
        {
          id: uid('h'),
          status: updates.status,
          note: note || `Status changed to ${updates.status.replace('_', ' ')}.`,
          updatedBy: actor,
          createdAt: now,
        },
      ];
    }
    this.reports = this.reports.map((r) =>
      r.id === id ? { ...r, ...updates, statusHistory: history, updatedAt: now } : r
    );
    this.emit();
    return this.reports.find((r) => r.id === id);
  }

  resetDemoData(): void {
    this.reports = [...DEMO_REPORTS];
    this.users = [...DEMO_USERS];
    saveReports(this.reports);
    saveUsers(this.users);
    this.emit();
  }

  getStatistics() {
    const total = this.reports.length;
    const byStatus = (s: ReportStatus) => this.reports.filter((r) => r.status === s).length;
    return {
      total,
      pending: byStatus('pending'),
      underReview: byStatus('under_review'),
      inProgress: byStatus('in_progress'),
      resolved: byStatus('resolved'),
      rejected: byStatus('rejected'),
      critical: this.reports.filter((r) => r.priority === 'critical' && r.status !== 'resolved' && r.status !== 'rejected').length,
      resolutionRate: total ? Math.round((byStatus('resolved') / total) * 100) : 0,
    };
  }

  getHighPriority(limit = 5): Report[] {
    return this.getAll()
      .filter((r) => r.status !== 'resolved' && r.status !== 'rejected')
      .sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority])
      .slice(0, limit);
  }

  getActivity(): ActivityEntry[] {
    return [...DEMO_ACTIVITY].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
}

export const reportStore = new ReportStore();
