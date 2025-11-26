// controllers/user.controller.js
const bcrypt = require('bcryptjs');
const User = require('../models/User');

/**
 * GET /users
 */
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ email: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

/**
 * GET /users/:email
 */
exports.getUserByEmail = async (req, res) => {
  try {
    const email = req.params.email.toLowerCase();
    const user = await User.findOne({ email }).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
};

/**
 * POST /users
 */
exports.createUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      email: email.toLowerCase(),
      passwordHash,
    });

    const saved = await user.save();
    const safeUser = { _id: saved._id, username: saved.username, email: saved.email };

    res.status(201).json(safeUser);
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
};

/**
 * PUT /users/:email
 */
exports.updateUser = async (req, res) => {
  try {
    const emailParam = req.params.email.toLowerCase();
    const { username, password } = req.body;

    const user = await User.findOne({ email: emailParam });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (username) user.username = username;
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }
      user.passwordHash = await bcrypt.hash(password, 10);
    }

    const updated = await user.save();
    const safeUser = { _id: updated._id, username: updated.username, email: updated.email };

    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

/**
 * DELETE /users/:email
 */
exports.deleteUser = async (req, res) => {
  try {
    const emailParam = req.params.email.toLowerCase();
    const deleted = await User.findOneAndDelete({ email: emailParam });

    if (!deleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};
