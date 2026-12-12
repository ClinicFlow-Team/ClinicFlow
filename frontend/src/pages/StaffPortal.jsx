import { Link } from 'react-router-dom';
import PatientLayout from '../layouts/PatientLayout';
import { useLanguage } from '../context/LanguageContext';

export default function StaffPortal() {
  const { lang } = useLanguage();
  const isArabic = lang === 'ar';

  return (
    <PatientLayout>
      <section className="cf-section-padded">
        <div className="cf-container" style={{ maxWidth: 900 }}>
          <header style={{ textAlign: 'center', marginBottom: 32 }}>
            <span className="cf-badge" style={{ margin: '0 auto 14px' }}>
              {isArabic ? 'للموظفين فقط' : 'STAFF ACCESS'}
            </span>
            <h1
              className="text-headline-lg"
              style={{ color: 'var(--color-primary)', margin: '0 0 10px' }}
            >
              {isArabic ? 'بوابة الموظفين' : 'Staff Portal'}
            </h1>
            <p
              className="text-body-md"
              style={{ color: 'var(--color-text-muted)', maxWidth: 560, margin: '0 auto', lineHeight: 1.8 }}
            >
              {isArabic
                ? 'اختر نوع حسابك للانتقال إلى صفحة تسجيل الدخول المناسبة.'
                : 'Choose your account type to continue to the appropriate sign-in page.'}
            </p>
          </header>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 20,
            }}
          >
            <Link
              to="/admin/login"
              className="cf-card-interactive"
              aria-label={isArabic ? 'الانتقال إلى تسجيل دخول الإدارة' : 'Go to administrator sign in'}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 12,
                minHeight: 230,
                textDecoration: 'none',
              }}
            >
              <div className="cf-icon-box" aria-hidden="true">
                <span className="material-symbols-outlined">admin_panel_settings</span>
              </div>
              <h2 className="text-headline-sm" style={{ margin: 0, color: 'var(--color-primary)' }}>
                {isArabic ? 'مسؤول الإدارة' : 'Administrator'}
              </h2>
              <p className="text-body-md" style={{ margin: 0, color: 'var(--color-text-muted)', lineHeight: 1.7 }}>
                {isArabic
                  ? 'الدخول إلى لوحة إدارة العيادة والأطباء والحجوزات.'
                  : 'Access clinic, doctor, and appointment management.'}
              </p>
              <span className="cf-btn-primary" style={{ marginTop: 'auto' }}>
                {isArabic ? 'تسجيل دخول الإدارة' : 'Admin sign in'}
                <span className="material-symbols-outlined" aria-hidden="true" style={{ fontSize: 18 }}>
                  arrow_forward
                </span>
              </span>
            </Link>

            <Link
              to="/doctor/dashboard"
              className="cf-card-interactive"
              aria-label={isArabic ? 'الانتقال إلى بوابة الطبيب' : 'Go to doctor sign in'}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 12,
                minHeight: 230,
                textDecoration: 'none',
              }}
            >
              <div className="cf-icon-box" aria-hidden="true">
                <span className="material-symbols-outlined">medical_services</span>
              </div>
              <h2 className="text-headline-sm" style={{ margin: 0, color: 'var(--color-primary)' }}>
                {isArabic ? 'الطبيب' : 'Doctor'}
              </h2>
              <p className="text-body-md" style={{ margin: 0, color: 'var(--color-text-muted)', lineHeight: 1.7 }}>
                {isArabic
                  ? 'الدخول إلى بوابة الطبيب لمتابعة الحجوزات والمواعيد.'
                  : 'Access the doctor portal to manage appointments and schedules.'}
              </p>
              <span className="cf-btn-primary" style={{ marginTop: 'auto' }}>
                {isArabic ? 'تسجيل دخول الطبيب' : 'Doctor sign in'}
                <span className="material-symbols-outlined" aria-hidden="true" style={{ fontSize: 18 }}>
                  arrow_forward
                </span>
              </span>
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <Link to="/" className="cf-footer-link" style={{ color: 'var(--color-primary)' }}>
              {isArabic ? 'العودة إلى الموقع الرئيسي' : 'Back to website'}
            </Link>
          </div>
        </div>
      </section>
    </PatientLayout>
  );
}
