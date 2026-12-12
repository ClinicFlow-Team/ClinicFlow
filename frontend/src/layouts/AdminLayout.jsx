import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

export default function AdminLayout({ title, subtitle, children }) {
  const { admin, logoutAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { apiConnected } = useClinic();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logoutAdmin();
    showToast(t('تم تسجيل الخروج من لوحة الإدارة.'), 'info');
    navigate('/admin/login');
  };

  const navItems = [
    { to: '/admin/dashboard', label: t('نظرة عامة والإحصائيات'), icon: 'dashboard' },
    { to: '/admin/schedules', label: t('جداول الأطباء والإجازات'), icon: 'calendar_clock' },
    { to: '/admin/appointments', label: t('سجل الحجوزات'), icon: 'event_note' },
    { to: '/admin/doctors', label: t('دليل الأطباء'), icon: 'stethoscope' },
    { to: '/admin/specialties', label: t('إدارة التخصصات'), icon: 'category' },
    { to: '/admin/settings', label: t('إعدادات الموقع'), icon: 'settings' },
    { to: '/admin/messages', label: t('رسائل التواصل'), icon: 'mail' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 900 }}
        />
      )}

      <aside
        className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}
        style={{
          width: 270,
          backgroundColor: 'var(--color-surface)',
          borderInlineEnd: '1px solid var(--color-outline-subtle)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '22px 16px',
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 20px', borderBottom: '1px solid var(--color-outline-subtle)' }}>
            <Link to="/" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <img src="/logo1.png" alt="ClinicFlow" style={{ width: 150, maxHeight: 100, objectFit: 'contain' }} />
              <span style={{ fontSize: 11, color: 'var(--color-secondary)', fontWeight: 700 }}>{t('لوحة إدارة العيادة')}</span>
            </Link>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 20 }}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '11px 14px',
                  borderRadius: 'var(--radius-default)',
                  fontWeight: 600,
                  fontSize: 14,
                  color: isActive ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                })}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--color-outline-subtle)', paddingTop: 16 }}>
          <div style={{ fontSize: 12, padding: '6px 10px', borderRadius: 8, backgroundColor: apiConnected ? 'var(--color-success-bg)' : 'var(--color-light-blue)', color: apiConnected ? 'var(--color-success)' : 'var(--color-primary)', fontWeight: 700 }}>
            ● {apiConnected ? t('متصل بقاعدة MongoDB') : t('وضع التشغيل المحلي (Demo)')}
          </div>

          <Link to="/" className="cf-btn-secondary cf-btn-sm" style={{ justifyContent: 'flex-start' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 17 }}>open_in_new</span>
            <span>{t('موقع المرضى')}</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, backgroundColor: 'var(--color-surface-alt)' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: 'var(--color-light-blue)', color: 'var(--color-primary)', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>
              {admin?.avatar || 'MM'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{admin?.name || t('مدير العيادة')}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{admin?.role || 'Admin'}</div>
            </div>
            <button type="button" onClick={handleLogout} className="cf-btn-danger cf-btn-sm" style={{ padding: 6 }} title={t('تسجيل الخروج')}>
              <span className="material-symbols-outlined" style={{ fontSize: 17 }}>logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header
          style={{
            height: 74,
            backgroundColor: 'var(--color-surface)',
            borderBottom: '1px solid var(--color-outline-subtle)',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" onClick={() => setSidebarOpen(true)} className="cf-mobile-menu-btn" aria-label={t('القائمة')}>
              <span className="material-symbols-outlined">menu</span>
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--color-primary)' }}>{t(title)}</h1>
              {subtitle && <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)' }}>{t(subtitle)}</p>}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link to="/" className="cf-btn-secondary cf-btn-sm" aria-label={t('العودة إلى الرئيسية')}>
              <span className="material-symbols-outlined">home</span>
              <span>{t('الرئيسية')}</span>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="cf-btn-secondary cf-btn-sm"
              style={{ width: 38, height: 38, padding: 0, borderRadius: '50%' }}
              title={t('تبديل المظهر')}
            >
              <span className="material-symbols-outlined">{theme === 'light' ? 'dark_mode' : 'light_mode'}</span>
            </button>
          </div>
        </header>

        <main style={{ padding: 24, flex: 1, maxWidth: 1320, width: '100%', marginInline: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
