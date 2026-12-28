import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, MailCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-off-white px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="flex justify-center"><Logo /></Link>
        <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
          {sent ? (
            <div className="text-center animate-fade-in">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                <MailCheck className="h-7 w-7" />
              </span>
              <h1 className="mt-5 text-xl font-bold text-navy-900">Check your inbox</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                If an account exists for <span className="font-semibold text-navy-900">{email}</span>,
                a password reset link is on its way. This demonstration environment does not send
                real email.
              </p>
              <Link to="/login" className="mt-6 inline-block">
                <Button variant="secondary">Back to sign in</Button>
              </Link>
            </div>
          ) : (
            <>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal/10 text-royal">
                <KeyRound className="h-6 w-6" />
              </span>
              <h1 className="mt-4 text-2xl font-bold tracking-tight text-navy-900">Reset your password</h1>
              <p className="mt-2 text-sm text-slate-600">
                Enter the email linked to your account and we will send reset instructions.
              </p>
              <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
                <Field label="Email" error={error}>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    error={error}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </Field>
                <Button type="submit" loading={loading} className="w-full" size="lg">
                  Send reset link
                </Button>
              </form>
              <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-royal-dark"
              >
                <ArrowLeft className="h-4 w-4" /> Back to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
