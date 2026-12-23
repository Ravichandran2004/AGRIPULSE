import React from 'react';
import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Delete',
  confirmVariant = 'danger',
  loading = false
}) {
  if (!isOpen) return null;

  const isDanger = confirmVariant === 'danger';
  const btnBg = isDanger ? 'var(--danger, #ef4444)' : 'var(--primary)';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div style={{ padding: '8px 0 16px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          background: isDanger ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)',
          border: `1px solid ${isDanger ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <AlertTriangle size={20} color={isDanger ? '#f87171' : '#22c55e'} />
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ color: 'var(--text)', fontSize: '14px', lineHeight: '1.5', margin: 0 }}>
            {message}
          </p>
          <p style={{ color: 'var(--dim)', fontSize: '12px', marginTop: '6px' }}>
            This action modifies the database and cannot be undone.
          </p>
        </div>
      </div>

      <div style={{
        display: 'flex',
        gap: '10px',
        justifyContent: 'flex-end',
        marginTop: '16px',
        paddingTop: '16px',
        borderTop: '1px solid var(--border)',
      }}>
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            fontSize: '13px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--border)',
            color: 'var(--muted)',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          style={{
            padding: '8px 22px',
            borderRadius: '8px',
            fontSize: '13px',
            background: loading ? 'rgba(255,255,255,0.1)' : btnBg,
            border: 'none',
            color: '#fff',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 700,
            opacity: loading ? 0.7 : 1,
            transition: 'all 0.15s',
          }}
        >
          {loading ? 'Processing…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
