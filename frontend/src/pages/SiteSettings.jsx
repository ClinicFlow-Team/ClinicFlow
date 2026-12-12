import { useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { DEFAULT_SITE_SETTINGS, useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

export default function SiteSettings() {
  const { siteSettings, updateSiteSettings } = useClinic();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [form, setForm] = useState(() => ({
    ...DEFAULT_SITE_SETTINGS,
    ...siteSettings,
    aboutStats: (siteSettings.aboutStats || DEFAULT_SITE_SETTINGS.aboutStats).map((stat) => ({ ...stat })),
  }));
  const [saving, setSaving] = useState(false);

  const updateStat = (index, key, value) => {
    setForm((current) => ({
      ...current,
      aboutStats: current.aboutStats.map((stat, statIndex) => (
        statIndex === index ? { ...stat, [key]: value } : stat
      )),
    }));
  };

  const save = async (event) => {
    event.preventDefault();
    if (!/^(01[0125]\d{8}|\+201[0125]\d{8})$/.test(form.phone.trim())) {
      showToast(t('أدخل رقم هاتف مصرياً صحيحاً، مثل 01012345678.'), 'error');
      return;
    }
    setSaving(true);
    try {
      await updateSiteSettings(form);
      showToast(t('تم حفظ إعدادات الموقع.'), 'success');
    } catch (error) {
      showToast(error.response?.data?.message || t('تعذر حفظ الإعدادات. تحقق من اتصال الخادم.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="إعدادات الموقع" subtitle="عدّل بيانات التواصل والعنوان وساعات العمل وأرقام صفحة عن العيادة">
      <form onSubmit={save} style={{ display: 'grid', gap: 20 }}>
        <section className="cf-card">
          <h2 className="text-title-md" style={{ color: 'var(--color-primary)', marginTop: 0 }}>{t('بيانات العيادة')}</h2>
          <div className="cf-grid-2">
            {[
              ['clinicName', 'اسم العيادة'],
              ['phone', 'رقم الهاتف المصري'],
              ['email', 'البريد الإلكتروني'],
              ['address', 'العنوان (بدون خريطة أو موقع)'],
              ['workDays', 'أيام العمل أسبوعياً (من 1 إلى 7)'],
              ['workHours', 'ساعات العمل'],
            ].map(([key, label]) => (
              <label className="cf-form-group" key={key}>
                <span className="cf-label">{t(label)}</span>
                <input
                  className="cf-input"
                  type={key === 'workDays' ? 'number' : 'text'}
                  min={key === 'workDays' ? 1 : undefined}
                  max={key === 'workDays' ? 7 : undefined}
                  required
                  value={form[key] ?? ''}
                  onChange={(event) => setForm({ ...form, [key]: key === 'workDays' ? Number(event.target.value) : event.target.value })}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="cf-card">
          <h2 className="text-title-md" style={{ color: 'var(--color-primary)', marginTop: 0 }}>{t('أرقام صفحة «عن العيادة»')}</h2>
          <div className="cf-grid-2">
            {form.aboutStats.map((stat, index) => (
              <fieldset key={index} style={{ minWidth: 0, border: '1px solid var(--color-outline-subtle)', borderRadius: 12, padding: 14 }}>
                <legend style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{t('الرقم')} {index + 1}</legend>
                <div className="cf-form-group">
                  <label className="cf-label">{t('القيمة المعروضة')}</label>
                  <input className="cf-input" value={stat.value} onChange={(e) => updateStat(index, 'value', e.target.value)} />
                </div>
                <div className="cf-form-group">
                  <label className="cf-label">{t('العنوان')}</label>
                  <input className="cf-input" value={stat.label} onChange={(e) => updateStat(index, 'label', e.target.value)} />
                </div>
                <div className="cf-form-group">
                  <label className="cf-label">{t('ملاحظة')}</label>
                  <input className="cf-input" value={stat.note} onChange={(e) => updateStat(index, 'note', e.target.value)} />
                </div>
              </fieldset>
            ))}
          </div>
        </section>
        <div><button type="submit" disabled={saving} className="cf-btn-primary">{saving ? t('جارٍ الحفظ...') : t('حفظ إعدادات الموقع')}</button></div>
      </form>
    </AdminLayout>
  );
}
