'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { useAuth, apiErrorMessage } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Project, Task, TaskStatus, User } from '@/lib/types';
import { ProjectStatusBadge, TaskStatusBadge, PriorityBadge } from '@/components/Badges';
import { Plus, X, UserPlus, Trash2, MessageSquare, ArrowLeft, Send } from 'lucide-react';

const TASK_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'TODO', label: 'To do' },
  { status: 'IN_PROGRESS', label: 'In progress' },
  { status: 'IN_REVIEW', label: 'In review' },
  { status: 'DONE', label: 'Done' },
];

function AddMemberModal({
  project,
  onClose,
  onAdded,
}: {
  project: Project;
  onClose: () => void;
  onAdded: () => void;
}) {
  const [candidates, setCandidates] = useState<User[]>([]);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/users', { params: { role: 'TEAM_MEMBER' } }).then((res) => {
      const existingIds = new Set(project.members.map((m) => m.userId));
      setCandidates(res.data.data.filter((u: User) => !existingIds.has(u.id)));
    });
  }, [project]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post(`/projects/${project.id}/members`, { userId: selected });
      onAdded();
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
          <h2 className="font-display text-lg font-semibold">Add team member</h2>
          <button onClick={onClose} className="text-[var(--ink-muted)] hover:text-[var(--ink)]">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <div className="rounded-lg bg-[var(--danger)]/10 text-[var(--danger)] text-sm px-3 py-2">{error}</div>}
          {candidates.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No available team members to add. All team member accounts are already on this project, or none exist yet.
            </p>
          ) : (
            <select
              required
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
            >
              <option value="">Select a team member…</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.email})
                </option>
              ))}
            </select>
          )}
          <button
            type="submit"
            disabled={submitting || candidates.length === 0}
            className="w-full rounded-lg bg-[var(--primary)] text-white text-sm font-medium py-2.5 hover:bg-[var(--primary-light)] transition-colors disabled:opacity-60"
          >
            {submitting ? 'Adding…' : 'Add to project'}
          </button>
        </form>
      </div>
    </div>
  );
}

function CreateTaskModal({
  project,
  onClose,
  onCreated,
}: {
  project: Project;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/tasks', {
        title,
        description: description || undefined,
        priority,
        projectId: project.id,
        assigneeId: assigneeId || undefined,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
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
      <div className="w-full max-w-md bg-[var(--surface)] rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold">New task</h2>
          <button onClick={onClose} className="text-[var(--ink-muted)] hover:text-[var(--ink)]">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <div className="rounded-lg bg-[var(--danger)]/10 text-[var(--danger)] text-sm px-3 py-2">{error}</div>}
          <div>
            <label className="block text-sm font-medium mb-1.5">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
              placeholder="Implement login page"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Due date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Assignee</label>
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
            >
              <option value="">Unassigned</option>
              {project.members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.user.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[var(--primary)] text-white text-sm font-medium py-2.5 hover:bg-[var(--primary-light)] transition-colors disabled:opacity-60"
          >
            {submitting ? 'Creating…' : 'Create task'}
          </button>
        </form>
      </div>
    </div>
  );
}

