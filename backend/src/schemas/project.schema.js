const { z } = require('zod');

const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150),
    description: z.string().max(2000).optional(),
    status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).optional(),
    startDate: z.string().datetime().optional().or(z.string().optional()),
    endDate: z.string().datetime().optional().or(z.string().optional()),
    managerId: z.string().uuid().optional(),
  }),
});

const updateProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150).optional(),
    description: z.string().max(2000).optional(),
    status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    managerId: z.string().uuid().optional(),
  }),
});

const addMemberSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
  }),
});

module.exports = { createProjectSchema, updateProjectSchema, addMemberSchema };
