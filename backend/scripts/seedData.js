const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Service = require('../models/Service');
const Employee = require('../models/Employee');
const Admin = require('../models/Admin');

// Load environment variables
dotenv.config();

// Services data
const servicesData = [
  { name: 'Haircut', price: 300 },
  { name: 'Shaving', price: 80 },
  { name: 'Bleach', price: 150 },
  { name: 'Facial (Gold)', price: 0 }, // Variable price - will need to be configured
  { name: 'Facial (Diamond)', price: 0 }, // Variable price
  { name: 'Facial (Fruit)', price: 0 }, // Variable price
  { name: 'Hand Wax', price: 0 }, // Configurable price
  { name: 'Underarm Wax', price: 0 }, // Configurable price
  { name: 'Leg Wax', price: 0 }, // Configurable price
  { name: 'Eyebrows', price: 0 }, // Configurable price
  { name: 'Manicure', price: 0 }, // Configurable price
  { name: 'Pedicure', price: 0 }, // Configurable price
  { name: 'Head Massage', price: 0 }, // Configurable price
  { name: 'Hair Wash', price: 0 }, // Configurable price
  { name: 'Body Spa', price: 0 }, // Configurable price
  { name: 'Botox', price: 0 }, // Configurable price
  { name: 'Nanoplastia', price: 0 }, // Configurable price
  { name: 'Smoothening', price: 0 } // Configurable price
];

// Employees data
const employeesData = [
  // Mens Employees
  { name: 'Lalit Yadav', email: 'lalit.yadav@salon.com', phone: '9000000001', position: 'Mens Staff' },
  { name: 'Mobin', email: 'mobin@salon.com', phone: '9000000002', position: 'Mens Staff' },
  { name: 'Munasir', email: 'munasir@salon.com', phone: '9000000003', position: 'Mens Staff' },
  { name: 'Rizwan', email: 'rizwan@salon.com', phone: '9000000004', position: 'Mens Staff' },
  { name: 'GK', email: 'gk@salon.com', phone: '9000000005', position: 'Mens Staff' },
  { name: 'SG', email: 'sg@salon.com', phone: '9000000006', position: 'Mens Staff' },
  { name: 'AG', email: 'ag@salon.com', phone: '9000000007', position: 'Mens Staff' },
  { name: 'Ayan', email: 'ayan@salon.com', phone: '9000000008', position: 'Mens Staff' },
  { name: 'Amol', email: 'amol@salon.com', phone: '9000000009', position: 'Mens Staff' },
  { name: 'Roshan', email: 'roshan@salon.com', phone: '9000000010', position: 'Mens Staff' },
  { name: 'Mukesh', email: 'mukesh@salon.com', phone: '9000000011', position: 'Mens Staff' },
  { name: 'Kunal', email: 'kunal@salon.com', phone: '9000000012', position: 'Mens Staff' },
  { name: 'MD', email: 'md@salon.com', phone: '9000000013', position: 'Mens Staff' },
  
  // Ladies Employees
  { name: 'Nikita', email: 'nikita@salon.com', phone: '9000000014', position: 'Ladies Staff' },
  { name: 'Shalini', email: 'shalini@salon.com', phone: '9000000015', position: 'Ladies Staff' },
  { name: 'Sakshi', email: 'sakshi@salon.com', phone: '9000000016', position: 'Ladies Staff' },
  { name: 'Guddi', email: 'guddi@salon.com', phone: '9000000017', position: 'Ladies Staff' },
  { name: 'Dipika', email: 'dipika@salon.com', phone: '9000000018', position: 'Ladies Staff' },
  { name: 'Arohi', email: 'arohi@salon.com', phone: '9000000019', position: 'Ladies Staff' },
  { name: 'Sapna', email: 'sapna@salon.com', phone: '9000000020', position: 'Ladies Staff' },
  
  // Reception
  { name: 'Sohali', email: 'sohali@salon.com', phone: '9000000021', position: 'Reception' },
  { name: 'Gautami', email: 'gautami@salon.com', phone: '9000000022', position: 'Reception' },
  { name: 'Sakshi Reception', email: 'sakshi.reception@salon.com', phone: '9000000023', position: 'Reception' },
  
  // Cleaning Staff
  { name: 'Vaibhav', email: 'vaibhav@salon.com', phone: '9000000024', position: 'Cleaning Staff' },
  { name: 'Pooja Maushi', email: 'pooja.maushi@salon.com', phone: '9000000025', position: 'Cleaning Staff' }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/salon_management');
    console.log('✅ Connected to MongoDB');

    // Find or create an admin for createdBy field
    let admin = await Admin.findOne();
    if (!admin) {
      // Create a default admin for seeding if none exists
      admin = new Admin({
        username: 'seed_admin',
        password: 'temp_password' // Will be hashed by pre-save hook
      });
      await admin.save();
      console.log('✅ Created seed admin for service creation tracking');
    }

    // Clear existing data (optional - comment out if you want to keep existing data)
    // await Service.deleteMany({});
    // await Employee.deleteMany({});
    // console.log('✅ Cleared existing services and employees');

    // Seed Services
    console.log('\n📦 Seeding Services...');
    let servicesCreated = 0;
    let servicesSkipped = 0;

    for (const serviceData of servicesData) {
      const existingService = await Service.findOne({ name: serviceData.name });
      if (!existingService) {
        await Service.create({
          ...serviceData,
          createdBy: admin._id
        });
        servicesCreated++;
        console.log(`   ✓ Created: ${serviceData.name} - ₹${serviceData.price}`);
      } else {
        servicesSkipped++;
        console.log(`   ⊘ Skipped: ${serviceData.name} (already exists)`);
      }
    }

    console.log(`\n✅ Services: ${servicesCreated} created, ${servicesSkipped} skipped`);

    // Seed Employees
    console.log('\n👥 Seeding Employees...');
    let employeesCreated = 0;
    let employeesSkipped = 0;

    for (const employeeData of employeesData) {
      const existingEmployee = await Employee.findOne({ email: employeeData.email });
      if (!existingEmployee) {
        await Employee.create({
          ...employeeData,
          role: employeeData.position || 'Other', // Use position as role if role not specified
          createdBy: admin._id
        });
        employeesCreated++;
        console.log(`   ✓ Created: ${employeeData.name} (${employeeData.position})`);
      } else {
        employeesSkipped++;
        console.log(`   ⊘ Skipped: ${employeeData.name} (already exists)`);
      }
    }

    console.log(`\n✅ Employees: ${employeesCreated} created, ${employeesSkipped} skipped`);
    console.log('\n🎉 Database seeding completed successfully!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeding script
seedDatabase();
