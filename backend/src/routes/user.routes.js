const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createUserSchema, updateUserSchema } = require('../schemas/user.schema');
const ctrl = require('../controllers/user.controller');

// All user-management routes are Admin-only
router.use(authenticate, authorize('ADMIN'));

router.get('/', ctrl.getUsers);
router.get('/:id', ctrl.getUserById);
router.post('/', validate(createUserSchema), ctrl.createUser);
router.patch('/:id', validate(updateUserSchema), ctrl.updateUser);
router.delete('/:id', ctrl.deleteUser);

module.exports = router;
