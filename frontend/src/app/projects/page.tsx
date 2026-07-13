'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { useAuth, apiErrorMessage } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Project, User } from '@/lib/types';
import { ProjectStatusBadge } from '@/components/Badges';
import { Plus, X, FolderKanban, Users as UsersIcon } from 'lucide-react';

function CreateProjectModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [managerId, setManagerId] = useState('');
  const [managers, setManagers] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      api.get('/users', { params: { role: 'PROJECT_MANAGER' } }).then((res) => setManagers(res.data.data));
    }
  }, [user]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/projects', {
        name,
        description: description || undefined,
        ...(user?.role === 'ADMIN' ? { managerId } : {}),
      });
      onCreated();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[var(--surface)] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold">New project</h2>
          <button onClick={onClose} className="text-[var(--ink-muted)] hover:text-[var(--ink)]">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <div className="rounded-lg bg-[var(--danger)]/10 text-[var(--danger)] text-sm px-3 py-2">{error}</div>}
          <div>
            <label className="block text-sm font-medium mb-1.5">Project name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
              placeholder="Website Revamp"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
              placeholder="What is this project about?"
            />
          </div>
          {user?.role === 'ADMIN' && (
            <div>
              <label className="block text-sm font-medium mb-1.5">Project manager</label>
              <select
                required
                value={managerId}
                onChange={(e) => setManagerId(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
              >
                <option value="">Select a project manager…</option>
                {managers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </select>
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[var(--primary)] text-white text-sm font-medium py-2.5 hover:bg-[var(--primary-light)] transition-colors disabled:opacity-60"
          >
            {submitting ? 'Creating…' : 'Create project'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/projects')
      .then((res) => setProjects(res.data.data))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount pattern
  useEffect(load, []);

  const canCreate = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';

  return (
    <AppShell>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold">Projects</h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            {user?.role === 'TEAM_MEMBER' ? 'Projects you are a member of.' : 'Projects you manage or oversee.'}
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-lg bg-[var(--primary)] text-white text-sm font-medium px-4 py-2.5 hover:bg-[var(--primary-light)] transition-colors"
          >
            <Plus size={16} /> New project
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-32 flex items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]" />
        </div>
      ) : projects.length === 0 ? (
        <div className="border border-dashed border-[var(--border)] rounded-2xl p-12 text-center">
          <FolderKanban className="mx-auto text-[var(--ink-muted)] mb-3" size={28} />
          <p className="font-medium">No projects yet</p>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            {canCreate ? 'Create your first project to start assigning tasks.' : 'You have not been added to a project yet.'}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 hover:border-[var(--primary)]/50 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-display font-semibold text-base leading-snug">{p.name}</h3>
                <ProjectStatusBadge status={p.status} />
              </div>
              {p.description && (
                <p className="text-sm text-[var(--ink-muted)] line-clamp-2 mb-4">{p.description}</p>
              )}
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] pt-3 border-t border-[var(--border)]">
                <span className="flex items-center gap-1">
                  <UsersIcon size={13} /> {p.members.length} member{p.members.length !== 1 ? 's' : ''}
                </span>
                <span>{p._count?.tasks ?? 0} task{p._count?.tasks !== 1 ? 's' : ''}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}
    </AppShell>
  );
}
