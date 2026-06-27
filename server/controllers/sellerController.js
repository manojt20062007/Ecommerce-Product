const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Payout = require('../models/Payout');
const ChatMessage = require('../models/ChatMessage');
const Coupon = require('../models/Coupon');

exports.getSellerProfile = async (req, res, next) => {
  try {
    const seller = await User.findById(req.user.id).select('-password');
    res.json({ success: true, data: seller });
  } catch (err) {
    next(err);
  }
};

exports.updateSellerProfile = async (req, res, next) => {
  try {
    const { storeName, storeDescription, storeLogo, storeBanner } = req.body;
    const seller = await User.findByIdAndUpdate(
      req.user.id,
      { storeName, storeDescription, storeLogo, storeBanner },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ success: true, data: seller });
  } catch (err) {
    next(err);
  }
};

exports.getSellerProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ seller: req.user.id }).sort('-createdAt');
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => ({
        publicId: file.filename,
        url: `/uploads/${file.filename}`
      }));
    } else if (req.body.imageUrl) {
      // Fallback for old tests or URL submissions
      images = [{ publicId: `custom/${Date.now()}`, url: req.body.imageUrl }];
    }

    const productData = { ...req.body, seller: req.user.id, images };
    
    // Parse JSON strings if FormData sent them
    if (typeof productData.tags === 'string') productData.tags = JSON.parse(productData.tags || '[]');
    if (typeof productData.colors === 'string') productData.colors = JSON.parse(productData.colors || '[]');
    if (typeof productData.sizes === 'string') productData.sizes = JSON.parse(productData.sizes || '[]');

    const product = await Product.create(productData);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    
    if (req.files && req.files.length > 0) {
      updateData.images = req.files.map(file => ({
        publicId: file.filename,
        url: `/uploads/${file.filename}`
      }));
    } else if (req.body.imageUrl) {
       updateData.images = [{ publicId: `custom/${Date.now()}`, url: req.body.imageUrl }];
    }

    // Parse JSON strings if FormData sent them
    if (typeof updateData.tags === 'string') updateData.tags = JSON.parse(updateData.tags || '[]');
    if (typeof updateData.colors === 'string') updateData.colors = JSON.parse(updateData.colors || '[]');
    if (typeof updateData.sizes === 'string') updateData.sizes = JSON.parse(updateData.sizes || '[]');

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, seller: req.user.id },
      updateData,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found or unauthorized' });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, seller: req.user.id });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found or unauthorized' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getSellerOrders = async (req, res, next) => {
  try {
    // Find orders that contain at least one item from this seller
    const orders = await Order.find({ 'items.seller': req.user.id })
      .populate('user', 'name email')
      .sort('-createdAt');

    // Filter items inside the orders to only show the seller's items
    const filteredOrders = orders.map(order => {
      const orderObj = order.toObject();
      orderObj.items = orderObj.items.filter(item => item.seller.toString() === req.user.id.toString());
      // Optionally calculate subtotal for the seller
      orderObj.sellerSubtotal = orderObj.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      return orderObj;
    });

    res.json({ success: true, data: filteredOrders });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderItemStatus = async (req, res, next) => {
  try {
    const { orderId, itemId } = req.params;
    const { itemStatus, trackingNumber, courierService } = req.body;

    const order = await Order.findOne({ _id: orderId, 'items._id': itemId, 'items.seller': req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order or item not found, or unauthorized' });
    }

    const itemIndex = order.items.findIndex(item => item._id.toString() === itemId);
    if (itemIndex > -1) {
      if (itemStatus) {
        const currentStatus = order.items[itemIndex].itemStatus || 'ordered';
        
        if (['cancelled', 'returned'].includes(currentStatus)) {
          return res.status(400).json({ success: false, message: `Cannot update a ${currentStatus} item.` });
        }
        if (currentStatus === 'delivered') {
          return res.status(400).json({ success: false, message: `Cannot update a delivered item.` });
        }
        if (currentStatus === 'return_requested' && itemStatus !== 'returned') {
          return res.status(400).json({ success: false, message: `A return_requested item can only be updated to returned.` });
        }
        if (itemStatus === 'cancelled' && ['shipped', 'delivered', 'return_requested'].includes(currentStatus)) {
          return res.status(400).json({ success: false, message: `Cannot cancel an item that is already ${currentStatus}.` });
        }
        
        // Restore stock if seller cancels the item or approves return
        if (itemStatus === 'cancelled' || itemStatus === 'returned') {
          await Product.findByIdAndUpdate(order.items[itemIndex].product, {
            $inc: { stock: order.items[itemIndex].quantity }
          });
        }
        
        order.items[itemIndex].itemStatus = itemStatus;
      }
      if (trackingNumber) order.items[itemIndex].trackingNumber = trackingNumber;
      if (courierService) order.items[itemIndex].courierService = courierService;
      
      // Recalculate top-level order status
      const allStatuses = order.items.map(i => i.itemStatus || 'ordered');
      if (allStatuses.every(s => s === 'cancelled')) {
        order.orderStatus = 'cancelled';
      } else if (allStatuses.every(s => s === 'returned')) {
        order.orderStatus = 'returned';
      } else if (allStatuses.every(s => ['return_requested', 'returned'].includes(s))) {
        order.orderStatus = 'return_requested';
      } else if (allStatuses.every(s => ['delivered', 'cancelled', 'returned', 'return_requested'].includes(s))) {
        order.orderStatus = 'delivered';
      } else if (allStatuses.every(s => ['shipped', 'delivered', 'cancelled', 'returned', 'return_requested'].includes(s))) {
        order.orderStatus = 'shipped';
      } else if (allStatuses.every(s => ['packed', 'shipped', 'delivered', 'cancelled', 'returned', 'return_requested'].includes(s))) {
        order.orderStatus = 'packed';
      } else {
        order.orderStatus = 'ordered';
      }

      await order.save();
    }

    res.json({ success: true, message: 'Item status updated', data: order });
  } catch (err) {
    next(err);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user.id });
    
    // Revenue over time (simple aggregation by date)
    const revenueByDate = {};
    let totalRevenue = 0;
    
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.seller.toString() === req.user.id && !['cancelled', 'returned'].includes(item.itemStatus)) {
          const dateStr = order.createdAt.toISOString().split('T')[0];
          const itemTotal = item.price * item.quantity;
          revenueByDate[dateStr] = (revenueByDate[dateStr] || 0) + itemTotal;
          totalRevenue += itemTotal;
        }
      });
    });

    const revenueChart = Object.keys(revenueByDate).sort().map(date => ({
      date,
      revenue: revenueByDate[date]
    }));

    const payouts = await Payout.find({ seller: req.user.id }).sort('-createdAt');

    res.json({
      success: true,
      data: {
        totalRevenue,
        revenueChart,
        payouts
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getActiveChats = async (req, res, next) => {
  try {
    const roomIds = await ChatMessage.distinct('roomId');
    res.json({ success: true, data: roomIds });
  } catch (err) {
    next(err);
  }
};

exports.getChatMessages = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const messages = await ChatMessage.find({ roomId }).sort('createdAt');
    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
};

exports.createSellerCoupon = async (req, res, next) => {
  try {
    const payload = { ...req.body, seller: req.user.id };
    const coupon = await Coupon.create(payload);
    res.status(201).json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
};

exports.getSellerCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({ seller: req.user.id }).sort('-createdAt');
    res.json({ success: true, data: coupons });
  } catch (err) {
    next(err);
  }
};

exports.deleteSellerCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findOneAndDelete({ _id: req.params.id, seller: req.user.id });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    res.json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
