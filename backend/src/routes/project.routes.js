const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createProjectSchema, updateProjectSchema, addMemberSchema } = require('../schemas/project.schema');
const ctrl = require('../controllers/project.controller');

router.use(authenticate);

router.get('/', ctrl.getProjects);
router.get('/:id', ctrl.getProjectById);
router.post('/', authorize('ADMIN', 'PROJECT_MANAGER'), validate(createProjectSchema), ctrl.createProject);
router.patch('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), validate(updateProjectSchema), ctrl.updateProject);
router.delete('/:id', authorize('ADMIN', 'PROJECT_MANAGER'), ctrl.deleteProject);

router.post('/:id/members', authorize('ADMIN', 'PROJECT_MANAGER'), validate(addMemberSchema), ctrl.addMember);
router.delete('/:id/members/:userId', authorize('ADMIN', 'PROJECT_MANAGER'), ctrl.removeMember);

module.exports = router;
