import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import { api } from '../services/api';
import { useAuth } from '../utils/auth';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, Trash2, Tractor } from 'lucide-react';
import AssetModal from '../components/modals/AssetModal';

export default function Assets() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchAssets = () => {
    setLoading(true);
    api('/assets/')
      .then(res => setData(res?.results || res?.data || res || []))
      .catch(err => {
        console.error(err);
        showToast('Failed to load machinery fleet', 'error');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await api(`/assets/${deleteTarget.id}/`, { method: 'DELETE' });
      showToast(`Asset "${deleteTarget.name}" deleted successfully.`, 'success');
      setDeleteTarget(null);
      fetchAssets();
    } catch (err) {
      showToast(err.message || 'Failed to delete asset', 'error');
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
    r.grower_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.asset_code?.toLowerCase().includes(search.toLowerCase()) ||
    r.hardware_id?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { 
      label: 'Asset Code', 
      render: r => (
        <span style={{ fontFamily: 'monospace', color: 'var(--muted)', fontSize: '12px', background: 'rgba(34, 197, 94, 0.1)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
          {r.asset_code || '-'}
        </span>
      ) 
    },
    { 
      label: 'Machine Name', 
      render: r => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(34, 197, 94, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tractor size={15} color="#22c55e" />
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text)' }}>{r.name || '-'}</div>
            {r.hardware_id && (
              <div style={{ fontSize: '11px', color: 'var(--dim)', fontFamily: 'monospace' }}>HW: {r.hardware_id}</div>
            )}
          </div>
        </div>
      ) 
    },
    { label: 'Grower Partner', render: r => r.grower_name || '-' },
    { 
      label: 'Type', 
      render: r => (
        <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: '4px', color: 'var(--muted)' }}>
          {r.asset_type_name || '-'}
        </span>
      ) 
    },
    { label: 'Assigned Field', render: r => r.field_name || <span style={{ color: 'var(--dim)' }}>Depot / Idle</span> },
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
            title="Edit Asset"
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
            title="Delete Asset"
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
                placeholder="Search machine, hardware ID, grower..."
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
                  width: '280px' 
                }}
              />
            </div>
            <span style={{ fontSize: '12px', color: 'var(--dim)' }}>
              Showing {filtered.length} of {data.length} telemetry machines
            </span>
          </div>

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
            <Plus size={16} /> Add Asset
          </button>
        </div>

        <DataTable columns={columns} data={filtered} loading={loading} />
      </div>

      <AssetModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        onSaved={fetchAssets} 
        initialData={selectedRecord} 
      />

      {/* Confirm Delete Dialog */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Remove Telemetry Machine"
        message={`Are you sure you want to remove asset "${deleteTarget?.name}" (${deleteTarget?.asset_code})? Field telemetry data associations may be affected.`}
        confirmLabel="Delete Asset"
        confirmVariant="danger"
        loading={deleteLoading}
      />
    </AppLayout>
  );
}
