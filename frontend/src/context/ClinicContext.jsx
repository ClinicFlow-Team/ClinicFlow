import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import {
  INITIAL_SPECIALTIES,
  INITIAL_DOCTORS,
  INITIAL_SCHEDULES,
  INITIAL_APPOINTMENTS,
} from '../data/seedData';

const ClinicContext = createContext();

function mapBooking(b) {
  return {
    id: b.referenceCode || b.id || b._id,
    _id: b._id,
    patientName: b.patientName,
    patientPhone: b.patientPhone,
    patientEmail: b.patientEmail,
    patientAge: b.patientAge,
    notes: b.notes || '',
    doctorId: b.doctor?._id || b.doctorId || b.doctor,
    doctorName: b.doctor?.name || b.doctorName || 'طبيب العيادة',
    specialty: b.specialty?.name || b.specialty || 'تخصص طبي',
    date: b.slotDate || b.date,
    time: b.slotTime || b.time,
    fee: b.fee || b.doctor?.fee || 350,
    status: b.status || 'Confirmed',
    reminderSet: Boolean(b.reminderSet),
  };
}

export const DEFAULT_SITE_SETTINGS = {
  clinicName: 'ClinicFlow',
  phone: '01012345678',
  email: 'support@clinicflow.com',
  address: 'القاهرة، مصر',
  workDays: 7,
  workHours: 'يومياً من 9 صباحاً حتى 9 مساءً',
  aboutStats: [
    { value: '4', label: 'تخصصات طبية رئيسية', note: 'متاحة للحجز', icon: 'category' },
    { value: '8', label: 'أطباء متخصصون', note: 'بيانات تعريفية للمنصة', icon: 'stethoscope' },
    { value: '+2,400', label: 'موعد طبي منظم', note: 'إحصائيات العيادة', icon: 'event_available' },
    { value: '98%', label: 'معدل رضا المرضى', note: 'تقييم المراجعين', icon: 'sentiment_satisfied' },
  ],
};

function normalizeClinicPhone(phone) {
  const compact = String(phone || '').replace(/[\s()-]/g, '');
  const international = compact.match(/^\+20(1[0125]\d{8})$/);
  return international ? `0${international[1]}` : phone;
}

function getStoredSiteSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('cf_site_settings_v1') || '{}');
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...saved,
      phone: normalizeClinicPhone(saved.phone || DEFAULT_SITE_SETTINGS.phone),
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

function mapDoctor(d) {
  const specialty = d.specialty?.name || d.specialty || 'تخصص طبي';
  return {
    id: d._id || d.id,
    name: d.name,
    title: d.title || 'استشاري متخصص',
    specialtyId: d.specialty?._id || d.specialtyId || d.specialty,
    specialty,
    email: d.email,
    experience: d.yearsOfExperience ?? d.experience ?? 8,
    rating: d.rating || 4.9,
    reviewsCount: d.reviewsCount || 120,
    fee: d.fee ?? 350,
    room: d.location || d.room || 'القاهرة، مصر',
    avatar: d.imageUrl || d.avatar || INITIAL_DOCTORS[0].avatar,
    bio: d.bio || '',
    slots: d.availability?.length
      ? [...new Set(d.availability.flatMap((a) => (a.isHoliday ? [] : generateTimeSlots(a.startTime, a.endTime, a.slotMinutes || 30))))]
      : d.slots || ['09:00', '10:30', '13:00', '16:30'],
    availability: d.availability || [],
  };
}

const DAY_TO_NUM = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

export function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function generateTimeSlots(startTime, endTime, duration = 30) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const slots = [];
  for (let cur = start; cur + Number(duration) <= end; cur += Number(duration)) {
    slots.push(minutesToTime(cur));
  }
  return slots;
}

