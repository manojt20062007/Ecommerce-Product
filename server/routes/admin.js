const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply middleware to all routes in this file
router.use(protect);
router.use(authorizeRoles('admin'));

// Dashboard Stats
router.get('/stats', adminController.getDashboardStats);

// Users Management
router.get('/users', adminController.getAllUsers);
router.delete('/users/:id', adminController.deleteUser);

// Sellers Management
router.get('/sellers', adminController.getAllSellers);
router.put('/sellers/:id/approve', adminController.approveSeller);
router.put('/sellers/:id/suspend', adminController.suspendSeller);

router.get('/kyc', adminController.getKYCApplications);
router.put('/kyc/:id/approve', adminController.approveKYC);
router.put('/kyc/:id/reject', adminController.rejectKYC);

// Products Management
router.get('/products/pending', adminController.getPendingProducts);
router.put('/products/:id/approve', adminController.approveProduct);
router.put('/products/:id/reject', adminController.rejectProduct);

// Orders Management
router.get('/orders', adminController.getAllOrders);

// Reviews Management
router.get('/reviews', adminController.getAllReviews);
router.delete('/reviews/:id', adminController.deleteReview);

// Delivery Partners Management
router.get('/delivery-partners', adminController.getDeliveryPartners);
router.post('/delivery-partners', adminController.createDeliveryPartner);
router.delete('/delivery-partners/:id', adminController.deleteDeliveryPartner);

// Returns Management
router.get('/returns', adminController.getReturnRequests);
router.put('/returns/approve', adminController.approveReturn);
router.put('/returns/reject', adminController.rejectReturn);

// Coupons Management
router.get('/coupons', adminController.getAdminCoupons);
router.post('/coupons', adminController.createAdminCoupon);
router.delete('/coupons/:id', adminController.deleteAdminCoupon);

// Banners Management
router.get('/banners', adminController.getAdminBanners);
router.post('/banners', adminController.createAdminBanner);
router.delete('/banners/:id', adminController.deleteAdminBanner);

// Offers Management
router.get('/offers', adminController.getAdminOffers);
router.post('/offers', adminController.createAdminOffer);
router.delete('/offers/:id', adminController.deleteAdminOffer);

// System Settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

// Admin Roles
router.get('/admins', adminController.getAdmins);
router.post('/admins/promote', adminController.promoteToAdmin);
router.put('/admins/demote/:id', adminController.demoteAdmin);

// Broadcast Notification
router.post('/broadcast', adminController.broadcastNotification);

// Analytics
router.get('/analytics', adminController.getAnalytics);

module.exports = router;
