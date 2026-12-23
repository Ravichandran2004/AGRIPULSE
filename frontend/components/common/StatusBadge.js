import React from 'react';

export default function StatusBadge({ status }) {
  let color = 'var(--dim)';
  let bg = 'rgba(255,255,255,0.05)';
  
  const s = String(status).toLowerCase();
  if (s === 'active' || s === 'success') {
    color = 'var(--success)';
    bg = 'rgba(52, 211, 153, 0.15)';
  } else if (s === 'inactive' || s === 'failed') {
    color = 'var(--danger)';
    bg = 'rgba(248, 113, 113, 0.15)';
  } else if (s === 'pending') {
    color = 'var(--warning)';
    bg = 'rgba(251, 191, 36, 0.15)';
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      color,
      background: bg,
      border: `1px solid ${color.replace('var(--', 'rgba(').replace(')', ', 0.3)')}`
    }}>
      {status || 'Unknown'}
    </span>
  );
}
