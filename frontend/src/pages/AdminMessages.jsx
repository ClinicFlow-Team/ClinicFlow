import { useEffect, useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const { t, lang } = useLanguage();

  useEffect(() => {
    let active = true;
    api.get('/contact/messages')
      .then(({ data }) => {
        if (active) setMessages(data);
      })
      .catch((error) => {
        if (active) showToast(error.response?.data?.message || t('تعذر تحميل الرسائل. تحقق من اتصال الخادم.'), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [showToast, t]);

  return (
    <AdminLayout title="رسائل التواصل" subtitle="الرسائل التي أرسلها زوار الموقع إلى إدارة العيادة">
      {loading ? <div className="cf-card">{t('جارٍ تحميل الرسائل...')}</div> : messages.length === 0 ? (
        <div className="cf-card">{t('لا توجد رسائل واردة.')}</div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {messages.map((message) => (
            <article key={message._id} className="cf-card" style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ color: 'var(--color-primary)' }}>{message.subject}</strong>
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{new Date(message.createdAt).toLocaleString(lang === 'en' ? 'en-GB' : 'ar-EG')}</span>
              </div>
              <div>{message.fullName} • <a href={`mailto:${message.email}`} dir="ltr">{message.email}</a></div>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{message.message}</p>
            </article>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
