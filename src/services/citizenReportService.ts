import { supabase } from '@/lib/supabase';
import type {
  Report,
  ReportCategory,
  ReportPriority,
  ReportStatus,
  StatusHistoryEntry,
} from '@/types';

/**
 * Supabase-backed service for real citizen reports (submission + My Reports).
 *
 * The demo `reportService` remains the source of truth for the admin console and
 * the public Explore/Landing demo data; this module only touches the real
 * `public.reports`, `public.report_updates` and the private `report-images`
 * storage bucket, always scoped to the authenticated citizen by RLS.
 */

const IMAGE_BUCKET = 'report-images';
/** Signed URLs are short-lived; images live in a private bucket. */
const SIGNED_URL_TTL_SECONDS = 60 * 60;

interface ReportUpdateRow {
  id: string;
  new_status: string;
  admin_note: string | null;
  updated_by: string | null;
  created_at: string;
}

interface ReportRow {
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
  created_at: string;
  updated_at: string;
  departments: { name: string } | { name: string }[] | null;
  report_updates: ReportUpdateRow[] | null;
}

export interface NewReportInput {
  userId: string;
  title: string;
  category: ReportCategory;
  subcategory: string;
  description: string;
  latitude: number;
  longitude: number;
  locationName: string;
  /** Storage path inside the private bucket, or null when no photo was added. */
  imagePath: string | null;
  priority: ReportPriority;
  aiSummary: string;
  aiConfidence: number;
}

const SELECT_COLUMNS =
  'id, user_id, title, description, category, subcategory, latitude, longitude, location_name, image_urls, priority, status, ai_summary, ai_confidence, assigned_department_id, created_at, updated_at, departments(name), report_updates(id, new_status, admin_note, updated_by, created_at)';

/** A value is a storage path (needs signing) unless it is already an absolute URL. */
const isStoragePath = (value: string): boolean => !/^https?:\/\//i.test(value);

const departmentName = (row: ReportRow): string | undefined => {
  const dept = row.departments;
  if (!dept) return undefined;
  return Array.isArray(dept) ? dept[0]?.name : dept.name;
};

function mapRow(row: ReportRow, signed: Record<string, string>): Report {
  const statusHistory: StatusHistoryEntry[] = [...(row.report_updates ?? [])]
    .sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at))
    .map((u) => ({
      id: u.id,
      status: u.new_status as ReportStatus,
      note: u.admin_note ?? '',
      updatedBy:
        u.updated_by === null ? 'System' : u.updated_by === row.user_id ? 'You' : 'City staff',
      createdAt: u.created_at,
    }));

  const imageUrls = (row.image_urls ?? [])
    .map((value) => (isStoragePath(value) ? signed[value] ?? '' : value))
    .filter(Boolean);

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
    assignedDepartment: departmentName(row),
    statusHistory,
  };
}

/** Create short-lived signed URLs for any stored image paths across the rows. */
async function signImagePaths(rows: ReportRow[]): Promise<Record<string, string>> {
  const paths = Array.from(
    new Set(rows.flatMap((row) => (row.image_urls ?? []).filter(isStoragePath)))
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

export const citizenReportService = {
  /** Upload a report photo into the caller's private folder; returns its storage path. */
  async uploadImage(userId: string, file: File): Promise<string> {
    const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : 'jpg';
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message || 'Could not upload the photo.');
    return path;
  },

  /** Insert a new report owned by the authenticated citizen. The DB generates the UUID. */
  async createReport(input: NewReportInput): Promise<Report> {
    const { data, error } = await supabase
      .from('reports')
      .insert({
        user_id: input.userId,
        title: input.title,
        description: input.description,
        category: input.category,
        subcategory: input.subcategory,
        latitude: input.latitude,
        longitude: input.longitude,
        location_name: input.locationName,
        image_urls: input.imagePath ? [input.imagePath] : [],
        priority: input.priority,
        status: 'pending',
        ai_summary: input.aiSummary,
        ai_confidence: input.aiConfidence,
      })
      .select(SELECT_COLUMNS)
      .single();

    if (error) throw new Error(error.message || 'Could not save your report.');
    const row = data as unknown as ReportRow;
    const signed = await signImagePaths([row]);
    return mapRow(row, signed);
  },

  /** List the signed-in citizen's reports (RLS restricts rows to their own). */
  async listMyReports(): Promise<Report[]> {
    const { data, error } = await supabase
      .from('reports')
      .select(SELECT_COLUMNS)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message || 'Could not load your reports.');
    const rows = (data ?? []) as unknown as ReportRow[];
    const signed = await signImagePaths(rows);
    return rows.map((row) => mapRow(row, signed));
  },

  /** Fetch a single report by id; returns null when it does not exist or is not visible. */
  async getReport(id: string): Promise<Report | null> {
    const { data, error } = await supabase
      .from('reports')
      .select(SELECT_COLUMNS)
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(error.message || 'Could not load this report.');
    if (!data) return null;
    const row = data as unknown as ReportRow;
    const signed = await signImagePaths([row]);
    return mapRow(row, signed);
  },
};
