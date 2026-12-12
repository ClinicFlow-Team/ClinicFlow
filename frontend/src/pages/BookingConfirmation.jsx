import { Link, useParams } from 'react-router-dom';
import PatientLayout from '../layouts/PatientLayout';
import { useClinic } from '../context/ClinicContext';
import { useLanguage } from '../context/LanguageContext';

export default function BookingConfirmation() {
  const { bookingId } = useParams();
  const { appointments } = useClinic();
  const { t, lang } = useLanguage();

  const booking = appointments.find((b) => b.id === bookingId) || appointments[0];

  if (!booking) {
    return (
      <PatientLayout>
        <div className="cf-container cf-section-padded" style={{ maxWidth: 600, textAlign: 'center' }}>
          <div className="cf-card">
            <h1 style={{ color: 'var(--color-primary)' }}>{t('لم يتم العثور على بيانات الحجز')}</h1>
            <Link to="/booking/doc-1" className="cf-btn-primary">{t('حجز موعد جديد')}</Link>
          </div>
        </div>
      </PatientLayout>
    );
  }

  return (
    <PatientLayout>
      <div className="cf-container cf-section-padded" style={{ maxWidth: 680 }}>
        <section className="cf-card print-area" style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 38 }}>check_circle</span>
          </div>

          <div>
            <h1 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: '0 0 6px' }}>
              {t('تم تأكيد حجز موعدك بنجاح')}
            </h1>
            <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
              {t('شكراً لاختيارك عيادة ClinicFlow. يرجى الاحتفاظ برقم المرجع عند الحضور.')}
            </p>
          </div>

          <div style={{ width: '100%', borderRadius: 12, backgroundColor: 'var(--color-light-blue)', border: '1px solid var(--color-outline-subtle)', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{t('رقم المرجع')}</span>
            <span className="tabular-nums" dir="ltr" style={{ fontWeight: 800, fontSize: 22, color: 'var(--color-primary)' }}>
              #{booking.id}
            </span>
          </div>

          <div style={{ width: '100%', backgroundColor: 'var(--color-surface-alt)', borderRadius: 12, border: '1px solid var(--color-outline-subtle)', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{t('الطبيب')}</span>
              <strong style={{ color: 'var(--color-primary)' }}>{booking.doctorName} ({t(booking.specialty)})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{t('التاريخ والوقت')}</span>
              <strong className="tabular-nums">{booking.date} • {booking.time}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{t('اسم المريض')}</span>
              <strong>{booking.patientName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{t('رقم الجوال')}</span>
              <span dir="ltr">{booking.patientPhone}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{t('البريد الإلكتروني')}</span>
              <span dir="ltr">{booking.patientEmail}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{lang === 'en' ? 'Booking fee' : 'سعر الحجز'}</span>
              <strong dir="ltr" style={{ color: 'var(--color-primary)' }}>
                {Number(booking.fee ?? 350).toLocaleString()} {lang === 'en' ? 'EGP' : 'ج.م'}
              </strong>
            </div>
          </div>

          <div className="no-print" style={{ width: '100%', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
            <button type="button" onClick={() => window.print()} className="cf-btn-outline">
              <span className="material-symbols-outlined">picture_as_pdf</span>
              <span>{t('تحميل / طباعة إيصال الحجز (PDF)')}</span>
            </button>
            <Link to="/" className="cf-btn-primary">
              <span className="material-symbols-outlined">home</span>
              <span>{t('العودة إلى الرئيسية')}</span>
            </Link>
          </div>
        </section>
      </div>
    </PatientLayout>
  );
}
