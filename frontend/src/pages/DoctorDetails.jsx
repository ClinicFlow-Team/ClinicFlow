import { Link, useParams } from 'react-router-dom';
import PatientLayout from '../layouts/PatientLayout';
import { useClinic } from '../context/ClinicContext';
import { useLanguage } from '../context/LanguageContext';

const DAYS = {
  Saturday: ['السبت', 'Saturday'],
  Sunday: ['الأحد', 'Sunday'],
  Monday: ['الإثنين', 'Monday'],
  Tuesday: ['الثلاثاء', 'Tuesday'],
  Wednesday: ['الأربعاء', 'Wednesday'],
  Thursday: ['الخميس', 'Thursday'],
  Friday: ['الجمعة', 'Friday'],
};

export default function DoctorDetails() {
  const { doctorId } = useParams();
  const { doctors, schedules } = useClinic();
  const { t, lang } = useLanguage();

  const doctor = doctors.find((d) => d.id === doctorId) || doctors[0];
  const doctorSchedules = schedules.filter((s) => s.doctorId === doctor?.id);

  if (!doctor) {
    return (
      <PatientLayout>
        <div className="cf-container cf-section-padded" style={{ textAlign: 'center' }}>
          <h2>{t('الطبيب غير موجود')}</h2>
          <Link to="/specialties" className="cf-btn-primary">{t('العودة لقائمة الأطباء')}</Link>
        </div>
      </PatientLayout>
    );
  }

  return (
    <PatientLayout>
      <div className="cf-container cf-section-padded">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: 13, color: 'var(--color-text-muted)' }}>
          <Link to="/" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{t('الرئيسية')}</Link>
          <span>/</span>
          <Link to="/specialties" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{t(doctor.specialty)}</Link>
          <span>/</span>
          <strong>{doctor.name}</strong>
        </div>

        <div className="cf-hero-grid" style={{ alignItems: 'start' }}>
          <div className="cf-col-7 cf-card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 22, alignItems: 'center', marginBottom: 24 }}>
              <img
                src={doctor.avatar}
                alt={doctor.name}
                style={{ width: 120, height: 120, borderRadius: 16, objectFit: 'cover' }}
              />
              <div>
                <span className="cf-badge" style={{ marginBottom: 8 }}>{t(doctor.specialty)}</span>
                <h1 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: '0 0 4px' }}>{doctor.name}</h1>
                <p style={{ margin: '0 0 10px', color: 'var(--color-text-muted)', fontSize: 14 }}>{doctor.title}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13 }}>
                  <span style={{ fontWeight: 700 }}>
                  <span style={{ color: '#F59E0B' }}>★</span> {doctor.rating} ({doctor.reviewsCount} {t('تقييم')})
                  </span>
                  <span><strong>{doctor.experience}</strong> {t('سنوات خبرة')}</span>
                  <span>{t('العنوان')}: {doctor.room}</span>
                </div>
              </div>
            </div>

            <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: '0 0 8px' }}>{t('نبذة عن الطبيب')}</h3>
            <p style={{ margin: '0 0 24px', color: 'var(--color-on-surface)', lineHeight: 1.8 }}>{doctor.bio}</p>

            <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary)' }}>calendar_clock</span>
              <span>{t('جدول عمل الطبيب الأسبوعي')}</span>
            </h3>

            {doctorSchedules.length === 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {(doctor.slots || []).map((slot) => (
                  <span key={slot} className="cf-badge">{slot}</span>
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {doctorSchedules.map((sch) => (
                  <div
                    key={sch.id}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 10,
                      backgroundColor: 'var(--color-surface-alt)',
                      border: '1px solid var(--color-outline-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <strong>{DAYS[sch.day]?.[lang === 'ar' ? 0 : 1] || sch.day}</strong>
                    {sch.isHoliday ? (
                      <span className="cf-badge badge-cancelled">{t('إجازة أسبوعية')}</span>
                    ) : (
                      <span style={{ fontSize: 14, color: 'var(--color-primary)', fontWeight: 700 }} dir="ltr">
                        {sch.startTime} — {sch.endTime} ({sch.slots.length} {t('مواعيد')})
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cf-col-5 cf-card" style={{ padding: 26, position: 'sticky', top: 96 }}>
            <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: '0 0 16px' }}>{t('ملخص الحجز')}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-outline-subtle)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{t('رسوم الكشف')}</span>
              <strong style={{ fontSize: 18, color: 'var(--color-primary)' }}>{doctor.fee} ج.م</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-outline-subtle)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{t('العنوان')}</span>
              <strong style={{ fontSize: 13 }}>{doctor.room}</strong>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '18px 0 22px', fontSize: 14 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--color-success)', fontSize: 18 }}>check_circle</span>
                {t('تأكيد فوري ورقم مرجعي للحجز')}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--color-success)', fontSize: 18 }}>notifications_active</span>
                {t('تذكير تلقائي بالموعد عبر البريد الإلكتروني')}
              </span>
            </div>
            <Link to={`/booking/${doctor.id}`} className="cf-btn-primary cf-btn-lg" style={{ width: '100%' }}>
              <span className="material-symbols-outlined">calendar_month</span>
              <span>{t('متابعة وحجز الموعد')}</span>
            </Link>
          </div>
        </div>
      </div>
    </PatientLayout>
  );
}
