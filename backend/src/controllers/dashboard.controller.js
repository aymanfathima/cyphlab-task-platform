const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/dashboard - role-aware summary stats + recent activity for the landing dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const { role, id } = req.user;

  let projectWhere = {};
  if (role === 'PROJECT_MANAGER') projectWhere = { managerId: id };
  if (role === 'TEAM_MEMBER') projectWhere = { members: { some: { userId: id } } };

  let taskWhere = {};
  if (role === 'PROJECT_MANAGER') taskWhere = { project: { managerId: id } };
  if (role === 'TEAM_MEMBER') taskWhere = { assigneeId: id };

  const [projectCount, taskCounts, userCount, recentActivity] = await Promise.all([
    prisma.project.count({ where: projectWhere }),
    prisma.task.groupBy({ by: ['status'], where: taskWhere, _count: true }),
    role === 'ADMIN' ? prisma.user.count() : Promise.resolve(null),
    prisma.activityLog.findMany({
      where:
        role === 'ADMIN'
          ? {}
          : role === 'PROJECT_MANAGER'
          ? { project: { managerId: id } }
          : { project: { members: { some: { userId: id } } } },
      include: { user: { select: { name: true } }, project: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);

  const tasksByStatus = { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
  taskCounts.forEach((t) => {
    tasksByStatus[t.status] = t._count;
  });

  res.json({
    success: true,
    data: {
      projectCount,
      tasksByStatus,
      totalTasks: Object.values(tasksByStatus).reduce((a, b) => a + b, 0),
      ...(userCount !== null ? { userCount } : {}),
      recentActivity,
    },
  });
});

module.exports = { getDashboard };
