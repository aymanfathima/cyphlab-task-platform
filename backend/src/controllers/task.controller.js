const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { logActivity } = require('../utils/activity');

const taskInclude = {
  assignee: { select: { id: true, name: true, email: true } },
  creator: { select: { id: true, name: true, email: true } },
  project: { select: { id: true, name: true, managerId: true } },
};

// Confirms the requesting user can act on the given project (throws otherwise) and returns it.
async function assertProjectAccess(user, projectId, { requireManage = false } = {}) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: true },
  });
  if (!project) throw new ApiError(404, 'Project not found.');

  if (user.role === 'ADMIN') return project;

  if (user.role === 'PROJECT_MANAGER') {
    if (project.managerId !== user.id) throw new ApiError(403, 'You do not manage this project.');
    return project;
  }

  // TEAM_MEMBER
  const isMember = project.members.some((m) => m.userId === user.id);
  if (!isMember) throw new ApiError(403, 'You are not a member of this project.');
  if (requireManage) throw new ApiError(403, 'Team members cannot perform this action.');
  return project;
}

// GET /api/tasks?projectId=&status=&assigneeId=
const getTasks = asyncHandler(async (req, res) => {
  const { projectId, status, assigneeId } = req.query;

  let where = {};
  if (projectId) {
    await assertProjectAccess(req.user, projectId);
    where.projectId = projectId;
  } else if (req.user.role === 'PROJECT_MANAGER') {
    where.project = { managerId: req.user.id };
  } else if (req.user.role === 'TEAM_MEMBER') {
    where.assigneeId = req.user.id;
  }
  // ADMIN with no projectId sees all tasks

  if (status) where.status = status;
  if (assigneeId) where.assigneeId = assigneeId;

  const tasks = await prisma.task.findMany({ where, include: taskInclude, orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: tasks });
});

// GET /api/tasks/:id
const getTaskById = asyncHandler(async (req, res) => {
  const task = await prisma.task.findUnique({
    where: { id: req.params.id },
    include: { ...taskInclude, comments: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: 'asc' } } },
  });
  if (!task) throw new ApiError(404, 'Task not found.');
  await assertProjectAccess(req.user, task.projectId);
  res.json({ success: true, data: task });
});

// POST /api/tasks - Admin or the Project Manager who manages the project
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, assigneeId, projectId } = req.body;
  const project = await assertProjectAccess(req.user, projectId, { requireManage: true });

  if (assigneeId) {
    const isMember = project.members.some((m) => m.userId === assigneeId);
    if (!isMember) throw new ApiError(400, 'assigneeId must be a member of this project.');
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      dueDate: dueDate ? new Date(dueDate) : null,
      assigneeId: assigneeId || null,
      projectId,
      creatorId: req.user.id,
    },
    include: taskInclude,
  });

  await logActivity({ userId: req.user.id, projectId, action: 'TASK_CREATED', details: task.title });
  res.status(201).json({ success: true, data: task });
});

// PATCH /api/tasks/:id
// Admin/PM (who manages the project) can edit everything.
// Team Member (assignee) can only update status (progress) and add comments.
const updateTask = asyncHandler(async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) throw new ApiError(404, 'Task not found.');

  const project = await assertProjectAccess(req.user, task.projectId);

  let data = { ...req.body };

  if (req.user.role === 'TEAM_MEMBER') {
    if (task.assigneeId !== req.user.id) {
      throw new ApiError(403, 'You can only update tasks assigned to you.');
    }
    // Team members may only change status
    data = { status: req.body.status };
    if (!data.status) throw new ApiError(400, 'Team members may only update task status.');
  } else {
    if (data.dueDate) data.dueDate = new Date(data.dueDate);
    if (data.assigneeId) {
      const isMember = project.members.some((m) => m.userId === data.assigneeId);
      if (!isMember) throw new ApiError(400, 'assigneeId must be a member of this project.');
    }
  }

  const updated = await prisma.task.update({ where: { id: req.params.id }, data, include: taskInclude });
  await logActivity({ userId: req.user.id, projectId: task.projectId, action: 'TASK_UPDATED', details: `${task.title}: ${JSON.stringify(data)}` });
  res.json({ success: true, data: updated });
});

// DELETE /api/tasks/:id - Admin or managing Project Manager only
const deleteTask = asyncHandler(async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) throw new ApiError(404, 'Task not found.');
  await assertProjectAccess(req.user, task.projectId, { requireManage: true });

  await prisma.task.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Task deleted.' });
});

// POST /api/tasks/:id/comments - any project member (incl. PM/Admin) can comment
const addComment = asyncHandler(async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) throw new ApiError(404, 'Task not found.');
  await assertProjectAccess(req.user, task.projectId);

  const comment = await prisma.comment.create({
    data: { content: req.body.content, taskId: task.id, authorId: req.user.id },
    include: { author: { select: { id: true, name: true } } },
  });
  res.status(201).json({ success: true, data: comment });
});

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask, addComment };
