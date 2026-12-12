import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PatientLayout from '../layouts/PatientLayout';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

export default function BookingPage() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { doctors, fetchAvailableSlots, createBooking } = useClinic();
  const { showToast } = useToast();
  const { t, lang } = useLanguage();

  const [step, setStep] = useState(1);
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctorId || doctors[0]?.id || 'doc-1');
  const [appointmentDate, setAppointmentDate] = useState(new Date().toISOString().split('T')[0]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');

  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState({});
  const [bannerError, setBannerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (doctorId && doctors.some((d) => d.id === doctorId)) {
      setSelectedDoctorId(doctorId);
    }
  }, [doctorId, doctors]);

  const currentDoctorObj = doctors.find((d) => d.id === selectedDoctorId) || doctors[0];

  useEffect(() => {
    let active = true;
    async function loadSlots() {
      if (!currentDoctorObj || !appointmentDate) return;
      setLoadingSlots(true);
      const slots = await fetchAvailableSlots(currentDoctorObj.id, appointmentDate);
      if (active) {
        setAvailableSlots(slots);
        setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => { active = false; };
  }, [currentDoctorObj, appointmentDate, fetchAvailableSlots]);

  const validateStepOne = () => {
    const stepErrors = {};
    if (!appointmentDate) stepErrors.date = t('يرجى تحديد تاريخ الموعد.');
    if (!selectedTime) stepErrors.time = t('يرجى اختيار أحد الأوقات المتاحة.');
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const validateStepTwo = () => {
    const stepErrors = {};
    if (patientName.trim().length < 3) {
      stepErrors.name = t('يرجى إدخال الاسم الكامل للمريض (3 أحرف على الأقل).');
    }
    if (!/^01[0125]\d{8}$/.test(patientPhone.trim())) {
      stepErrors.phone = t('يرجى إدخال رقم جوال مصري صحيح (مثال: 01012345678).');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      stepErrors.email = t('يرجى إدخال بريد إلكتروني صحيح.');
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNextStep = () => {
    setBannerError('');
    if (step === 1 && validateStepOne()) setStep(2);
    else if (step === 2 && validateStepTwo()) setStep(3);
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    const response = await createBooking({
      doctorId: currentDoctorObj.id,
      doctorName: currentDoctorObj.name,
      specialty: currentDoctorObj.specialty,
      fee: currentDoctorObj.fee || 350,
      date: appointmentDate,
      time: selectedTime,
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      patientEmail: patientEmail.trim(),
      patientAge: patientAge ? Number(patientAge) : undefined,
      notes: notes.trim(),
    });
    setSubmitting(false);

    if (response.success) {
      showToast(`${t('تم تأكيد الحجز برقم المرجع')} #${response.booking.id}`, 'success', t('تم الحجز بنجاح'));
      navigate(`/booking/confirmation/${response.booking.id}`);
    } else {
      setBannerError(response.error);
      showToast(t(response.error), 'error', t('تعذر إتمام الحجز'));
      setStep(1);
    }
  };

  return (
    <PatientLayout>
      <div className="cf-container cf-section-padded" style={{ maxWidth: 840 }}>
        <div style={{ marginBottom: 20 }}>
          <h1 className="text-headline-lg" style={{ color: 'var(--color-primary)', margin: '0 0 6px' }}>
            {t('حجز موعد جديد')}
          </h1>
          <p className="text-body-lg" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
            {t('اتبع الخطوات الثلاث التالية لتأكيد موعدك في عيادة ClinicFlow.')}
          </p>
        </div>

        {/* Multi-step Progress Indicator */}
        <div className="cf-card" style={{ padding: 16, marginBottom: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {[
            { number: 1, title: t('1. الطبيب والموعد') },
            { number: 2, title: t('2. بيانات المريض') },
            { number: 3, title: t('3. المراجعة النهائية') },
          ].map((item, idx) => (
            <React.Fragment key={item.number}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 14,
                    backgroundColor: step >= item.number ? 'var(--color-primary)' : 'var(--color-surface-alt)',
                    color: step >= item.number ? 'var(--color-on-primary)' : 'var(--color-text-muted)',
                    border: '1px solid var(--color-outline-subtle)',
                  }}
                >
                  {step > item.number ? '✓' : item.number}
                </div>
                <span style={{ fontWeight: 700, fontSize: 14, color: step >= item.number ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                  {item.title}
                </span>
              </div>
              {idx < 2 && (
                <div style={{ flex: 1, height: 2, marginInline: 12, backgroundColor: step > item.number ? 'var(--color-primary)' : 'var(--color-outline-subtle)' }} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="cf-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 22 }}>
          {(Object.keys(errors).length > 0 || bannerError) && (
            <div className="cf-error-msg" role="alert">
              <span className="material-symbols-outlined">error</span>
              <span>{t(bannerError) || t('يرجى التأكد من تعبئة جميع الحقول المطلوبة بشكل صحيح.')}</span>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="cf-form-group">
                <label className="cf-label">{t('الطبيب المختار')}</label>
                <select
                  className="cf-select"
                  value={selectedDoctorId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSelectedDoctorId(nextId);
                    setSelectedTime('');
                    setErrors({});
                    navigate(`/booking/${nextId}`, { replace: true });
                  }}
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} — {t(doc.specialty)} ({doc.fee} {lang === 'en' ? 'EGP' : 'ج.م'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="cf-grid-2">
                <div className="cf-form-group">
                  <label className="cf-label">{t('تاريخ الموعد')}</label>
                  <input
                    type="date"
                    className="cf-input tabular-nums"
                    min={new Date().toISOString().split('T')[0]}
                    value={appointmentDate}
                    onChange={(e) => {
                      setAppointmentDate(e.target.value);
                      setSelectedTime('');
                      setErrors({});
                    }}
                  />
                  {errors.date && <span className="cf-error-msg">{errors.date}</span>}
                </div>

                <div className="cf-form-group">
                  <label className="cf-label">{t('المواعيد المتاحة')}</label>
                  {loadingSlots ? (
                    <div style={{ padding: 12, color: 'var(--color-text-muted)', fontSize: 14 }}>{t('جاري تحميل المواعيد...')}</div>
                  ) : availableSlots.length === 0 ? (
                    <div style={{ padding: 12, borderRadius: 8, backgroundColor: 'var(--color-surface-alt)', color: 'var(--color-text-muted)', fontSize: 13 }}>
                      {t('لا توجد مواعيد متاحة في هذا اليوم (قد يكون يوم إجازة). جرّب اختيار تاريخ آخر.')}
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                      {availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => { setSelectedTime(slot); setErrors({}); }}
                          className={`cf-btn-sm tabular-nums ${selectedTime === slot ? 'cf-btn-primary' : 'cf-btn-secondary'}`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                  {errors.time && <span className="cf-error-msg">{errors.time}</span>}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="cf-grid-2">
                <div className="cf-form-group">
                  <label className="cf-label">{t('الاسم الكامل للمريض')} <span className="cf-required-star">*</span></label>
                  <input
                    type="text"
                    className={`cf-input${errors.name ? ' has-error' : ''}`}
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder={t('مثال: محمد علي حسن')}
                  />
                  {errors.name && <span className="cf-error-msg">{errors.name}</span>}
                </div>

                <div className="cf-form-group">
                  <label className="cf-label">{t('عمر المريض (اختياري)')}</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    className="cf-input"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="28"
                  />
                </div>
              </div>

              <div className="cf-grid-2">
                <div className="cf-form-group">
                  <label className="cf-label">{t('رقم الجوال')} <span className="cf-required-star">*</span></label>
                  <input
                    type="tel"
                    dir="ltr"
                    style={{ textAlign: 'right' }}
                    className={`cf-input tabular-nums${errors.phone ? ' has-error' : ''}`}
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="01012345678"
                  />
                  {errors.phone && <span className="cf-error-msg">{errors.phone}</span>}
                </div>

                <div className="cf-form-group">
                  <label className="cf-label">{t('البريد الإلكتروني')} <span className="cf-required-star">*</span></label>
                  <input
                    type="email"
                    dir="ltr"
                    style={{ textAlign: 'right' }}
                    className={`cf-input${errors.email ? ' has-error' : ''}`}
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                  {errors.email && <span className="cf-error-msg">{errors.email}</span>}
                </div>
              </div>

              <div className="cf-form-group">
                <label className="cf-label">{t('ملاحظات طبية (اختياري)')}</label>
                <textarea
                  rows={3}
                  className="cf-textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('اذكر سبب الزيارة أو أي أعراض تود إطلاع الطبيب عليها...')}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ padding: 14, borderRadius: 10, backgroundColor: 'var(--color-light-blue)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
                <span className="material-symbols-outlined">fact_check</span>
                <span>{t('مراجعة تفاصيل الحجز قبل التأكيد النهائي')}</span>
              </div>

              <div style={{ backgroundColor: 'var(--color-surface-alt)', borderRadius: 12, padding: 20, border: '1px solid var(--color-outline-subtle)', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{t('الطبيب المختار')}</span>
                  <strong style={{ color: 'var(--color-primary)' }}>{currentDoctorObj.name} ({currentDoctorObj.specialty})</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{t('التاريخ والوقت')}</span>
                  <strong className="tabular-nums">{appointmentDate} • {selectedTime}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{t('اسم المريض')}</span>
                  <strong>{patientName}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--color-outline-subtle)' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{t('رقم الجوال')}</span>
                  <strong dir="ltr">{patientPhone}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{t('رسوم الكشف')}</span>
                  <strong style={{ color: 'var(--color-secondary)' }}>{currentDoctorObj.fee} {lang === 'en' ? 'EGP' : 'ج.م'}</strong>
                </div>
              </div>
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--color-outline-subtle)', paddingTop: 18, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            {step === 1 ? (
              <Link to="/specialties" className="cf-btn-secondary">{t('إلغاء')}</Link>
            ) : (
              <button type="button" onClick={() => { setErrors({}); setStep(step - 1); }} className="cf-btn-secondary">
                {t('السابق')}
              </button>
            )}

            {step < 3 ? (
              <button type="button" onClick={handleNextStep} className="cf-btn-primary">
                <span>{t('التالي')}</span>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
              </button>
            ) : (
              <button type="button" onClick={handleConfirmSubmit} disabled={submitting} className="cf-btn-primary">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>check_circle</span>
                <span>{submitting ? t('جاري التأكيد...') : t('تأكيد الحجز النهائي')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </PatientLayout>
  );
}
