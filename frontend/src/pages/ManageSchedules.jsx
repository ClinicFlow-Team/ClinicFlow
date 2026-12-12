import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

const DAYS_OF_WEEK = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DAYS = {
  Saturday: ['السبت', 'Saturday'],
  Sunday: ['الأحد', 'Sunday'],
  Monday: ['الإثنين', 'Monday'],
  Tuesday: ['الثلاثاء', 'Tuesday'],
  Wednesday: ['الأربعاء', 'Wednesday'],
  Thursday: ['الخميس', 'Thursday'],
  Friday: ['الجمعة', 'Friday'],
};

export default function ManageSchedules() {
  const {
    doctors,
    schedules,
    checkScheduleOverlap,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    removeSlotFromSchedule,
  } = useClinic();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();

  const [selectedDoctor, setSelectedDoctor] = useState('all');
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    doctorId: doctors[0]?.id || 'doc-1',
    day: 'Saturday',
    startTime: '14:00',
    endTime: '18:00',
    slotDuration: 30,
    isHoliday: false,
  });

  const liveOverlapCheck = useMemo(() => {
    if (form.isHoliday) return { conflict: false };
    return checkScheduleOverlap({
      doctorId: form.doctorId,
      day: form.day,
      startTime: form.startTime,
      endTime: form.endTime,
      excludeId: editingId,
    });
  }, [form, editingId, checkScheduleOverlap]);

  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => selectedDoctor === 'all' || s.doctorId === selectedDoctor);
  }, [schedules, selectedDoctor]);

  const [savingSchedule, setSavingSchedule] = useState(false);

  // Backend doctors load asynchronously; replace any stale local/demo ID with a real MongoDB ID.
  useEffect(() => {
    if (!doctors.length) return;
    setForm((current) => {
      const currentDoctorExists = doctors.some((doctor) => String(doctor.id) === String(current.doctorId));
      return currentDoctorExists ? current : { ...current, doctorId: doctors[0].id };
    });
  }, [doctors]);

  const selectedDoctorExists = doctors.some((doctor) => String(doctor.id) === String(form.doctorId));

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    setSavingSchedule(true);
    try {
      if (!selectedDoctorExists) {
        throw new Error(t('يرجى اختيار طبيب من القائمة بعد تحميل بيانات الأطباء.'));
      }
      if (editingId) {
        await updateSchedule(editingId, form);
        showToast(t('تم تحديث جدول عمل الطبيب بنجاح.'), 'success');
        setEditingId(null);
      } else {
        await addSchedule(form);
        showToast(t('تم حفظ الجدول بنجاح.'), 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || t('تعذر حفظ الجدول.'), 'error');
    } finally {
      setSavingSchedule(false);
    }
  };

  const startEdit = (sch) => {
    setEditingId(sch.id);
    setForm({
      doctorId: sch.doctorId,
      day: sch.day,
      startTime: sch.startTime || '10:00',
      endTime: sch.endTime || '14:00',
      slotDuration: sch.slotDuration || 30,
      isHoliday: !!sch.isHoliday,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getDoctorName = (id) => doctors.find((d) => d.id === id)?.name || t('طبيب');

  return (
    <AdminLayout title="إدارة جداول الأطباء" subtitle="تحديد أيام العمل والإجازات والمواعيد المتاحة ومنع التداخل تلقائياً">
      <div className="cf-hero-grid" style={{ alignItems: 'start' }}>
        <div className="cf-col-5 cf-card" style={{ position: 'sticky', top: 96 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>
              {editingId ? t('تعديل جدول عمل الطبيب') : t('إضافة جدول عمل / إجازة')}
            </h2>
            {editingId && (
              <button type="button" onClick={() => setEditingId(null)} className="cf-btn-secondary cf-btn-sm">{t('إلغاء')}</button>
            )}
          </div>

          <form onSubmit={handleSaveSchedule} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="cf-form-group">
              <label className="cf-label">{t('اختر الطبيب')}</label>
              <select
                className="cf-select"
                value={form.doctorId || ''}
                disabled={!doctors.length || Boolean(editingId)}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              >
                {!doctors.length && <option value="">{t('لا يوجد أطباء متاحون')}</option>}
                {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} ({t(d.specialty)})</option>)}
              </select>
              {editingId && (
                <small style={{ color: 'var(--color-text-muted)' }}>
                  {t('لا يمكن نقل الجدول إلى طبيب آخر أثناء التعديل؛ احفظ التعديل للطبيب الحالي.')}
                </small>
              )}
            </div>

            <div className="cf-form-group">
              <label className="cf-label">{t('يوم الأسبوع')}</label>
              <select className="cf-select" value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
                {DAYS_OF_WEEK.map((day) => <option key={day} value={day}>{DAYS[day][lang === 'ar' ? 0 : 1]}</option>)}
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, backgroundColor: form.isHoliday ? 'var(--color-error-bg)' : 'var(--color-surface-alt)', cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>
              <input
                type="checkbox"
                checked={form.isHoliday}
                onChange={(e) => setForm({ ...form, isHoliday: e.target.checked })}
              />
              <span>{t('تحديد هذا اليوم كإجازة رسمية للطبيب')}</span>
            </label>

            {!form.isHoliday && (
              <>
                <div className="cf-grid-2">
                  <div className="cf-form-group">
                    <label className="cf-label">{t('وقت البداية')}</label>
                    <input type="time" className="cf-input" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
                  </div>
                  <div className="cf-form-group">
                    <label className="cf-label">{t('وقت النهاية')}</label>
                    <input type="time" className="cf-input" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
                  </div>
                </div>

                <div className="cf-form-group">
                  <label className="cf-label">{t('مدة الكشف (بالدقائق)')}</label>
                  <select className="cf-select" value={form.slotDuration} onChange={(e) => setForm({ ...form, slotDuration: Number(e.target.value) })}>
                    <option value={15}>15 {t('دقيقة')}</option>
                    <option value={20}>20 {t('دقيقة')}</option>
                    <option value={30}>30 {t('دقيقة')}</option>
                    <option value={45}>45 {t('دقيقة')}</option>
                    <option value={60}>60 {t('دقيقة')}</option>
                  </select>
                </div>
              </>
            )}

            {liveOverlapCheck.conflict ? (
              <div className="cf-error-msg">{liveOverlapCheck.reason}</div>
            ) : (
              <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', fontSize: 13, fontWeight: 700 }}>
                ✓ {t('لا يوجد تداخل في المواعيد ليوم')} {DAYS[form.day][lang === 'ar' ? 0 : 1]}.
              </div>
            )}

            <button type="submit" disabled={!selectedDoctorExists || liveOverlapCheck.conflict || savingSchedule} className="cf-btn-primary">
              {savingSchedule ? t('جارٍ الحفظ...') : editingId ? t('تحديث الجدول') : t('حفظ الجدول')}
            </button>
          </form>
        </div>

        <div className="cf-col-7" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="cf-card" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <strong>{t('الجداول النشطة')} ({filteredSchedules.length})</strong>
            <select className="cf-select" style={{ maxWidth: 250 }} value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)}>
              <option value="all">{t('جميع الأطباء')}</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          {filteredSchedules.map((sch) => (
            <div key={sch.id} className="cf-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <strong style={{ fontSize: 16, color: 'var(--color-primary)' }}>{getDoctorName(sch.doctorId)}</strong>
                    <span className={`cf-badge ${sch.isHoliday ? 'badge-cancelled' : 'badge-confirmed'}`}>
                      {DAYS[sch.day]?.[lang === 'ar' ? 0 : 1] || sch.day}
                    </span>
                  </div>
                  {sch.isHoliday ? (
                    <div style={{ color: 'var(--color-error)', fontSize: 13, fontWeight: 700 }}>{t('إجازة أسبوعية (الحجز مغلق)')}</div>
                  ) : (
                    <div style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
                      {t('الفترة:')} <strong dir="ltr">{sch.startTime} — {sch.endTime}</strong> ({sch.slotDuration} {t('دقيقة لكل كشف')})
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={() => startEdit(sch)} className="cf-btn-secondary cf-btn-sm">{t('تعديل')}</button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteSchedule(sch.id);
                        showToast(t('تم حذف الجدول.'), 'info');
                      } catch (error) {
                        showToast(error.response?.data?.message || t('تعذر حذف الجدول.'), 'error');
                      }
                    }}
                    className="cf-btn-danger cf-btn-sm"
                  >
                    {t('حذف')}
                  </button>
                </div>
              </div>

              {!sch.isHoliday && (
                <div style={{ borderTop: '1px solid var(--color-outline-subtle)', paddingTop: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: 8 }}>
                    {t('المواعيد المتاحة')} ({sch.slots.length}):
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                    {sch.slots.map((slot) => (
                      <span key={slot} className="cf-badge tabular-nums" style={{ gap: 6 }}>
                        <span>{slot}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await removeSlotFromSchedule(sch.id, slot);
                              showToast(`${t('تم حذف الموعد')} ${slot}.`, 'info');
                            } catch (error) {
                              showToast(error.response?.data?.message || t('تعذر حذف الموعد.'), 'error');
                            }
                          }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontWeight: 800 }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
