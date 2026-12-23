import React from 'react';

// Shared input style
const inputStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  color: 'var(--text)',
  fontSize: '13px',
  padding: '9px 12px',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s',
};

const labelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 600,
  color: 'var(--muted)',
  marginBottom: '5px',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

export function FormField({ label, required, children }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <label style={labelStyle}>{label}{required && <span style={{ color: 'var(--danger, #f87171)', marginLeft: '3px' }}>*</span>}</label>
      {children}
    </div>
  );
}

export function FormInput({ value, onChange, placeholder, type = 'text', required }) {
  return (
    <input
      type={type}
      value={value || ''}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      style={inputStyle}
      onFocus={e => { e.currentTarget.style.borderColor = 'var(--primary)'; }}
      onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}
    />
  );
}

export function FormSelect({ value, onChange, children, required }) {
  return (
    <select
      value={value || ''}
      onChange={onChange}
      required={required}
      style={{
        ...inputStyle,
        background: '#0d2218',
        color: '#f0fdf4',
        cursor: 'pointer',
        appearance: 'auto'
      }}
      onFocus={e => { e.currentTarget.style.borderColor = 'var(--primary)'; }}
      onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}
    >
      {children}
    </select>
  );
}

export function FormTextarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value || ''}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.5' }}
      onFocus={e => { e.currentTarget.style.borderColor = 'var(--primary)'; }}
      onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}
    />
  );
}

export function FormRow({ children }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
      {children}
    </div>
  );
}

export function FormActions({ onCancel, onSubmit, saving, submitLabel = 'Save' }) {
  return (
    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
      <button
        type="button"
        onClick={onCancel}
        style={{
          padding: '8px 18px', borderRadius: '8px', fontSize: '13px',
          background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)',
          color: 'var(--muted)', cursor: 'pointer', fontWeight: 600,
        }}
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={saving}
        style={{
          padding: '8px 22px', borderRadius: '8px', fontSize: '13px',
          background: saving ? 'var(--primary-dim, #334)' : 'var(--primary)',
          border: 'none', color: '#fff', cursor: saving ? 'not-allowed' : 'pointer',
          fontWeight: 700, opacity: saving ? 0.7 : 1, transition: 'all 0.15s',
        }}
      >
        {saving ? 'Saving…' : submitLabel}
      </button>
    </div>
  );
}
