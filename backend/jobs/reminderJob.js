const cron = require('node-cron');
const Booking = require('../models/Booking');
const { sendAppointmentReminder } = require('../services/emailService');

function startReminderJob() {
  cron.schedule('* * * * *', async () => {
    const now = new Date();
    const dueBookings = await Booking.find({
      reminderAt: { $lte: now },
      startsAt: { $gt: now },
      status: { $in: ['Confirmed', 'Pending'] },
      reminderSet: true,
      reminderStatus: { $in: ['pending', 'failed'] },
    }).limit(25);

    for (const booking of dueBookings) {
      const claimedBooking = await Booking.findOneAndUpdate(
        { _id: booking._id, reminderStatus: { $in: ['pending', 'failed'] } },
        { reminderStatus: 'sending' },
        { new: true }
      ).populate('doctor', 'name');

      if (!claimedBooking) continue;

      try {
        await sendAppointmentReminder(claimedBooking);
        claimedBooking.reminderStatus = 'sent';
        await claimedBooking.save();
        console.log(`Reminder sent for booking ${claimedBooking._id}`);
      } catch (error) {
        claimedBooking.reminderStatus = 'failed';
        await claimedBooking.save();
        console.error(`Reminder failed for booking ${claimedBooking._id}:`, error.message);
      }
    }
  }, { timezone: 'Africa/Cairo' });

  console.log('Appointment reminder job started (every minute, Africa/Cairo).');
}

module.exports = startReminderJob;
