const express = require('express');
const { body, param, query } = require('express-validator');
const {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordController');
const { protect } = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Every record route requires a logged-in user.
router.use(protect);

// Create a record - admin only.
router.post(
  '/',
  roleMiddleware('admin'),
  [
    body('amount').notEmpty().withMessage('Amount is required').isNumeric().withMessage('Amount must be a number'),
    body('type')
      .notEmpty()
      .withMessage('Type is required')
      .isIn(['income', 'expense'])
      .withMessage('Type must be income or expense'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('date').notEmpty().withMessage('Date is required').isISO8601().withMessage('Date must be valid'),
    body('notes').optional().isString().withMessage('Notes must be text'),
  ],
  createRecord
);

// Get all records with optional filters.
router.get(
  '/',
  [
    query('type').optional().isIn(['income', 'expense']).withMessage('Invalid type filter'),
    query('category').optional().isString().withMessage('Category filter must be text'),
    query('startDate').optional().isISO8601().withMessage('startDate must be a valid date'),
    query('endDate').optional().isISO8601().withMessage('endDate must be a valid date'),
  ],
  getRecords
);

// Get one record by id.
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid record id')],
  getRecordById
);

// Update a record - admin only.
router.put(
  '/:id',
  roleMiddleware('admin'),
  [
    param('id').isMongoId().withMessage('Invalid record id'),
    body('amount').optional().isNumeric().withMessage('Amount must be numeric'),
    body('type')
      .optional()
      .isIn(['income', 'expense'])
      .withMessage('Type must be income or expense'),
    body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
    body('date').optional().isISO8601().withMessage('Date must be valid'),
    body('notes')
      .optional({ nullable: true })
      .isString()
      .withMessage('Notes must be text'),
  ],
  updateRecord
);

// Soft delete a record - admin only.
router.delete(
  '/:id',
  roleMiddleware('admin'),
  [param('id').isMongoId().withMessage('Invalid record id')],
  deleteRecord
);

module.exports = router;
