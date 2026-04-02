const { validationResult } = require('express-validator');
const User = require('../models/User');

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

// Get all users for admin management.
const getUsers = async (req, res) => {
  if (handleValidationErrors(req, res)) {
    return;
  }

  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    return res.status(200).json({
      count: users.length,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

// Change a user's role. Only admin can do this.
const updateUserRole = async (req, res) => {
  if (handleValidationErrors(req, res)) {
    return;
  }

  const { role } = req.body;

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      message: 'User role updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

// Soft deactivate a user account by setting isActive to false.
const deactivateUser = async (req, res) => {
  if (handleValidationErrors(req, res)) {
    return;
  }

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(200).json({
        message: 'User is already deactivated',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
        },
      });
    }

    user.isActive = false;
    await user.save();

    return res.status(200).json({
      message: 'User deactivated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

module.exports = {
  getUsers,
  updateUserRole,
  deactivateUser,
};
