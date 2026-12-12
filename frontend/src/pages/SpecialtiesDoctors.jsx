import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PatientLayout from '../layouts/PatientLayout';
import { useClinic } from '../context/ClinicContext';
import { useLanguage } from '../context/LanguageContext';

export default function SpecialtiesDoctors() {
  const { specialties, doctors, loading } = useClinic();
  const { t, lang } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const activeSpec = searchParams.get('specialty') || '';

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const matchesSpec = !activeSpec || doc.specialtyId === activeSpec;
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        (doc.title && doc.title.toLowerCase().includes(q));
      return matchesSpec && matchesQ;
    });
  }, [doctors, activeSpec, query]);

  const selectSpecialty = (id) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set('specialty', id);
    else next.delete('specialty');
    setSearchParams(next);
  };

  return (
    <PatientLayout>
      <div className="cf-container cf-section-padded">
        <div style={{ marginBottom: 24 }}>
          <span className="cf-badge" style={{ marginBottom: 8 }}>{t('اختار الرعاية المناسبة')}</span>
          <h1 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: '0 0 6px' }}>
            {t('التخصصات والأطباء')}
          </h1>
          <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
            {t('اختر التخصص أو ابحث باسم الطبيب، ثم افتح ملف الطبيب لمعرفة المواعيد والحجز.')}
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="cf-card" style={{ marginBottom: 28 }}>
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <span
              className="material-symbols-outlined"
              style={{ position: 'absolute', insetInlineStart: 14, top: 12, color: 'var(--color-text-muted)' }}
            >
              search
            </span>
            <input
              className="cf-input"
              style={{ paddingInlineStart: 42 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('ابحث باسم الطبيب، التخصص، أو المسمى الوظيفي...')}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-muted)', marginInlineEnd: 6 }}>
              {t('الأقسام الطبية:')}
            </span>
            <button
              type="button"
              onClick={() => selectSpecialty('')}
              className={`cf-btn-sm ${!activeSpec ? 'cf-btn-primary' : 'cf-btn-secondary'}`}
            >
              {t('كل التخصصات')} ({doctors.length})
            </button>
            {specialties.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => selectSpecialty(s.id)}
                className={`cf-btn-sm ${activeSpec === s.id ? 'cf-btn-primary' : 'cf-btn-secondary'}`}
              >
                {lang === 'en' ? (s.enName || t(s.name)) : s.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="cf-card" style={{ textAlign: 'center', padding: 48 }}>{t('جاري تحميل التخصصات والأطباء...')}</div>
        ) : filteredDoctors.length === 0 ? (
          <div className="cf-card" style={{ textAlign: 'center', padding: 48 }}>
            <h3 style={{ color: 'var(--color-primary)' }}>{t('لا يوجد أطباء مطابقون لبحثك')}</h3>
            <p style={{ color: 'var(--color-text-muted)' }}>{t('جرّب مسح نص البحث أو اختيار تخصص آخر.')}</p>
            <button type="button" onClick={() => { setQuery(''); selectSpecialty(''); }} className="cf-btn-primary">
              {t('إعادة ضبط الفلاتر')}
            </button>
          </div>
        ) : (
          <div className="cf-grid-3">
            {filteredDoctors.map((doc) => (
              <article key={doc.id} className="cf-card-interactive" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', height: 210, backgroundColor: 'var(--color-light-blue)' }}>
                  <img src={doc.avatar} alt={doc.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span
                    style={{
                      position: 'absolute',
                      top: 12,
                      insetInlineEnd: 12,
                      backgroundColor: 'var(--color-surface)',
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <span style={{ color: '#F59E0B' }}>★</span> {Number(doc.rating || 4.9).toFixed(1)}
                  </span>
                </div>

                <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                  <div>
                    <span className="cf-badge" style={{ marginBottom: 8 }}>{t(doc.specialty)}</span>
                    <h2 className="text-title-md" style={{ color: 'var(--color-primary)', margin: '0 0 4px' }}>{doc.name}</h2>
                    <p className="text-body-md" style={{ color: 'var(--color-text-muted)', margin: '0 0 10px' }}>{t(doc.title)}</p>
                    <div style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--color-secondary)' }}>location_on</span>
                      <span>{doc.room}</span>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--color-outline-subtle)', paddingTop: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 14 }}>
                      <span style={{ color: 'var(--color-text-muted)' }}>{t('رسوم الكشف')}</span>
                      <strong style={{ color: 'var(--color-primary)' }}>{doc.fee} ج.م</strong>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <Link to={`/doctor/${doc.id}`} className="cf-btn-secondary cf-btn-sm">{t('عرض الملف')}</Link>
                      <Link to={`/booking/${doc.id}`} className="cf-btn-primary cf-btn-sm">{t('احجز موعداً')}</Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
