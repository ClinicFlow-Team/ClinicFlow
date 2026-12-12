import { useState } from 'react';
import { Link } from 'react-router-dom';
import PatientLayout from '../layouts/PatientLayout';
import { useClinic } from '../context/ClinicContext';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

const FAQ_ITEMS = [
  {
    question: 'كيف يمكنني حجز موعد طبي عبر منصة ClinicFlow؟',
    answer: 'يمكنك الضغط على زر "احجز موعداً" في أعلى الصفحة أو الانتقال إلى صفحة التخصصات والأطباء، ثم اختيار التخصص والطبيب المناسب وتحديد اليوم والوقت المتاح لإتمام الحجز فوراً.',
  },
  {
    question: 'هل يمكنني تعديل موعدي أو إلغاؤه بعد تأكيد الحجز؟',
    answer: 'نعم، يمكنك التواصل مع فريق خدمة المرضى عبر نموذج التواصل في هذه الصفحة أو عبر رقم الهاتف الموحد قبل الموعد بوقت كافٍ لتعديل الموعد أو إعادة جدولته بما يناسبك.',
  },
  {
    question: 'ما هي التخصصات الطبية المتوفرة حالياً في العيادة؟',
    answer: 'توفر ClinicFlow تخصصات طبية متعددة، منها: طب الأسنان، طب الأطفال، طب العظام، الباطنة والصدر، وأمراض القلب والأوعية الدموية.',
  },
  {
    question: 'كم يستغرق الرد على الرسائل المرسلة عبر نموذج التواصل؟',
    answer: 'يحرص فريق الدعم وخدمة المرضى على مراجعة جميع الرسائل والرد عليها خلال ساعات العمل الرسمية في أقرب وقت ممكن وبحد أقصى خلال يوم عمل واحد.',
  },
];

const CLINIC_ADDRESS = 'عيادة مدينة نصر الشاملة، ٤٦ شارع الطيران أمام التأمين الصحي، Manteqet Al Cinema, Nasr City, Cairo Governorate';
const CLINIC_MAPS_URL = 'https://maps.app.goo.gl/mJPNVSDxNPpv96S9A';

const SUBJECT_OPTIONS = [
  { value: '', label: 'اختر موضوع الرسالة...' },
  { value: 'استفسار عن حجز موعد', label: 'استفسار عن حجز موعد' },
  { value: 'تعديل أو إلغاء موعد', label: 'تعديل أو إلغاء موعد' },
  { value: 'الاستفسار عن التخصصات والأطباء', label: 'الاستفسار عن التخصصات والأطباء' },
  { value: 'اقتراح أو ملاحظة', label: 'اقتراح أو ملاحظة' },
  { value: 'أخرى', label: 'أخرى' },
];

