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
