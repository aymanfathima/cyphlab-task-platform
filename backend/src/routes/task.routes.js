const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createTaskSchema, updateTaskSchema, commentSchema } = require('../schemas/task.schema');
const ctrl = require('../controllers/task.controller');

router.use(authenticate);

router.get('/', ctrl.getTasks);
router.get('/:id', ctrl.getTaskById);
router.post('/', authorize('ADMIN', 'PROJECT_MANAGER'), validate(createTaskSchema), ctrl.createTask);
router.patch('/:id', validate(updateTaskSchema), ctrl.updateTask); // fine-grained checks happen in controller
router.delete('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), ctrl.deleteTask);
router.post('/:id/comments', validate(commentSchema), ctrl.addComment);

module.exports = router;
