const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(6).max(100),
    // Role is optional on self-registration; defaults to TEAM_MEMBER.
    // Only an ADMIN can create ADMIN/PROJECT_MANAGER accounts via the users endpoint.
    role: z.enum(['TEAM_MEMBER']).optional(),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

module.exports = { registerSchema, loginSchema };
