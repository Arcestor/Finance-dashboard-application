const { validationResult } = require('express-validator');
const Record = require('../models/Record');

// Reuse this helper in every controller so validation errors
// return early with a clean 400 response.
const handleValidationErrors = (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      message: 'Validation failed',
      errors: errors.array(),
    });
    return true;
  }

  return false;
};

const createRecord = async (req, res) => {
  if (handleValidationErrors(req, res)) {
    return;
  }

  const { amount, type, category, date, notes } = req.body;

  try {
    const record = await Record.create({
      amount,
      type,
      category,
      date,
      notes,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      message: 'Record created successfully',
      record,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getRecords = async (req, res) => {
  if (handleValidationErrors(req, res)) {
    return;
  }

  try {
    // Only return records that are not soft-deleted.
    const filter = { isDeleted: false };

    if (req.query.type) {
      filter.type = req.query.type;
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.startDate || req.query.endDate) {
      filter.date = {};

      if (req.query.startDate) {
        filter.date.$gte = new Date(req.query.startDate);
      }

      if (req.query.endDate) {
        filter.date.$lte = new Date(req.query.endDate);
      }
    }

    const records = await Record.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      count: records.length,
      records,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getRecordById = async (req, res) => {
  if (handleValidationErrors(req, res)) {
    return;
  }

  try {
    const record = await Record.findOne({
      _id: req.params.id,
      isDeleted: false,
    }).populate('createdBy', 'name email role');

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    return res.status(200).json({ record });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateRecord = async (req, res) => {
  if (handleValidationErrors(req, res)) {
    return;
  }

  // Only allow these fields to be changed.
  const updates = {};
  const allowedFields = ['amount', 'type', 'category', 'date', 'notes'];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  try {
    const record = await Record.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      updates,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email role');

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    return res.status(200).json({
      message: 'Record updated successfully',
      record,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteRecord = async (req, res) => {
  if (handleValidationErrors(req, res)) {
    return;
  }

  try {
    const record = await Record.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    return res.status(200).json({
      message: 'Record deleted successfully',
      record,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  handleValidationErrors,
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
};
