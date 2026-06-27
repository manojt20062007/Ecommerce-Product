const express = require('express');
const router = express.Router();
const catalogController = require('../controllers/catalogController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/categories', catalogController.getCategories);
router.post('/categories', protect, authorizeRoles('admin'), catalogController.createCategory);
router.delete('/categories/:id', protect, authorizeRoles('admin'), catalogController.deleteCategory);

router.get('/brands', catalogController.getBrands);
router.post('/brands', protect, authorizeRoles('admin'), catalogController.createBrand);
router.delete('/brands/:id', protect, authorizeRoles('admin'), catalogController.deleteBrand);

module.exports = router;
