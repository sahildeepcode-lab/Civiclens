import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Field, Input } from '@/components/ui/Input';
import { formatDate } from '@/utils/format';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) setName(user.name);
  }, [user]);

  if (!user) return null;

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }
    setSaving(true);
    try {
      await updateUser({ name: name.trim() });
      setSaved(true);
      showToast({ type: 'success', title: 'Profile updated' });
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('We could not save your changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl animate-fade-in">
      <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Profile</h1>
      <p className="mt-1.5 text-slate-600">Manage how you appear across CivicLens.</p>

      <Card className="mt-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar text={user.avatar} size="lg" />
          <div>
            <p className="text-lg font-bold text-navy-900">{user.name}</p>
            <p className="text-sm text-slate-500">Citizen account · joined {formatDate(user.createdAt)}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-5 border-t border-slate-200 pt-8">
          <Field label="Full name" error={error}>
            <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field label="Email" hint="Your email is linked to your account and cannot be changed in the demo.">
            <Input value={user.email} readOnly disabled className="bg-slate-50 text-slate-500" />
          </Field>

          <div className="flex items-center gap-3 rounded-xl bg-off-white px-4 py-3.5 ring-1 ring-inset ring-slate-200">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-500" />
            <p className="text-sm text-slate-600">
              Basic account settings. Privileged role changes are handled separately by platform administrators.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button type="submit" loading={saving}>
              {saved ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : <Save className="h-4 w-4" />}
              {saved ? 'Saved' : 'Save changes'}
            </Button>
            {saved && <span className="text-sm font-medium text-emerald-600">Your profile has been updated.</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
