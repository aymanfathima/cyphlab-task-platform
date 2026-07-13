const { z } = require('zod');

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200),
    description: z.string().max(3000).optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    dueDate: z.string().optional(),
    assigneeId: z.string().uuid().optional().nullable(),
    projectId: z.string().uuid(),
  }),
});

const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200).optional(),
    description: z.string().max(3000).optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    dueDate: z.string().optional(),
    assigneeId: z.string().uuid().optional().nullable(),
  }),
});

const commentSchema = z.object({
  body: z.object({
    content: z.string().min(1).max(2000),
  }),
});

module.exports = { createTaskSchema, updateTaskSchema, commentSchema };
