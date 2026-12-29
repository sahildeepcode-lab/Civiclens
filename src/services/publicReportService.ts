import { supabase } from '@/lib/supabase';
import type { Report, ReportCategory, ReportPriority, ReportStatus } from '@/types';

/**
 * Public, read-only report feed for the Explore page.
 *
 * Only a public-safe projection is selected — the report owner (`user_id`), the
 * free-text description, the AI analysis and every administrative field are
 * never fetched. Row visibility is still enforced by the existing `reports`
 * RLS policy, so nothing is exposed beyond what the signed-in viewer is already
 * allowed to read. No RLS policy is modified or weakened by this module.
 */

const IMAGE_BUCKET = 'report-images';
const SIGNED_URL_TTL_SECONDS = 60 * 60;

const PUBLIC_COLUMNS =
  'id, title, category, subcategory, latitude, longitude, location_name, image_urls, priority, status, created_at, updated_at';

interface PublicReportRow {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  latitude: number | null;
  longitude: number | null;
  location_name: string | null;
  image_urls: string[] | null;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
}

/** A value is a storage path (needs signing) unless it is already an absolute URL. */
const isStoragePath = (value: string): boolean => !/^https?:\/\//i.test(value);

function mapRow(row: PublicReportRow, signed: Record<string, string>): Report {
  const imageUrls = (row.image_urls ?? [])
    .map((value) => (isStoragePath(value) ? signed[value] ?? '' : value))
    .filter(Boolean);

  return {
    id: row.id,
    userId: '',
    title: row.title,
    category: row.category as ReportCategory,
    subcategory: row.subcategory ?? '',
    description: '',
    latitude: row.latitude ?? 0,
    longitude: row.longitude ?? 0,
    locationName: row.location_name ?? '',
    imageUrls,
    priority: row.priority as ReportPriority,
    status: row.status as ReportStatus,
    aiSummary: '',
    aiConfidence: 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    statusHistory: [],
  };
}

/** Create short-lived signed URLs for any stored image paths. */
async function signImagePaths(rows: PublicReportRow[]): Promise<Record<string, string>> {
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

export const publicReportService = {
  /**
   * Public-safe report feed. Access is governed entirely by the existing
   * `reports` RLS policy — this service narrows the selected columns but never
   * broadens row visibility.
   */
  async listPublicReports(): Promise<Report[]> {
    const { data, error } = await supabase
      .from('reports')
      .select(PUBLIC_COLUMNS)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message || 'Could not load reports.');
    const rows = (data ?? []) as unknown as PublicReportRow[];
    const signed = await signImagePaths(rows);
    return rows.map((row) => mapRow(row, signed));
  },
};
