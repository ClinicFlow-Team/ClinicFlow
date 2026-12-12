import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

export default function AdminLogin() {
  const { loginAdmin } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('admin@clinicflow.com');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const from = location.state?.from?.pathname || '/admin/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      const res = await loginAdmin({ email, password });
      showToast(`مرحباً بعودتك، ${res.user.name}!`, 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMsg(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-split" style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', backgroundColor: 'var(--color-bg)' }}>
      <div
        className="login-banner"
        style={{
          background: 'linear-gradient(145deg, #102B4A 0%, #173B63 60%, #2D8CBA 100%)',
          color: '#FFFFFF',
          padding: '48px 56px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#fff' }}>
          <img src="/logo2.png" alt="ClinicFlow" style={{ width: 174, maxHeight: 60, objectFit: 'contain' }} />
        </Link>

        <div style={{ maxWidth: 460 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)', fontSize: 13, fontWeight: 700, marginBottom: 16 }}>
            {t('بوابة إدارة العمليات الطبية')}
          </div>
          <h2 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.3, margin: '0 0 16px' }}>
            {t('مركز التحكم المتكامل لإدارة العيادات الحديثة.')}
          </h2>
          <p style={{ color: '#E2E8F0', lineHeight: 1.8, margin: '0 0 24px', fontSize: 15 }}>
            {t('راقب الحجوزات لحظياً، وامنع تداخل جداول عمل الأطباء، وأدر الإجازات وحالات المرضى بكل سهولة.')}
          </p>
        </div>

        <div style={{ fontSize: 13, color: '#CBD5E1' }}>ClinicFlow Admin Gateway</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ marginBottom: 20 }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--color-primary)', fontWeight: 700, fontSize: 14 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
              <span>{t('العودة لموقع المرضى')}</span>
            </Link>
          </div>

          <div className="cf-card" style={{ padding: 32, boxShadow: 'var(--shadow-lg)' }}>
            <h1 className="text-headline-md" style={{ color: 'var(--color-primary)', margin: '0 0 6px' }}>{t('تسجيل دخول الإدارة')}</h1>
            <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: '0 0 20px' }}>
              {t('أدخل بيانات حساب الإدارة للوصول إلى لوحة التحكم.')}
            </p>

            <div style={{ padding: 12, borderRadius: 10, backgroundColor: 'var(--color-light-blue)', border: '1px dashed var(--color-secondary)', marginBottom: 18, fontSize: 13 }}>
              <div style={{ fontWeight: 700, color: 'var(--color-primary)', marginBottom: 4 }}>{t('بيانات الدخول التجريبية (جاهزة):')}</div>
              <div dir="ltr" style={{ textAlign: 'right' }}>Email: <strong>admin@clinicflow.com</strong> • Pass: <strong>Admin@123</strong></div>
            </div>

            {errorMsg && <div className="cf-error-msg" style={{ marginBottom: 16 }}>{errorMsg}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="cf-form-group">
                <label className="cf-label">{t('البريد الإلكتروني للإدارة')}</label>
                <input type="email" dir="ltr" style={{ textAlign: 'right' }} className="cf-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div className="cf-form-group">
                <label className="cf-label">{t('كلمة المرور')}</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    style={{ textAlign: 'right', paddingInlineEnd: 40 }}
                    className="cf-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', insetInlineEnd: 10, top: 10, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 19 }}>{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="cf-btn-primary cf-btn-lg">
                {submitting ? t('جاري التحقق...') : t('تسجيل الدخول للوحة الإدارة')}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
