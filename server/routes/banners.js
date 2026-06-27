const express = require('express');
const router = express.Router();
const Banner = require('../models/Banner');

// Public endpoint to get active banners
router.get('/', async (req, res, next) => {
  try {
    const banners = await Banner.find({ isActive: true }).sort('position -createdAt');
    res.json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
