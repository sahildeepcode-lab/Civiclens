import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';
import { authService } from '@/services/authService';

export function LoginPage() {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from;

  const validate = () => {
    const e: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.';
    if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast({ type: 'success', title: `Welcome back, ${user.name.split(' ')[0]}` });
      navigate(user.role === 'authority' ? '/admin' : from || '/dashboard');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const demo = async (role: 'citizen' | 'authority') => {
    setFormError('');
    setDemoLoading(role);
    try {
      const user = await demoLogin(role);
      showToast({ type: 'success', title: `Signed in as demo ${role}`, message: user.email });
      navigate(role === 'authority' ? '/admin' : '/dashboard');
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-off-white">
      <div className="flex w-full flex-col px-4 py-8 sm:px-6 lg:px-8">
        <Link to="/" className="mx-auto w-full max-w-md lg:mx-0"><Logo /></Link>

        <div className="mx-auto mt-10 w-full max-w-md lg:mt-20">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
            <h1 className="text-2xl font-bold tracking-tight text-navy-900">Welcome back</h1>
            <p className="mt-2 text-sm text-slate-600">Sign in to report issues and track your reports.</p>

            {formError && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 animate-fade-in" role="alert">
                {formError}
              </div>
            )}

            <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
              <Field label="Email" error={errors.email}>
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  error={errors.email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field label="Password" error={errors.password}>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    error={errors.password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-navy-900"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </Field>

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-royal focus:ring-royal"
                  />
                  Remember me
                </label>
                <Link to="/forgot-password" className="text-sm font-semibold text-royal hover:text-royal-dark">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" loading={loading} className="w-full" size="lg">
                <LogIn className="h-4 w-4" /> Sign in
              </Button>
            </form>

            <div className="mt-6 border-t border-slate-200 pt-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <ShieldCheck className="h-4 w-4" /> Demo accounts — no password needed
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                This is a clearly labelled demonstration login with sample data, not a secure
                production authentication system. Production deployments replace it with a real
                identity provider.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {authService.demoAccounts.map((acc) => (
                  <button
                    key={acc.role}
                    onClick={() => demo(acc.role)}
                    disabled={demoLoading !== null}
                    className="rounded-xl border border-slate-200 bg-off-white px-4 py-3 text-left transition-all hover:border-royal hover:bg-white disabled:opacity-60"
                  >
                    <p className="text-sm font-semibold text-navy-900">
                      {demoLoading === acc.role ? 'Signing in…' : `${acc.label} demo`}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{acc.email}</p>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-600">
              New to CivicLens?{' '}
              <Link to="/signup" className="font-semibold text-royal hover:text-royal-dark">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
