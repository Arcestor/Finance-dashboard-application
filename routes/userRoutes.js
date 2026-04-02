const express = require('express');
const { body, param } = require('express-validator');
const {
  getUsers,
  updateUserRole,
  deactivateUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// All user-management routes require a logged-in admin.
router.use(protect);
router.use(roleMiddleware('admin'));

router.get('/', getUsers);

router.put(
  '/:id/role',
  [
    param('id').isMongoId().withMessage('Invalid user id'),
    body('role')
      .notEmpty()
      .withMessage('Role is required')
      .isIn(['viewer', 'analyst', 'admin'])
      .withMessage('Role must be viewer, analyst, or admin'),
  ],
  updateUserRole
);

router.put(
  '/:id/deactivate',
  [param('id').isMongoId().withMessage('Invalid user id')],
  deactivateUser
);

module.exports = router;
