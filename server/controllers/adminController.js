const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const KYC = require('../models/KYC');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalSellers = await User.countDocuments({ role: 'seller' });
    const totalProducts = await Product.countDocuments();

    // Aggregation for total revenue across all orders
    const revenueStats = await Order.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }
    ]);
    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

    res.json({
      success: true,
      data: {
        totalUsers,
        totalSellers,
        totalProducts,
        totalRevenue
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort('-createdAt');
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

exports.getAllSellers = async (req, res, next) => {
  try {
    const sellers = await User.find({ role: 'seller' }).select('-password').sort('-createdAt');
    res.json({ success: true, data: sellers });
  } catch (err) {
    next(err);
  }
};

exports.getKYCApplications = async (req, res, next) => {
  try {
    const kycs = await KYC.find({ status: 'pending' }).populate('user', 'name email').sort('-createdAt');
    res.json({ success: true, data: kycs });
  } catch (err) {
    next(err);
  }
};

exports.approveKYC = async (req, res, next) => {
  try {
    const kyc = await KYC.findById(req.params.id);
    if (!kyc) {
      return res.status(404).json({ success: false, message: 'KYC not found' });
    }

    kyc.status = 'approved';
    await kyc.save();

    const seller = await User.findByIdAndUpdate(
      kyc.user,
      { role: 'seller', isSellerActive: true },
      { new: true }
    ).select('-password');

    res.json({ success: true, data: seller });
  } catch (err) {
    next(err);
  }
};

exports.rejectKYC = async (req, res, next) => {
  try {
    const kyc = await KYC.findById(req.params.id);
    if (!kyc) {
      return res.status(404).json({ success: false, message: 'KYC not found' });
    }

    kyc.status = 'rejected';
    await kyc.save();

    res.json({ success: true, message: 'KYC rejected' });
  } catch (err) {
    next(err);
  }
};

exports.approveSeller = async (req, res, next) => {
  try {
    const seller = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'seller' },
      { isSellerActive: true },
      { new: true }
    ).select('-password');
    res.json({ success: true, data: seller });
  } catch (err) {
    next(err);
  }
};

exports.suspendSeller = async (req, res, next) => {
  try {
    const seller = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'seller' },
      { isSellerActive: false },
      { new: true }
    ).select('-password');
    res.json({ success: true, data: seller });
  } catch (err) {
    next(err);
  }
};

exports.getPendingProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ status: 'pending' }).populate('seller', 'name email storeName').sort('-createdAt');
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
};

exports.approveProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

exports.rejectProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { status: 'rejected' }, { new: true });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort('-createdAt');
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

const Review = require('../models/Review');

exports.getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name email')
      .populate('product', 'title')
      .sort('-createdAt');
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    // Also remove review from product's reviews array
    await Product.findByIdAndUpdate(review.product, { $pull: { reviews: review._id } });

    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
};

const DeliveryPartner = require('../models/DeliveryPartner');

exports.getDeliveryPartners = async (req, res, next) => {
  try {
    const partners = await DeliveryPartner.find().sort('-createdAt');
    res.json({ success: true, data: partners });
  } catch (err) {
    next(err);
  }
};

exports.createDeliveryPartner = async (req, res, next) => {
  try {
    const partner = await DeliveryPartner.create(req.body);
    res.status(201).json({ success: true, data: partner });
  } catch (err) {
    next(err);
  }
};

exports.deleteDeliveryPartner = async (req, res, next) => {
  try {
    const partner = await DeliveryPartner.findByIdAndDelete(req.params.id);
    if (!partner) return res.status(404).json({ success: false, message: 'Partner not found' });
    res.json({ success: true, message: 'Partner deleted' });
  } catch (err) {
    next(err);
  }
};



