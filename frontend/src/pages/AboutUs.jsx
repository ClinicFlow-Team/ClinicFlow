import { Link } from 'react-router-dom';
import PatientLayout from '../layouts/PatientLayout';
import { DEFAULT_SITE_SETTINGS, useClinic } from '../context/ClinicContext';
import { useLanguage } from '../context/LanguageContext';

const PLATFORM_FEATURES = [
  {
    icon: 'event_available',
    title: 'حجز فوري ومباشر',
    description: 'استعرض المواعيد المتاحة لكل طبيب في الوقت الفعلي واحجز زيارتك خلال دقائق دون الحاجة إلى مكالمات طويلة أو انتظار.',
  },
  {
    icon: 'medical_services',
    title: 'تخصصات طبية متكاملة',
    description: 'نوفر أطباء متخصصين في عدة مجالات طبية مع إمكانية استعراض المواعيد والحجز بسهولة.',
  },
  {
    icon: 'schedule',
    title: 'تقليل وقت الانتظار',
    description: 'نظام جدولة دقيق ينظم تدفق المراجعين داخل العيادة لضمان دخولك في موعدك المحدد بكل راحة وخصوصية.',
  },
  {
    icon: 'verified_user',
    title: 'ملفات أطباء شفافة',
    description: 'اطلع على مؤهلات كل طبيب، سنوات الخبرة، والتخصص الدقيق قبل اختيار الموعد الأنسب لك ولعائلتك.',
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: 'touch_app',
    title: 'تجربة استخدام سهلة وواضحة',
    description: 'واجهة عربية مصممة بعناية تناسب جميع الفئات العمرية، تتيح لك الوصول إلى الطبيب والموعد في خطوات بسيطة ومباشرة.',
  },
  {
    icon: 'notifications_active',
    title: 'تأكيد فوري وتنظيم للمواعيد',
    description: 'بمجرد إتمام الحجز تحصل على تأكيد واضح بتفاصيل الزيارة والطبيب وتذكير تلقائي قبل الموعد.',
  },
  {
    icon: 'health_and_safety',
    title: 'معايير رعاية طبية موثوقة',
    description: 'نلتزم بتوفير بيئة علاجية آمنة ومريحة تجمع بين الكفاءة الطبية والاهتمام الإنساني بكل مريض.',
  },
];

