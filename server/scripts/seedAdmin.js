const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@fashionmart.com' });
    if (existingAdmin) {
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
      }
      console.log('Admin user exists. Email: admin@fashionmart.com, Password: adminpassword');
    } else {
      await User.create({
        name: 'Store Admin',
        email: 'admin@fashionmart.com',
        password: 'adminpassword',
        role: 'admin'
      });
      console.log('Admin user created successfully! Email: admin@fashionmart.com, Password: adminpassword');
    }
  } catch (err) {
    console.error('Failed to seed admin', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedAdmin();