export default function ContactUs() {
  const { siteSettings } = useClinic();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();
  const [formData, setFormData] = useState({ fullName: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submittedData, setSubmittedData] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [sending, setSending] = useState(false);

  const validateField = (name, value) => {
    const trimmed = value.trim();
    if (name === 'fullName') {
      if (!trimmed) return t('يرجى إدخال الاسم الكامل.');
      if (trimmed.length < 3) return t('يجب أن يتكون الاسم الكامل من 3 أحرف على الأقل.');
    }
    if (name === 'email') {
      if (!trimmed) return t('يرجى إدخال البريد الإلكتروني.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return t('يرجى إدخال صيغة بريد إلكتروني صحيحة.');
    }
    if (name === 'subject' && !trimmed) return t('يرجى اختيار موضوع الرسالة.');
    if (name === 'message') {
      if (!trimmed) return t('يرجى كتابة نص الرسالة.');
      if (trimmed.length < 15) return t('يرجى كتابة تفاصيل كافية في الرسالة (15 حرفاً على الأقل).');
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const msg = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: msg }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ fullName: true, email: true, subject: true, message: true });
    const nextErrors = {};
    Object.keys(formData).forEach((k) => {
      const msg = validateField(k, formData[k]);
      if (msg) nextErrors[k] = msg;
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSending(true);
    try {
      const { data } = await api.post('/contact', formData);
      setSubmittedData({ ...formData, referenceId: data.referenceId });
    } catch (error) {
      if (error.response) {
        const message = error.response.data?.message || t('تعذر إرسال الرسالة.');
        showToast(message, 'error');
      } else {
        try {
          const pendingMessages = JSON.parse(localStorage.getItem('cf_contact_messages_v1') || '[]');
          const referenceId = `CF-MSG-${Date.now()}`;
          localStorage.setItem('cf_contact_messages_v1', JSON.stringify([
            { ...formData, referenceId, createdAt: new Date().toISOString() },
            ...pendingMessages,
          ]));
          setSubmittedData({ ...formData, referenceId, queued: true });
        } catch {
          showToast(t('تعذر حفظ رسالتك محلياً. حاول مرة أخرى.'), 'error');
        }
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <PatientLayout>
      <section className="cf-section-surface">
        <div className="cf-container cf-section-padded" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div className="cf-badge">
            <span className="material-symbols-outlined">support_agent</span>
            <span>{t('فريق خدمة المرضى والدعم')}</span>
          </div>
          <h1 className="text-display-lg" style={{ color: 'var(--color-primary)', margin: 0, maxWidth: 760 }}>
            {t('نحن هنا للإجابة على استفساراتك ومساعدتك في كل خطوة')}
          </h1>
          <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: 0, maxWidth: 680 }}>
            {t('سواء كان لديك استفسار حول حجز موعد، أو ترغب في معرفة المزيد عن التخصصات والأطباء في ClinicFlow، يسعد فريقنا بالتواصل معك.')}
          </p>
        </div>
      </section>

      <section className="cf-section-padded" style={{ paddingBottom: 0 }}>
        <div className="cf-container cf-grid-3">
          {[
            { icon: 'call', title: 'الهاتف الموحد للعيادة', detail: siteSettings.phone, subtext: 'متاح للتواصل والاستفسارات', isLtr: true },
            { icon: 'mail', title: 'البريد الإلكتروني', detail: siteSettings.email, subtext: 'راسل فريق العيادة', isLtr: true },
            { icon: 'schedule', title: 'ساعات العمل الرسمية', detail: siteSettings.workHours, subtext: lang === 'en' ? `${siteSettings.workDays} working days per week` : `${siteSettings.workDays} أيام عمل أسبوعياً`, isLtr: false },
          ].map((item) => (
            <article key={item.title} className="cf-card" style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
              <div className="cf-icon-box-sm"><span className="material-symbols-outlined">{item.icon}</span></div>
              <div>
                <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t(item.title)}</h2>
                <p className="text-label-lg tabular-nums" dir={item.isLtr ? 'ltr' : 'rtl'} style={{ color: 'var(--color-secondary)', margin: '4px 0', textAlign: item.isLtr ? 'right' : 'inherit' }}>
                  {item.detail}
                </p>
                <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: 0 }}>{t(item.subtext)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="cf-section-padded">
        <div className="cf-container cf-hero-grid" style={{ alignItems: 'start' }}>
          <div className="cf-col-7">
            <div className="cf-card" style={{ padding: 'var(--space-xl)' }}>
              {submittedData ? (
                <div style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-on-success-container)', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: 'var(--color-success)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className="material-symbols-outlined">check_circle</span>
                  </div>
                  <h2 className="text-headline-md" style={{ margin: 0 }}>{t('تم استلام رسالتك بنجاح!')}</h2>
                  <p className="text-body-lg" style={{ margin: 0 }}>
                    {submittedData.queued
                      ? t('تم حفظ الرسالة على هذا الجهاز، لكنها لم تصل للإدارة بعد. أرسلها مجدداً عند اتصال الخادم.')
                      : <>{t('شكراً لتواصلك معنا يا')} <strong>{submittedData.fullName}</strong>. {t('رقم المرجع')}: <strong>{submittedData.referenceId}</strong></>}
                  </p>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="button" onClick={() => { setSubmittedData(null); setFormData({ fullName: '', email: '', subject: '', message: '' }); }} className="cf-btn-primary">
                      {t('إرسال رسالة أخرى')}
                    </button>
                    <Link to="/" className="cf-btn-secondary">{t('العودة للرئيسية')}</Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <h2 className="text-headline-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('أرسل لنا رسالة مباشرة')}</h2>
                    <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: '4px 0 0' }}>{t('يرجى تعبئة الحقول التالية وسنتواصل معك في أقرب وقت.')}</p>
                  </div>

                  <div className="cf-form-group">
                    <label htmlFor="fullName" className="cf-label">{t('الاسم الكامل')} <span className="cf-required-star">*</span></label>
                    <input id="fullName" name="fullName" className={`cf-input${errors.fullName ? ' has-error' : ''}`} value={formData.fullName} onChange={handleChange} onBlur={handleBlur} placeholder={t('أدخل اسمك الكامل')} />
                    {errors.fullName && <div className="cf-error-msg">{errors.fullName}</div>}
                  </div>

                  <div className="cf-form-group">
                    <label htmlFor="email" className="cf-label">{t('البريد الإلكتروني')} <span className="cf-required-star">*</span></label>
                    <input id="email" name="email" type="email" dir="ltr" style={{ textAlign: 'right' }} className={`cf-input${errors.email ? ' has-error' : ''}`} value={formData.email} onChange={handleChange} onBlur={handleBlur} placeholder="name@example.com" />
                    {errors.email && <div className="cf-error-msg">{errors.email}</div>}
                  </div>

                  <div className="cf-form-group">
                    <label htmlFor="subject" className="cf-label">{t('الموضوع')} <span className="cf-required-star">*</span></label>
                    <select id="subject" name="subject" className={`cf-select${errors.subject ? ' has-error' : ''}`} value={formData.subject} onChange={handleChange} onBlur={handleBlur}>
                      {SUBJECT_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{t(opt.label)}</option>)}
                    </select>
                    {errors.subject && <div className="cf-error-msg">{errors.subject}</div>}
                  </div>

                  <div className="cf-form-group">
                    <label htmlFor="message" className="cf-label">{t('نص الرسالة')} <span className="cf-required-star">*</span></label>
                    <textarea id="message" name="message" rows={5} className={`cf-textarea${errors.message ? ' has-error' : ''}`} value={formData.message} onChange={handleChange} onBlur={handleBlur} placeholder={t('اكتب تفاصيل استفسارك هنا...')} />
                    {errors.message && <div className="cf-error-msg">{errors.message}</div>}
                  </div>

                  <button type="submit" disabled={sending} className="cf-btn-primary cf-btn-lg">
                    <span className="material-symbols-outlined">send</span>
                    <span>{sending ? t('جارٍ إرسال الرسالة...') : t('إرسال الرسالة للإدارة')}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="cf-col-5" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="cf-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="cf-icon-box-sm"><span className="material-symbols-outlined">map</span></div>
                <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('عنوان العيادة')}</h2>
              </div>
              <a
                href={CLINIC_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="فتح موقع عيادة مدينة نصر الشاملة على خرائط Google"
                style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}
              >
                <div className="cf-location-frame">
                  <span className="material-symbols-outlined" style={{ fontSize: 34, color: 'var(--color-primary)' }}>location_on</span>
                  <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{CLINIC_ADDRESS}</h3>
                  <span style={{ color: 'var(--color-secondary)', fontWeight: 700, textDecoration: 'underline' }}>
                    {t('افتح الموقع على خرائط Google')}
                  </span>
                </div>
              </a>
            </div>

            <div className="cf-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('هل ترغب في حجز موعد مباشرة؟')}</h3>
              <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: 0 }}>{t('استعرض المواعيد المتاحة للأطباء واحجز زيارتك إلكترونياً الآن.')}</p>
              <Link to="/booking/doc-1" className="cf-btn-secondary">{t('الانتقال إلى صفحة الحجز')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="cf-section-surface-both cf-section-padded">
        <div className="cf-container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h2 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('الأسئلة الشائعة (FAQ)')}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question} className={`cf-faq-item${isOpen ? ' open' : ''}`}>
                  <button type="button" className="cf-faq-trigger" aria-expanded={isOpen} onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}>
                    <span>{t(item.question)}</span>
                    <span className="material-symbols-outlined" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }}>expand_more</span>
                  </button>
                  {isOpen && <div className="cf-faq-answer"><p style={{ margin: 0 }}>{t(item.answer)}</p></div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PatientLayout>
  );
}
