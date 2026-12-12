import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', title = '') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => removeToast(id), 4500);
  }, [removeToast]);

  const iconMap = {
    success: 'check_circle',
    error: 'error',
    warning: 'warning',
    info: 'info',
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container no-print" role="region" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span className="material-symbols-outlined" style={{ color: `var(--color-${t.type === 'warning' ? 'warning' : t.type === 'error' ? 'error' : t.type === 'success' ? 'success' : 'info'})` }}>
              {iconMap[t.type] || 'info'}
            </span>
            <div style={{ flex: 1 }}>
              {t.title && <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: 2 }}>{t.title}</div>}
              <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.45 }}>{t.message}</div>
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 2 }}
              aria-label="إغلاق"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
