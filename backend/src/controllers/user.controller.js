const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const sanitizeUser = (user) => {
  const { password, ...safe } = user;
  return safe;
};

// GET /api/users - Admin only. Supports ?role= filter and ?search= by name/email.
const getUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const where = {
    ...(role ? { role } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const users = await prisma.user.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: users.map(sanitizeUser) });
});

// GET /api/users/:id
const getUserById = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new ApiError(404, 'User not found.');
  res.json({ success: true, data: sanitizeUser(user) });
});

// POST /api/users - Admin only. Create a user with any role.
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, 'A user with this email already exists.');

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, password: hashed, role } });
  res.status(201).json({ success: true, data: sanitizeUser(user) });
});

// PATCH /api/users/:id - Admin only. Update role, active status, name, email.
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) throw new ApiError(404, 'User not found.');

  // Prevent an admin from locking themselves out by demoting/deactivating their own last admin account
  if (target.role === 'ADMIN' && (req.body.role === undefined || req.body.role === 'ADMIN') === false) {
    const adminCount = await prisma.user.count({ where: { role: 'ADMIN', isActive: true } });
    if (adminCount <= 1) {
      throw new ApiError(400, 'Cannot demote the last remaining active administrator.');
    }
  }

  const user = await prisma.user.update({ where: { id }, data: req.body });
  res.json({ success: true, data: sanitizeUser(user) });
});

// DELETE /api/users/:id - Admin only.
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) throw new ApiError(404, 'User not found.');

  if (target.role === 'ADMIN') {
    const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
    if (adminCount <= 1) throw new ApiError(400, 'Cannot delete the last remaining administrator.');
  }

  await prisma.user.delete({ where: { id } });
  res.json({ success: true, message: 'User deleted.' });
});

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };
