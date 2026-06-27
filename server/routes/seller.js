const express = require('express');
const sellerController = require('../controllers/sellerController');
const upload = require('../middleware/uploadMiddleware');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply middleware to all routes in this file
router.use(protect);
router.use(authorizeRoles('seller'));

// Profile
router.get('/profile', sellerController.getSellerProfile);
router.put('/profile', sellerController.updateSellerProfile);

// Products
router.get('/products', sellerController.getSellerProducts);
router.post('/products', upload.array('images', 5), sellerController.createProduct);
router.put('/products/:id', upload.array('images', 5), sellerController.updateProduct);
router.delete('/products/:id', sellerController.deleteProduct);

// Orders
router.get('/orders', sellerController.getSellerOrders);
router.put('/orders/:orderId/item/:itemId/status', sellerController.updateOrderItemStatus);

// Analytics & Payouts
router.get('/analytics', sellerController.getAnalytics);

// Chat
router.get('/chats', sellerController.getActiveChats);
router.get('/chats/:roomId', sellerController.getChatMessages);

// Coupons
router.post('/coupons', sellerController.createSellerCoupon);
router.get('/coupons', sellerController.getSellerCoupons);
router.delete('/coupons/:id', sellerController.deleteSellerCoupon);

module.exports = router;
