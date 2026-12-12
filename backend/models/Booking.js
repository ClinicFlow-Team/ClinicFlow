const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    referenceCode: { type: String, unique: true, sparse: true },
    patientName: { type: String, required: true, trim: true, maxlength: 100 },
    patientPhone: { type: String, required: true, trim: true, maxlength: 25 },
    patientEmail: { type: String, required: true, trim: true, lowercase: true },
    patientAge: { type: Number },
    notes: { type: String, default: '', trim: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    specialty: { type: mongoose.Schema.Types.ObjectId, ref: 'Specialty', required: true },
    slotDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    slotTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    fee: { type: Number, default: 350 },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Confirmed',
    },
    reminderSet: { type: Boolean, default: true },
    // Soft-hide flags: preserve the booking in MongoDB while hiding it from one portal.
    hiddenFromAdmin: { type: Boolean, default: false },
    hiddenFromDoctor: { type: Boolean, default: false },
    startsAt: { type: Date, required: true },
    reminderAt: { type: Date, required: true },
    reminderStatus: {
      type: String,
      enum: ['pending', 'sending', 'sent', 'failed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);


// Prevent double-booking of the same active slot for a doctor
bookingSchema.index(
  { doctor: 1, slotDate: 1, slotTime: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: {
        $in: ['Pending', 'Confirmed', 'Completed']
      }
    }
  }
);

bookingSchema.index({ reminderStatus: 1, reminderAt: 1, startsAt: 1 });
module.exports = mongoose.model('Booking', bookingSchema);
