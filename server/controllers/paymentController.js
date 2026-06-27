const Order = require('../models/Order');
const Cart = require('../models/Cart');
const paymentService = require('../services/paymentService');
const config = require('../config/default');

exports.createPaymentOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (order.paymentMethod !== 'razorpay') {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    const razorpayOrder = await paymentService.createRazorpayOrder(order.totalPrice);

    res.json({
      success: true,
      data: {
        orderId: order._id,
        razorpayOrderId: razorpayOrder.id,
        amount: order.totalPrice,
        currency: 'INR',
        key: config.razorpay.keyId
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (order.paymentMethod !== 'razorpay') {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    const isSignatureValid = paymentService.verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      config.razorpay.keySecret
    );

    if (!isSignatureValid) {
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus: 'paid' },
      { new: true }
    );

    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });

    res.json({
      success: true,
      data: updatedOrder
    });
  } catch (err) {
    next(err);
  }
};
