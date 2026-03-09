const Admin = require('../models/Admin');

// Initialize default admin account if no admin exists
const initDefaultAdmin = async () => {
  try {
    // Check if admin with username 'admin' exists
    const existingAdmin = await Admin.findOne({ username: 'admin' });

    if (!existingAdmin) {
      // Check total admin count
      const adminCount = await Admin.countDocuments();

      if (adminCount === 0) {
        // Create default admin
        const defaultAdmin = new Admin({
          username: 'admin',
          password: 'admin123' // Will be automatically hashed by pre-save hook
        });

        await defaultAdmin.save();
        console.log('✅ Default admin created successfully');
        console.log('   Username: admin');
        console.log('   Password: admin123');
      } else {
        console.log('ℹ️  Admin account(s) exist, but default admin (username: admin) not found');
        console.log('   Please use existing admin credentials or create admin via /api/auth/register');
      }
    } else {
      console.log('ℹ️  Default admin already exists, skipping creation');
    }
  } catch (error) {
    console.error('❌ Error initializing default admin:', error.message);
    console.error('   Full error:', error);
    // Don't exit process - let server continue even if admin creation fails
  }
};

module.exports = initDefaultAdmin;
