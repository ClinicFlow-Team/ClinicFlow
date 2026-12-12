const Doctor = require('../models/Doctor');
const Specialty = require('../models/Specialty');
const Booking = require('../models/Booking');
const SiteSettings = require('../models/SiteSettings');
const ContactMessage = require('../models/ContactMessage');
const { signToken } = require('../middleware/auth');
const {
  cairoDateTimeToUtc,
  getDayOfWeek,
  isValidDateText,
} = require('../utils/dateTime');

const DAY_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

async function getSpecialties(_req, res, next) {
  try {
    const specialties = await Specialty.find({ isActive: true }).sort({ createdAt: 1 });
    res.json(specialties);
  } catch (error) {
    next(error);
  }
}

async function getSiteSettings(_req, res, next) {
  try {
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'main' },
      { $setOnInsert: { key: 'main' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(settings);
  } catch (error) {
    next(error);
  }
}

async function createContactMessage(req, res, next) {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const subject = String(req.body.subject || '').trim();
    const message = String(req.body.message || '').trim();
    if (fullName.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || message.length < 15) {
      return res.status(400).json({ message: 'يرجى التحقق من الاسم والبريد والموضوع وتفاصيل الرسالة.' });
    }
    const savedMessage = await ContactMessage.create({ fullName, email, subject, message });
    res.status(201).json({ message: 'تم إرسال رسالتك للإدارة بنجاح.', referenceId: `CF-MSG-${savedMessage.id}` });
  } catch (error) {
    next(error);
  }
}

async function getContactMessages(_req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(200);
    res.json(messages);
  } catch (error) {
    next(error);
  }
}

async function getDoctors(req, res, next) {
  try {
    const filter = { isActive: true };
    if (req.query.specialty) filter.specialty = req.query.specialty;

    const doctors = await Doctor.find(filter).select('-password')
      .populate('specialty', 'name slug icon')
      .sort({ createdAt: 1 });
    res.json(doctors);
  } catch (error) {
    next(error);
  }
}

async function getDoctorById(req, res, next) {
  try {
    const doctor = await Doctor.findOne({ _id: req.params.id, isActive: true })
      .populate('specialty', 'name slug description');

    if (!doctor) return res.status(404).json({ message: 'الطبيب غير موجود.' });
    res.json(doctor);
  } catch (error) {
    next(error);
  }
}

function makeSlots(availability) {
  if (availability.isHoliday) return [];
  if (availability.slots?.length) return availability.slots;
  const start = Number(availability.startTime.slice(0, 2)) * 60 + Number(availability.startTime.slice(3, 5));
  const end = Number(availability.endTime.slice(0, 2)) * 60 + Number(availability.endTime.slice(3, 5));
  const slots = [];

  for (let minute = start; minute + availability.slotMinutes <= end; minute += availability.slotMinutes) {
    const hours = String(Math.floor(minute / 60)).padStart(2, '0');
    const minutes = String(minute % 60).padStart(2, '0');
    slots.push(`${hours}:${minutes}`);
  }
  return slots;
}

async function getDoctorSlots(req, res, next) {
  try {
    const { date } = req.query;
    if (!isValidDateText(date)) {
      return res.status(400).json({ message: 'من فضلك اختر تاريخاً صحيحاً.' });
    }

    const doctor = await Doctor.findOne({ _id: req.params.id, isActive: true });
    if (!doctor) return res.status(404).json({ message: 'الطبيب غير موجود.' });

    const dayOfWeek = getDayOfWeek(date);
    const daySchedule = doctor.availability.filter((item) => item.dayOfWeek === dayOfWeek && !item.isHoliday);
    const possibleSlots = daySchedule.flatMap(makeSlots);

    const existingBookings = await Booking.find({
      doctor: doctor._id,
      slotDate: date,
      status: { $ne: 'Cancelled' },
    }).select('slotTime');
    const bookedTimes = new Set(existingBookings.map((item) => item.slotTime));

    const earliestAllowedTime = new Date(Date.now() + 30 * 60 * 1000);
    const availableSlots = possibleSlots.filter((time) => {
      const startsAt = cairoDateTimeToUtc(date, time);
      return startsAt && startsAt >= earliestAllowedTime && !bookedTimes.has(time);
    });

    res.json({ date, dayName: DAY_NAMES[dayOfWeek], allSlots: possibleSlots, bookedSlots: [...bookedTimes], slots: availableSlots });
  } catch (error) {
    next(error);
  }
}

