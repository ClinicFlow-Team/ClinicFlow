import { useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

const EMPTY_FORM = { name: '', enName: '', description: '', icon: 'medical_services' };

export default function SpecialtiesManagement() {
  const { specialties, doctors, addSpecialty, updateSpecialty, deleteSpecialty } = useClinic();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateSpecialty(editingId, form);
        showToast(t('تم تحديث التخصص بنجاح.'), 'success');
      } else {
        await addSpecialty(form);
        showToast(t('تمت إضافة التخصص، وأصبح متاحاً في الموقع.'), 'success');
      }
      setForm(EMPTY_FORM);
      setEditingId('');
    } catch (error) {
      showToast(error.response?.data?.message || error.message || t('تعذر حفظ التخصص.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (specialty) => {
    setEditingId(specialty.id);
    setForm({
      name: specialty.name || '',
      enName: specialty.enName || '',
      description: specialty.description || '',
      icon: specialty.icon || 'medical_services',
      slug: specialty.slug,
    });
  };

  const remove = async (specialty) => {
    try {
      await deleteSpecialty(specialty.id);
      showToast(t('تم حذف التخصص من الموقع.'), 'success');
    } catch (error) {
      showToast(error.response?.data?.message || error.message || t('تعذر حذف التخصص.'), 'error');
    }
  };

  return (
    <AdminLayout title="إدارة التخصصات" subtitle="أضف التخصصات وعدّلها لتظهر مباشرة في الموقع">
      <div className="cf-hero-grid" style={{ alignItems: 'start' }}>
        <form onSubmit={save} className="cf-col-5 cf-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>
            {editingId ? t('تعديل التخصص') : t('إضافة تخصص')}
          </h2>
          <label className="cf-form-group">
            <span className="cf-label">{t('اسم التخصص بالعربية')}</span>
            <input className="cf-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="cf-form-group">
            <span className="cf-label">{t('اسم التخصص بالإنجليزية')}</span>
            <input className="cf-input" required dir="ltr" value={form.enName} onChange={(e) => setForm({ ...form, enName: e.target.value })} />
          </label>
          <label className="cf-form-group">
            <span className="cf-label">{t('الأيقونة (Material Symbols)')}</span>
            <input className="cf-input" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          </label>
          <label className="cf-form-group">
            <span className="cf-label">{t('نبذة عن التخصص')}</span>
            <textarea className="cf-textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={saving} className="cf-btn-primary">
              {saving ? t('جارٍ الحفظ...') : editingId ? t('حفظ التعديلات') : t('إضافة تخصص')}
            </button>
            {editingId && <button type="button" className="cf-btn-secondary" onClick={() => { setEditingId(''); setForm(EMPTY_FORM); }}>{t('إلغاء')}</button>}
          </div>
        </form>

        <div className="cf-col-7" style={{ display: 'grid', gap: 12 }}>
          {specialties.map((specialty) => {
            const doctorsCount = doctors.filter((doctor) => doctor.specialtyId === specialty.id).length;
            return (
              <article key={specialty.id} className="cf-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="cf-icon-box"><span className="material-symbols-outlined">{specialty.icon}</span></div>
                  <div>
                    <strong style={{ color: 'var(--color-primary)' }}>{t(specialty.name)}</strong>
                    <div dir="ltr" style={{ textAlign: 'right', fontSize: 13, color: 'var(--color-text-muted)' }}>{specialty.enName}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{doctorsCount} {t('طبيب')}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="cf-btn-secondary cf-btn-sm" onClick={() => startEdit(specialty)}>{t('تعديل')}</button>
                  <button type="button" className="cf-btn-danger cf-btn-sm" onClick={() => remove(specialty)}>{t('حذف')}</button>
                </div>
              </article>
            );
          })}
          {specialties.length === 0 && <div className="cf-card">{t('لا توجد تخصصات بعد. أضف أول تخصص من النموذج.')}</div>}
        </div>
      </div>
    </AdminLayout>
  );
}
