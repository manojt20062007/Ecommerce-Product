const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.put('/profile', protect, userController.updateProfile);
router.put('/change-password', protect, userController.changePassword);
router.post('/wishlist', protect, userController.addToWishlist);
router.delete('/wishlist', protect, userController.removeFromWishlist);
router.get('/wishlist', protect, userController.getWishlist);
router.post('/addresses', protect, userController.addAddress);
router.get('/addresses', protect, userController.getUserAddresses);
router.put('/addresses/:id', protect, userController.updateAddress);
router.delete('/addresses/:id', protect, userController.deleteAddress);

router.post('/become-seller', protect, userController.becomeSeller);

module.exports = router;