export function ClinicProvider({ children }) {
  const { admin, currentDoctor } = useAuth();
  const [apiConnected, setApiConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const [specialties, setSpecialties] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cf_specialties_v1') || 'null') || INITIAL_SPECIALTIES;
    } catch {
      return INITIAL_SPECIALTIES;
    }
  });
  const [siteSettings, setSiteSettings] = useState(getStoredSiteSettings);

  const [doctors, setDoctors] = useState(() => {
    const saved = localStorage.getItem('cf_doctors_v2');
    return saved ? JSON.parse(saved) : INITIAL_DOCTORS;
  });

  const [schedules, setSchedules] = useState(() => {
    const saved = localStorage.getItem('cf_schedules_v2');
    return saved ? JSON.parse(saved) : INITIAL_SCHEDULES;
  });

  const [appointments, setAppointments] = useState(() => {
    const saved = localStorage.getItem('cf_appointments_v2');
    return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
  });

  // Sync with Backend API if running
  useEffect(() => {
    let active = true;
    async function syncWithBackend() {
      try {
        const hasPortalSession = Boolean(
          localStorage.getItem('clinicflow_admin_token') || localStorage.getItem('clinicflow_doctor_token')
        );
        const [specRes, docRes, bookRes, settingsRes] = await Promise.all([
          api.get('/specialties'),
          api.get('/doctors'),
          hasPortalSession ? api.get('/bookings') : Promise.resolve({ data: [] }),
          api.get('/settings'),
        ]);
        if (!active) return;
        setApiConnected(true);

        if (Array.isArray(specRes.data) && specRes.data.length > 0) {
          setSpecialties(
            specRes.data.map((s) => ({
              id: s._id,
              slug: s.slug || s._id,
              name: s.name,
              enName: s.enName || s.name,
              icon: s.icon || 'medical_services',
              description: s.description || '',
            }))
          );
        }
        if (settingsRes.data) {
          setSiteSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...settingsRes.data,
            phone: normalizeClinicPhone(settingsRes.data.phone || DEFAULT_SITE_SETTINGS.phone),
          });
        }

        if (Array.isArray(docRes.data) && docRes.data.length > 0) {
          const mappedDocs = docRes.data.map(mapDoctor);
          setDoctors(mappedDocs);

          const extractedSchedules = [];
          const numToDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
          docRes.data.forEach((d) => {
            (d.availability || []).forEach((av, idx) => {
              extractedSchedules.push({
                id: av._id || `${d._id}-${idx}`,
                doctorId: d._id,
                day: numToDay[av.dayOfWeek] || 'Saturday',
                dayOfWeek: av.dayOfWeek,
                startTime: av.startTime,
                endTime: av.endTime,
                slotDuration: av.slotMinutes || 30,
                isHoliday: Boolean(av.isHoliday),
                slots: av.isHoliday ? [] : av.slots?.length ? av.slots : generateTimeSlots(av.startTime, av.endTime, av.slotMinutes || 30),
              });
            });
          });
          if (extractedSchedules.length > 0) setSchedules(extractedSchedules);
        }

        if (Array.isArray(bookRes.data)) {
          setAppointments(
              bookRes.data.map(mapBooking)
          );
        }
      } catch {
        setApiConnected(false);
      } finally {
        if (active) setLoading(false);
      }
    }
    syncWithBackend();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!admin && !currentDoctor) return undefined;
    let active = true;
    api.get('/bookings')
      .then((res) => {
        if (active && Array.isArray(res.data)) setAppointments(res.data.map(mapBooking));
      })
      .catch(() => {
        if (active) setApiConnected(false);
      });
    return () => { active = false; };
  }, [admin, currentDoctor]);

  useEffect(() => {
    localStorage.setItem('cf_doctors_v2', JSON.stringify(doctors));
  }, [doctors]);

  useEffect(() => {
    localStorage.setItem('cf_schedules_v2', JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem('cf_appointments_v2', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('cf_site_settings_v1', JSON.stringify(siteSettings));
  }, [siteSettings]);

  useEffect(() => {
    localStorage.setItem('cf_specialties_v1', JSON.stringify(specialties));
  }, [specialties]);

  // Fetch live slots for a doctor on a given date
  const fetchAvailableSlots = async (doctorId, dateStr) => {
    const doc = doctors.find((d) => d.id === doctorId);
    if (!doc) return [];

    if (apiConnected && /^[0-9a-fA-F]{24}$/.test(doctorId)) {
      try {
        const res = await api.get(`/doctors/${doctorId}/slots?date=${encodeURIComponent(dateStr)}`);
        return res.data.slots || [];
      } catch {
        // fallback to local calculation
      }
    }

    const dayIdx = new Date(`${dateStr}T12:00:00`).getDay();
    const docDaySchedules = schedules.filter((s) => s.doctorId === doctorId && (s.dayOfWeek ?? DAY_TO_NUM[s.day]) === dayIdx);
    if (docDaySchedules.some((s) => s.isHoliday)) return [];

    const baseSlots =
      docDaySchedules.length > 0
        ? [...new Set(docDaySchedules.flatMap((s) => s.slots))]
        : doc.slots || ['09:00', '10:30', '13:00', '16:30'];

    const taken = new Set(
      appointments
        .filter((a) => a.doctorId === doctorId && a.date === dateStr && a.status !== 'Cancelled')
        .map((a) => a.time)
    );
    return baseSlots.filter((slot) => !taken.has(slot));
  };

  // Create Booking (API + Local Fallback)
  const createBooking = async (bookingData) => {
    if (apiConnected && /^[0-9a-fA-F]{24}$/.test(bookingData.doctorId)) {
      try {
        const res = await api.post('/bookings', {
          patientName: bookingData.patientName,
          patientPhone: bookingData.patientPhone,
          patientEmail: bookingData.patientEmail,
          patientAge: bookingData.patientAge,
          notes: bookingData.notes,
          doctorId: bookingData.doctorId,
          slotDate: bookingData.date,
          slotTime: bookingData.time,
        });
        const created = res.data.booking;
        if (created.reminderToken) {
          localStorage.setItem(`clinicflow_patient_token_${created.id}`, created.reminderToken);
        }
        setAppointments((prev) => [created, ...prev]);
        return { success: true, booking: created };
      } catch (err) {
        return {
          success: false,
          error: err.response?.data?.message || 'تعذر إتمام الحجز. يرجى اختيار موعد آخر.',
        };
      }
    }

    const isTaken = appointments.some(
      (b) =>
        b.doctorId === bookingData.doctorId &&
        b.date === bookingData.date &&
        b.time === bookingData.time &&
        b.status !== 'Cancelled'
    );

    if (isTaken) {
      return { success: false, error: 'هذا الموعد محجوز مسبقاً. يرجى اختيار وقت آخر.' };
    }

    const newBooking = {
      ...bookingData,
      id: `CF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Confirmed',
      reminderSet: true,
      createdAt: new Date().toISOString(),
    };

    setAppointments((prev) => [newBooking, ...prev]);
    return { success: true, booking: newBooking };
  };

  // Update Appointment Status
  const updateAppointmentStatus = async (id, status) => {
    if (apiConnected) {
      await api.patch(`/bookings/${encodeURIComponent(id)}`, { status });
    }
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  // Hide a completed/cancelled booking from the active portal without deleting it from MongoDB.
  const hideAppointmentFromDashboard = async (id) => {
    if (apiConnected) {
      await api.patch(`/bookings/${encodeURIComponent(id)}/hide`);
    }
    setAppointments((prev) => prev.filter((appointment) => appointment.id !== id));
  };

  // Toggle Reminder
  const toggleBookingReminder = async (id) => {
    const booking = appointments.find((appointment) => appointment.id === id);
    if (!booking) throw new Error('الحجز غير موجود.');
    const nextVal = !booking.reminderSet;
    if (apiConnected) {
      const portalToken = localStorage.getItem('clinicflow_admin_token') || localStorage.getItem('clinicflow_doctor_token');
      const patientToken = localStorage.getItem(`clinicflow_patient_token_${id}`);
      if (!portalToken && !patientToken) throw new Error('تعذر التحقق من ملكية الحجز. أعد الحجز للحصول على رابط تذكير آمن.');
      await api.patch(
        `/bookings/${encodeURIComponent(id)}`,
        { reminderSet: nextVal },
        patientToken && !portalToken ? { headers: { Authorization: `Bearer ${patientToken}` } } : undefined
      );
    }
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, reminderSet: nextVal } : a)));
    return nextVal;
  };

  // Schedule Overlap Prevention (Roqia's Feature)
  const checkScheduleOverlap = ({ doctorId, day, startTime, endTime, excludeId = null }) => {
    const newStart = timeToMinutes(startTime);
    const newEnd = timeToMinutes(endTime);
    if (newEnd <= newStart) {
      return { conflict: true, reason: 'وقت النهاية يجب أن يكون بعد وقت البداية.' };
    }

    const sameDaySchedules = schedules.filter(
      (s) => s.doctorId === doctorId && s.day === day && s.id !== excludeId
    );

    for (const s of sameDaySchedules) {
      if (s.isHoliday) {
        return {
          conflict: true,
          reason: `هذا اليوم محدد كإجازة للطبيب. يرجى إزالة الإجازة أولاً.`,
        };
      }
      const existingStart = timeToMinutes(s.startTime);
      const existingEnd = timeToMinutes(s.endTime);
      if (newStart < existingEnd && newEnd > existingStart) {
        return {
          conflict: true,
          reason: `يوجد تداخل مع فترة عمل أخرى (${s.startTime} - ${s.endTime}) في نفس اليوم.`,
        };
      }
    }
    return { conflict: false };
  };

  const syncDoctorSchedulesToBackend = async (doctorId, nextAllSchedules) => {
    if (!apiConnected) return;
    if (!/^[0-9a-fA-F]{24}$/.test(String(doctorId || ''))) {
      throw new Error('تعذر حفظ الجدول: معرّف الطبيب غير مرتبط بسجل MongoDB. حدّث الصفحة ثم اختر الطبيب من القائمة.');
    }
    const docSchedules = nextAllSchedules
      .filter((s) => s.doctorId === doctorId)
      .map((s) => ({
        dayOfWeek: s.dayOfWeek ?? DAY_TO_NUM[s.day] ?? 6,
        startTime: s.startTime || '09:00',
        endTime: s.endTime || '13:00',
        slotMinutes: s.slotDuration || 30,
        slots: s.isHoliday ? [] : s.slots || generateTimeSlots(s.startTime, s.endTime, s.slotDuration || 30),
        isHoliday: Boolean(s.isHoliday),
      }));
    await api.put(`/doctors/${doctorId}/schedules`, { availability: docSchedules });
  };

  const addSchedule = async (newSch) => {
    if (!newSch.isHoliday) {
      const check = checkScheduleOverlap(newSch);
      if (check.conflict) throw new Error(check.reason);
    } else {
      const existing = schedules.find((s) => s.doctorId === newSch.doctorId && s.day === newSch.day);
      if (existing) throw new Error('يوجد جدول عمل مسجل بالفعل في هذا اليوم. قم بتعديله أو حذفه أولاً.');
    }

    const slots = newSch.isHoliday
      ? []
      : generateTimeSlots(newSch.startTime, newSch.endTime, newSch.slotDuration || 30);

    const record = {
      ...newSch,
      dayOfWeek: DAY_TO_NUM[newSch.day] ?? 6,
      id: 'sch-' + Date.now(),
      slots,
    };
    const next = [record, ...schedules];
    await syncDoctorSchedulesToBackend(newSch.doctorId, next);
    setSchedules(next);
    return record;
  };

  const updateSchedule = async (id, updated) => {
    if (!updated.isHoliday) {
      const check = checkScheduleOverlap({ ...updated, excludeId: id });
      if (check.conflict) throw new Error(check.reason);
    }
    const slots = updated.isHoliday
      ? []
      : updated.slots || generateTimeSlots(updated.startTime, updated.endTime, updated.slotDuration || 30);

    const next = schedules.map((s) =>
      s.id === id ? { ...s, ...updated, dayOfWeek: DAY_TO_NUM[updated.day] ?? s.dayOfWeek, slots } : s
    );
    await syncDoctorSchedulesToBackend(updated.doctorId, next);
    setSchedules(next);
  };

  const deleteSchedule = async (id) => {
    const target = schedules.find((s) => s.id === id);
    const next = schedules.filter((s) => s.id !== id);
    if (target) await syncDoctorSchedulesToBackend(target.doctorId, next);
    setSchedules(next);
  };

  const addSlotToSchedule = async (scheduleId, newSlot) => {
    const target = schedules.find((schedule) => schedule.id === scheduleId);
    if (!target) return;
    if (target.slots.includes(newSlot)) throw new Error(`الموعد ${newSlot} موجود بالفعل.`);
    const next = schedules.map((schedule) =>
      schedule.id === scheduleId ? { ...schedule, slots: [...schedule.slots, newSlot].sort() } : schedule
    );
    await syncDoctorSchedulesToBackend(target.doctorId, next);
    setSchedules(next);
  };

  const removeSlotFromSchedule = async (scheduleId, slotToRemove) => {
    const target = schedules.find((schedule) => schedule.id === scheduleId);
    if (!target) return;
    const next = schedules.map((schedule) =>
      schedule.id === scheduleId
        ? { ...schedule, slots: schedule.slots.filter((slot) => slot !== slotToRemove) }
        : schedule
    );
    await syncDoctorSchedulesToBackend(target.doctorId, next);
    setSchedules(next);
  };

  // Doctors Management
  const addDoctor = async (docData) => {
    if (apiConnected) {
      const res = await api.post('/doctors', {
        name: docData.name,
        title: docData.title,
        specialty: docData.specialtyId,
        email: docData.email,
        password: docData.password || undefined,
        yearsOfExperience: docData.experience,
        fee: docData.fee,
        location: docData.room,
        bio: docData.bio,
        imageUrl: docData.avatar,
      });
      const created = mapDoctor(res.data);
      setDoctors((prev) => [created, ...prev]);
      const createdSchedules = (res.data.availability || []).map((availability, index) => {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return {
          id: availability._id || `${created.id}-${index}`,
          doctorId: created.id,
          day: dayNames[availability.dayOfWeek] || 'Saturday',
          dayOfWeek: availability.dayOfWeek,
          startTime: availability.startTime,
          endTime: availability.endTime,
          slotDuration: availability.slotMinutes || 30,
          isHoliday: Boolean(availability.isHoliday),
          slots: availability.isHoliday ? [] : availability.slots?.length ? availability.slots : generateTimeSlots(availability.startTime, availability.endTime, availability.slotMinutes || 30),
        };
      });
      if (createdSchedules.length) setSchedules((prev) => [...createdSchedules, ...prev]);
      return created;
    }

    const newDoc = {
      ...docData,
      id: 'doc-' + Date.now(),
      email: docData.email || `doctor${Date.now()}@clinicflow.com`,
      password: docData.password || '123',
      rating: 4.9,
      reviewsCount: 1,
      slots: ['09:00', '10:30', '13:00', '16:30'],
    };
    setDoctors((prev) => [newDoc, ...prev]);
    return newDoc;
  };

  const updateDoctor = async (id, docData) => {
    const payload = {
      name: docData.name,
      title: docData.title,
      specialty: docData.specialtyId,
      email: docData.email,
      password: docData.password || undefined,
      yearsOfExperience: Number(docData.experience),
      fee: Number(docData.fee),
      location: docData.room,
      bio: docData.bio,
      imageUrl: docData.avatar,
    };
    let updated = { ...docData, id };
    if (apiConnected && /^[0-9a-fA-F]{24}$/.test(id)) {
      const res = await api.put(`/doctors/${id}`, payload);
      updated = mapDoctor(res.data);
    } else {
      const specialty = specialties.find((item) => item.id === docData.specialtyId);
      updated = {
        ...updated,
        specialty: specialty?.name || docData.specialty || 'تخصص طبي',
        experience: Number(docData.experience),
        fee: Number(docData.fee),
      };
    }
    setDoctors((prev) => prev.map((doctor) => (doctor.id === id ? { ...doctor, ...updated } : doctor)));
    return updated;
  };

  const syncDoctorProfile = (doctor) => {
    const updated = mapDoctor(doctor);
    setDoctors((prev) => prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
  };

  const deleteDoctor = async (id) => {
    if (apiConnected && /^[0-9a-fA-F]{24}$/.test(id)) {
      await api.delete(`/doctors/${id}`);
    }
    setDoctors((prev) => prev.filter((d) => d.id !== id));
  };

  const addSpecialty = async (data) => {
    const payload = { ...data, slug: data.slug || `specialty-${Date.now()}` };
    const created = apiConnected
      ? await api.post('/specialties', payload).then((res) => res.data)
      : { ...payload, id: payload.slug };
    const mapped = {
      id: created._id || created.id,
      slug: created.slug,
      name: created.name,
      enName: created.enName || created.name,
      icon: created.icon || 'medical_services',
      description: created.description || '',
    };
    setSpecialties((prev) => [...prev, mapped]);
    return mapped;
  };

  const updateSpecialty = async (id, data) => {
    const updated = apiConnected && /^[0-9a-fA-F]{24}$/.test(id)
      ? (await api.put(`/specialties/${id}`, data)).data
      : data;
    const mapped = {
      id: updated._id || id,
      slug: updated.slug,
      name: updated.name,
      enName: updated.enName || updated.name,
      icon: updated.icon || 'medical_services',
      description: updated.description || '',
    };
    setSpecialties((prev) => prev.map((item) => (item.id === id ? mapped : item)));
    setDoctors((prev) => prev.map((doctor) => (
      doctor.specialtyId === id ? { ...doctor, specialty: mapped.name } : doctor
    )));
    return mapped;
  };

  const deleteSpecialty = async (id) => {
    if (doctors.some((doctor) => doctor.specialtyId === id)) {
      throw new Error('لا يمكن حذف تخصص مرتبط بأطباء. انقل الأطباء إلى تخصص آخر أولاً.');
    }
    if (apiConnected && /^[0-9a-fA-F]{24}$/.test(id)) {
      await api.delete(`/specialties/${id}`);
    }
    setSpecialties((prev) => prev.filter((specialty) => specialty.id !== id));
  };

  const updateSiteSettings = async (updates) => {
    const next = {
      ...siteSettings,
      ...updates,
      phone: normalizeClinicPhone(updates.phone || siteSettings.phone),
    };
    if (apiConnected) {
      const res = await api.put('/settings', updates);
      Object.assign(next, res.data);
    }
    setSiteSettings(next);
    return next;
  };

  const resetDemoData = () => {
    setDoctors(INITIAL_DOCTORS);
    setSchedules(INITIAL_SCHEDULES);
    setAppointments(INITIAL_APPOINTMENTS);
    localStorage.removeItem('cf_doctors_v2');
    localStorage.removeItem('cf_schedules_v2');
    localStorage.removeItem('cf_appointments_v2');
  };

  return (
    <ClinicContext.Provider
      value={{
        apiConnected,
        loading,
        specialties,
        siteSettings,
        doctors,
        schedules,
        appointments,
        fetchAvailableSlots,
        createBooking,
        updateAppointmentStatus,
        hideAppointmentFromDashboard,
        toggleBookingReminder,
        checkScheduleOverlap,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        addSlotToSchedule,
        removeSlotFromSchedule,
        addDoctor,
        updateDoctor,
        syncDoctorProfile,
        deleteDoctor,
        addSpecialty,
        updateSpecialty,
        deleteSpecialty,
        updateSiteSettings,
        resetDemoData,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}

export const useClinic = () => useContext(ClinicContext);
