import type { ReportCategory } from '@/types';

export const CATEGORY_ICONS: Record<ReportCategory, string> = {
  'Road Damage': '🛣️',
  'Waste Management': '🗑️',
  'Streetlight Problems': '💡',
  'Water Leakage': '💧',
  'Damaged Footpaths': '🚸',
  'Drainage Problems': '🌊',
  'Public Infrastructure': '🏛️',
  Other: '📍',
};

export const CATEGORY_DOT_COLORS: Record<ReportCategory, string> = {
  'Road Damage': 'bg-royal',
  'Waste Management': 'bg-emerald-500',
  'Streetlight Problems': 'bg-amber-500',
  'Water Leakage': 'bg-sky-500',
  'Damaged Footpaths': 'bg-violet-500',
  'Drainage Problems': 'bg-pink-500',
  'Public Infrastructure': 'bg-slate-500',
  Other: 'bg-slate-400',
};

/**
 * Hex equivalents of {@link CATEGORY_DOT_COLORS}, required by canvas/SVG based
 * renderers such as Leaflet markers that cannot consume Tailwind class names.
 */
export const CATEGORY_HEX_COLORS: Record<ReportCategory, string> = {
  'Road Damage': '#2563EB',
  'Waste Management': '#10B981',
  'Streetlight Problems': '#F59E0B',
  'Water Leakage': '#0EA5E9',
  'Damaged Footpaths': '#8B5CF6',
  'Drainage Problems': '#EC4899',
  'Public Infrastructure': '#64748B',
  Other: '#94A3B8',
};
