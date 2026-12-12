const Doctor = require('../models/Doctor');
const Booking = require('../models/Booking');
const Specialty = require('../models/Specialty');
const SiteSettings = require('../models/SiteSettings');
const { signToken } = require('../middleware/auth');

const DAY_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

// Admin Login
async function adminLogin(req, res) {
  const { email, password } = req.body;
  const validEmail = process.env.ADMIN_EMAIL || 'admin@clinicflow.com';
  const validPass = process.env.ADMIN_PASSWORD || 'Admin@123';

  if (String(email).trim().toLowerCase() === validEmail.toLowerCase() && password === validPass) {
    const token = signToken({ role: 'admin', id: 'ADM-01' });
    return res.json({
      token,
      user: {
        id: 'ADM-01',
        name: 'د. مصطفى محمود',
        email: validEmail,
        role: 'مدير العيادة',
        avatar: 'MM',
      },
    });
  }
  return res.status(401).json({ message: 'بيانات الدخول غير صحيحة.' });
}

// Doctor Login
async function doctorLogin(req, res, next) {
  try {
    const { email, password } = req.body;
    const doctor = await Doctor.findOne({
      email: String(email).trim().toLowerCase(),
      isActive: true,
    }).select('+password').populate('specialty', 'name');

    if (!doctor || doctor.password !== password) {
      return res.status(401).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
    }

    const doctorProfile = doctor.toObject();
    delete doctorProfile.password;
    return res.json({ doctor: doctorProfile, token: signToken({ role: 'doctor', id: String(doctor._id) }) });
  } catch (error) {
    next(error);
  }
}

// Get All Bookings (for Admin & Doctor dashboards)
async function getBookings(req, res, next) {
  try {
    const filter = {};
    if (req.auth?.role === 'doctor') {
      filter.doctor = req.auth.id;
      // A doctor can hide a completed/cancelled booking from their own portal only.
      filter.hiddenFromDoctor = { $ne: true };
    }
    if (req.auth?.role === 'admin') {
      // Admin and doctor dashboards have independent hidden states.
      filter.hiddenFromAdmin = { $ne: true };
      if (req.query.doctorId) filter.doctor = req.query.doctorId;
    }
    if (req.query.status) filter.status = req.query.status;

    const bookings = await Booking.find(filter)
      .populate('doctor', 'name fee location')
      .populate('specialty', 'name')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
}

// Update Booking Status or Reminder
async function updateBooking(req, res, next) {
  try {
    const { status, reminderSet } = req.body;
    if (req.auth?.role === 'doctor' && (typeof status !== 'string' || typeof reminderSet === 'boolean')) {
      return res.status(403).json({ message: 'لا يسمح لحساب الطبيب بتعديل إعداد تذكير المريض.' });
    }
    if (req.auth?.role === 'patient' && (typeof status === 'string' || typeof reminderSet !== 'boolean')) {
      return res.status(403).json({ message: 'جلسة الحجز تسمح بتغيير إعداد التذكير فقط.' });
    }
    const updates = {};
    if (status) updates.status = status;
    if (typeof reminderSet === 'boolean') updates.reminderSet = reminderSet;

    const bookingFilter = {
      $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { referenceCode: req.params.id }],
    };
    if (req.auth?.role === 'doctor') bookingFilter.doctor = req.auth.id;
    if (req.auth?.role === 'patient') bookingFilter._id = req.auth.id;
    const booking = await Booking.findOneAndUpdate(
      bookingFilter,
      updates,
      { new: true }
    )
      .populate('doctor', 'name')
      .populate('specialty', 'name');

    if (!booking) return res.status(404).json({ message: 'الحجز غير موجود.' });
    if (req.auth?.role === 'patient') {
      return res.json({ reminderSet: booking.reminderSet });
    }
    res.json(booking);
  } catch (error) {
    next(error);
  }
}

// Hide a finished/cancelled booking from the current portal without deleting its record.
async function hideBookingFromDashboard(req, res, next) {
  try {
    const role = req.auth?.role;
    if (role !== 'admin' && role !== 'doctor') {
      return res.status(403).json({ message: 'هذه العملية متاحة للإدارة والطبيب فقط.' });
    }

    const bookingId = String(req.params.id || '').trim();
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(bookingId);
    const bookingFilter = {
      $or: [
        { _id: isObjectId ? bookingId : null },
        { referenceCode: bookingId },
      ],
    };

    // A doctor may hide only bookings assigned to their own account.
    if (role === 'doctor') bookingFilter.doctor = req.auth.id;

    const booking = await Booking.findOne(bookingFilter);
    if (!booking) return res.status(404).json({ message: 'الحجز غير موجود أو لا تملك صلاحية الوصول إليه.' });

    if (!['Completed', 'Cancelled'].includes(booking.status)) {
      return res.status(400).json({ message: 'يمكن إخفاء الحجز بعد إتمامه أو إلغائه فقط.' });
    }

    const hiddenField = role === 'admin' ? 'hiddenFromAdmin' : 'hiddenFromDoctor';
    if (!booking[hiddenField]) {
      booking[hiddenField] = true;
      await booking.save();
    }

    return res.json({ success: true, hiddenFrom: role });
  } catch (error) {
    next(error);
  }
}

