import { Link } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

export default function DashboardOverview() {
  const { doctors, specialties, appointments, schedules, updateAppointmentStatus } = useClinic();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();

  const totalAppointments = appointments.length;
  const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;
  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;
  const totalRevenue = appointments
    .filter((a) => a.status !== 'Cancelled')
    .reduce((sum, a) => sum + Number(a.fee || 0), 0);

  const recentAppointments = appointments.slice(0, 6);

  const handleQuickConfirm = async (id) => {
    try {
      await updateAppointmentStatus(id, 'Confirmed');
      showToast(`${t('تم تأكيد الحجز')} ${id}`, 'success');
    } catch (error) {
      showToast(error.response?.data?.message || t('تعذر تحديث حالة الحجز.'), 'error');
    }
  };

  return (
    <AdminLayout title="نظرة عامة على العيادة" subtitle="إحصائيات العيادة اللحظية، قائمة الحجوزات وجداول العمل">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="cf-grid-4">
          <div className="cf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 14, fontWeight: 700 }}>{t('إجمالي الحجوزات')}</span>
              <div className="cf-icon-box-sm"><span className="material-symbols-outlined">event_available</span></div>
            </div>
            <div className="tabular-nums" style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-primary)' }}>{totalAppointments}</div>
            <div style={{ fontSize: 12, color: 'var(--color-success)', fontWeight: 700, marginTop: 4 }}>
              {lang === 'en' ? `${confirmedCount} confirmed • ${pendingCount} pending` : `${confirmedCount} مؤكد • ${pendingCount} قيد الانتظار`}
            </div>
          </div>

          <div className="cf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 14, fontWeight: 700 }}>{t('الأطباء النشطون')}</span>
              <div className="cf-icon-box-sm"><span className="material-symbols-outlined">stethoscope</span></div>
            </div>
            <div className="tabular-nums" style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-primary)' }}>{doctors.length}</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>{t('في')} {specialties.length} {t('تخصصات طبية')}</div>
          </div>

          <div className="cf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 14, fontWeight: 700 }}>{t('فترات العمل النشطة')}</span>
              <div className="cf-icon-box-sm"><span className="material-symbols-outlined">calendar_clock</span></div>
            </div>
            <div className="tabular-nums" style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-primary)' }}>
              {schedules.filter((s) => !s.isHoliday).length}
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
              {lang === 'en' ? `${schedules.filter((s) => s.isHoliday).length} holidays recorded` : `${schedules.filter((s) => s.isHoliday).length} أيام إجازة مسجلة`}
            </div>
          </div>

          <div className="cf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 14, fontWeight: 700 }}>{t('الإيرادات المتوقعة')}</span>
              <div className="cf-icon-box-sm"><span className="material-symbols-outlined">payments</span></div>
            </div>
            <div className="tabular-nums" style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-secondary)' }}>
              {totalRevenue.toLocaleString()} {lang === 'en' ? 'EGP' : 'ج.م'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-success)', fontWeight: 700, marginTop: 4 }}>{t('باستثناء الحجوزات الملغاة')}</div>
          </div>
        </div>

        <div className="cf-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: 0 }}>{t('أحدث الحجوزات')}</h2>
              <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: 0 }}>{t('آخر الحجوزات المسجلة في جميع الأقسام')}</p>
            </div>
            <Link to="/admin/appointments" className="cf-btn-outline cf-btn-sm">{t('عرض الكل')}</Link>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('المريض')}</th>
                  <th>{t('الطبيب')}</th>
                  <th>{t('التاريخ والوقت')}</th>
                  <th>{t('الحالة')}</th>
                  <th>{t('إجراء')}</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((apt) => (
                  <tr key={apt.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{apt.patientName}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }} dir="ltr">{apt.id}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{apt.doctorName}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-secondary)' }}>{t(apt.specialty)}</div>
                    </td>
                    <td>
                      <div className="tabular-nums" style={{ fontWeight: 600 }}>{apt.date}</div>
                      <div className="tabular-nums" style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{apt.time}</div>
                    </td>
                    <td><span className={`cf-badge badge-${apt.status.toLowerCase()}`}>{apt.status}</span></td>
                    <td>
                      {apt.status === 'Pending' ? (
                        <button type="button" onClick={() => handleQuickConfirm(apt.id)} className="cf-btn-primary cf-btn-sm">{t('تأكيد')}</button>
                      ) : (
                        <Link to="/admin/appointments" className="cf-btn-secondary cf-btn-sm">{t('إدارة')}</Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
