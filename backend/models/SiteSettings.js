const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    clinicName: { type: String, default: 'ClinicFlow', trim: true },
    phone: { type: String, default: '01012345678', trim: true },
    email: { type: String, default: 'support@clinicflow.com', trim: true },
    address: { type: String, default: 'القاهرة، مصر', trim: true },
    workDays: { type: Number, default: 7, min: 1, max: 7 },
    workHours: { type: String, default: 'يومياً من 9 صباحاً حتى 9 مساءً', trim: true },
    aboutStats: {
      type: [{
        value: { type: String, default: '' },
        label: { type: String, default: '' },
        note: { type: String, default: '' },
        icon: { type: String, default: 'insights' },
      }],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
