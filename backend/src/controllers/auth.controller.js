const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/jwt');

const sanitizeUser = (user) => {
  const { password, ...safe } = user;
  return safe;
};

// POST /api/auth/register - public self-registration, always as TEAM_MEMBER
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: 'TEAM_MEMBER' },
  });

  const token = signToken({ sub: user.id, role: user.role });
  res.status(201).json({ success: true, data: { user: sanitizeUser(user), token } });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) throw new ApiError(401, 'Invalid credentials.');

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new ApiError(401, 'Invalid credentials.');

  const token = signToken({ sub: user.id, role: user.role });
  res.json({ success: true, data: { user: sanitizeUser(user), token } });
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw new ApiError(404, 'User not found.');
  res.json({ success: true, data: sanitizeUser(user) });
});

module.exports = { register, login, me };
