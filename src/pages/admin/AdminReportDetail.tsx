import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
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
import { useReports, useUsers } from '@/hooks/useReports';
import { reportStore } from '@/services/reportService';
import { notificationStore } from '@/services/notificationService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { ReportTimeline } from '@/components/reports/ReportTimeline';
import { EmptyState } from '@/components/ui/EmptyState';
import { DEPARTMENTS, PRIORITY_LABELS, STATUS_LABELS, formatDate, formatDateTime } from '@/utils/format';

export function AdminReportDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const reports = useReports();
  const users = useUsers();
  const report = useMemo(() => reports.find((r) => r.id === id), [reports, id]);

  const [modal, setModal] = useState<'status' | 'resolve' | 'reject' | 'note' | 'assign' | null>(null);
  const [nextStatus, setNextStatus] = useState<ReportStatus | ''>('');
  const [statusNote, setStatusNote] = useState('');
  const [resolveNote, setResolveNote] = useState('');
  const [resolveImage, setResolveImage] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [department, setDepartment] = useState('');
  const [nextPriority, setNextPriority] = useState<ReportPriority | ''>('');

  if (!user) return null;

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

  const saveStatus = () => {
    if (!nextStatus) return;
    reportStore.updateReport(report.id, { status: nextStatus }, user.name, statusNote.trim() || undefined);
    notificationStore.notifyStatusChange(report.id, nextStatus, user.name);
    showToast({ type: 'success', title: 'Status updated', message: `${report.id} is now ${STATUS_LABELS[nextStatus]}.` });
    setModal(null);
    setStatusNote('');
  };

  const saveResolve = () => {
    reportStore.updateReport(
      report.id,
      {
        status: 'resolved',
        resolutionEvidence: {
          imageUrl: resolveImage ?? undefined,
          note: resolveNote.trim() || 'Resolved by field team.',
          resolvedAt: new Date().toISOString(),
        },
      },
      user.name,
      resolveNote.trim() || 'Marked as resolved with evidence.'
    );
    notificationStore.notifyStatusChange(report.id, 'resolved', user.name);
    showToast({ type: 'success', title: 'Report resolved', message: `Evidence saved and the citizen was notified.` });
    setModal(null);
    setResolveNote('');
    setResolveImage(null);
  };

  const saveReject = () => {
    if (!rejectReason.trim()) return;
    reportStore.updateReport(report.id, { status: 'rejected' }, user.name, rejectReason.trim());
    notificationStore.notifyStatusChange(report.id, 'rejected', user.name);
    showToast({ type: 'warning', title: 'Report rejected', message: 'The citizen will see the reason in their report.' });
    setModal(null);
    setRejectReason('');
  };

  const saveNote = () => {
    if (!adminNote.trim()) return;
    reportStore.updateReport(report.id, { adminNotes: adminNote.trim() }, user.name);
    showToast({ type: 'success', title: 'Note saved' });
    setModal(null);
  };

  const saveAssign = () => {
    if (!department) return;
    reportStore.updateReport(
      report.id,
      { assignedDepartment: department, ...(nextPriority ? { priority: nextPriority } : {}) },
      user.name,
      `Assigned to ${department}${nextPriority ? ` and priority set to ${PRIORITY_LABELS[nextPriority]}` : ''}.`
    );
    notificationStore.notify({
      userId: report.userId,
      title: 'Report assigned',
      message: `${report.id} was assigned to ${department} by ${user.name}.`,
      type: 'assignment',
      reportId: report.id,
    });
    showToast({ type: 'success', title: 'Department assigned', message: department });
    setModal(null);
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
            {citizen && <span>Reported by {citizen.name}</span>}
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
          <Button size="sm" variant="secondary" onClick={() => setModal('assign')}>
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
                  <dd className="mt-0.5 font-medium text-navy-900">{report.subcategory}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Coordinates</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-400">Department</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{report.assignedDepartment ?? 'Unassigned'}</dd>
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
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{report.aiSummary}</p>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-off-white px-4 py-3">
              <span className="text-sm font-medium text-slate-600">AI confidence</span>
              <span className="text-sm font-bold text-royal">{report.aiConfidence}%</span>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold text-navy-900">Status history</h2>
            <div className="mt-5"><ReportTimeline report={report} /></div>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <Modal open={modal === 'status'} onClose={() => setModal(null)} title={`Change status — ${report.id}`}>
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
            <Button onClick={saveStatus} disabled={!nextStatus}><Save className="h-4 w-4" /> Update status</Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'resolve'} onClose={() => setModal(null)} title={`Resolve — ${report.id}`}>
        <div className="space-y-4">
          <Field label="Resolution note">
            <Textarea value={resolveNote} onChange={(e) => setResolveNote(e.target.value)} placeholder="What was done to fix this issue?" />
          </Field>
          <Field label="Resolution photograph" hint="Optional evidence shown to the citizen.">
            {resolveImage ? (
              <div className="relative">
                <img src={resolveImage} alt="Resolution preview" className="h-40 w-full rounded-xl object-cover" />
                <button onClick={() => setResolveImage(null)} className="absolute right-2 top-2 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-rose-600">Remove</button>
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
                    if (f) setResolveImage(URL.createObjectURL(f));
                  }}
                />
              </label>
            )}
          </Field>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button onClick={saveResolve}><BadgeCheck className="h-4 w-4" /> Mark as resolved</Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'reject'} onClose={() => setModal(null)} title={`Reject — ${report.id}`}>
        <div className="space-y-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            Rejection is visible to the citizen together with your reason.
          </div>
          <Field label="Rejection reason">
            <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Explain why this report is being rejected." />
          </Field>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={saveReject} disabled={!rejectReason.trim()}>
              <XCircle className="h-4 w-4" /> Reject report
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'note'} onClose={() => setModal(null)} title={`Add note — ${report.id}`}>
        <div className="space-y-4">
          <Field label="Administrative note" hint="Internal context, visible in the report file.">
            <Textarea value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="e.g. Contractor confirmed for site visit." />
          </Field>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button onClick={saveNote} disabled={!adminNote.trim()}><Save className="h-4 w-4" /> Save note</Button>
          </div>
        </div>
      </Modal>

      <Modal open={modal === 'assign'} onClose={() => setModal(null)} title={`Assign department — ${report.id}`}>
        <div className="space-y-4">
          <Field label="Department">
            <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="" disabled>Choose department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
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
            <Button onClick={saveAssign} disabled={!department}><Building2 className="h-4 w-4" /> Assign</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
