const { z } = require('zod');

const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(6).max(100),
    role: z.enum(['ADMIN', 'PROJECT_MANAGER', 'TEAM_MEMBER']),
  }),
});

const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    email: z.string().email().optional(),
    role: z.enum(['ADMIN', 'PROJECT_MANAGER', 'TEAM_MEMBER']).optional(),
    isActive: z.boolean().optional(),
  }),
});

module.exports = { createUserSchema, updateUserSchema };
