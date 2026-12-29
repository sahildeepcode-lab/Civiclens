import { supabase } from '@/lib/supabase';
import type {
  ActivityEntry,
  Report,
  ReportCategory,
  ReportPriority,
  ReportStatus,
  ResolutionEvidence,
  StatusHistoryEntry,
  User,
  UserRole,
} from '@/types';
import { STATUS_LABELS } from '@/utils/format';

/**
 * Supabase-backed service for the admin console.
 *
 * Reads/writes the real `public.reports`, `public.report_updates` and
 * `public.departments` tables (scoped by RLS to `is_admin()`). Owner
 * notifications for status/assignment changes are produced by a database
 * trigger — never inserted from the client — so notification RLS stays intact.
 */

const IMAGE_BUCKET = 'report-images';
const SIGNED_URL_TTL_SECONDS = 60 * 60;

/** A report row enriched with the department UUID needed by the assignment control. */
export interface AdminReport extends Report {
  assignedDepartmentId: string | null;
}

export interface Department {
  id: string;
  name: string;
  description?: string | null;
}

export interface DepartmentInput {
  name: string;
  description: string | null;
}

export interface SaveReportUpdateInput {
  reportId: string;
  adminId: string;
  oldStatus: ReportStatus;
  status?: ReportStatus;
  priority?: ReportPriority;
  assignedDepartmentId?: string | null;
  note?: string;
  /** Optional resolution evidence persisted alongside a `resolved` status. */
  resolution?: { note: string; imagePath: string | null; resolvedAt: string };
}

interface NameEmbed {
  full_name: string | null;
}

interface UpdateRow {
  id: string;
  old_status: string | null;
  new_status: string;
  admin_note: string | null;
  updated_by: string | null;
  created_at: string;
  profiles: NameEmbed | NameEmbed[] | null;
}

interface DepartmentEmbed {
  id: string;
  name: string;
}

interface AdminReportRow {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string | null;
  latitude: number | null;
  longitude: number | null;
  location_name: string | null;
  image_urls: string[] | null;
  priority: string;
  status: string;
  ai_summary: string | null;
  ai_confidence: number | null;
  assigned_department_id: string | null;
  resolution_note: string | null;
  resolution_image_path: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
  departments: DepartmentEmbed | DepartmentEmbed[] | null;
  report_updates: UpdateRow[] | null;
}

interface ProfileRow {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  created_at: string | null;
}

interface ActivityRow {
  id: string;
  old_status: string | null;
  new_status: string;
  admin_note: string | null;
  created_at: string;
  report_id: string;
  profiles: NameEmbed | NameEmbed[] | null;
  reports: { title: string | null } | { title: string | null }[] | null;
}

const ADMIN_SELECT =
  'id, user_id, title, description, category, subcategory, latitude, longitude, location_name, image_urls, priority, status, ai_summary, ai_confidence, assigned_department_id, resolution_note, resolution_image_path, resolved_at, created_at, updated_at, departments(id, name), report_updates(id, old_status, new_status, admin_note, updated_by, created_at, profiles(full_name))';

const isStoragePath = (value: string): boolean => !/^https?:\/\//i.test(value);

/** PostgREST returns a to-one embed as an object, but arrays are possible. */
const first = <T>(value: T | T[] | null): T | null =>
  Array.isArray(value) ? (value[0] ?? null) : value;

const initials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  return parts
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

function mapReport(row: AdminReportRow, signed: Record<string, string>): AdminReport {
  const updates = [...(row.report_updates ?? [])].sort(
    (a, b) => +new Date(a.created_at) - +new Date(b.created_at)
  );

  const statusHistory: StatusHistoryEntry[] = updates.map((u) => ({
    id: u.id,
    status: u.new_status as ReportStatus,
    note: u.admin_note ?? '',
    updatedBy: first(u.profiles)?.full_name?.trim() || 'System',
    createdAt: u.created_at,
  }));

  const latestNote = [...updates].reverse().find((u) => u.admin_note?.trim());

  const department = first(row.departments);

  const imageUrls = (row.image_urls ?? [])
    .map((value) => (isStoragePath(value) ? signed[value] ?? '' : value))
    .filter(Boolean);

  const resolutionEvidence: ResolutionEvidence | undefined =
    row.resolution_note || row.resolution_image_path
      ? {
          imageUrl: row.resolution_image_path
            ? signed[row.resolution_image_path] ?? undefined
            : undefined,
          note: row.resolution_note ?? '',
          resolvedAt: row.resolved_at ?? row.updated_at,
        }
      : undefined;

  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    category: row.category as ReportCategory,
    subcategory: row.subcategory ?? '',
    description: row.description,
    latitude: row.latitude ?? 0,
    longitude: row.longitude ?? 0,
    locationName: row.location_name ?? '',
    imageUrls,
    priority: row.priority as ReportPriority,
    status: row.status as ReportStatus,
    aiSummary: row.ai_summary ?? '',
    aiConfidence: row.ai_confidence ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    assignedDepartment: department?.name,
    assignedDepartmentId: row.assigned_department_id,
    adminNotes: latestNote?.admin_note?.trim() || undefined,
    resolutionEvidence,
    statusHistory,
  };
}