export default function AboutUs() {
  const { siteSettings } = useClinic();
  const { t } = useLanguage();
  const clinicStatsSource = siteSettings.aboutStats?.length ? siteSettings.aboutStats : DEFAULT_SITE_SETTINGS.aboutStats;
  const clinicStats = clinicStatsSource.map((stat, index) => (
    index === 0 ? { ...stat, value: '+5' } : index === 1 ? { ...stat, value: '+10' } : stat
  ));
  return (
    <PatientLayout>
      <section className="cf-section-surface">
        <div className="cf-container cf-section-padded cf-hero-grid">
          <div className="cf-col-6" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <div className="cf-badge">
              <span className="material-symbols-outlined">verified</span>
              <span>{t('تعرّف على منصة ClinicFlow')}</span>
            </div>

            <h1 className="text-display-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>
              {t('نُعيد تعريف تجربة الرعاية الصحية لتكون أكثر سهولة وتنظيماً')}
            </h1>

            <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
              {t('ClinicFlow هي منصة رقمية متكاملة لإدارة العيادات وحجز المواعيد الطبية، صُممت لتربط المرضى بنخبة من الأطباء المختصين وتجعل رحلة الحصول على الرعاية الصحية واضحة ومريحة منذ اللحظة الأولى.')}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-md)', paddingTop: 'var(--space-sm)' }}>
              <Link to="/specialties" className="cf-btn-primary">
                <span className="material-symbols-outlined">medical_information</span>
                <span>{t('استكشف التخصصات والأطباء')}</span>
              </Link>
              <Link to="/booking/doc-1" className="cf-btn-secondary cf-btn-lg">
                <span>{t('احجز موعدك الآن')}</span>
              </Link>
            </div>
          </div>

          <div className="cf-col-6">
            <div className="cf-media-frame">
              <img
                src="/clinic-interior.jpg"
                alt={t('عيادة ClinicFlow الطبية')}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="cf-section-surface-both cf-section-padded">
        <div className="cf-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
          <div>
            <h2 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('رؤيتنا ورسالتنا')}</h2>
            <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
              {t('المبادئ التي توجه عملنا اليومي لتطوير خدمات الرعاية الصحية في ClinicFlow.')}
            </p>
          </div>

          <div className="cf-grid-2">
            <article className="cf-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                <div className="cf-icon-box"><span className="material-symbols-outlined">visibility</span></div>
                <div>
                  <span className="text-label-sm" style={{ color: 'var(--color-secondary)' }}>Vision</span>
                  <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('رؤيتنا')}</h3>
                </div>
              </div>
              <p className="text-body-lg" style={{ margin: 0 }}>
                {t('أن نكون المنصة الطبية الرائدة والأكثر ثقة في تسهيل الوصول إلى الرعاية الصحية المتخصصة، من خلال دمج البساطة الرقمية مع الجودة الطبية العالية لكل مريض وعائلة.')}
              </p>
            </article>

            <article className="cf-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                <div className="cf-icon-box"><span className="material-symbols-outlined">flag</span></div>
                <div>
                  <span className="text-label-sm" style={{ color: 'var(--color-secondary)' }}>Mission</span>
                  <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('رسالتنا')}</h3>
                </div>
              </div>
              <p className="text-body-lg" style={{ margin: 0 }}>
                {t('تمكين المرضى من استكشاف التخصصات الطبية وحجز مواعيدهم بكل شفافية وسرعة، ودعم الكوادر الطبية بأدوات تنظيمية فعّالة تقلل أوقات الانتظار وترتقي بجودة الخدمة العلاجية.')}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="cf-section-padded">
        <div className="cf-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
          <div>
            <h2 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('مميزات المنصة والقيمة التي نقدمها')}</h2>
          </div>

          <div className="cf-grid-4">
            {PLATFORM_FEATURES.map((feature) => (
              <article key={feature.title} className="cf-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <div className="cf-icon-box"><span className="material-symbols-outlined">{feature.icon}</span></div>
                <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t(feature.title)}</h3>
                <p className="text-body-md" style={{ margin: 0 }}>{t(feature.description)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cf-section-surface-both cf-section-padded">
        <div className="cf-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
          <div>
            <h2 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('لماذا تختار ClinicFlow؟')}</h2>
          </div>
          <div className="cf-grid-3">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <article key={item.title} className="cf-card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <div className="cf-icon-box"><span className="material-symbols-outlined">{item.icon}</span></div>
                <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t(item.title)}</h3>
                <p className="text-body-md" style={{ margin: 0 }}>{t(item.description)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cf-section-padded">
        <div className="cf-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
          <h2 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('ClinicFlow في أرقام')}</h2>
          <div className="cf-grid-4">
            {clinicStats.map((stat) => (
              <div key={stat.label} className="cf-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="text-headline-lg tabular-nums" dir="ltr" style={{ color: 'var(--color-secondary)' }}>{stat.value}</span>
                  <div className="cf-icon-box-sm"><span className="material-symbols-outlined">{stat.icon}</span></div>
                </div>
                <span className="text-title-md" style={{ color: 'var(--color-primary)' }}>{t(stat.label)}</span>
                <span className="text-label-sm" style={{ color: 'var(--color-text-muted)' }}>{t(stat.note)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: 'var(--space-2xl)' }}>
        <div className="cf-container">
          <div className="cf-cta-box">
            <div style={{ maxWidth: '620px' }}>
              <h2 className="text-headline-lg" style={{ color: 'var(--color-on-primary)', margin: '0 0 8px' }}>
                {t('هل أنت مستعد لحجز موعدك الطبي القادم؟')}
              </h2>
              <p className="text-body-lg" style={{ color: 'var(--color-on-primary)', opacity: 0.92, margin: 0 }}>
                {t('تصفح التخصصات الطبية، تعرّف على أطبائنا المختصين، واختر الموعد المناسب لك بكل سهولة.')}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
              <Link to="/booking/doc-1" className="cf-btn-secondary cf-btn-lg" style={{ backgroundColor: '#fff', color: '#173B63' }}>
                <span className="material-symbols-outlined">event_available</span>
                <span>{t('احجز موعداً الآن')}</span>
              </Link>
              <Link to="/specialties" className="cf-btn-primary cf-btn-lg" style={{ borderColor: 'rgba(255,255,255,0.4)' }}>
                <span>{t('تصفح الأطباء والتخصصات')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PatientLayout>
  );
}
