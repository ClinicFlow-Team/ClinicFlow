import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClinic } from '../context/ClinicContext';
import { useLanguage } from '../context/LanguageContext';

const MEDICAL_RULES = [
  {
    keywords: ['اسنان', 'أسنان', 'ضرس', 'تسوس', 'لثة', 'تقويم'],
    keywordsEn: ['tooth', 'teeth', 'dentist', 'dental', 'cavity', 'gum', 'braces'],
    reply: 'لآلام الأسنان أو الفحص الدوري، نرشح لك قسم طب الأسنان مع {doctor}.',
    replyEn: 'For dental pain or routine checkups, we recommend Dr. {doctor}.',
    specialtySlug: 'dentistry',
    actionText: 'حجز في قسم طب الأسنان',
    actionTextEn: 'Book a dental appointment',
  },
  {
    keywords: ['اطفال', 'أطفال', 'طفل', 'حرارة', 'تطعيم', 'رضيع'],
    keywordsEn: ['child', 'children', 'baby', 'pediatric', 'fever', 'vaccine', 'infant'],
    reply: 'قسم طب الأطفال متوفر يومياً لمتابعة صحة طفلك والتطعيمات مع {doctor}.',
    replyEn: 'For children’s health, growth, and vaccinations, book with Dr. {doctor}.',
    specialtySlug: 'pediatrics',
    actionText: 'حجز في قسم طب الأطفال',
    actionTextEn: 'Book a pediatric appointment',
  },
  {
    keywords: ['عظام', 'مفاصل', 'ظهر', 'ركبة', 'كسر', 'رقبة'],
    keywordsEn: ['bone', 'joint', 'back', 'knee', 'fracture', 'neck', 'orthopedic'],
    reply: 'لآلام العظام والمفاصل والعمود الفقري، ننصحك باستشارة {doctor} في قسم طب العظام.',
    replyEn: 'For bone, joint, or spine concerns, consult Dr. {doctor} in orthopedics.',
    specialtySlug: 'orthopedics',
    actionText: 'حجز في قسم طب العظام',
    actionTextEn: 'Book an orthopedic appointment',
  },
  {
    keywords: ['قلب', 'ضغط', 'باطنية', 'معدة', 'صداع', 'سكري'],
    keywordsEn: ['heart', 'blood pressure', 'internal medicine', 'stomach', 'headache', 'diabetes', 'cardiology'],
    reply: 'لأعراض الباطنية أو متابعة الضغط والقلب، {doctor} متاح لاستقبال حالتك.',
    replyEn: 'For heart, blood pressure, or internal medicine concerns, Dr. {doctor} can help.',
    specialtySlug: 'cardiology',
    actionText: 'حجز في قسم القلب والأوعية الدموية',
    actionTextEn: 'Book a cardiology appointment',
  },
  {
    keywords: ['مواعيد', 'ساعات', 'عمل', 'دوام', 'وقت'],
    keywordsEn: ['hours', 'working hours', 'open', 'schedule', 'opening time'],
    reply: 'تعمل عيادات ClinicFlow يومياً طوال أيام الأسبوع من الساعة 9:00 صباحاً حتى 9:00 مساءً.',
    replyEn: 'ClinicFlow is open every day of the week from 9:00 AM to 9:00 PM.',
  },
];

export default function MedicalChatbot() {
  const { doctors } = useClinic();
  const { lang, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(() => [{
    sender: 'bot',
    text: lang === 'ar'
      ? 'مرحباً بك في المساعد الطبي الذكي لـ ClinicFlow! أخبرني بالأعراض التي تشعر بها وسأرشدك للتخصص والطبيب المناسب.'
      : 'Welcome to the ClinicFlow medical assistant. Tell me what you are experiencing and I can suggest a specialty.',
  }]);
  const navigate = useNavigate();

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg = { sender: 'user', text: trimmed };
    const matched = MEDICAL_RULES.find((rule) => (
      (lang === 'ar' ? rule.keywords : rule.keywordsEn)
        .some((keyword) => trimmed.toLowerCase().includes(keyword.toLowerCase()))
    ));

    let targetDocId = null;
    let targetDoctorName = '';
    if (matched?.specialtySlug) {
      const doc = doctors.find((d) => d.specialtyId === matched.specialtySlug || d.specialty?.includes(matched.specialtySlug)) || doctors[0];
      targetDocId = doc?.id;
      targetDoctorName = doc?.name || '';
    }

    const botMsg = matched
      ? {
          sender: 'bot',
          text: (lang === 'ar' ? matched.reply : matched.replyEn)
            .replace('{doctor}', targetDoctorName || (lang === 'ar' ? 'طبيب التخصص' : 'our doctor')),
          doctorId: targetDocId,
          actionText: lang === 'ar' ? matched.actionText : matched.actionTextEn,
        }
      : {
          sender: 'bot',
          text: lang === 'ar'
            ? 'يمكنني مساعدتك في اختيار الطبيب المناسب لتخصصات الأسنان والأطفال والعظام والباطنة والصدر والقلب والأوعية الدموية. بماذا تشعر؟'
            : 'I can help you find a doctor for dentistry, pediatrics, orthopedics, internal medicine, or cardiology. What are you experiencing?',
        };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <div style={{ position: 'fixed', bottom: 22, insetInlineEnd: 22, zIndex: 850 }} className="no-print">
      {isOpen ? (
        <div
          className="cf-card"
          style={{
            width: 340,
            padding: 0,
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-on-primary)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="material-symbols-outlined">smart_toy</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{t('المساعد الطبي الذكي')}</div>
                <div style={{ fontSize: 11, opacity: 0.85 }}>{t('إرشاد فوري للتخصص المناسب')}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
              aria-label={t('إغلاق')}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div
            style={{
              padding: 14,
              height: 270,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              backgroundColor: 'var(--color-bg)',
            }}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  maxWidth: '86%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  fontSize: 13,
                  lineHeight: 1.55,
                  alignSelf: msg.sender === 'user' ? 'flex-start' : 'flex-end',
                  backgroundColor: msg.sender === 'user' ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: msg.sender === 'user' ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
                  border: msg.sender === 'bot' ? '1px solid var(--color-outline-subtle)' : 'none',
                }}
              >
                <p style={{ margin: 0 }}>{msg.text}</p>
                {msg.doctorId && (
                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/booking/${msg.doctorId}`);
                      setIsOpen(false);
                    }}
                    className="cf-btn-secondary cf-btn-sm"
                    style={{ width: '100%', marginTop: 8, fontSize: 12 }}
                  >
                    {msg.actionText}
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            style={{
              padding: 10,
              backgroundColor: 'var(--color-surface)',
              borderTop: '1px solid var(--color-outline-subtle)',
              display: 'flex',
              gap: 8,
            }}
          >
            <input
              type="text"
              className="cf-input"
              style={{ padding: '8px 12px', fontSize: 13 }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('اكتب أعراضك هنا...')}
            />
            <button type="submit" className="cf-btn-primary cf-btn-sm" aria-label={t('إرسال')}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>send</span>
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="cf-btn-primary"
          style={{ borderRadius: '999px', padding: '12px 18px', boxShadow: 'var(--shadow-lg)' }}
        >
          <span className="material-symbols-outlined">smart_toy</span>
          <span>{t('المساعد الطبي الذكي')}</span>
        </button>
      )}
    </div>
  );
}
