const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    dayName: { type: String, default: '' },
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    slotMinutes: { type: Number, default: 30, min: 10, max: 180 },
    slots: {
      type: [{ type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ }],
      default: [],
    },
    isHoliday: { type: Boolean, default: false },
  },
  { _id: true }
);

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String, default: 'استشاري متخصص', trim: true },
    specialty: { type: mongoose.Schema.Types.ObjectId, ref: 'Specialty', required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, default: '123', select: false },
    imageUrl: { type: String, default: '' },
    yearsOfExperience: { type: Number, default: 5, min: 0 },
    rating: { type: Number, default: 4.9, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 120 },
    fee: { type: Number, default: 350 },
    location: { type: String, default: 'القاهرة، مصر', trim: true },
    bio: { type: String, default: '', trim: true },
    availability: { type: [availabilitySchema], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

doctorSchema.index({ specialty: 1, isActive: 1 });

module.exports = mongoose.model('Doctor', doctorSchema);
