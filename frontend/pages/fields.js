import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import { api } from '../services/api';
import { useAuth } from '../utils/auth';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, Trash2, Map, Sparkles, Sprout, Tractor } from 'lucide-react';
import FieldModal from '../components/modals/FieldModal';
import FieldOnboardingModal from '../components/modals/FieldOnboardingModal';

export default function Fields() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modals
  const [showModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchFields = () => {
    setLoading(true);
    api('/fields/')
      .then(res => setData(res?.results || res?.data || res || []))
      .catch(err => {
        console.error(err);
        showToast('Failed to load fields', 'error');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFields();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await api(`/fields/${deleteTarget.id}/`, { method: 'DELETE' });
      showToast(`Field "${deleteTarget.name}" deleted successfully.`, 'success');
      setDeleteTarget(null);
      fetchFields();
    } catch (err) {
      showToast(err.message || 'Failed to delete field', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleEdit = (record) => {
    setSelectedRecord(record);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setSelectedRecord(null);
    setShowModal(true);
  };

  const filtered = data.filter(r =>
    !search || 
    r.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.field_code?.toLowerCase().includes(search.toLowerCase()) ||
    r.grower_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.location_name?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { 
      label: 'Field Code', 
      render: r => (
        <span style={{ fontFamily: 'monospace', color: 'var(--muted)', fontSize: '12px', background: 'rgba(34, 197, 94, 0.1)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
          {r.field_code || '-'}
        </span>
      ) 
    },
    { 
      label: 'Field Name', 
      render: r => (
        <div style={{ fontWeight: 600, color: 'var(--text)' }}>
          {r.name || '-'}
        </div>
      ) 
    },
    { label: 'Grower', render: r => <div style={{ color: 'var(--text)' }}>{r.grower_name || '-'}</div> },
    { 
      label: 'Geography', 
      render: r => (
        <div style={{ fontSize: '12px' }}>
          <div>{r.location_name || '-'}</div>
          <div style={{ color: 'var(--dim)', fontSize: '11px', marginTop: '2px' }}>
            {[r.region_name, r.country_name].filter(Boolean).join(', ') || '-'}
          </div>
        </div>
      ) 
    },
    { 
      label: 'Area', 
      render: r => (
        <span style={{ fontWeight: 600, color: 'var(--muted)' }}>
          {r.area_ha ? `${parseFloat(r.area_ha).toFixed(2)} ha` : '-'}
        </span>
      ) 
    },
    { label: 'Crop Year', render: r => r.crop_year || '-' },
    { label: 'Soil Type', render: r => r.soil_type_name || '-' },
    { label: 'Irrigation', render: r => r.irrigation_type_name || '-' },
    { 
      label: 'Varieties', 
      render: r => (
        <span style={{ 
          fontSize: '11px', 
          background: 'rgba(255,255,255,0.06)', 
          padding: '2px 8px', 
          borderRadius: '10px', 
          color: r.variety_count > 0 ? 'var(--green)' : 'var(--dim)',
          fontWeight: 600
        }}>
          {r.variety_count !== undefined ? `${r.variety_count} allocated` : '-'}
        </span>
      ) 
    },
    { label: 'Status', render: r => <StatusBadge status={r.status || 'ACTIVE'} /> },
    { 
      label: 'Actions', 
      render: r => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => handleEdit(r)} 
            style={{ 
              background: 'rgba(34, 197, 94, 0.1)', 
              border: '1px solid rgba(34, 197, 94, 0.2)', 
              color: 'var(--primary)', 
              cursor: 'pointer', 
              padding: '6px', 
              borderRadius: '6px' 
            }} 
            title="Edit Field"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={() => setDeleteTarget(r)} 
            style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              color: 'var(--danger, #ef4444)', 
              cursor: 'pointer', 
              padding: '6px', 
              borderRadius: '6px' 
            }} 
            title="Delete Field"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ) 
    },
  ];

  return (
    <AppLayout>
      <div className="card">
        <div className="pageHeader" style={{ padding: '0 0 20px', borderBottom: '1px solid var(--border)', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dim)' }} />
              <input
                type="text"
                placeholder="Search fields, codes, growers..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ 
                  background: 'rgba(255,255,255,0.03)', 
                  border: '1px solid var(--border)', 
                  padding: '8px 12px 8px 32px', 
                  borderRadius: '8px', 
                  color: 'var(--text)', 
                  outline: 'none', 
                  fontSize: '13px', 
                  width: '260px' 
                }}
              />
            </div>
            <span style={{ fontSize: '12px', color: 'var(--dim)' }}>
              Showing {filtered.length} of {data.length} fields
            </span>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {/* Field Onboard Pipeline Button */}
            <button 
              onClick={() => setShowOnboardingModal(true)} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                background: 'rgba(34, 197, 94, 0.12)', 
                color: 'var(--green)', 
                border: '1px solid rgba(34, 197, 94, 0.3)', 
                padding: '9px 16px', 
                borderRadius: '8px', 
                fontSize: '13px', 
                fontWeight: '600', 
                cursor: 'pointer' 
              }}
            >
              <Sparkles size={15} /> Field Onboard Pipeline
            </button>

            {/* Quick Add Field Button */}
            <button 
              onClick={handleAddNew} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                background: 'var(--primary)', 
                color: '#fff', 
                border: 'none', 
                padding: '9px 18px', 
                borderRadius: '8px', 
                fontSize: '13px', 
                fontWeight: '600', 
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)'
              }}
            >
              <Plus size={16} /> Add Field
            </button>
          </div>
        </div>

        <DataTable columns={columns} data={filtered} loading={loading} />
      </div>

      {/* Field Edit / Create Modal */}
      <FieldModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSaved={fetchFields}
        initialData={selectedRecord}
      />

      {/* Field Onboarding Pipeline Modal */}
      <FieldOnboardingModal
        isOpen={showOnboardingModal}
        onClose={() => setShowOnboardingModal(false)}
        onCompleted={fetchFields}
      />

      {/* Custom Confirm Delete Dialog */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Agricultural Field"
        message={`Are you sure you want to delete field "${deleteTarget?.name}" (${deleteTarget?.field_code})? This will also remove any active variety plantings linked to this plot.`}
        confirmLabel="Delete Field"
        confirmVariant="danger"
        loading={deleteLoading}
      />
    </AppLayout>
  );
}
