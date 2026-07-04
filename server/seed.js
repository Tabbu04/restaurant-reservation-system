require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Table = require('./models/Table');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected for seeding...');

    // Seed admin user (only if it doesn't already exist)
    const existingAdmin = await User.findOne({ email: 'admin@restaurant.com' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Admin',
        email: 'admin@restaurant.com',
        password: hashedPassword,
        role: 'admin',
      });
      console.log('Admin user created: admin@restaurant.com / admin123');
    } else {
      console.log('Admin already exists, skipping.');
    }

    // Seed tables (only if none exist yet)
    const tableCount = await Table.countDocuments();
    if (tableCount === 0) {
      await Table.insertMany([
        { tableNumber: 1, capacity: 2 },
        { tableNumber: 2, capacity: 2 },
        { tableNumber: 3, capacity: 4 },
        { tableNumber: 4, capacity: 4 },
        { tableNumber: 5, capacity: 6 },
        { tableNumber: 6, capacity: 8 },
      ]);
      console.log('6 tables seeded.');
    } else {
      console.log('Tables already exist, skipping.');
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seed();