import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { currentDoctor, logoutDoctor } = useAuth();
  const { lang, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isArabic = lang === 'ar';

  const navItems = [
    { to: '/', label: t('الرئيسية'), end: true },
    { to: '/about', label: t('عن العيادة') },
    { to: '/specialties', label: t('التخصصات والأطباء') },
    { to: '/contact', label: t('تواصل معنا') },
  ];

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="cf-navbar no-print">
      <div className="cf-container cf-navbar-inner">
        <Link to="/" className="cf-brand" onClick={closeMenu}>
          <img src="/logo2.png" alt="ClinicFlow" style={{ width: 174, maxHeight: 60, objectFit: 'contain' }} />
        </Link>

        <nav aria-label="التنقل الرئيسي" className="cf-nav-links">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `cf-nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="cf-nav-actions">
          <button
            type="button"
            onClick={toggleTheme}
            className="cf-btn-secondary cf-btn-sm"
            style={{ width: 38, height: 38, padding: 0, borderRadius: '50%' }}
            title={theme === 'light' ? (isArabic ? 'الوضع الليلي' : 'Dark mode') : (isArabic ? 'الوضع النهاري' : 'Light mode')}
            aria-label={isArabic ? 'تبديل المظهر' : 'Toggle theme'}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 19 }}>
              {theme === 'light' ? 'dark_mode' : 'light_mode'}
            </span>
          </button>

          {currentDoctor && (
            <button type="button" onClick={logoutDoctor} className="cf-btn-danger cf-btn-sm">
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>logout</span>
              <span className="cf-btn-nav-text">{isArabic ? 'خروج الطبيب' : 'Doctor logout'}</span>
            </button>
          )}


          <Link to="/booking/doc-1" className="cf-btn-primary cf-btn-sm" onClick={closeMenu}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>calendar_month</span>
            <span className="cf-btn-nav-text">{t('احجز موعداً')}</span>
          </Link>

          <button
            type="button"
            className="cf-mobile-menu-btn"
            aria-label={mobileMenuOpen ? (isArabic ? 'إغلاق القائمة' : 'Close menu') : (isArabic ? 'فتح القائمة' : 'Open menu')}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      <div className={`cf-mobile-drawer${mobileMenuOpen ? ' open' : ''}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={closeMenu}
            className={({ isActive }) => `cf-mobile-link${isActive ? ' active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
        <Link to="/booking/doc-1" onClick={closeMenu} className="cf-btn-primary" style={{ marginTop: 6 }}>
        {t('احجز موعداً الآن')}
        </Link>
      </div>
    </header>
  );
}