function TaskDetailModal({
  taskId,
  canManage,
  currentUserId,
  onClose,
  onChanged,
}: {
  taskId: string;
  canManage: boolean;
  currentUserId: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [task, setTask] = useState<Task | null>(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.get(`/tasks/${taskId}`).then((res) => setTask(res.data.data));
  }, [taskId]);

  useEffect(load, [load]);

  const canUpdateStatus = canManage || task?.assigneeId === currentUserId;

  const updateStatus = async (status: TaskStatus) => {
    setBusy(true);
    setError('');
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      load();
      onChanged();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteTask = async () => {
    if (!confirm('Delete this task? This cannot be undone.')) return;
    setBusy(true);
    try {
      await api.delete(`/tasks/${taskId}`);
      onChanged();
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
      setBusy(false);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setBusy(true);
    try {
      await api.post(`/tasks/${taskId}/comments`, { content: comment });
      setComment('');
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!task) {
    return (
      <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[var(--surface)] rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-3">
          <h2 className="font-display text-lg font-semibold pr-4">{task.title}</h2>
          <button onClick={onClose} className="text-[var(--ink-muted)] hover:text-[var(--ink)] shrink-0">
            <X size={18} />
          </button>
        </div>

        {error && <div className="rounded-lg bg-[var(--danger)]/10 text-[var(--danger)] text-sm px-3 py-2 mb-3">{error}</div>}

        <div className="flex flex-wrap gap-2 mb-4">
          <TaskStatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>

        {task.description && <p className="text-sm text-[var(--ink-muted)] mb-4">{task.description}</p>}

        <dl className="grid grid-cols-2 gap-3 text-sm mb-4">
          <div>
            <dt className="text-[var(--ink-muted)]">Assignee</dt>
            <dd className="font-medium">{task.assignee?.name || 'Unassigned'}</dd>
          </div>
          <div>
            <dt className="text-[var(--ink-muted)]">Due date</dt>
            <dd className="font-medium">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</dd>
          </div>
        </dl>

        {canUpdateStatus && (
          <div className="mb-5">
            <label className="block text-sm font-medium mb-1.5">Update status</label>
            <div className="flex flex-wrap gap-2">
              {TASK_COLUMNS.map((c) => (
                <button
                  key={c.status}
                  disabled={busy || task.status === c.status}
                  onClick={() => updateStatus(c.status)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                    task.status === c.status
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                      : 'border-[var(--border)] hover:border-[var(--primary)]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {canManage && (
          <button
            onClick={deleteTask}
            disabled={busy}
            className="flex items-center gap-1.5 text-sm text-[var(--danger)] font-medium mb-5 hover:underline"
          >
            <Trash2 size={14} /> Delete task
          </button>
        )}

        <div className="border-t border-[var(--border)] pt-4">
          <h3 className="flex items-center gap-1.5 text-sm font-medium mb-3">
            <MessageSquare size={15} /> Comments ({task.comments?.length ?? 0})
          </h3>
          <div className="space-y-3 max-h-48 overflow-y-auto mb-3">
            {task.comments?.length ? (
              task.comments.map((c) => (
                <div key={c.id} className="text-sm">
                  <span className="font-medium">{c.author.name}</span>{' '}
                  <span className="text-xs text-[var(--ink-muted)]">{new Date(c.createdAt).toLocaleString()}</span>
                  <p className="text-[var(--ink)] mt-0.5">{c.content}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--ink-muted)]">No comments yet.</p>
            )}
          </div>
          <form onSubmit={submitComment} className="flex gap-2">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment…"
              className="flex-1 rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[var(--primary)] text-white px-3 py-2 hover:bg-[var(--primary-light)] transition-colors disabled:opacity-60"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get(`/projects/${id}`)
      .then((res) => setProject(res.data.data))
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount pattern
  useEffect(load, [load]);

  const canManageProject =
    user?.role === 'ADMIN' || (user?.role === 'PROJECT_MANAGER' && project?.managerId === user.id);

  const removeMember = async (userId: string) => {
    if (!confirm('Remove this member from the project?')) return;
    await api.delete(`/projects/${id}/members/${userId}`);
    load();
  };

  return (
    <AppShell>
      <button
        onClick={() => router.push('/projects')}
        className="flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] mb-4"
      >
        <ArrowLeft size={15} /> Back to projects
      </button>

      {loading ? (
        <div className="h-32 flex items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]" />
        </div>
      ) : error ? (
        <div className="rounded-lg bg-[var(--danger)]/10 text-[var(--danger)] text-sm px-4 py-3">{error}</div>
      ) : project ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-1.5">
                <h1 className="font-display text-2xl font-semibold">{project.name}</h1>
                <ProjectStatusBadge status={project.status} />
              </div>
              {project.description && <p className="text-sm text-[var(--ink-muted)] max-w-xl">{project.description}</p>}
              <p className="text-xs text-[var(--ink-muted)] mt-2">Managed by {project.manager.name}</p>
            </div>
            {canManageProject && (
              <button
                onClick={() => setShowCreateTask(true)}
                className="flex items-center gap-2 rounded-lg bg-[var(--primary)] text-white text-sm font-medium px-4 py-2.5 hover:bg-[var(--primary-light)] transition-colors"
              >
                <Plus size={16} /> New task
              </button>
            )}
          </div>

          <div className="grid lg:grid-cols-[1fr_280px] gap-6">
            <div>
              <h2 className="font-display font-semibold mb-3">Tasks</h2>
              {project.tasks && project.tasks.length > 0 ? (
                <div className="space-y-2">
                  {project.tasks.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setActiveTaskId(t.id)}
                      className="w-full text-left bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 hover:border-[var(--primary)]/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-sm">{t.title}</p>
                          <p className="text-xs text-[var(--ink-muted)] mt-1">
                            {t.assignee ? `Assigned to ${t.assignee.name}` : 'Unassigned'}
                            {t.dueDate ? ` · Due ${new Date(t.dueDate).toLocaleDateString()}` : ''}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <TaskStatusBadge status={t.status} />
                          <PriorityBadge priority={t.priority} />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="border border-dashed border-[var(--border)] rounded-2xl p-10 text-center text-sm text-[var(--ink-muted)]">
                  No tasks yet.
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display font-semibold">Team ({project.members.length})</h2>
                {canManageProject && (
                  <button onClick={() => setShowAddMember(true)} className="text-[var(--primary)] hover:opacity-80">
                    <UserPlus size={18} />
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {project.members.map((m) => (
                  <div
                    key={m.id}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium">{m.user.name}</p>
                      <p className="text-xs text-[var(--ink-muted)]">{m.user.email}</p>
                    </div>
                    {canManageProject && (
                      <button onClick={() => removeMember(m.userId)} className="text-[var(--ink-muted)] hover:text-[var(--danger)]">
                        <X size={15} />
                      </button>
                    )}
                  </div>
                ))}
                {project.members.length === 0 && (
                  <p className="text-sm text-[var(--ink-muted)]">No members added yet.</p>
                )}
              </div>
            </div>
          </div>

          {showAddMember && (
            <AddMemberModal
              project={project}
              onClose={() => setShowAddMember(false)}
              onAdded={() => {
                setShowAddMember(false);
                load();
              }}
            />
          )}
          {showCreateTask && (
            <CreateTaskModal
              project={project}
              onClose={() => setShowCreateTask(false)}
              onCreated={() => {
                setShowCreateTask(false);
                load();
              }}
            />
          )}
          {activeTaskId && user && (
            <TaskDetailModal
              taskId={activeTaskId}
              canManage={!!canManageProject}
              currentUserId={user.id}
              onClose={() => setActiveTaskId(null)}
              onChanged={load}
            />
          )}
        </>
      ) : null}
    </AppShell>
  );
}
