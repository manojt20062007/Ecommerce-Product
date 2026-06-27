const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

async function seedUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // 1. Check or Create Admin
    const adminEmail = 'admin@fashionmart.com';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'Store Admin',
        email: adminEmail,
        password: 'password123',
        role: 'admin'
      });
      console.log('Admin created.');
    } else {
      admin.password = 'password123';
      admin.role = 'admin';
      await admin.save();
    }

    // 2. Check or Create Seller
    const sellerEmail = 'seller@fashionmart.com';
    let seller = await User.findOne({ email: sellerEmail });
    if (!seller) {
      seller = await User.create({
        name: 'John Seller',
        email: sellerEmail,
        password: 'password123',
        role: 'seller',
        isSellerActive: true,
        storeName: 'Johns Vintage Jackets'
      });
      console.log('Seller created.');
    } else {
      seller.password = 'password123';
      seller.role = 'seller';
      seller.isSellerActive = true;
      seller.storeName = 'Johns Vintage Jackets';
      await seller.save();
    }

    // 3. Check or Create User (Customer)
    const userEmail = 'user@fashionmart.com';
    let customer = await User.findOne({ email: userEmail });
    if (!customer) {
      customer = await User.create({
        name: 'Jane Customer',
        email: userEmail,
        password: 'password123',
        role: 'user'
      });
      console.log('User created.');
    } else {
      customer.password = 'password123';
      customer.role = 'user';
      await customer.save();
    }

    console.log('All test credentials successfully seeded.');
  } catch (err) {
    console.error('Failed to seed users', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedUsers();
