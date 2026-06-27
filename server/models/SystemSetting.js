const mongoose = require('mongoose');

const systemSettingSchema = new mongoose.Schema({
  siteName: {
    type: String,
    default: 'FashionMart'
  },
  contactEmail: {
    type: String,
    default: 'support@fashionmart.com'
  },
  maintenanceMode: {
    type: Boolean,
    default: false
  },
  orderPrefix: {
    type: String,
    default: 'ORD-'
  }
});

module.exports = mongoose.model('SystemSetting', systemSettingSchema);
