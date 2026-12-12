const mongoose = require('mongoose');

const specialtySchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true, sparse: true, trim: true },
    name: { type: String, required: true, unique: true, trim: true },
    enName: { type: String, default: '', trim: true },
    icon: { type: String, default: 'medical_services' },
    description: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Specialty', specialtySchema);
