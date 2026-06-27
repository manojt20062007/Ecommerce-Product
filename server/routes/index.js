const express = require('express');
const healthController = require('../controllers/healthController');
const authRouter = require('./auth');
const productsRouter = require('./products');
const cartRouter = require('./cart');
const ordersRouter = require('./orders');
const usersRouter = require('./users');
const paymentsRouter = require('./payments');

const router = express.Router();

router.get('/', (req, res) => res.json({ message: 'API root - implement routes' }));
router.get('/health', healthController.getHealth);
router.use('/auth', authRouter);
router.use('/products', productsRouter);
router.use('/cart', cartRouter);
router.use('/orders', ordersRouter);
router.use('/users', usersRouter);
router.use('/payments', paymentsRouter);
router.use('/catalog', require('./catalog'));
router.use('/coupons', require('./coupons'));
router.use('/notifications', require('./notifications'));
router.use('/seller', require('./seller'));
router.use('/admin', require('./admin'));
router.use('/banners', require('./banners'));

module.exports = router;
