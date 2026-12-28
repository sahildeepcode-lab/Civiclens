export type UserRole = 'citizen' | 'authority';

export type ReportStatus = 'pending' | 'under_review' | 'in_progress' | 'resolved' | 'rejected';

export type ReportPriority = 'low' | 'medium' | 'high' | 'critical';

export type ReportCategory =
  | 'Road Damage'
  | 'Waste Management'
  | 'Streetlight Problems'
  | 'Water Leakage'
  | 'Damaged Footpaths'
  | 'Drainage Problems'
  | 'Public Infrastructure'
  | 'Other';

export const REPORT_CATEGORIES: ReportCategory[] = [
  'Road Damage',
  'Waste Management',
  'Streetlight Problems',
  'Water Leakage',
  'Damaged Footpaths',
  'Drainage Problems',
  'Public Infrastructure',
  'Other',
];

export const REPORT_STATUSES: ReportStatus[] = [
  'pending',
  'under_review',
  'in_progress',
  'resolved',
  'rejected',
];

export const REPORT_PRIORITIES: ReportPriority[] = ['low', 'medium', 'high', 'critical'];

export interface StatusHistoryEntry {
  id: string;
  status: ReportStatus;
  note: string;
  updatedBy: string;
  createdAt: string;
}

export interface ResolutionEvidence {
  imageUrl?: string;
  note: string;
  resolvedAt: string;
}

export interface Report {
  id: string;
  userId: string;
  title: string;
  category: ReportCategory;
  subcategory: string;
  description: string;
  latitude: number;
  longitude: number;
  locationName: string;
  imageUrls: string[];
  priority: ReportPriority;
  status: ReportStatus;
  aiSummary: string;
  aiConfidence: number;
  createdAt: string;
  updatedAt: string;
  assignedDepartment?: string;
  adminNotes?: string;
  resolutionEvidence?: ResolutionEvidence;
  statusHistory: StatusHistoryEntry[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  createdAt: string;
  accountStatus?: 'active' | 'suspended';
}

export type NotificationType = 'status_change' | 'new_report' | 'assignment' | 'system';

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  reportId?: string;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  message: string;
  actor: string;
  reportId?: string;
  createdAt: string;
}

export interface AIAnalysisResult {
  category: ReportCategory;
  subcategory: string;
  title: string;
  description: string;
  priority: ReportPriority;
  confidence: number;
  recommendedAction: string;
}
