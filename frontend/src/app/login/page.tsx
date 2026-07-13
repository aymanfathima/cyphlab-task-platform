'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth, apiErrorMessage } from '@/lib/auth-context';
import { Layers } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary)] text-white mb-3">
            <Layers size={22} />
          </div>
          <h1 className="font-display text-2xl font-semibold">Sign in to TaskFlow</h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">Project and Team Task Management Platform</p>
        </div>

        <form onSubmit={onSubmit} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-[var(--danger)]/10 text-[var(--danger)] text-sm px-3 py-2">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1.5" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
              placeholder="you@company.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[var(--primary)] text-white text-sm font-medium py-2.5 hover:bg-[var(--primary-light)] transition-colors disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--ink-muted)] mt-6">
          New here?{' '}
          <Link href="/register" className="text-[var(--primary)] font-medium hover:underline">
            Create a team member account
          </Link>
        </p>

        <div className="mt-8 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-4 text-xs text-[var(--ink-muted)]">
          <p className="font-medium text-[var(--ink)] mb-1">Demo accounts (after seeding)</p>
          <p>Admin: admin@cyphlab.dev</p>
          <p>Project Manager: pm@cyphlab.dev</p>
          <p>Team Member: member1@cyphlab.dev</p>
          <p className="mt-1">Password for all: Password123!</p>
        </div>
      </div>
    </div>
  );
}
