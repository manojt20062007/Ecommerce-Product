const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');

exports.createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
};

exports.getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort('-createdAt');
    res.json({ success: true, data: coupons });
  } catch (err) {
    next(err);
  }
};

exports.applyCoupon = async (req, res, next) => {
  try {
    const { code, orderAmount } = req.body;

    if (!code || !orderAmount) {
      return res.status(400).json({ success: false, message: 'Please provide coupon code and order amount.' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), active: true });

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid or expired coupon code.' });
    }

    // Check validity dates
    if (coupon.validFrom && Date.now() < new Date(coupon.validFrom).getTime()) {
      return res.status(400).json({ success: false, message: 'Coupon is not yet active.' });
    }
    if (coupon.validUntil && Date.now() > new Date(coupon.validUntil).getTime()) {
      return res.status(400).json({ success: false, message: 'Coupon has expired.' });
    }

    // Check usage limits
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit has been reached.' });
    }

    // Determine the base amount to calculate discount against
    let applicableAmount = orderAmount;

    // If it's a seller-specific coupon, calculate subtotal only for that seller's items in cart
    if (coupon.seller) {
      const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ success: false, message: 'Your cart is empty.' });
      }

      const sellerSubtotal = cart.items.reduce((sum, item) => {
        if (item.product.seller.toString() === coupon.seller.toString()) {
          return sum + (item.product.price * item.quantity);
        }
        return sum;
      }, 0);

      if (sellerSubtotal === 0) {
        return res.status(400).json({ success: false, message: 'This coupon is not valid for any items in your cart.' });
      }
      applicableAmount = sellerSubtotal;
    }

    // Check minimum order amount against the applicable amount
    if (applicableAmount < coupon.minimumOrderAmount) {
      return res.status(400).json({ 
        success: false, 
        message: `Minimum eligible amount of $${coupon.minimumOrderAmount} required for this coupon.` 
      });
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = (applicableAmount * coupon.discountValue) / 100;
    } else if (coupon.discountType === 'fixed') {
      // Ensure fixed discount doesn't exceed applicable amount
      discountAmount = Math.min(coupon.discountValue, applicableAmount);
    }

    // Ensure discount doesn't exceed order amount
    if (discountAmount > orderAmount) {
      discountAmount = orderAmount;
    }

    res.json({
      success: true,
      data: {
        couponId: coupon._id,
        code: coupon.code,
        discountAmount: Number(discountAmount.toFixed(2)),
        newTotal: Number((orderAmount - discountAmount).toFixed(2))
      }
    });

  } catch (err) {
    next(err);
  }
};