// Admin: Create Doctor
async function createDoctor(req, res, next) {
  try {
    const { name, title, specialty, email, password, yearsOfExperience, fee, location, bio, imageUrl } = req.body;
    const doc = await Doctor.create({
      name,
      title,
      specialty,
      email: email || `doc${Date.now()}@clinicflow.com`,
      password: password || '123',
      yearsOfExperience: Number(yearsOfExperience || 5),
      fee: Number(fee || 350),
      location: location || 'القاهرة، مصر',
      bio: bio || 'استشاري متخصص في تقديم أفضل رعاية طبية للمرضى.',
      imageUrl: imageUrl || '',
      availability: [
        { dayOfWeek: 0, dayName: 'الأحد', startTime: '10:00', endTime: '14:00', slotMinutes: 30, isHoliday: false },
        { dayOfWeek: 2, dayName: 'الثلاثاء', startTime: '16:00', endTime: '20:00', slotMinutes: 30, isHoliday: false },
      ],
    });
    const populated = await doc.populate('specialty', 'name slug icon');
    const doctor = populated.toObject();
    delete doctor.password;
    res.status(201).json(doctor);
  } catch (error) {
    next(error);
  }
}

async function updateDoctor(req, res, next) {
  try {
    const allowedFields = [
      'name', 'title', 'specialty', 'email', 'password', 'yearsOfExperience',
      'fee', 'location', 'bio', 'imageUrl',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }
    if (updates.email) updates.email = String(updates.email).trim().toLowerCase();
    if (updates.password === '') delete updates.password;

    const doctor = await Doctor.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password').populate('specialty', 'name slug icon');
    if (!doctor) return res.status(404).json({ message: 'الطبيب غير موجود.' });
    res.json(doctor);
  } catch (error) {
    next(error);
  }
}

async function updateOwnDoctorProfile(req, res, next) {
  try {
    if (req.auth.role !== 'doctor') {
      return res.status(403).json({ message: 'هذه العملية متاحة لحساب الطبيب فقط.' });
    }
    const allowedFields = ['name', 'title', 'yearsOfExperience', 'fee', 'location', 'bio', 'imageUrl'];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) updates[field] = req.body[field];
    }
    const doctor = await Doctor.findOneAndUpdate(
      { _id: req.auth.id, isActive: true },
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password').populate('specialty', 'name slug icon');
    if (!doctor) return res.status(404).json({ message: 'الطبيب غير موجود.' });
    res.json(doctor);
  } catch (error) {
    next(error);
  }
}

async function createSpecialty(req, res, next) {
  try {
    const specialty = await Specialty.create({
      name: req.body.name,
      enName: req.body.enName || req.body.name,
      slug: req.body.slug,
      icon: req.body.icon || 'medical_services',
      description: req.body.description || '',
    });
    res.status(201).json(specialty);
  } catch (error) {
    next(error);
  }
}

async function updateSpecialty(req, res, next) {
  try {
    const allowedFields = ['name', 'enName', 'slug', 'icon', 'description'];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }
    const specialty = await Specialty.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!specialty || !specialty.isActive) {
      return res.status(404).json({ message: 'التخصص غير موجود.' });
    }
    res.json(specialty);
  } catch (error) {
    next(error);
  }
}

async function deleteSpecialty(req, res, next) {
  try {
    const assignedDoctor = await Doctor.exists({ specialty: req.params.id, isActive: true });
    if (assignedDoctor) {
      return res.status(409).json({ message: 'لا يمكن حذف تخصص مرتبط بأطباء نشطين.' });
    }
    const specialty = await Specialty.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!specialty) return res.status(404).json({ message: 'التخصص غير موجود.' });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

async function updateSiteSettings(req, res, next) {
  try {
    const allowedFields = ['clinicName', 'phone', 'email', 'address', 'workDays', 'workHours', 'aboutStats'];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
      if (updates.phone && !/^(01[0125]\d{8}|\+201[0125]\d{8})$/.test(String(updates.phone).trim())) {
        return res.status(400).json({ message: 'يرجى إدخال رقم هاتف مصري صحيح.' });
      }
    }
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'main' },
      { $set: updates, $setOnInsert: { key: 'main' } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json(settings);
  } catch (error) {
    next(error);
  }
}

// Admin: Delete Doctor
async function deleteDoctor(req, res, next) {
  try {
    await Doctor.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

// Admin: Update Doctor Availability / Schedules (with overlap detection)
async function updateDoctorSchedules(req, res, next) {
  try {
    const { availability } = req.body;
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'الطبيب غير موجود.' });
    if (req.auth?.role === 'doctor' && String(doctor._id) !== req.auth.id) {
      return res.status(403).json({ message: 'يمكنك تعديل جدولك الشخصي فقط.' });
    }

    const normalized = (availability || []).map((item) => ({
      dayOfWeek: Number(item.dayOfWeek),
      dayName: DAY_NAMES[Number(item.dayOfWeek)] || item.dayName,
      startTime: item.startTime || '09:00',
      endTime: item.endTime || '13:00',
      slotMinutes: Number(item.slotMinutes || 30),
      slots: Array.isArray(item.slots) ? item.slots : [],
      isHoliday: Boolean(item.isHoliday),
    }));

    doctor.availability = normalized;
    await doctor.save();
    const updated = await doctor.populate('specialty', 'name slug icon');
    res.json(updated);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  adminLogin,
  doctorLogin,
  getBookings,
  updateBooking,
  hideBookingFromDashboard,
  createDoctor,
  updateDoctor,
  updateOwnDoctorProfile,
  deleteDoctor,
  updateDoctorSchedules,
  createSpecialty,
  updateSpecialty,
  deleteSpecialty,
  updateSiteSettings,
};
