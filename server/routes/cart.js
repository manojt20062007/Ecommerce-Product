const express = require('express');
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, cartController.getCart);
router.post('/add', protect, cartController.addToCart);
router.delete('/item/:itemId', protect, cartController.removeFromCart);
router.put('/item/:itemId', protect, cartController.updateCartItem);
router.delete('/clear', protect, cartController.clearCart);

module.exports = router;
