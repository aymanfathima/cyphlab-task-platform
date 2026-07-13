export type Role = 'ADMIN' | 'PROJECT_MANAGER' | 'TEAM_MEMBER';
export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface ProjectMember {
  id: string;
  userId: string;
  projectId: string;
  addedAt: string;
  user: User;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  managerId: string;
  manager: { id: string; name: string; email: string };
  members: ProjectMember[];
  tasks?: Task[];
  _count?: { tasks: number };
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string };
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  projectId: string;
  project?: { id: string; name: string; managerId: string };
  assigneeId: string | null;
  assignee: { id: string; name: string; email: string } | null;
  creator: { id: string; name: string; email: string };
  comments?: Comment[];
}

export interface DashboardData {
  projectCount: number;
  tasksByStatus: Record<TaskStatus, number>;
  totalTasks: number;
  userCount?: number;
  recentActivity: {
    id: string;
    action: string;
    details: string | null;
    createdAt: string;
    user: { name: string };
    project: { name: string } | null;
  }[];
}