/** Create short-lived signed URLs for any stored image paths across the rows. */
async function signImagePaths(rows: AdminReportRow[]): Promise<Record<string, string>> {
  const paths = Array.from(
    new Set(
      rows.flatMap((row) => [
        ...(row.image_urls ?? []).filter(isStoragePath),
        ...(row.resolution_image_path && isStoragePath(row.resolution_image_path)
          ? [row.resolution_image_path]
          : []),
      ])
    )
  );
  if (paths.length === 0) return {};

  const { data, error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
  if (error || !data) return {};

  return data.reduce<Record<string, string>>((acc, item) => {
    if (item.path && item.signedUrl) acc[item.path] = item.signedUrl;
    return acc;
  }, {});
}

export const adminReportService = {
  /** Every report (RLS grants admins full read access). */
  async listReports(): Promise<AdminReport[]> {
    const { data, error } = await supabase
      .from('reports')
      .select(ADMIN_SELECT)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message || 'Could not load reports.');
    const rows = (data ?? []) as unknown as AdminReportRow[];
    const signed = await signImagePaths(rows);
    return rows.map((row) => mapReport(row, signed));
  },

  /** Upload admin resolution evidence into the caller's private folder; returns its storage path. */
  async uploadResolutionImage(adminId: string, file: File): Promise<string> {
    const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : 'jpg';
    const path = `${adminId}/resolution-${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message || 'Could not upload the resolution photo.');
    return path;
  },

  /** Departments available for assignment. */
  async listDepartments(): Promise<Department[]> {
    const { data, error } = await supabase
      .from('departments')
      .select('id, name, description')
      .order('name');

    if (error) throw new Error(error.message || 'Could not load departments.');
    return (data ?? []) as Department[];
  },

  /** Create a department. Write access is restricted to admins by table RLS. */
  async createDepartment(input: DepartmentInput): Promise<void> {
    const name = input.name.trim();
    if (!name) throw new Error('A department name is required.');
    const { error } = await supabase
      .from('departments')
      .insert({ name, description: input.description?.trim() || null });
    if (error) throw new Error(error.message || 'Could not create the department.');
  },

  /** Rename / re-describe a department. Write access is restricted to admins by table RLS. */
  async updateDepartment(id: string, input: DepartmentInput): Promise<void> {
    const name = input.name.trim();
    if (!name) throw new Error('A department name is required.');
    const { error } = await supabase
      .from('departments')
      .update({ name, description: input.description?.trim() || null })
      .eq('id', id);
    if (error) throw new Error(error.message || 'Could not update the department.');
  },

  /** Delete a department. Write access is restricted to admins by table RLS. */
  async deleteDepartment(id: string): Promise<void> {
    const { error } = await supabase.from('departments').delete().eq('id', id);
    if (error) throw new Error(error.message || 'Could not delete the department.');
  },

  /** Directory of profiles (used to resolve report owners). */
  async listProfiles(): Promise<User[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, created_at')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message || 'Could not load user profiles.');

    return ((data ?? []) as ProfileRow[]).map((p) => {
      const name = p.full_name?.trim() || p.email?.split('@')[0] || 'User';
      const role: UserRole = p.role === 'admin' ? 'authority' : 'citizen';
      return {
        id: p.id,
        name,
        email: p.email ?? '',
        role,
        avatar: initials(name),
        createdAt: p.created_at || new Date().toISOString(),
        accountStatus: 'active',
      };
    });
  },

  /** Recent report history entries, newest first, as an activity feed. */
  async listRecentActivity(limit = 5): Promise<ActivityEntry[]> {
    const { data, error } = await supabase
      .from('report_updates')
      .select('id, old_status, new_status, admin_note, created_at, report_id, profiles(full_name), reports(title)')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message || 'Could not load recent activity.');

    return ((data ?? []) as unknown as ActivityRow[]).map((row) => {
      const actor = first(row.profiles)?.full_name?.trim() || 'System';
      const title = first(row.reports)?.title ?? 'a report';
      const label = STATUS_LABELS[row.new_status as ReportStatus] ?? row.new_status;
      const note = row.admin_note?.trim();

      let message: string;
      if (!row.old_status) {
        message = note ? `submitted "${title}" — ${note}` : `submitted "${title}".`;
      } else if (row.old_status !== row.new_status) {
        message = note ? `set "${title}" to ${label} — ${note}` : `set "${title}" to ${label}.`;
      } else if (note) {
        message = `noted on "${title}": ${note}`;
      } else {
        message = `updated "${title}".`;
      }

      return { id: row.id, message, actor, reportId: row.report_id, createdAt: row.created_at };
    });
  },

  /**
   * Apply an admin change: update the report (status / priority / department)
   * and always record a `report_updates` history row. Owner notifications are
   * created by the `reports_notify_owner` database trigger, never here.
   */
  async saveReportUpdate(input: SaveReportUpdateInput): Promise<void> {
    const { reportId, adminId, oldStatus, status, priority, assignedDepartmentId, note, resolution } =
      input;

    const patch: Record<string, unknown> = {};
    if (status && status !== oldStatus) patch.status = status;
    if (priority) patch.priority = priority;
    if (assignedDepartmentId !== undefined) patch.assigned_department_id = assignedDepartmentId;
    if (resolution) {
      patch.resolution_note = resolution.note;
      patch.resolution_image_path = resolution.imagePath;
      patch.resolved_at = resolution.resolvedAt;
    }

    if (Object.keys(patch).length > 0) {
      const { error } = await supabase.from('reports').update(patch).eq('id', reportId);
      if (error) throw new Error(error.message || 'Could not update the report.');
    }

    const trimmedNote = note?.trim();
    const { error: historyError } = await supabase.from('report_updates').insert({
      report_id: reportId,
      updated_by: adminId,
      old_status: oldStatus,
      new_status: status ?? oldStatus,
      admin_note: trimmedNote ? trimmedNote : null,
    });
    if (historyError) throw new Error(historyError.message || 'Could not record the report update.');
  },
};
