const Razorpay = require('razorpay');
const config = require('../config/default');

// Lazy initialize Razorpay to avoid errors when credentials are missing
let razorpay = null;

const getRazorpayInstance = () => {
  if (!razorpay && config.razorpay.keyId && config.razorpay.keySecret) {
    razorpay = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret
    });
  }
  return razorpay;
};

exports.createRazorpayOrder = async (amount, currency = 'INR') => {
  try {
    const razorpayInstance = getRazorpayInstance();
    if (!razorpayInstance) {
      throw new Error('Razorpay credentials not configured');
    }
    const order = await razorpayInstance.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt: `order_${Date.now()}`
    });
    return order;
  } catch (err) {
    throw new Error(`Razorpay order creation failed: ${err.message}`);
  }
};

exports.verifyRazorpaySignature = (orderId, paymentId, signature, secret) => {
  const crypto = require('crypto');
  const body = orderId + '|' + paymentId;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex');
  return expectedSignature === signature;
};
