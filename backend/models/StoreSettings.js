const mongoose = require('mongoose');

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: 'NovaCart' },
    description: { type: String, default: 'Modern shopping, simplified.' },
    currency: { type: String, default: 'USD' },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    shippingInformation: { type: String, default: '' },
    socialLinks: { type: Map, of: String, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);
