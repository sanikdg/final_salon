const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');

// Load env vars
dotenv.config();

// Validate required environment variables
if (!process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET is not defined in environment variables');
  process.exit(1);
}

if (!process.env.MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is not defined in environment variables');
  process.exit(1);
}

// Connect to database and initialize default admin
const mongoose = require('mongoose');
const initDefaultAdmin = require('./config/initDefaultAdmin');

const app = express();

// Connect to database and initialize default admin, then start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Wait a moment to ensure connection is fully established
    await new Promise(resolve => setTimeout(resolve, 500));

    // Initialize default admin
    await initDefaultAdmin();

    // Start server after database is connected and admin is initialized
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error during server startup:', error);
    process.exit(1);
  }
};

startServer();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/employees', require('./routes/employeeRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/bills', require('./routes/billRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/packages', require('./routes/packageRoutes'));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Salon Management System API is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler - Production-ready
app.use((err, req, res, next) => {
  console.error('Error stack:', err.stack);

  // Don't leak error details in production
  const errorMessage = process.env.NODE_ENV === 'production'
    ? 'Something went wrong!'
    : err.message;

  res.status(err.status || 500).json({
    message: errorMessage,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

// Server starts in startServer() function after DB connection
