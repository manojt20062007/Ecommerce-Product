const mongoose = require('mongoose');

const deliveryPartnerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  trackingUrlFormat: {
    type: String,
    required: true,
    trim: true,
    // e.g. "https://www.fedex.com/fedextrack/?trknbr={TRACKING_NUMBER}"
  },
  contactEmail: {
    type: String,
    trim: true
  },
  contactPhone: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DeliveryPartner', deliveryPartnerSchema);
