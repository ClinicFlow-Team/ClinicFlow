import { useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { readProfileImage } from '../utils/images';
import { useLanguage } from '../context/LanguageContext';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  specialtyId: '',
  title: '',
  experience: 8,
  fee: 350,
  room: 'القاهرة، مصر',
  avatar: '',
  bio: '',
};

export default function DoctorsManagement() {
  const { doctors, specialties, addDoctor, updateDoctor, deleteDoctor } = useClinic();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);

  const editDoctor = (doctor) => {
    setEditingId(doctor.id);
    setForm({
      name: doctor.name || '',
      email: doctor.email || '',
      password: '',
      specialtyId: doctor.specialtyId || specialties[0]?.id || '',
      title: doctor.title || '',
      experience: doctor.experience ?? 8,
      fee: doctor.fee ?? 350,
      room: doctor.room || '',
      avatar: doctor.avatar || '',
      bio: doctor.bio || '',
    });
  };

  const handleImageChange = async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    try {
      const avatar = await readProfileImage(file);
      setForm((current) => ({ ...current, avatar }));
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const specialty = specialties.find((item) => item.id === form.specialtyId);
    setSaving(true);
    try {
      if (editingId) {
        await updateDoctor(editingId, { ...form, specialtyId: form.specialtyId || specialties[0]?.id, specialty: specialty?.name || '' });
        showToast(t('تم حفظ بيانات الطبيب.'), 'success');
      } else {
        await addDoctor({ ...form, specialtyId: form.specialtyId || specialties[0]?.id, specialty: specialty?.name || '' });
        showToast(t('تمت إضافة الطبيب إلى الموقع وبوابة الطبيب.'), 'success');
      }
      setEditingId('');
      setForm({ ...INITIAL_FORM, specialtyId: specialties[0]?.id || '' });
    } catch (error) {
      showToast(error.response?.data?.message || error.message || t('تعذر حفظ بيانات الطبيب.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (doctor) => {
    try {
      await deleteDoctor(doctor.id);
      showToast(t('تم حذف الطبيب من الدليل.'), 'success');
    } catch (error) {
      showToast(error.response?.data?.message || t('تعذر حذف الطبيب.'), 'error');
    }
  };

  return (
    <AdminLayout title="دليل الأطباء" subtitle="أضف الأطباء وعدّل الملف الشخصي والصورة ورسوم الكشف">
      <div className="cf-hero-grid" style={{ alignItems: 'start' }}>
        <form onSubmit={handleSave} className="cf-col-5 cf-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div role="note" style={{ padding: 10, borderRadius: 8, background: 'var(--color-info-bg)', color: 'var(--color-on-surface)', fontSize: 13 }}>
            {t('الصور في الحسابات التجريبية استرشادية. استبدلها بصورة الطبيب الفعلية من جهازك قبل النشر.')}
          </div>
          <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>
            {editingId ? t('تعديل بيانات الطبيب') : t('إضافة طبيب جديد')}
          </h2>
          <label className="cf-form-group">
            <span className="cf-label">{t('اسم الطبيب')}</span>
            <input className="cf-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('د. أحمد محمد')} />
          </label>
          <label className="cf-form-group">
            <span className="cf-label">{t('البريد الإلكتروني لتسجيل الدخول')}</span>
            <input className="cf-input" type="email" required dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          {!editingId && (
            <label className="cf-form-group">
              <span className="cf-label">{t('كلمة مرور بوابة الطبيب')}</span>
              <input className="cf-input" type="password" minLength={3} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="123" />
            </label>
          )}
          {editingId && (
            <label className="cf-form-group">
              <span className="cf-label">{t('تغيير كلمة المرور (اختياري)')}</span>
              <input className="cf-input" type="password" minLength={3} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
          )}
          <label className="cf-form-group">
            <span className="cf-label">{t('التخصص')}</span>
            <select className="cf-select" required value={form.specialtyId} onChange={(e) => setForm({ ...form, specialtyId: e.target.value })}>
              {specialties.map((specialty) => <option key={specialty.id} value={specialty.id}>{lang === 'en' ? (specialty.enName || t(specialty.name)) : specialty.name}</option>)}
            </select>
          </label>
          <label className="cf-form-group">
            <span className="cf-label">{t('المسمى الوظيفي')}</span>
            <input className="cf-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <div className="cf-grid-2">
            <label className="cf-form-group">
              <span className="cf-label">{t('سعر الكشف (جنيه مصري)')}</span>
              <input type="number" min="0" className="cf-input" required value={form.fee} onChange={(e) => setForm({ ...form, fee: Number(e.target.value) })} />
            </label>
            <label className="cf-form-group">
              <span className="cf-label">{t('سنوات الخبرة')}</span>
              <input type="number" min="0" className="cf-input" value={form.experience} onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })} />
            </label>
          </div>
          <label className="cf-form-group">
            <span className="cf-label">{t('العنوان')}</span>
            <input className="cf-input" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
          </label>
          <label className="cf-form-group">
            <span className="cf-label">{t('نبذة عن الطبيب')}</span>
            <textarea className="cf-textarea" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </label>
          <label className="cf-form-group">
            <span className="cf-label">{t('صورة الطبيب (اختر من الجهاز)')}</span>
            <input className="cf-input" type="file" accept="image/*" onChange={handleImageChange} />
          </label>
          {form.avatar && <img src={form.avatar} alt={t('معاينة صورة الطبيب')} style={{ width: 96, height: 96, borderRadius: '50%', objectFit: 'cover' }} />}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={saving} className="cf-btn-primary">
              {saving ? t('جارٍ الحفظ...') : editingId ? t('حفظ بيانات الطبيب') : t('إضافة الطبيب')}
            </button>
            {editingId && <button type="button" className="cf-btn-secondary" onClick={() => { setEditingId(''); setForm(INITIAL_FORM); }}>{t('إلغاء')}</button>}
          </div>
        </form>

        <div className="cf-col-7 table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>{t('الطبيب')}</th><th>{t('التخصص')}</th><th>{t('العنوان')}</th><th>{t('الكشف')}</th><th>{t('الإجراءات')}</th></tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={doctor.avatar} alt={doctor.name} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                      <div><div style={{ fontWeight: 700 }}>{doctor.name}</div><div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{doctor.email}</div></div>
                    </div>
                  </td>
                  <td><span className="cf-badge">{t(doctor.specialty)}</span></td>
                  <td style={{ fontSize: 13 }}>{doctor.room}</td>
                  <td style={{ fontWeight: 700 }}>{doctor.fee} {lang === 'en' ? 'EGP' : 'ج.م'}</td>
                  <td><div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => editDoctor(doctor)} className="cf-btn-secondary cf-btn-sm">{t('تعديل')}</button>
                    <button type="button" onClick={() => handleDelete(doctor)} className="cf-btn-danger cf-btn-sm">{t('حذف')}</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
