const express = require('express');
const orderController = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, orderController.createOrder);
router.get('/', protect, orderController.getUserOrders);
router.get('/admin/all', protect, authorizeRoles('admin'), orderController.getAllOrders);
router.get('/:id', protect, orderController.getOrderById);
router.put('/:id/status', protect, authorizeRoles('admin'), orderController.updateOrderStatus);
router.put('/:id/cancel', protect, orderController.cancelOrder);
router.put('/:id/item/:itemId/return', protect, orderController.returnOrderItem);
router.post('/:id/request-refund', protect, orderController.requestRefund);

module.exports = router;
