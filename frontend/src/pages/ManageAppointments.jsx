import { useMemo, useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

export default function ManageAppointments() {
  const { appointments, doctors, specialties, updateAppointmentStatus, hideAppointmentFromDashboard } = useClinic();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedApt, setSelectedApt] = useState(null);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        apt.patientName.toLowerCase().includes(q) ||
        apt.id.toLowerCase().includes(q) ||
        apt.patientPhone.includes(q);
      const matchesDoc = !doctorFilter || apt.doctorId === doctorFilter;
      const matchesSpec = !specialtyFilter || apt.specialty === specialtyFilter;
      const matchesStatus = !statusFilter || apt.status === statusFilter;
      const matchesDate = !dateFilter || apt.date === dateFilter;
      return matchesQ && matchesDoc && matchesSpec && matchesStatus && matchesDate;
    });
  }, [appointments, searchQuery, doctorFilter, specialtyFilter, statusFilter, dateFilter]);

  const handleHideAppointment = async (appointment) => {
    const message = lang === 'en'
      ? 'Hide this completed/cancelled booking from the admin dashboard? The record will remain saved in the database and can still appear in the doctor portal.'
      : 'إخفاء هذا الحجز من لوحة الإدارة؟ سيظل سجل الحجز محفوظًا في قاعدة البيانات، وسيظل ظاهرًا للطبيب حتى يخفيه من لوحته.';
    if (!window.confirm(message)) return;

    try {
      await hideAppointmentFromDashboard(appointment.id);
      if (selectedApt?.id === appointment.id) setSelectedApt(null);
      showToast(lang === 'en' ? 'Booking hidden from the admin dashboard.' : 'تم إخفاء الحجز من لوحة الإدارة مع الاحتفاظ بسجله.', 'success');
    } catch (error) {
      showToast(error.response?.data?.message || (lang === 'en' ? 'Could not hide the booking.' : 'تعذر إخفاء الحجز.'), 'error');
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setDoctorFilter('');
    setSpecialtyFilter('');
    setStatusFilter('');
    setDateFilter('');
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateAppointmentStatus(id, newStatus);
      if (selectedApt && selectedApt.id === id) {
        setSelectedApt((prev) => ({ ...prev, status: newStatus }));
      }
      showToast(`${t('تم تحديث حالة الحجز')} ${id}: ${t(newStatus)}`, newStatus === 'Cancelled' ? 'warning' : 'success');
    } catch (error) {
      showToast(error.response?.data?.message || t('تعذر تحديث حالة الحجز.'), 'error');
    }
  };

  return (
    <AdminLayout title="إدارة الحجوزات" subtitle="البحث والتصفية وعرض تفاصيل الحجز وتحديث الحالة">
      <div className="cf-card" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <strong style={{ fontSize: 14, color: 'var(--color-primary)' }}>
            {t('تصفية سجل الحجوزات')} ({filteredAppointments.length})
          </strong>
          {(searchQuery || doctorFilter || specialtyFilter || statusFilter || dateFilter) && (
            <button type="button" onClick={resetFilters} className="cf-btn-secondary cf-btn-sm">{t('مسح الفلاتر')}</button>
          )}
        </div>

        <div className="cf-grid-4" style={{ gridTemplateColumns: '1.3fr 1fr 1fr 1fr 1fr' }}>
          <input
            className="cf-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('اسم المريض، الهاتف أو رقم الحجز...')}
          />

          <select className="cf-select" value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)}>
            <option value="">{t('جميع الأطباء')}</option>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>

          <select className="cf-select" value={specialtyFilter} onChange={(e) => setSpecialtyFilter(e.target.value)}>
            <option value="">{t('جميع التخصصات')}</option>
            {specialties.map((s) => <option key={s.id} value={s.name}>{lang === 'en' ? (s.enName || t(s.name)) : s.name}</option>)}
          </select>

          <select className="cf-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">{t('جميع الحالات')}</option>
            <option value="Confirmed">{t('Confirmed')}</option>
            <option value="Pending">{t('Pending')}</option>
            <option value="Completed">{t('Completed')}</option>
            <option value="Cancelled">{t('Cancelled')}</option>
          </select>

          <input type="date" className="cf-input" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </div>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t('رقم الحجز')}</th>
              <th>{t('بيانات المريض')}</th>
              <th>{t('الطبيب والتخصص')}</th>
              <th>{t('التاريخ والموعد')}</th>
              <th>{t('الرسوم')}</th>
              <th>{t('الحالة')}</th>
              <th>{t('الإجراءات')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.map((apt) => (
              <tr key={apt.id}>
                <td dir="ltr" style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{apt.id}</td>
                <td>
                  <div style={{ fontWeight: 700 }}>{apt.patientName}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }} dir="ltr">{apt.patientPhone}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{apt.doctorName}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-secondary)' }}>{t(apt.specialty)}</div>
                </td>
                <td className="tabular-nums">
                  <div style={{ fontWeight: 600 }}>{apt.date}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-primary)', fontWeight: 700 }}>{apt.time}</div>
                </td>
                <td style={{ fontWeight: 700 }}>{apt.fee} {lang === 'en' ? 'EGP' : 'ج.م'}</td>
                <td><span className={`cf-badge badge-${apt.status.toLowerCase()}`}>{apt.status}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => setSelectedApt(apt)} className="cf-btn-secondary cf-btn-sm">{t('التفاصيل')}</button>
                    {apt.status !== 'Confirmed' && apt.status !== 'Completed' && (
                      <button type="button" onClick={() => handleStatusChange(apt.id, 'Confirmed')} className="cf-btn-primary cf-btn-sm">{t('تأكيد')}</button>
                    )}
                    {apt.status !== 'Cancelled' && (
                      <button type="button" onClick={() => handleStatusChange(apt.id, 'Cancelled')} className="cf-btn-danger cf-btn-sm">{t('إلغاء')}</button>
                    )}
                    {['Completed', 'Cancelled'].includes(apt.status) && (
                      <button type="button" onClick={() => handleHideAppointment(apt)} className="cf-btn-secondary cf-btn-sm">
                        {lang === 'en' ? 'Remove' : 'إزالة'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedApt && (
        <div className="modal-backdrop" onClick={() => setSelectedApt(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <span className={`cf-badge badge-${selectedApt.status.toLowerCase()}`}>{selectedApt.status}</span>
                <h2 dir="ltr" style={{ margin: '6px 0 0', fontSize: 20, color: 'var(--color-primary)' }}>{selectedApt.id}</h2>
              </div>
              <button type="button" onClick={() => setSelectedApt(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22 }}>×</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: 12, backgroundColor: 'var(--color-surface-alt)', marginBottom: 18, fontSize: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{t('المريض')}</span>
                <strong>{selectedApt.patientName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{t('رقم الجوال')}</span>
                <strong dir="ltr">{selectedApt.patientPhone}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{t('الطبيب')}</span>
                <strong>{selectedApt.doctorName} ({t(selectedApt.specialty)})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{t('التاريخ والوقت')}</span>
                <strong>{selectedApt.date} — {selectedApt.time}</strong>
              </div>
              {selectedApt.notes && (
                <div style={{ borderTop: '1px solid var(--color-outline-subtle)', paddingTop: 10 }}>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 4 }}>{t('ملاحظات المريض:')}</div>
                  <div>{selectedApt.notes}</div>
                </div>
              )}
            </div>

            <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('تحديث حالة الحجز:')}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(selectedApt.id, st)}
                  className={`cf-btn-sm ${selectedApt.status === st ? 'cf-btn-primary' : 'cf-btn-secondary'}`}
                >
                  {t(st)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
