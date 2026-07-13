import { ProjectStatus, Role, TaskPriority, TaskStatus } from '@/lib/types';

const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium';

const roleStyles: Record<Role, string> = {
  ADMIN: 'bg-[#2C4A52]/10 text-[#2C4A52]',
  PROJECT_MANAGER: 'bg-[#3D6FE0]/10 text-[#3D6FE0]',
  TEAM_MEMBER: 'bg-[#66707A]/10 text-[#66707A]',
};

const roleLabels: Record<Role, string> = {
  ADMIN: 'Administrator',
  PROJECT_MANAGER: 'Project Manager',
  TEAM_MEMBER: 'Team Member',
};

export function RoleBadge({ role }: { role: Role }) {
  return <span className={`${base} ${roleStyles[role]}`}>{roleLabels[role]}</span>;
}

const projectStatusStyles: Record<ProjectStatus, string> = {
  PLANNING: 'bg-[#66707A]/10 text-[#66707A]',
  ACTIVE: 'bg-[#3C8768]/10 text-[#3C8768]',
  ON_HOLD: 'bg-[#E8A33D]/15 text-[#a86e1a]',
  COMPLETED: 'bg-[#3D6FE0]/10 text-[#3D6FE0]',
  CANCELLED: 'bg-[#C4483C]/10 text-[#C4483C]',
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`${base} ${projectStatusStyles[status]}`}>{status.replace('_', ' ')}</span>;
}

const taskStatusStyles: Record<TaskStatus, string> = {
  TODO: 'bg-[#66707A]/10 text-[#66707A]',
  IN_PROGRESS: 'bg-[#3D6FE0]/10 text-[#3D6FE0]',
  IN_REVIEW: 'bg-[#E8A33D]/15 text-[#a86e1a]',
  DONE: 'bg-[#3C8768]/10 text-[#3C8768]',
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <span className={`${base} ${taskStatusStyles[status]}`}>{status.replace('_', ' ')}</span>;
}

const priorityStyles: Record<TaskPriority, string> = {
  LOW: 'bg-[#66707A]/10 text-[#66707A]',
  MEDIUM: 'bg-[#3D6FE0]/10 text-[#3D6FE0]',
  HIGH: 'bg-[#E8A33D]/15 text-[#a86e1a]',
  URGENT: 'bg-[#C4483C]/10 text-[#C4483C]',
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <span className={`${base} ${priorityStyles[priority]}`}>{priority}</span>;
}
