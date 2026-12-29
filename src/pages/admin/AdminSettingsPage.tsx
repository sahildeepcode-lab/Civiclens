import { useState } from 'react';
import {
  Building2,
  Database,
  Map,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Webhook,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { useDepartments } from '@/hooks/useReports';
import { adminReportService } from '@/services/adminReportService';
import type { Department } from '@/services/adminReportService';
import { reportStore } from '@/services/reportService';
import { cn } from '@/utils/cn';

const SETTINGS_KEY = 'civiclens.settings.v1';

interface Settings {
  cityName: string;
  autoAssign: boolean;
  notifyCitizens: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  cityName: 'CivicLens',
  autoAssign: true,
  notifyCitizens: true,
};

/** Read the saved preferences from this device, falling back to defaults. */
function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const errMessage = (err: unknown): string =>
  err instanceof Error ? err.message : 'Please try again.';

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [confirmReset, setConfirmReset] = useState(false);

  const { departments, loading: deptLoading, error: deptError, refresh: refreshDepartments } =
    useDepartments();
  const [deptModal, setDeptModal] = useState<
    { mode: 'create' } | { mode: 'edit'; department: Department } | null
  >(null);
  const [deptName, setDeptName] = useState('');
  const [deptDesc, setDeptDesc] = useState('');
  const [deptSaving, setDeptSaving] = useState(false);
  const [deptFormError, setDeptFormError] = useState<string | null>(null);
  const [deptDelete, setDeptDelete] = useState<Department | null>(null);
  const [deptDeleting, setDeptDeleting] = useState(false);

  const integrations = [
    {
      icon: Database,
      name: 'Supabase PostgreSQL',
      desc: 'Reports, users, departments and notifications persist to a real database.',
      status: 'Connected',
      ready: true,
    },
    {
      icon: Sparkles,
      name: 'Gemini AI analysis',
      desc: 'Image classification through a secure backend proxy.',
      status: 'Active',
      ready: true,
    },
    {
      icon: Map,
      name: 'OpenStreetMap',
      desc: 'Interactive maps rendered with Leaflet — no API key required.',
      status: 'Active',
      ready: true,
    },
    {
      icon: Webhook,
      name: 'n8n webhooks',
      desc: 'Trigger external workflows on report events.',
      status: 'Not configured',
      ready: false,
    },
  ];

  const save = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      showToast({
        type: 'success',
        title: 'Settings saved',
        message: 'Your preferences have been saved on this device.',
      });
    } catch {
      showToast({ type: 'error', title: 'Could not save settings', message: 'Please try again.' });
    }
  };

  const openCreateDepartment = () => {
    setDeptName('');
    setDeptDesc('');
    setDeptFormError(null);
    setDeptModal({ mode: 'create' });
  };

  const openEditDepartment = (department: Department) => {
    setDeptName(department.name);
    setDeptDesc(department.description ?? '');
    setDeptFormError(null);
    setDeptModal({ mode: 'edit', department });
  };

  const submitDepartment = async () => {
    const name = deptName.trim();
    if (!name) {
      setDeptFormError('A department name is required.');
      return;
    }
    setDeptSaving(true);
    setDeptFormError(null);
    try {
      const input = { name, description: deptDesc.trim() || null };
      if (deptModal?.mode === 'edit') {
        await adminReportService.updateDepartment(deptModal.department.id, input);
        showToast({ type: 'success', title: 'Department updated', message: name });
      } else {
        await adminReportService.createDepartment(input);
        showToast({ type: 'success', title: 'Department created', message: name });
      }
      setDeptModal(null);
      refreshDepartments();
    } catch (err) {
      setDeptFormError(errMessage(err));
    } finally {
      setDeptSaving(false);
    }
  };

  const confirmDeleteDepartment = async () => {
    if (!deptDelete) return;
    setDeptDeleting(true);
    try {
      await adminReportService.deleteDepartment(deptDelete.id);
      showToast({ type: 'success', title: 'Department removed', message: deptDelete.name });
      setDeptDelete(null);
      refreshDepartments();
    } catch (err) {
      showToast({ type: 'error', title: 'Could not remove department', message: errMessage(err) });
    } finally {
      setDeptDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Settings</h1>
        <p className="mt-1.5 text-slate-600">Platform preferences and integration readiness.</p>
      </div>

      <Card className="mt-8 p-6 sm:p-8">
        <h2 className="text-base font-semibold text-navy-900">General</h2>
        <div className="mt-5 space-y-5">
          <Field label="City / municipality name">
            <Input
              value={settings.cityName}
              onChange={(e) => setSettings((s) => ({ ...s, cityName: e.target.value }))}
            />
          </Field>

          {[
            {
              checked: settings.autoAssign,
              toggle: () => setSettings((s) => ({ ...s, autoAssign: !s.autoAssign })),
              title: 'Auto-assign new reports',
              desc: 'Automatically route AI-classified reports to the suggested department.',
            },
            {
              checked: settings.notifyCitizens,
              toggle: () => setSettings((s) => ({ ...s, notifyCitizens: !s.notifyCitizens })),
              title: 'Notify citizens on every status change',
              desc: 'Send a notification whenever a report they filed changes state.',
            },
          ].map((t) => (
            <label key={t.title} className="flex cursor-pointer items-start justify-between gap-4 rounded-xl bg-off-white px-4 py-3.5 ring-1 ring-inset ring-slate-200">
              <span>
                <span className="block text-sm font-semibold text-navy-900">{t.title}</span>
                <span className="mt-0.5 block text-sm text-slate-500">{t.desc}</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={t.checked}
                onClick={t.toggle}
                className={cn(
                  'relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors',
                  t.checked ? 'bg-royal' : 'bg-slate-300'
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
                    t.checked ? 'left-[1.375rem]' : 'left-0.5'
                  )}
                />
              </button>
            </label>
          ))}
        </div>
        <div className="mt-6 border-t border-slate-200 pt-5">
          <Button onClick={save}><Save className="h-4 w-4" /> Save preferences</Button>
        </div>
      </Card>

      <Card className="mt-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-navy-900">Departments</h2>
            <p className="mt-1 text-sm text-slate-500">
              Departments available for assigning reports. Changes are saved to the database.
            </p>
          </div>
          <Button size="sm" onClick={openCreateDepartment}>
            <Plus className="h-4 w-4" /> Add department
          </Button>
        </div>

        <div className="mt-5">
          {deptLoading ? (
            <SkeletonRows rows={3} />
          ) : deptError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5">
              <p className="text-sm text-rose-800">{deptError}</p>
              <Button variant="secondary" size="sm" onClick={refreshDepartments}>Try again</Button>
            </div>
          ) : departments.length ? (
            <ul className="space-y-3">
              {departments.map((d) => (
                <li key={d.id} className="flex items-start gap-4 rounded-xl border border-slate-200 px-4 py-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-royal">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy-900">{d.name}</p>
                    {d.description ? (
                      <p className="mt-0.5 text-sm text-slate-500">{d.description}</p>
                    ) : (
                      <p className="mt-0.5 text-sm italic text-slate-400">No description</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditDepartment(d)}
                      aria-label={`Edit ${d.name}`}
                      className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeptDelete(d)}
                      aria-label={`Delete ${d.name}`}
                      className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
              No departments yet. Add one to start routing reports.
            </p>
          )}
        </div>
      </Card>

      <Card className="mt-6 p-6 sm:p-8">
        <h2 className="text-base font-semibold text-navy-900">Integrations</h2>
        <p className="mt-1 text-sm text-slate-500">
          Live status of the services CivicLens connects to.
        </p>
        <ul className="mt-5 space-y-3">
          {integrations.map((i) => (
            <li key={i.name} className="flex items-start gap-4 rounded-xl border border-slate-200 px-4 py-4">
              <span className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                i.ready ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
              )}>
                <i.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy-900">{i.name}</p>
                <p className="mt-0.5 text-sm text-slate-500">{i.desc}</p>
              </div>
              <span className={cn(
                'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset',
                i.ready ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-slate-100 text-slate-500 ring-slate-200'
              )}>
                {i.status}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-6 border-rose-200 p-6 sm:p-8">
        <h2 className="text-base font-semibold text-rose-900">Demo data</h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Restore the original demonstration dataset. All local changes to reports and users are
          discarded.
        </p>
        <Button variant="danger" className="mt-5" onClick={() => setConfirmReset(true)}>
          <RotateCcw className="h-4 w-4" /> Reset demo data
        </Button>
      </Card>

      <Modal
        open={deptModal !== null}
        onClose={() => setDeptModal(null)}
        title={deptModal?.mode === 'edit' ? 'Edit department' : 'Add department'}
      >
        <div className="space-y-4">
          <Field label="Name" error={deptFormError ?? undefined}>
            <Input
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="e.g. Public Works"
              autoFocus
            />
          </Field>
          <Field label="Description" hint="Optional">
            <Textarea
              value={deptDesc}
              onChange={(e) => setDeptDesc(e.target.value)}
              placeholder="What this department is responsible for"
            />
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeptModal(null)}>Cancel</Button>
          <Button onClick={submitDepartment} loading={deptSaving}>
            {deptModal?.mode === 'edit' ? 'Save changes' : 'Create department'}
          </Button>
        </div>
      </Modal>

      <Modal open={deptDelete !== null} onClose={() => setDeptDelete(null)} title="Delete department?">
        <p className="text-sm leading-relaxed text-slate-600">
          <span className="font-semibold text-navy-900">{deptDelete?.name}</span> will be removed.
          Reports currently assigned to it will become unassigned. This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeptDelete(null)}>Cancel</Button>
          <Button variant="danger" onClick={confirmDeleteDepartment} loading={deptDeleting}>
            <Trash2 className="h-4 w-4" /> Delete department
          </Button>
        </div>
      </Modal>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?">
        <p className="text-sm leading-relaxed text-slate-600">
          This restores the original sample reports, users and notifications. Any reports submitted
          or changes made in this session are permanently removed. This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>Cancel</Button>
          <Button
            variant="danger"
            onClick={() => {
              reportStore.resetDemoData();
              try { localStorage.removeItem('civiclens.notifications.v1'); } catch { /* noop */ }
              setConfirmReset(false);
              showToast({ type: 'success', title: 'Demo data reset', message: 'The original sample dataset has been restored.' });
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset everything
          </Button>
        </div>
      </Modal>
    </div>
  );
}