async function createBooking(req, res, next) {
  try {
    const {
      patientName,
      patientPhone,
      patientEmail,
      patientAge,
      notes,
      doctorId,
      slotDate,
      slotTime,
    } = req.body;

    if (!patientName || !patientPhone || !patientEmail || !doctorId || !slotDate || !slotTime) {
      return res.status(400).json({ message: 'من فضلك أكمل جميع بيانات الحجز المطلوبة.' });
    }

    const normalizedEmail = String(patientEmail).trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^01[0125]\d{8}$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({ message: 'البريد الإلكتروني غير صحيح.' });
    }
    if (!phonePattern.test(String(patientPhone).trim())) {
      return res.status(400).json({ message: 'يرجى إدخال رقم جوال مصري صحيح.' });
    }
    if (!isValidDateText(slotDate) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slotTime)) {
      return res.status(400).json({ message: 'التاريخ أو الوقت غير صحيح.' });
    }

    const doctor = await Doctor.findOne({ _id: doctorId, isActive: true }).populate('specialty', 'name');
    if (!doctor) return res.status(404).json({ message: 'الطبيب غير متاح للحجز.' });

    const dayOfWeek = getDayOfWeek(slotDate);
    const daySchedules = doctor.availability.filter((item) => item.dayOfWeek === dayOfWeek && !item.isHoliday);
    const allowedSlots = daySchedules.flatMap(makeSlots);

    if (!allowedSlots.includes(slotTime)) {
      return res.status(400).json({ message: 'هذا الموعد غير متاح ضمن جدول عمل الطبيب في هذا اليوم.' });
    }

    const startsAt = cairoDateTimeToUtc(slotDate, slotTime);
    if (!startsAt || startsAt < new Date()) {
      return res.status(400).json({ message: 'لا يمكن حجز موعد في وقت سابق.' });
    }

    const alreadyBooked = await Booking.findOne({
      doctor: doctor._id,
      slotDate,
      slotTime,
      status: { $ne: 'Cancelled' },
    });
    if (alreadyBooked) {
      return res.status(409).json({ message: 'عذراً، هذا الموعد تم حجزه بالفعل. اختر موعداً آخر.' });
    }

    const referenceCode = `CF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const booking = await Booking.create({
      referenceCode,
      patientName: String(patientName).trim(),
      patientPhone: String(patientPhone).trim(),
      patientEmail: normalizedEmail,
      patientAge: patientAge ? Number(patientAge) : undefined,
      notes: notes ? String(notes).trim() : '',
      doctor: doctor._id,
      specialty: doctor.specialty._id,
      slotDate,
      slotTime,
      fee: doctor.fee || 350,
      status: 'Confirmed',
      startsAt,
      reminderAt: new Date(startsAt.getTime() - 90 * 60 * 1000),
    });

    res.status(201).json({
      message: 'تم تسجيل حجزك بنجاح.',
      booking: {
        id: booking.referenceCode,
        _id: booking._id,
        doctorId: doctor._id,
        doctorName: doctor.name,
        specialty: doctor.specialty.name,
        patientName: booking.patientName,
        patientPhone: booking.patientPhone,
        patientEmail: booking.patientEmail,
        notes: booking.notes,
        date: slotDate,
        time: slotTime,
        fee: booking.fee,
        status: booking.status,
        reminderSet: booking.reminderSet,
        reminderToken: signToken({ role: 'patient', id: String(booking._id) }),
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'عذراً، هذا الموعد تم حجزه للتو. اختر موعداً آخر.' });
    }
    next(error);
  }
}

module.exports = {
  getSpecialties,
  getSiteSettings,
  createContactMessage,
  getContactMessages,
  getDoctors,
  getDoctorById,
  getDoctorSlots,
  createBooking,
};
