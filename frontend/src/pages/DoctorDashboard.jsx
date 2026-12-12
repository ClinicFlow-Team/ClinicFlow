import { useEffect, useState } from 'react';
import PatientLayout from '../layouts/PatientLayout';
import { useClinic } from '../context/ClinicContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { readProfileImage } from '../utils/images';
import { useLanguage } from '../context/LanguageContext';

export default function DoctorDashboard() {
  const { doctors, appointments, schedules, updateAppointmentStatus, hideAppointmentFromDashboard, addSchedule, deleteSchedule, syncDoctorProfile } = useClinic();
  const { currentDoctor, loginDoctor, updateDoctorProfile } = useAuth();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('123');
  const [activeTab, setActiveTab] = useState('all');
  const [submitting, setSubmitting] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profile, setProfile] = useState({});
  const [scheduleForm, setScheduleForm] = useState({ day: 'Saturday', startTime: '09:00', endTime: '13:00', slotDuration: 30 });

  useEffect(() => {
    if (currentDoctor || email) return;
    const firstDoctorWithEmail = doctors.find((doctor) => doctor.email);
    if (firstDoctorWithEmail) setEmail(firstDoctorWithEmail.email);
  }, [currentDoctor, doctors, email]);

  useEffect(() => {
    if (!currentDoctor) return;
    setProfile({
      name: currentDoctor.name || '',
      title: currentDoctor.title || '',
      experience: currentDoctor.experience || 0,
      fee: currentDoctor.fee || 350,
      room: currentDoctor.room || '',
      bio: currentDoctor.bio || '',
      avatar: currentDoctor.avatar || '',
    });
  }, [currentDoctor]);

  const doctorSchedules = currentDoctor
    ? schedules.filter((schedule) => schedule.doctorId === currentDoctor.id || schedule.doctorId === currentDoctor._id)
    : [];
  const dayLabels = lang === 'ar'
    ? { Saturday: 'السبت', Sunday: 'الأحد', Monday: 'الإثنين', Tuesday: 'الثلاثاء', Wednesday: 'الأربعاء', Thursday: 'الخميس', Friday: 'الجمعة' }
    : { Saturday: 'Saturday', Sunday: 'Sunday', Monday: 'Monday', Tuesday: 'Tuesday', Wednesday: 'Wednesday', Thursday: 'Thursday', Friday: 'Friday' };

  const handleProfileImage = async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    try {
      const avatar = await readProfileImage(file);
      setProfile((current) => ({ ...current, avatar }));
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setProfileSaving(true);
    try {
      const updatedDoctor = await updateDoctorProfile({
        name: profile.name,
        title: profile.title,
        yearsOfExperience: Number(profile.experience),
        fee: Number(profile.fee),
        location: profile.room,
        bio: profile.bio,
        imageUrl: profile.avatar,
      });
      syncDoctorProfile(updatedDoctor);
      setProfileEditing(false);
      showToast(t('تم تحديث بيانات ملفك الشخصي.'), 'success');
    } catch (error) {
      showToast(error.response?.data?.message || error.message || t('تعذر تحديث الملف الشخصي.'), 'error');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleScheduleAdd = async (event) => {
    event.preventDefault();
    try {
      await addSchedule({
        doctorId: currentDoctor.id,
        ...scheduleForm,
        dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(scheduleForm.day),
        isHoliday: false,
      });
      showToast(t('تمت إضافة موعد الإتاحة.'), 'success');
    } catch (error) {
      showToast(error.response?.data?.message || error.message || t('تعذر حفظ الموعد.'), 'error');
    }
  };

  const handleScheduleDelete = async (id) => {
    try {
      await deleteSchedule(id);
      showToast(t('تم حذف فترة الإتاحة.'), 'success');
    } catch (error) {
      showToast(error.response?.data?.message || error.message || t('تعذر حذف الفترة.'), 'error');
    }
  };

  if (!currentDoctor) {
    const handleLogin = async (e) => {
      e.preventDefault();
      try {
        setSubmitting(true);
        const doc = await loginDoctor(email, password, doctors);
        showToast(`${t('مرحباً')} ${doc.name}`, 'success', t('تم تسجيل الدخول'));
      } catch (err) {
        showToast(err.message, 'error', t('فشل تسجيل الدخول'));
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <PatientLayout>
        <div className="cf-container cf-section-padded" style={{ maxWidth: 480 }}>
          <div className="cf-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ textAlign: 'center' }}>
              <div className="cf-icon-box" style={{ margin: '0 auto 12px', borderRadius: '50%' }}>
                <span className="material-symbols-outlined">medical_services</span>
              </div>
              <h1 className="text-headline-md" style={{ color: 'var(--color-primary)', margin: '0 0 6px' }}>
                {t('بوابة تسجيل دخول الطبيب')}
              </h1>
              <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                {t('سجل الدخول لعرض جدول مواعيدك وبيانات المرضى الخاصة بك')}
              </p>
            </div>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="cf-form-group">
                <label className="cf-label">{t('البريد الإلكتروني')}</label>
                <input
                  type="email"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                  required
                  className="cf-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="cf-form-group">
                <label className="cf-label">{t('كلمة المرور')}</label>
                <input
                  type="password"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                  required
                  className="cf-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" disabled={submitting} className="cf-btn-primary">
                {submitting ? t('جاري الدخول...') : t('تسجيل الدخول')}
              </button>
            </form>

            <div style={{ borderTop: '1px solid var(--color-outline-subtle)', paddingTop: 14 }}>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '0 0 8px', fontWeight: 700 }}>
                {t('حسابات الأطباء للتجربة السريعة (كلمة المرور: 123):')}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {doctors.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => { setEmail(doc.email || ''); setPassword('123'); }}
                    className="cf-btn-secondary cf-btn-sm"
                    style={{ fontSize: 12 }}
                  >
                    {doc.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </PatientLayout>
    );
  }

  const handleHideBooking = async (booking) => {
    try {
      await hideAppointmentFromDashboard(booking.id);
      showToast(lang === 'en' ? 'Booking hidden from your dashboard.' : 'تم إخفاء الحجز من لوحة الطبيب مع الاحتفاظ بسجله.', 'success');
    } catch (error) {
      showToast(error.response?.data?.message || (lang === 'en' ? 'Could not hide the booking.' : 'تعذر إخفاء الحجز.'), 'error');
    }
  };

  const doctorBookings = appointments.filter((b) => b.doctorId === currentDoctor.id || b.doctorId === currentDoctor._id);
  const todayStr = new Date().toISOString().split('T')[0];
  const todayBookings = doctorBookings.filter((b) => b.date === todayStr);
  const displayedList = activeTab === 'today' ? todayBookings : doctorBookings;

  return (
    <PatientLayout>
      <div className="cf-container cf-section-padded" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div className="cf-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img src={currentDoctor.avatar} alt={currentDoctor.name} style={{ width: 76, height: 76, borderRadius: '50%', objectFit: 'cover' }} />
            <div>
            <h1 className="text-headline-md" style={{ color: 'var(--color-primary)', margin: 0 }}>
              {currentDoctor.name} — {t('بوابة الطبيب')}
            </h1>
            <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
              {t(currentDoctor.title)} • {t('تخصص:')} {t(currentDoctor.specialty)}
            </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ backgroundColor: 'var(--color-light-blue)', padding: '10px 18px', borderRadius: 10, textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-muted)' }}>{t('مواعيد اليوم')}</span>
              <strong style={{ fontSize: 20, color: 'var(--color-primary)' }}>{todayBookings.length}</strong>
            </div>
            <div style={{ backgroundColor: 'var(--color-surface-alt)', padding: '10px 18px', borderRadius: 10, border: '1px solid var(--color-outline-subtle)', textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-muted)' }}>{t('إجمالي الحجوزات')}</span>
              <strong style={{ fontSize: 20, color: 'var(--color-secondary)' }}>{doctorBookings.length}</strong>
            </div>
          </div>
          <button type="button" className="cf-btn-primary cf-btn-sm" onClick={() => setProfileEditing((value) => !value)}>
            {profileEditing ? t('إغلاق تعديل الملف') : t('تعديل بياناتي')}
          </button>
        </div>

        {profileEditing && (
          <form onSubmit={handleProfileSave} className="cf-card" style={{ display: 'grid', gap: 14 }}>
            <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('بيانات الطبيب')}</h2>
            <div className="cf-grid-2">
              <label className="cf-form-group"><span className="cf-label">{t('اسم الطبيب')}</span><input className="cf-input" required value={profile.name || ''} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
              <label className="cf-form-group"><span className="cf-label">{t('المسمى الوظيفي')}</span><input className="cf-input" required value={profile.title || ''} onChange={(e) => setProfile({ ...profile, title: e.target.value })} /></label>
              <label className="cf-form-group"><span className="cf-label">{t('رسوم الكشف (جنيه مصري)')}</span><input type="number" min="0" className="cf-input" value={profile.fee || 0} onChange={(e) => setProfile({ ...profile, fee: Number(e.target.value) })} /></label>
              <label className="cf-form-group"><span className="cf-label">{t('سنوات الخبرة')}</span><input type="number" min="0" className="cf-input" value={profile.experience || 0} onChange={(e) => setProfile({ ...profile, experience: Number(e.target.value) })} /></label>
              <label className="cf-form-group"><span className="cf-label">{t('العنوان')}</span><input className="cf-input" value={profile.room || ''} onChange={(e) => setProfile({ ...profile, room: e.target.value })} /></label>
              <label className="cf-form-group"><span className="cf-label">{t('اختيار الصورة من الجهاز')}</span><input className="cf-input" type="file" accept="image/*" onChange={handleProfileImage} /></label>
            </div>
            <label className="cf-form-group"><span className="cf-label">{t('نبذة عن الطبيب')}</span><textarea rows={3} className="cf-textarea" value={profile.bio || ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} /></label>
            {profile.avatar && <img src={profile.avatar} alt={t('صورة الطبيب')} style={{ width: 88, height: 88, borderRadius: '50%', objectFit: 'cover' }} />}
            <div><button type="submit" className="cf-btn-primary" disabled={profileSaving}>{profileSaving ? t('جارٍ الحفظ...') : t('حفظ بيانات الطبيب')}</button></div>
          </form>
        )}

        <section className="cf-card" style={{ display: 'grid', gap: 14 }}>
          <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('مواعيدي المتاحة')}</h2>
          {doctorSchedules.length > 0 ? doctorSchedules.map((schedule) => (
            <div key={schedule.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--color-outline-subtle)', paddingBlock: 8 }}>
              <span>{dayLabels[schedule.day] || schedule.day} • {schedule.startTime} — {schedule.endTime} {schedule.isHoliday ? '(إجازة)' : ''}</span>
              <button type="button" className="cf-btn-danger cf-btn-sm" onClick={() => handleScheduleDelete(schedule.id)}>{t('حذف')}</button>
            </div>
          )) : <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>{t('لا توجد مواعيد أسبوعية مضافة بعد.')}</p>}
          <form onSubmit={handleScheduleAdd} className="cf-grid-4">
            <label className="cf-form-group"><span className="cf-label">{t('اليوم')}</span><select className="cf-select" value={scheduleForm.day} onChange={(e) => setScheduleForm({ ...scheduleForm, day: e.target.value })}>{Object.entries(dayLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>
            <label className="cf-form-group"><span className="cf-label">{t('من')}</span><input type="time" required className="cf-input" value={scheduleForm.startTime} onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })} /></label>
            <label className="cf-form-group"><span className="cf-label">{t('إلى')}</span><input type="time" required className="cf-input" value={scheduleForm.endTime} onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })} /></label>
            <label className="cf-form-group"><span className="cf-label">{t('مدة الموعد')}</span><select className="cf-select" value={scheduleForm.slotDuration} onChange={(e) => setScheduleForm({ ...scheduleForm, slotDuration: Number(e.target.value) })}><option value={15}>15 {t('دقيقة')}</option><option value={30}>30 {t('دقيقة')}</option><option value={60}>60 {t('دقيقة')}</option></select></label>
            <button type="submit" className="cf-btn-secondary" style={{ gridColumn: '1 / -1' }}>{t('إضافة فترة متاحة')}</button>
          </form>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            { id: 'all', label: `${t('جميع حجوزاتي')} (${doctorBookings.length})` },
            { id: 'today', label: `${t('مواعيد اليوم')} (${todayBookings.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cf-btn-sm ${activeTab === tab.id ? 'cf-btn-primary' : 'cf-btn-secondary'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {displayedList.length === 0 ? (
          <div className="cf-card" style={{ textAlign: 'center', padding: 48, color: 'var(--color-text-muted)' }}>
            {t('لا توجد مواعيد مسجلة لك في هذا القسم حالياً.')}
          </div>
        ) : (
          <div className="cf-grid-2">
            {displayedList.map((booking) => (
              <div key={booking.id} className="cf-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)', marginBottom: 12 }}>
                    <strong dir="ltr" style={{ color: 'var(--color-primary)' }}>#{booking.id}</strong>
                    <span className={`cf-badge badge-${booking.status.toLowerCase()}`}>{booking.status}</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
                    <div><strong>{t('المريض')}:</strong> {booking.patientName}</div>
                    <div><strong>{t('التاريخ والوقت')}:</strong> <span className="tabular-nums">{booking.date} • {booking.time}</span></div>
                    <div><strong>{t('الجوال')}:</strong> <span dir="ltr">{booking.patientPhone}</span></div>
                    <div><strong>{t('البريد')}:</strong> <span dir="ltr">{booking.patientEmail}</span></div>
                    {booking.notes && (
                      <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'var(--color-surface-alt)', fontSize: 13 }}>
                        <strong>{t('ملاحظات المريض:')}</strong> {booking.notes}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--color-outline-subtle)', paddingTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    disabled={booking.status === 'Completed'}
                    onClick={async () => {
                      try {
                        await updateAppointmentStatus(booking.id, 'Completed');
                        showToast(`${t('تم تحديث حالة الموعد')} #${booking.id}: ${t('مكتمل')}`, 'success');
                      } catch (error) {
                        showToast(error.response?.data?.message || t('تعذر تحديث حالة الموعد.'), 'error');
                      }
                    }}
                    className="cf-btn-primary cf-btn-sm"
                    style={{ flex: 1 }}
                  >
                    {t('✓ إتمام الكشف (Completed)')}
                  </button>
                  <button
                    type="button"
                    disabled={booking.status === 'Cancelled'}
                    onClick={async () => {
                      try {
                        await updateAppointmentStatus(booking.id, 'Cancelled');
                        showToast(`${t('تم إلغاء الموعد')} #${booking.id}`, 'warning');
                      } catch (error) {
                        showToast(error.response?.data?.message || t('تعذر إلغاء الموعد.'), 'error');
                      }
                    }}
                    className="cf-btn-danger cf-btn-sm"
                    style={{ flex: 1 }}
                  >
                    {t('✕ إلغاء (Cancelled)')}
                  </button>
                  {['Completed', 'Cancelled'].includes(booking.status) && (
                    <button
                      type="button"
                      onClick={() => handleHideBooking(booking)}
                      className="cf-btn-secondary cf-btn-sm"
                      style={{ flex: '1 1 100%' }}
                    >
                      {lang === 'en' ? 'Remove' : 'إزالة'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
