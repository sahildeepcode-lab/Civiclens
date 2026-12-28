import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';

export function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => {
    if (!password) return 0;
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  }, [password]);
  const strengthLabel = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['bg-slate-200', 'bg-rose-400', 'bg-amber-400', 'bg-sky-400', 'bg-emerald-500'][strength];

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.';
    if (password.length < 8) e.password = 'Use at least 8 characters.';
    if (confirm !== password) e.confirm = 'Passwords do not match.';
    if (!terms) e.terms = 'Please accept the terms to continue.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await signup(name, email, password);
      if (result.needsEmailConfirmation) {
        showToast({
          type: 'success',
          title: 'Account created',
          message: 'Check your inbox to confirm your email address, then sign in.',
        });
        navigate('/login');
        return;
      }
      showToast({
        type: 'success',
        title: 'Account created',
        message: 'Welcome to CivicLens — you can report your first issue right away.',
      });
      navigate('/dashboard');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create the account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-off-white px-4 py-10 sm:px-6">
      <div className="w-full max-w-md">
        <Link to="/" className="flex justify-center"><Logo /></Link>
        <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">Create your account</h1>
          <p className="mt-2 text-sm text-slate-600">
            Join CivicLens to report issues and follow them through to resolution.
          </p>

          {formError && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 animate-fade-in" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
            <Field label="Full name" error={errors.name}>
              <Input placeholder="Alex Morgan" value={name} error={errors.name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </Field>
            <Field label="Email" error={errors.email}>
              <Input type="email" placeholder="you@example.com" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </Field>
            <Field label="Password" error={errors.password} hint="At least 8 characters.">
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={password}
                  error={errors.password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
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
              {password && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className={`h-1 flex-1 rounded-full ${i < strength ? strengthColor : 'bg-slate-200'}`} />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Password strength: {strengthLabel}</p>
                </div>
              )}
            </Field>
            <Field label="Confirm password" error={errors.confirm}>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Repeat your password"
                value={confirm}
                error={errors.confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </Field>

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-royal focus:ring-royal"
                />
                I agree to the Terms of Service and Privacy Policy.
              </label>
              {errors.terms && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.terms}</p>}
            </div>

            <Button type="submit" loading={loading} className="w-full" size="lg">
              <UserPlus className="h-4 w-4" /> Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-royal hover:text-royal-dark">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
