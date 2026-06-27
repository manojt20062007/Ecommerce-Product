const express = require('express');
const productController = require('../controllers/productController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', productController.getAllProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/:id', productController.getProductById);

router.post('/', protect, authorizeRoles('admin'), productController.createProduct);
router.put('/:id', protect, authorizeRoles('admin'), productController.updateProduct);
router.delete('/:id', protect, authorizeRoles('admin'), productController.deleteProduct);

module.exports = router;
