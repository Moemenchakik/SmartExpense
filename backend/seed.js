const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Clear existing users
    await User.deleteMany({});

    // Create a Manager
    const manager = new User({
      name: 'Sarah Boss',
      email: 'manager@company.com',
      password: 'password123',
      role: 'Manager'
    });
    await manager.save();

    // Create an Employee linked to that Manager
    const employee = new User({
      name: 'John Doe',
      email: 'employee@company.com',
      password: 'password123',
      role: 'Employee',
      managerId: manager._id
    });
    await employee.save();

    console.log('Successfully seeded:');
    console.log('Manager: manager@company.com / password123');
    console.log('Employee: employee@company.com / password123');
    
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedUsers();
