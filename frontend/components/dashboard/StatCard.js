import React from 'react';

export default function StatCard({ title, value, icon: Icon, subtitle }) {
  return (
    <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {title}
        </div>
        {Icon && <Icon size={16} color="var(--dim)" />}
      </div>
      <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text)' }}>
        {value !== undefined && value !== null ? value : '-'}
      </div>
      {subtitle && (
        <div style={{ fontSize: '12px', color: 'var(--dim)' }}>
          {subtitle}
        </div>
      )}
    </div>
  );
}
