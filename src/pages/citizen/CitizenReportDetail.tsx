import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  FileText,
  MapPin,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useMyReports } from '@/hooks/useReports';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { ReportTimeline } from '@/components/reports/ReportTimeline';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { formatDate, formatDateTime } from '@/utils/format';

export function CitizenReportDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { reports, loading } = useMyReports();
  const report = useMemo(() => reports.find((r) => r.id === id), [reports, id]);

  if (!user) return null;

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl animate-fade-in">
        <SkeletonRows rows={4} />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          icon={<FileText className="h-7 w-7" />}
          title="Report not found"
          message="This report may have been removed or the link is incorrect."
          action={<Link to="/dashboard/reports"><Button>Back to my reports</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl animate-fade-in">
      <Link to="/dashboard/reports" className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-royal-dark">
        <ArrowLeft className="h-4 w-4" /> Back to my reports
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-royal">{report.id}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{report.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Submitted {formatDate(report.createdAt)}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {report.locationName}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PriorityBadge priority={report.priority} />
          <StatusBadge status={report.status} />
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card className="overflow-hidden">
            {report.imageUrls[0] ? (
              <img src={report.imageUrls[0]} alt={`Photo of ${report.title}`} className="h-72 w-full object-cover" />
            ) : (
              <div className="flex h-48 items-center justify-center bg-slate-100 text-slate-300">
                <Upload className="h-10 w-10" />
              </div>
            )}
            <div className="p-6">
              <h2 className="text-base font-semibold text-navy-900">Description</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{report.description}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-400">Category</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Subcategory</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.subcategory}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Coordinates</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Department</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.assignedDepartment ?? 'Awaiting assignment'}</dd>
                </div>
              </dl>
            </div>
          </Card>

          {report.resolutionEvidence && (
            <Card className="overflow-hidden border-emerald-200">
              <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-6 py-4">
                <BadgeCheck className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-semibold text-emerald-900">Resolution evidence</h2>
              </div>
              {report.resolutionEvidence.imageUrl && (
                <img
                  src={report.resolutionEvidence.imageUrl}
                  alt="Resolution evidence"
                  className="h-56 w-full object-cover"
                />
              )}
              <div className="p-6">
                <p className="text-sm leading-relaxed text-slate-600">{report.resolutionEvidence.note}</p>
                <p className="mt-3 text-xs font-medium text-slate-400">
                  Resolved {formatDateTime(report.resolutionEvidence.resolvedAt)}
                </p>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <Sparkles className="h-4 w-4 text-royal" /> AI analysis
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{report.aiSummary}</p>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-off-white px-4 py-3">
              <span className="text-sm font-medium text-slate-600">AI confidence</span>
              <span className="text-sm font-bold text-royal">{report.aiConfidence}%</span>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Analysis is simulated for demonstration and reviewed by city staff.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold text-navy-900">Status history</h2>
            <p className="mt-1 text-xs text-slate-400">Administrative updates appear here as the city works on your report.</p>
            <div className="mt-5">
              <ReportTimeline report={report} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
