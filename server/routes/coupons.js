const express = require('express');
const couponController = require('../controllers/couponController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/apply', protect, couponController.applyCoupon);

// Admin only routes
router.post('/', protect, authorizeRoles('admin'), couponController.createCoupon);
router.get('/', protect, authorizeRoles('admin'), couponController.getCoupons);

module.exports = router;
