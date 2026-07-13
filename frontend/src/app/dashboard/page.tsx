'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { DashboardData } from '@/lib/types';
import { FolderKanban, ListTodo, CheckCircle2, Users, ArrowRight, LucideIcon } from 'lucide-react';

function StatCard({ label, value, icon: Icon }: { label: string; value: number | string; icon: LucideIcon }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 flex items-center justify-between">
      <div>
        <p className="text-sm text-[var(--ink-muted)]">{label}</p>
        <p className="font-display text-2xl font-semibold mt-1">{value}</p>
      </div>
      <div className="h-10 w-10 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
        <Icon size={20} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">
          Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''}
        </h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          {user?.role === 'ADMIN' && 'Here is what is happening across the whole platform.'}
          {user?.role === 'PROJECT_MANAGER' && 'Here is an overview of the projects you manage.'}
          {user?.role === 'TEAM_MEMBER' && 'Here is a summary of your assigned work.'}
        </p>
      </div>

      {loading ? (
        <div className="h-32 flex items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]" />
        </div>
      ) : (
        data && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard label="Projects" value={data.projectCount} icon={FolderKanban} />
              <StatCard label="Open tasks" value={data.tasksByStatus.TODO + data.tasksByStatus.IN_PROGRESS} icon={ListTodo} />
              <StatCard label="Completed tasks" value={data.tasksByStatus.DONE} icon={CheckCircle2} />
              {data.userCount !== undefined && <StatCard label="Users" value={data.userCount} icon={Users} />}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5">
                <h2 className="font-display font-semibold mb-4">Task breakdown</h2>
                <div className="space-y-3">
                  {(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] as const).map((status) => {
                    const count = data.tasksByStatus[status];
                    const pct = data.totalTasks ? Math.round((count / data.totalTasks) * 100) : 0;
                    return (
                      <div key={status}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-[var(--ink-muted)]">{status.replace('_', ' ')}</span>
                          <span className="font-medium">{count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden">
                          <div className="h-full bg-[var(--primary)] rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1 text-sm font-medium text-[var(--primary)] mt-5 hover:underline"
                >
                  View all projects <ArrowRight size={14} />
                </Link>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5">
                <h2 className="font-display font-semibold mb-4">Recent activity</h2>
                {data.recentActivity.length === 0 ? (
                  <p className="text-sm text-[var(--ink-muted)]">No activity yet. Create a project to get started.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.recentActivity.map((a) => (
                      <li key={a.id} className="text-sm">
                        <span className="font-medium">{a.user.name}</span>{' '}
                        <span className="text-[var(--ink-muted)]">
                          {a.action.replace(/_/g, ' ').toLowerCase()}
                          {a.project ? ` on ${a.project.name}` : ''}
                        </span>
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                          {new Date(a.createdAt).toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )
      )}
    </AppShell>
  );
}
