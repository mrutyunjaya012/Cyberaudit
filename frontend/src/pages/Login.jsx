import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Activity, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login() {
  const { user, loading, login, register } = useAuth();
  const [setupRequired, setSetupRequired] = useState(false);
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    let active = true;
    fetch('/api/auth/setup-status')
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to check account setup.');
        return response.json();
      })
      .then(({ setupRequired: isSetupRequired }) => {
        if (active) setSetupRequired(isSetupRequired);
      })
      .catch(() => {
        if (active) setError('Unable to reach the authentication service. Try again shortly.');
      })
      .finally(() => {
        if (active) setCheckingSetup(false);
      });
    return () => { active = false; };
  }, []);

  if (loading || checkingSetup) {
    return <div className="min-h-screen bg-slate-950" aria-label="Loading authentication" />;
  }
  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (setupRequired) await register(form);
      else await login({ email: form.email, password: form.password });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-slate-100">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-2xl shadow-black/30 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden flex-col justify-between border-r border-slate-800 bg-slate-950/60 p-12 lg:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-2.5">
              <ShieldCheck className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide text-white">CYBERAUDIT</p>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-500">ENTERPRISE SECURITY</p>
            </div>
          </div>
          <div className="max-w-md">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 text-xs font-medium text-emerald-300">
              <Activity className="h-3.5 w-3.5" />
              Security operations, in focus
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white">
              A clearer view of your security posture.
            </h1>
            <p className="mt-5 text-sm leading-7 text-slate-400">
              Sign in to manage enterprise audits, review risks, and track remediation from one secure workspace.
            </p>
          </div>
          <p className="text-xs text-slate-600">Protected access · Encrypted credentials · Session security</p>
        </section>

        <section className="p-7 sm:p-10 lg:p-12">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-2">
              <ShieldCheck className="h-5 w-5 text-blue-400" />
            </div>
            <span className="text-sm font-bold tracking-wide text-white">CYBERAUDIT</span>
          </div>

          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              {setupRequired ? 'Workspace setup' : 'Secure access'}
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {setupRequired ? 'Create administrator account' : 'Welcome back'}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {setupRequired
                ? 'Set up the initial account to secure this workspace.'
                : 'Enter your credentials to continue to the audit console.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {setupRequired && (
              <label className="block">
                <span className="mb-2 block text-xs font-semibold text-slate-300">Full name</span>
                <span className="relative block">
                  <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    autoComplete="name"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    name="name"
                    onChange={updateField}
                    placeholder="Your name"
                    required
                    value={form.name}
                  />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-xs font-semibold text-slate-300">Email address</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  name="email"
                  onChange={updateField}
                  placeholder="you@company.com"
                  required
                  type="email"
                  value={form.email}
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold text-slate-300">Password</span>
              <span className="relative block">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  autoComplete={setupRequired ? 'new-password' : 'current-password'}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-3 pl-10 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  minLength={8}
                  name="password"
                  onChange={updateField}
                  placeholder={setupRequired ? 'At least 8 characters' : 'Enter your password'}
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-300"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
              {setupRequired && <span className="mt-2 block text-[11px] text-slate-500">Use at least 8 characters (maximum 72 UTF-8 bytes).</span>}
            </label>

            {error && (
              <p aria-live="polite" className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={submitting}
              type="submit"
            >
              {submitting ? 'Please wait…' : setupRequired ? 'Create secure account' : 'Sign in'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {!setupRequired && (
            <p className="mt-6 text-center text-xs leading-5 text-slate-500">
              Need initial access? Contact your workspace administrator.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
