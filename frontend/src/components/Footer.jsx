import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const CLINIC_ADDRESS = 'عيادة مدينة نصر الشاملة، ٤٦ شارع الطيران أمام التأمين الصحي، Manteqet Al Cinema, Nasr City, Cairo Governorate';
const CLINIC_MAPS_URL = 'https://maps.app.goo.gl/mJPNVSDxNPpv96S9A';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="cf-footer no-print">
      <div className="cf-container cf-footer-inner">
        <Link to="/" className="cf-brand" style={{ color: 'var(--color-on-primary)' }}>
          <img src="/logo1.png" alt="ClinicFlow" style={{ width: 104, maxHeight: 74, objectFit: 'contain' }} />
        </Link>

        <nav aria-label={t('روابط التذييل')} className="cf-footer-links">
          <Link to="/" className="cf-footer-link">{t('الرئيسية')}</Link>
          <Link to="/about" className="cf-footer-link">{t('عن العيادة')}</Link>
          <Link to="/specialties" className="cf-footer-link">{t('التخصصات والأطباء')}</Link>
          <Link to="/contact" className="cf-footer-link">{t('تواصل معنا')}</Link>
          <Link to="/staff-portal" className="cf-footer-link">Staff Portal</Link>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 420 }}>
          <span style={{ fontWeight: 700 }}>{t('عنوان العيادة')}</span>
          <a
            href={CLINIC_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="فتح موقع عيادة مدينة نصر الشاملة على خرائط Google"
            style={{ color: 'inherit', opacity: 0.92, textDecoration: 'underline', lineHeight: 1.7 }}
          >
            {CLINIC_ADDRESS}
          </a>
        </div>

        <p className="text-body-md" style={{ margin: 0, opacity: 0.9 }}>
          © 2026 ClinicFlow. {t('جميع الحقوق محفوظة.')}
        </p>
      </div>
    </footer>
  );
}
