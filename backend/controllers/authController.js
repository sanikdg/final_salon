const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// @route   POST /api/auth/login
// @desc    Admin/Employee login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Please provide username and password' });
    }

    // Handle hardcoded credentials for demo
    if (username === 'admin' && password === 'admin123') {
      const token = generateToken('admin');
      return res.json({
        token,
        user: {
          id: 'admin',
          username: 'admin',
          role: 'admin'
        }
      });
    }

    if (username === 'employee' && password === 'employee123') {
      const token = generateToken('employee');
      return res.json({
        token,
        user: {
          id: 'employee',
          username: 'employee',
          role: 'employee'
        }
      });
    }

    // Check database for other users
    const admin = await Admin.findOne({ username });

    if (!admin) {
      console.log(`Login attempt failed: User with username "${username}" not found`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
      console.log(`Login attempt failed: Invalid password for username "${username}"`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(admin._id);

    res.json({
      token,
      user: {
        id: admin._id,
        username: admin.username,
        role: admin.role
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   POST /api/auth/register
// @desc    Register admin (optional, for initial setup)
// @access  Public
exports.register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Please provide username and password' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existingAdmin = await Admin.findOne({ username });

    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const admin = new Admin({ username, password });
    await admin.save();

    const token = generateToken(admin._id);

    res.status(201).json({
      token,
      admin: {
        id: admin._id,
        username: admin.username
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
