const prisma = require('../config/db');

// Best-effort activity logging; never throws so it can't break the main request flow.
async function logActivity({ userId, projectId = null, action, details = null }) {
  try {
    await prisma.activityLog.create({ data: { userId, projectId, action, details } });
  } catch (err) {
    console.error('Failed to write activity log:', err.message);
  }
}

module.exports = { logActivity };
