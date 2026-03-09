const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// JWT Authentication Middleware - Production-ready with proper error handling
const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const token = authHeader.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Handle hardcoded users first
    if (decoded.id === 'admin') {
      req.user = { id: 'admin', username: 'admin', role: 'admin' };
      return next();
    }
    
    if (decoded.id === 'employee') {
      req.user = { id: 'employee', username: 'employee', role: 'employee' };
      return next();
    }
    
    // Find admin and exclude password from response
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    // Attach user to request object for use in controllers
    req.user = {
      id: admin._id,
      username: admin.username,
      role: admin.role
    };
    
    next();
  } catch (error) {
    // Handle different JWT errors
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = auth;