exports.getReturnRequests = async (req, res, next) => {
  try {
    // Find orders that have at least one item with return_requested
    const orders = await Order.find({ 'items.itemStatus': 'return_requested' })
      .populate('user', 'name email')
      .populate('items.product', 'title images')
      .sort('-createdAt');
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

exports.approveReturn = async (req, res, next) => {
  try {
    const { orderId, itemId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const item = order.items.id(itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    if (item.itemStatus !== 'return_requested') {
      return res.status(400).json({ success: false, message: 'Item is not requesting a return' });
    }

    item.itemStatus = 'returned';

    // Check if all items are returned
    const allReturned = order.items.every(i => i.itemStatus === 'returned' || i.itemStatus === 'cancelled');
    if (allReturned) {
      order.orderStatus = 'refunded';
      order.paymentStatus = 'refunded';
    }

    // In a real app, integrate Razorpay Refund API here for the item's price

    await order.save();
    res.json({ success: true, message: 'Return approved and refunded' });
  } catch (err) {
    next(err);
  }
};

exports.rejectReturn = async (req, res, next) => {
  try {
    const { orderId, itemId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const item = order.items.id(itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    // Revert to delivered
    item.itemStatus = 'delivered';
    await order.save();

    res.json({ success: true, message: 'Return rejected' });
  } catch (err) {
    next(err);
  }
};

const Coupon = require('../models/Coupon');

exports.getAdminCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({ seller: null }).sort('-createdAt');
    res.json({ success: true, data: coupons });
  } catch (err) {
    next(err);
  }
};

exports.createAdminCoupon = async (req, res, next) => {
  try {
    // Force seller to be null for global admin coupons
    const couponData = { ...req.body, seller: null };
    const coupon = await Coupon.create(couponData);
    res.status(201).json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
};

exports.deleteAdminCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findOneAndDelete({ _id: req.params.id, seller: null });
    if (!coupon) return res.status(404).json({ success: false, message: 'Global coupon not found' });
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) {
    next(err);
  }
};

const Banner = require('../models/Banner');

exports.getAdminBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find().sort('position -createdAt');
    res.json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
};

exports.createAdminBanner = async (req, res, next) => {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json({ success: true, data: banner });
  } catch (err) {
    next(err);
  }
};

exports.deleteAdminBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
    res.json({ success: true, message: 'Banner deleted' });
  } catch (err) {
    next(err);
  }
};

const Offer = require('../models/Offer');

exports.getAdminOffers = async (req, res, next) => {
  try {
    const offers = await Offer.find().sort('-createdAt');
    res.json({ success: true, data: offers });
  } catch (err) {
    next(err);
  }
};

exports.createAdminOffer = async (req, res, next) => {
  try {
    const offer = await Offer.create(req.body);
    res.status(201).json({ success: true, data: offer });
  } catch (err) {
    next(err);
  }
};

exports.deleteAdminOffer = async (req, res, next) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);
    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });
    res.json({ success: true, message: 'Offer deleted' });
  } catch (err) {
    next(err);
  }
};

const SystemSetting = require('../models/SystemSetting');

exports.getSettings = async (req, res, next) => {
  try {
    let settings = await SystemSetting.findOne();
    if (!settings) {
      settings = await SystemSetting.create({});
    }
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    let settings = await SystemSetting.findOne();
    if (!settings) {
      settings = await SystemSetting.create(req.body);
    } else {
      settings = await SystemSetting.findByIdAndUpdate(settings._id, req.body, { new: true });
    }
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

exports.getAdmins = async (req, res, next) => {
  try {
    const admins = await User.find({ role: 'admin' }).select('-password');
    res.json({ success: true, data: admins });
  } catch (err) {
    next(err);
  }
};

exports.promoteToAdmin = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.demoteAdmin = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: 'user' }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Admin not found' });
    res.json({ success: true, message: 'Admin demoted' });
  } catch (err) {
    next(err);
  }
};

const Notification = require('../models/Notification');

exports.broadcastNotification = async (req, res, next) => {
  try {
    const { title, message } = req.body;
    const users = await User.find().select('_id');

    // Create notifications in bulk
    const notifications = users.map(u => ({
      user: u._id,
      title,
      message,
      type: 'system'
    }));

    await Notification.insertMany(notifications);
    res.json({ success: true, message: `Broadcast sent to ${users.length} users` });
  } catch (err) {
    next(err);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    // Generate a basic 7-day revenue aggregation
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const revenueData = await Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo }, paymentStatus: 'Paid' } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: "$totalPrice" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, data: revenueData });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
};
