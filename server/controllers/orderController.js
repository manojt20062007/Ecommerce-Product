const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Notification = require('../models/Notification');

exports.createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, billingAddress, paymentMethod } = req.body;

    if (!shippingAddress || !paymentMethod) {
      return res.status(400).json({ success: false, message: 'Shipping address and payment method are required' });
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    let itemsPrice = 0;
    const items = cart.items.map((item) => {
      const itemTotal = item.product.price * item.quantity;
      itemsPrice += itemTotal;
      return {
        product: item.product._id,
        name: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        image: item.product.images[0]?.url,
        seller: item.product.seller
      };
    });

    const shippingPrice = itemsPrice > 500 ? 0 : 50;
    const taxPrice = itemsPrice * 0.1;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    const order = await Order.create({
      user: req.user.id,
      items,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      paymentStatus: 'pending'
    });

    // Decrease stock for each product
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    if (paymentMethod === 'cod') {
      await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });
    }

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

exports.getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt');
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort('-createdAt').limit(100);
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user coupon');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Create Notification
    await Notification.create({
      user: order.user,
      title: 'Order Status Update',
      message: `Your order #${order._id.toString().slice(-8).toUpperCase()} is now ${orderStatus}.`,
      type: 'order_status',
      relatedData: { orderId: order._id, link: `/order-success/${order._id}` }
    });

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (!['ordered', 'packed'].includes(order.orderStatus)) {
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled' });
    }

    order.orderStatus = 'cancelled';
    order.items.forEach(item => {
      if (['ordered', 'packed'].includes(item.itemStatus)) {
        item.itemStatus = 'cancelled';
      }
    });
    order.cancelledAt = Date.now();
    await order.save();

    // Restore stock for all items
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      });
    }

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

exports.getOrdersByStatus = async (req, res, next) => {
  try {
    const orders = await Order.find({ orderStatus: req.params.status }).sort('-createdAt');
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

exports.returnOrderItem = async (req, res, next) => {
  try {
    const { id, itemId } = req.params;
    
    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const itemIndex = order.items.findIndex(item => item._id.toString() === itemId);
    if (itemIndex === -1) {
      return res.status(404).json({ success: false, message: 'Item not found in order' });
    }

    const currentItemStatus = order.items[itemIndex].itemStatus || 'ordered';
    if (currentItemStatus !== 'delivered') {
      return res.status(400).json({ success: false, message: `Only delivered items can be returned. This item is currently ${currentItemStatus}.` });
    }

    order.items[itemIndex].itemStatus = 'return_requested';

    // Recalculate top level order status if all items are return_requested or returned
    const allStatuses = order.items.map(i => i.itemStatus);
    if (allStatuses.every(s => s === 'return_requested' || s === 'returned')) {
      order.orderStatus = 'return_requested';
    }

    await order.save();

    res.json({ success: true, message: 'Item return initiated', data: order });
  } catch (err) {
    next(err);
  }
};

exports.requestRefund = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { refundReason } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (order.paymentMethod !== 'razorpay' || order.paymentStatus !== 'paid') {
      return res.status(400).json({ success: false, message: 'Only paid online orders are eligible for a refund.' });
    }

    if (order.refundRequested) {
      return res.status(400).json({ success: false, message: 'Refund has already been requested for this order.' });
    }

    order.refundRequested = true;
    if (refundReason) order.refundReason = refundReason;
    
    await order.save();

    res.json({ success: true, message: 'Refund request submitted successfully.', data: order });
  } catch (err) {
    next(err);
  }
};