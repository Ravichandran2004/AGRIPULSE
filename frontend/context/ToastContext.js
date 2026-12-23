import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 7);
    setToasts(prev => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        pointerEvents: 'none',
        maxWidth: '400px',
        width: 'calc(100% - 40px)',
      }}>
        {toasts.map(toast => {
          const isSuccess = toast.type === 'success';
          const isError = toast.type === 'error';
          const borderCol = isSuccess ? 'rgba(34, 197, 94, 0.4)' : isError ? 'rgba(239, 68, 68, 0.4)' : 'rgba(59, 130, 246, 0.4)';
          const bgCol = isSuccess ? '#0d2417' : isError ? '#2a1111' : '#111d2e';
          const textCol = isSuccess ? '#86efac' : isError ? '#fca5a5' : '#93c5fd';
          const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;

          return (
            <div
              key={toast.id}
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                background: bgCol,
                border: `1px solid ${borderCol}`,
                borderRadius: '10px',
                boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
                backdropFilter: 'blur(10px)',
                color: '#f8fafc',
                fontSize: '13px',
                lineHeight: '1.4',
                animation: 'slideInToast 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <Icon size={18} color={textCol} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, fontWeight: 500 }}>{toast.message}</div>
              <button
                onClick={() => removeToast(toast.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.4)',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
      <style jsx global>{`
        @keyframes slideInToast {
          from {
            opacity: 0;
            transform: translateX(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: (msg) => console.log('Toast:', msg) };
  }
  return ctx;
}
