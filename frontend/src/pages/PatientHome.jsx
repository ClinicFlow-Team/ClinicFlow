import { Link } from 'react-router-dom';
import PatientLayout from '../layouts/PatientLayout';
import { useClinic } from '../context/ClinicContext';
import { useLanguage } from '../context/LanguageContext';

export default function PatientHome() {
  const { specialties, doctors, siteSettings } = useClinic();
  const { t, lang } = useLanguage();

  return (
    <PatientLayout>
      {/* Hero Section */}
      <section className="cf-section-surface">
        <div className="cf-container cf-section-padded cf-hero-grid">
          <div className="cf-col-6" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <div className="cf-badge">
              <span className="material-symbols-outlined" aria-hidden="true">verified</span>
              <span>{t('رعاية طبية موثوقة ومبسطة')}</span>
            </div>

            <h1 className="text-display-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>
              {t('رعايتك الصحية تبدأ بحجز موعد بكل سهولة')}
            </h1>

            <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
              {t('مرحباً بكم في عيادة ClinicFlow الطبية. نوفر لكم نخبة من الأطباء في التخصصات الرئيسية مع إمكانية استعراض الجداول المتاحة وحجز موعدكم إلكترونياً في دقائق.')}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-md)', paddingTop: 'var(--space-sm)' }}>
              <Link to="/booking/doc-1" className="cf-btn-primary cf-btn-lg">
                <span className="material-symbols-outlined" aria-hidden="true">event_available</span>
                <span>{t('احجز موعداً الآن')}</span>
              </Link>
              <Link to="/specialties" className="cf-btn-secondary cf-btn-lg">
                <span>{t('تصفح الأطباء والتخصصات')}</span>
              </Link>
            </div>
          </div>

          <div className="cf-col-6">
            <div className="cf-media-frame">
              <img
                src="/clinic-reception.jpg"
                alt={t('استقبال عيادة ClinicFlow الطبية')}
              />
            </div>
          </div>
        </div>
      </section>

      {/* About Preview Section */}
      <section className="cf-section-padded">
        <div className="cf-container cf-hero-grid">
          <div className="cf-col-5">
            <div className="cf-media-frame" style={{ backgroundColor: 'var(--color-surface)' }}>
              <img
                src="/clinic-consultation.jpg"
                alt={t('طبيب يستشير مريضاً في العيادة')}
                style={{ height: '288px' }}
              />
            </div>
          </div>

          <div className="cf-col-7" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <h2 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>
              {t('عن عيادة ClinicFlow')}
            </h2>
            <p className="text-body-lg" style={{ color: 'var(--color-on-surface)', margin: 0 }}>
              {t('تأسست ClinicFlow لتقديم تجربة طبية مريحة وواضحة للمرضى وعائلاتهم. نركز على تقليل وقت الانتظار من خلال تنظيم مواعيد الأطباء وإتاحة الحجز المباشر عبر الإنترنت دون تعقيد.')}
            </p>

            <div className="cf-grid-3" style={{ paddingTop: 'var(--space-sm)' }}>
              <div className="cf-card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <span className="text-headline-md tabular-nums" style={{ color: 'var(--color-secondary)' }}>{specialties.length}</span>
                <span className="text-body-md" style={{ color: 'var(--color-text-muted)' }}>{t('تخصصات طبية')}</span>
              </div>
              <div className="cf-card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <span className="text-headline-md tabular-nums" style={{ color: 'var(--color-secondary)' }}>{doctors.length}</span>
                <span className="text-body-md" style={{ color: 'var(--color-text-muted)' }}>{t('أطباء مختصون')}</span>
              </div>
              <div className="cf-card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <span className="text-headline-md tabular-nums" style={{ color: 'var(--color-secondary)' }}>{siteSettings.workDays || 7}</span>
                <span className="text-body-md" style={{ color: 'var(--color-text-muted)' }}>{t('أيام عمل أسبوعياً')}</span>
              </div>
            </div>

            <div style={{ paddingTop: 'var(--space-xs)' }}>
              <Link
                to="/about"
                className="text-label-lg"
                style={{ color: 'var(--color-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <span>{t('اعرف المزيد عن ClinicFlow')}</span>
                <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Four Specialty Cards */}
      <section className="cf-section-surface-both cf-section-padded">
        <div className="cf-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 'var(--space-md)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
              <h2 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>
                {t('التخصصات الطبية')}
              </h2>
              <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                {t('اختر التخصص المناسب لعرض الأطباء والمواعيد المتاحة.')}
              </p>
            </div>
            <Link
              to="/specialties"
              className="text-label-lg"
              style={{ color: 'var(--color-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <span>{t('عرض جميع الأطباء')}</span>
              <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
            </Link>
          </div>

          <div className="cf-grid-4">
            {specialties.map((spec) => {
              const count = doctors.filter((doctor) => doctor.specialtyId === spec.id).length;
              const countLabel = lang === 'en'
                ? `${count} ${count === 1 ? 'doctor' : 'doctors'}`
                : count === 1 ? 'طبيب واحد' : count === 2 ? 'طبيبان' : `${count} أطباء`;
              return (
              <Link
                key={spec.id}
                to={`/specialties?specialty=${spec.id}`}
                className="cf-card-interactive"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--space-md)', height: '100%' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                  <div className="cf-icon-box">
                    <span className="material-symbols-outlined" aria-hidden="true">{spec.icon || 'medical_services'}</span>
                  </div>
                  <div>
                    <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>
                      {lang === 'en' ? (spec.enName || t(spec.name)) : spec.name}
                    </h3>
                    <p className="text-body-md" style={{ color: 'var(--color-secondary)', fontWeight: 600, margin: '4px 0 0' }}>
                      {countLabel}
                    </p>
                  </div>
                </div>
                <p className="text-body-md" style={{ color: 'var(--color-on-surface)', margin: 0 }}>
                  {t(spec.description)}
                </p>
              </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Doctors Preview */}
      <section className="cf-section-padded">
        <div className="cf-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 'var(--space-md)' }}>
            <div>
              <h2 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('نخبة أطبائنا')}</h2>
              <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
                {t('استعرض ملفات الأطباء واحجز موعدك مباشرة.')}
              </p>
            </div>
            <Link to="/specialties" className="cf-btn-secondary cf-btn-sm">{t('تصفح كل الأطباء')}</Link>
          </div>

          <div className="cf-grid-4">
            {doctors.slice(0, 4).map((doc) => (
              <div key={doc.id} className="cf-card-interactive" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <img src={doc.avatar} alt={doc.name} style={{ width: '100%', height: 190, objectFit: 'cover' }} />
                <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                  <div>
                    <span className="cf-badge" style={{ marginBottom: 8 }}>{t(doc.specialty)}</span>
                    <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: '0 0 4px' }}>{doc.name}</h3>
                    <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: 0 }}>{t(doc.title)}</p>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <Link to={`/doctor/${doc.id}`} className="cf-btn-secondary cf-btn-sm">{t('التفاصيل')}</Link>
                    <Link to={`/booking/${doc.id}`} className="cf-btn-primary cf-btn-sm">{t('حجز')}</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Quick Card */}
      <section style={{ paddingBottom: 'var(--space-2xl)' }}>
        <div className="cf-container">
          <div className="cf-card cf-grid-3" style={{ padding: 'var(--space-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
              <div className="cf-icon-box-sm">
                <span className="material-symbols-outlined">location_on</span>
              </div>
              <div>
                <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('عنوان العيادة')}</h3>
                <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
                  {siteSettings.address}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
              <div className="cf-icon-box-sm">
                <span className="material-symbols-outlined">call</span>
              </div>
              <div>
                <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('رقم التواصل')}</h3>
                <p className="text-body-md tabular-nums" dir="ltr" style={{ color: 'var(--color-text-muted)', margin: '4px 0 0', textAlign: 'right' }}>
                  {siteSettings.phone}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
              <div className="cf-icon-box-sm">
                <span className="material-symbols-outlined">schedule</span>
              </div>
              <div>
                <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('ساعات العمل')}</h3>
                <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
                  {siteSettings.workHours}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PatientLayout>
  );
}
