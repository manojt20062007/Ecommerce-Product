require('dotenv').config();
const mongoose = require('mongoose');

const Address = require('./models/Address');
const Cart = require('./models/Cart');
const ChatMessage = require('./models/ChatMessage');
const Coupon = require('./models/Coupon');
const KYC = require('./models/KYC');
const Notification = require('./models/Notification');
const Order = require('./models/Order');
const Payout = require('./models/Payout');
const Product = require('./models/Product');
const Review = require('./models/Review');
const User = require('./models/User');
const Wishlist = require('./models/Wishlist');
const Category = require('./models/Category');
const Brand = require('./models/Brand');
const DeliveryPartner = require('./models/DeliveryPartner');
const Banner = require('./models/Banner');
const Offer = require('./models/Offer');

async function clearDB() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for cleanup...');

    // Delete everything in these collections
    await Address.deleteMany({});
    console.log('Address cleared');
    await Cart.deleteMany({});
    console.log('Cart cleared');
    await ChatMessage.deleteMany({});
    console.log('ChatMessage cleared');
    await Coupon.deleteMany({});
    console.log('Coupon cleared');
    await KYC.deleteMany({});
    console.log('KYC cleared');
    await Notification.deleteMany({});
    console.log('Notification cleared');
    await Order.deleteMany({});
    console.log('Order cleared');
    await Payout.deleteMany({});
    console.log('Payout cleared');
    await Product.deleteMany({});
    console.log('Product cleared');
    await Review.deleteMany({});
    console.log('Review cleared');
    await Wishlist.deleteMany({});
    console.log('Wishlist cleared');
    await Category.deleteMany({});
    console.log('Category cleared');
    await Brand.deleteMany({});
    console.log('Brand cleared');
    await DeliveryPartner.deleteMany({});
    console.log('DeliveryPartner cleared');
    await Banner.deleteMany({});
    console.log('Banner cleared');
    await Offer.deleteMany({});
    console.log('Offer cleared');

    // For users, delete everyone EXCEPT admin
    const deletedUsers = await User.deleteMany({ role: { $ne: 'admin' } });
    console.log(`Deleted ${deletedUsers.deletedCount} non-admin users/sellers`);

    console.log('Database cleanup completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error clearing database:', err);
    process.exit(1);
  }
}

clearDB();
