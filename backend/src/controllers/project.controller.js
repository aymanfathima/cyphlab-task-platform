const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { logActivity } = require('../utils/activity');

const projectInclude = {
  manager: { select: { id: true, name: true, email: true } },
  members: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
  _count: { select: { tasks: true } },
};

// Builds a Prisma `where` clause scoped to what the requesting role is allowed to see.
// ADMIN: all projects. PROJECT_MANAGER: projects they manage. TEAM_MEMBER: projects they belong to.
const scopedWhere = (user) => {
  if (user.role === 'ADMIN') return {};
  if (user.role === 'PROJECT_MANAGER') return { managerId: user.id };
  return { members: { some: { userId: user.id } } };
};

// GET /api/projects
const getProjects = asyncHandler(async (req, res) => {
  const projects = await prisma.project.findMany({
    where: scopedWhere(req.user),
    include: projectInclude,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: projects });
});

// GET /api/projects/:id
const getProjectById = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.id },
    include: {
      ...projectInclude,
      tasks: {
        include: { assignee: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
  if (!project) throw new ApiError(404, 'Project not found.');

  // Access check for non-admins
  if (req.user.role === 'PROJECT_MANAGER' && project.managerId !== req.user.id) {
    throw new ApiError(403, 'You do not manage this project.');
  }
  if (req.user.role === 'TEAM_MEMBER') {
    const isMember = project.members.some((m) => m.userId === req.user.id);
    if (!isMember) throw new ApiError(403, 'You are not a member of this project.');
  }

  res.json({ success: true, data: project });
});

// POST /api/projects - Admin or Project Manager
const createProject = asyncHandler(async (req, res) => {
  const { name, description, status, startDate, endDate, managerId } = req.body;

  // A Project Manager can only create projects managed by themselves.
  // An Admin may assign any Project Manager (defaults to self if omitted and admin has PM-like need).
  let finalManagerId = req.user.role === 'PROJECT_MANAGER' ? req.user.id : managerId;
  if (!finalManagerId) throw new ApiError(400, 'managerId is required when created by an Admin.');

  const manager = await prisma.user.findUnique({ where: { id: finalManagerId } });
  if (!manager || manager.role !== 'PROJECT_MANAGER') {
    throw new ApiError(400, 'managerId must reference a user with the PROJECT_MANAGER role.');
  }

  const project = await prisma.project.create({
    data: {
      name,
      description,
      status: status || 'PLANNING',
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      managerId: finalManagerId,
    },
    include: projectInclude,
  });

  await logActivity({ userId: req.user.id, projectId: project.id, action: 'PROJECT_CREATED', details: project.name });
  res.status(201).json({ success: true, data: project });
});

// PATCH /api/projects/:id - Admin, or the managing Project Manager
const updateProject = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) throw new ApiError(404, 'Project not found.');

  if (req.user.role === 'PROJECT_MANAGER' && project.managerId !== req.user.id) {
    throw new ApiError(403, 'You do not manage this project.');
  }

  const data = { ...req.body };
  if (data.startDate) data.startDate = new Date(data.startDate);
  if (data.endDate) data.endDate = new Date(data.endDate);
  // Only Admins may reassign the manager of a project
  if (data.managerId && req.user.role !== 'ADMIN') delete data.managerId;

  const updated = await prisma.project.update({ where: { id: req.params.id }, data, include: projectInclude });
  await logActivity({ userId: req.user.id, projectId: updated.id, action: 'PROJECT_UPDATED' });
  res.json({ success: true, data: updated });
});

// DELETE /api/projects/:id - Admin, or the managing Project Manager
const deleteProject = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) throw new ApiError(404, 'Project not found.');

  if (req.user.role === 'PROJECT_MANAGER' && project.managerId !== req.user.id) {
    throw new ApiError(403, 'You do not manage this project.');
  }

  await prisma.project.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Project deleted.' });
});

// POST /api/projects/:id/members - Admin or managing Project Manager assigns a Team Member
const addMember = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) throw new ApiError(404, 'Project not found.');
  if (req.user.role === 'PROJECT_MANAGER' && project.managerId !== req.user.id) {
    throw new ApiError(403, 'You do not manage this project.');
  }

  const { userId } = req.body;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, 'User not found.');

  const member = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId } },
    update: {},
    create: { projectId: project.id, userId },
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
  });

  await logActivity({ userId: req.user.id, projectId: project.id, action: 'MEMBER_ADDED', details: user.name });
  res.status(201).json({ success: true, data: member });
});

// DELETE /api/projects/:id/members/:userId
const removeMember = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) throw new ApiError(404, 'Project not found.');
  if (req.user.role === 'PROJECT_MANAGER' && project.managerId !== req.user.id) {
    throw new ApiError(403, 'You do not manage this project.');
  }

  await prisma.projectMember.delete({
    where: { projectId_userId: { projectId: project.id, userId: req.params.userId } },
  });
  await logActivity({ userId: req.user.id, projectId: project.id, action: 'MEMBER_REMOVED' });
  res.json({ success: true, message: 'Member removed from project.' });
});

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
