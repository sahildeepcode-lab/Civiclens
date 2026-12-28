import { useState } from 'react';
import { Database, Map, RotateCcw, Save, Sparkles, Webhook } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';
import { reportStore } from '@/services/reportService';
import { hasMapboxToken } from '@/services/mapService';
import { cn } from '@/utils/cn';

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [cityName, setCityName] = useState('City of Riverton (demo)');
  const [autoAssign, setAutoAssign] = useState(true);
  const [notifyCitizens, setNotifyCitizens] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);

  const integrations = [
    {
      icon: Database,
      name: 'Supabase PostgreSQL',
      desc: 'Reports, users and notifications persist to a real database.',
      status: 'Planned — demo uses local storage',
      ready: false,
    },
    {
      icon: Sparkles,
      name: 'Gemini AI analysis',
      desc: 'Image classification through a secure backend proxy.',
      status: 'Simulated in this demo',
      ready: false,
    },
    {
      icon: Map,
      name: 'Mapbox GL JS',
      desc: 'Interactive maps driven by VITE_MAPBOX_ACCESS_TOKEN.',
      status: hasMapboxToken() ? 'Token detected' : 'Token not configured — demo map shown',
      ready: hasMapboxToken(),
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
    showToast({ type: 'success', title: 'Settings saved', message: 'Preferences stored for this demo session.' });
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
            <Input value={cityName} onChange={(e) => setCityName(e.target.value)} />
          </Field>

          {[
            {
              checked: autoAssign,
              set: setAutoAssign,
              title: 'Auto-assign new reports',
              desc: 'Automatically route AI-classified reports to the suggested department.',
            },
            {
              checked: notifyCitizens,
              set: setNotifyCitizens,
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
                onClick={() => t.set(!t.checked)}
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
        <h2 className="text-base font-semibold text-navy-900">Integrations</h2>
        <p className="mt-1 text-sm text-slate-500">
          Real external calls stay disabled until credentials are configured through a secure backend.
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
