import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  FileText,
  MapPin,
  MessageSquare,
  Save,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import { REPORT_PRIORITIES, REPORT_STATUSES } from '@/types';
import type { ReportPriority, ReportStatus } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';
import { useAllReports, useCitizens, useDepartments } from '@/hooks/useReports';
import { adminReportService } from '@/services/adminReportService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { ReportTimeline } from '@/components/reports/ReportTimeline';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { PRIORITY_LABELS, STATUS_LABELS, formatDate, formatDateTime } from '@/utils/format';

const errMessage = (err: unknown): string =>
  err instanceof Error ? err.message : 'Please try again.';

export function AdminReportDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { reports, loading, error, refresh } = useAllReports();
  const { users } = useCitizens();
  const { departments } = useDepartments();
  const report = useMemo(() => reports.find((r) => r.id === id), [reports, id]);

  const [modal, setModal] = useState<'status' | 'resolve' | 'reject' | 'note' | 'assign' | null>(null);
  const [nextStatus, setNextStatus] = useState<ReportStatus | ''>('');
  const [statusNote, setStatusNote] = useState('');
  const [resolveNote, setResolveNote] = useState('');
  const [resolveFile, setResolveFile] = useState<File | null>(null);
  const [resolveImage, setResolveImage] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [nextPriority, setNextPriority] = useState<ReportPriority | ''>('');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl animate-fade-in">
        <SkeletonRows rows={6} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          icon={<AlertTriangle className="h-7 w-7" />}
          title="Could not load this report"
          message={error}
          action={<Button onClick={refresh}>Try again</Button>}
        />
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
          action={<Link to="/admin/reports"><Button>Back to all reports</Button></Link>}
        />
      </div>
    );
  }

  const citizen = users.find((u) => u.id === report.userId);
  const assignedDepartmentName =
    report.assignedDepartment ??
    departments.find((d) => d.id === report.assignedDepartmentId)?.name ??
    'Unassigned';

  const saveStatus = async () => {
    if (!nextStatus) return;
    setSaving(true);
    try {
      await adminReportService.saveReportUpdate({
        reportId: report.id,
        adminId: user.id,
        oldStatus: report.status,
        status: nextStatus,
        note: statusNote,
      });
      refresh();
      showToast({ type: 'success', title: 'Status updated', message: `This report is now ${STATUS_LABELS[nextStatus]}.` });
      setModal(null);
      setStatusNote('');
    } catch (err) {
      showToast({ type: 'error', title: 'Could not update status', message: errMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const saveResolve = async () => {
    setSaving(true);
    try {
      let imagePath: string | null = null;
      if (resolveFile) imagePath = await adminReportService.uploadResolutionImage(user.id, resolveFile);
      const note = resolveNote.trim() || 'Resolved by field team.';
      await adminReportService.saveReportUpdate({
        reportId: report.id,
        adminId: user.id,
        oldStatus: report.status,
        status: 'resolved',
        note,
        resolution: { note, imagePath, resolvedAt: new Date().toISOString() },
      });
      refresh();
      showToast({ type: 'success', title: 'Report resolved', message: 'Evidence saved and the citizen was notified.' });
      setModal(null);
      setResolveNote('');
      setResolveFile(null);
      setResolveImage(null);
    } catch (err) {
      showToast({ type: 'error', title: 'Could not resolve report', message: errMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const saveReject = async () => {
    if (!rejectReason.trim()) return;
    setSaving(true);
    try {
      await adminReportService.saveReportUpdate({
        reportId: report.id,
        adminId: user.id,
        oldStatus: report.status,
        status: 'rejected',
        note: rejectReason.trim(),
      });
      refresh();
      showToast({ type: 'warning', title: 'Report rejected', message: 'The citizen will see the reason in their report.' });
      setModal(null);
      setRejectReason('');
    } catch (err) {
      showToast({ type: 'error', title: 'Could not reject report', message: errMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const saveNote = async () => {
    if (!adminNote.trim()) return;
    setSaving(true);
    try {
      await adminReportService.saveReportUpdate({
        reportId: report.id,
        adminId: user.id,
        oldStatus: report.status,
        note: adminNote.trim(),
      });
      refresh();
      showToast({ type: 'success', title: 'Note saved' });
      setModal(null);
      setAdminNote('');
    } catch (err) {
      showToast({ type: 'error', title: 'Could not save note', message: errMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const saveAssign = async () => {
    if (!departmentId) return;
    const departmentName = departments.find((d) => d.id === departmentId)?.name ?? 'a department';
    setSaving(true);
    try {
      await adminReportService.saveReportUpdate({
        reportId: report.id,
        adminId: user.id,
        oldStatus: report.status,
        assignedDepartmentId: departmentId,
        priority: nextPriority || undefined,
        note: `Assigned to ${departmentName}${nextPriority ? ` and priority set to ${PRIORITY_LABELS[nextPriority]}` : ''}.`,
      });
      refresh();
      showToast({ type: 'success', title: 'Department assigned', message: departmentName });
      setModal(null);
      setNextPriority('');
    } catch (err) {
      showToast({ type: 'error', title: 'Could not assign department', message: errMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl animate-fade-in">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-royal-dark">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-royal">{report.id}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{report.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {formatDate(report.createdAt)}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {report.locationName}</span>
            {citizen && <span>Reported by {citizen.name}{citizen.email ? ` · ${citizen.email}` : ''}</span>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PriorityBadge priority={report.priority} />
          <StatusBadge status={report.status} />
        </div>
      </div>

      {/* Actions */}
      <Card className="mt-6 p-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => { setNextStatus(report.status); setModal('status'); }}>
            Change status
          </Button>
          <Button size="sm" onClick={() => setModal('resolve')}>
            <BadgeCheck className="h-4 w-4" /> Mark resolved
          </Button>
          <Button size="sm" variant="secondary" onClick={() => { setDepartmentId(report.assignedDepartmentId ?? ''); setModal('assign'); }}>
            <Building2 className="h-4 w-4" /> Assign department
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setModal('note')}>
            <MessageSquare className="h-4 w-4" /> Add note
          </Button>
          <Button size="sm" variant="danger" onClick={() => setModal('reject')}>
            <XCircle className="h-4 w-4" /> Reject
          </Button>
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card className="overflow-hidden">
            {report.imageUrls[0] ? (
              <img src={report.imageUrls[0]} alt={`Photo of ${report.title}`} className="h-72 w-full object-cover" />
            ) : (
              <div className="flex h-48 items-center justify-center bg-slate-100 text-slate-300"><Upload className="h-10 w-10" /></div>
            )}
            <div className="p-6">
              <h2 className="text-base font-semibold text-navy-900">Citizen report</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{report.description}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-400">Category</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Subcategory</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.subcategory || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Coordinates</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Department</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{assignedDepartmentName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Citizen</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{citizen?.name ?? 'Unknown'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Email</dt>
                  <dd className="mt-0.5 truncate font-medium text-navy-900">{citizen?.email ?? '—'}</dd>
                </div>
              </dl>
              {report.adminNotes && (
                <div className="mt-5 rounded-xl bg-off-white px-4 py-3.5 ring-1 ring-inset ring-slate-200">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Administrative note</p>
                  <p className="mt-1.5 text-sm text-slate-700">{report.adminNotes}</p>
                </div>
              )}
            </div>
          </Card>

          {report.resolutionEvidence && (
            <Card className="overflow-hidden border-emerald-200">
              <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-6 py-4">
                <BadgeCheck className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-semibold text-emerald-900">Resolution evidence</h2>
              </div>
              {report.resolutionEvidence.imageUrl && (
                <img src={report.resolutionEvidence.imageUrl} alt="Resolution evidence" className="h-56 w-full object-cover" />
              )}
              <div className="p-6">
                <p className="text-sm leading-relaxed text-slate-600">{report.resolutionEvidence.note}</p>
                <p className="mt-3 text-xs font-medium text-slate-400">Resolved {formatDateTime(report.resolutionEvidence.resolvedAt)}</p>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <Sparkles className="h-4 w-4 text-royal" /> AI analysis
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{report.aiSummary || 'No AI summary was recorded for this report.'}</p>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-off-white px-4 py-3">
              <span className="text-sm font-medium text-slate-600">AI confidence</span>
              <span className="text-sm font-bold text-royal">{report.aiConfidence}%</span>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold text-navy-900">Status history</h2>
            {report.statusHistory.length ? (
              <div className="mt-5"><ReportTimeline report={report} /></div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No history has been recorded yet.</p>
            )}
          </Card>
        </div>
      </div>

      {/* Modals */}
      <Modal open={modal === 'status'} onClose={() => setModal(null)} title="Change status">
        <div className="space-y-4">
          <Field label="New status">
            <Select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as ReportStatus)}>
              <option value="" disabled>Choose status</option>
              {REPORT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </Select>
          </Field>
          <Field label="History note" hint="Shown to the citizen in the status timeline.">
            <Textarea value={statusNote} onChange={(e) => setStatusNote(e.target.value)} placeholder="e.g. Crew scheduled for Tuesday morning." />
          </Field>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button onClick={saveStatus} disabled={!nextStatus} loading={saving}><Save className="h-4 w-4" /> Update status</Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'resolve'} onClose={() => setModal(null)} title="Resolve report">
        <div className="space-y-4">
          <Field label="Resolution note">
            <Textarea value={resolveNote} onChange={(e) => setResolveNote(e.target.value)} placeholder="What was done to fix this issue?" />
          </Field>
          <Field label="Resolution photograph" hint="Optional evidence shown to the citizen.">
            {resolveImage ? (
              <div className="relative">
                <img src={resolveImage} alt="Resolution preview" className="h-40 w-full rounded-xl object-cover" />
                <button
                  onClick={() => { setResolveImage(null); setResolveFile(null); }}
                  className="absolute right-2 top-2 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-rose-600"
                >
                  Remove
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 px-6 py-8 text-center transition-colors hover:border-royal hover:bg-royal/5">
                <Upload className="h-6 w-6 text-royal" />
                <span className="mt-2 text-sm font-semibold text-navy-900">Upload evidence photo</span>
                <span className="mt-0.5 text-xs text-slate-400">JPG, PNG or WebP</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setResolveFile(f);
                      setResolveImage(URL.createObjectURL(f));
                    }
                  }}
                />
              </label>
            )}
          </Field>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button onClick={saveResolve} loading={saving}><BadgeCheck className="h-4 w-4" /> Mark as resolved</Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'reject'} onClose={() => setModal(null)} title="Reject report">
        <div className="space-y-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            Rejection is visible to the citizen together with your reason.
          </div>
          <Field label="Rejection reason">
            <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Explain why this report is being rejected." />
          </Field>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={saveReject} disabled={!rejectReason.trim()} loading={saving}>
              <XCircle className="h-4 w-4" /> Reject report
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'note'} onClose={() => setModal(null)} title="Add note">
        <div className="space-y-4">
          <Field label="Administrative note" hint="Internal context, visible in the report file and history.">
            <Textarea value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="e.g. Contractor confirmed for site visit." />
          </Field>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button onClick={saveNote} disabled={!adminNote.trim()} loading={saving}><Save className="h-4 w-4" /> Save note</Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'assign'} onClose={() => setModal(null)} title="Assign department">
        <div className="space-y-4">
          <Field label="Department">
            <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
              <option value="" disabled>Choose department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </Field>
          <Field label="Adjust priority" hint="Optional — update the priority alongside the assignment.">
            <Select value={nextPriority} onChange={(e) => setNextPriority(e.target.value as ReportPriority)}>
              <option value="">Keep current priority</option>
              {REPORT_PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
            </Select>
          </Field>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button onClick={saveAssign} disabled={!departmentId} loading={saving}><Building2 className="h-4 w-4" /> Assign</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
