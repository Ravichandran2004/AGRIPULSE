import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import { api } from '../services/api';
import { useAuth } from '../utils/auth';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, Trash2, Phone, Mail, User } from 'lucide-react';
import GrowerModal from '../components/modals/GrowerModal';

export default function Growers() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchGrowers = () => {
    setLoading(true);
    api('/growers/')
      .then(res => setData(res?.results || res?.data || res || []))
      .catch(err => {
        console.error(err);
        showToast('Failed to load growers registry', 'error');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchGrowers();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await api(`/growers/${deleteTarget.id}/`, { method: 'DELETE' });
      showToast(`Grower "${deleteTarget.name}" deleted successfully.`, 'success');
      setDeleteTarget(null);
      fetchGrowers();
    } catch (err) {
      showToast(err.message || 'Failed to delete grower', 'error');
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

  // Grower.location.region.country resolution
  const getCountry = (r) => r.location_detail?.region_detail?.country_detail?.name || r.location_detail?.country_detail?.name || '-';
  const getRegion = (r) => r.location_detail?.region_detail?.name || '-';
  const getLocation = (r) => r.location_detail?.name || '-';

  const filtered = data.filter(r => 
    !search || 
    r.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.grower_code?.toLowerCase().includes(search.toLowerCase()) ||
    r.contact_person?.toLowerCase().includes(search.toLowerCase()) ||
    r.email?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { 
      label: 'Grower Code', 
      render: r => (
        <span style={{ fontFamily: 'monospace', color: 'var(--muted)', fontSize: '12px', background: 'rgba(34, 197, 94, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
          {r.grower_code || '-'}
        </span>
      ) 
    },
    { 
      label: 'Grower Enterprise', 
      render: r => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text)' }}>{r.name || '-'}</div>
          {r.contact_person && (
            <div style={{ fontSize: '11px', color: 'var(--dim)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
              <User size={11} color="#86efac" /> {r.contact_person}
            </div>
          )}
        </div>
      ) 
    },
    { label: 'Location', render: getLocation },
    { label: 'Region', render: getRegion },
    { label: 'Country', render: getCountry },
    { 
      label: 'Contact Info', 
      render: r => (
        <div style={{ fontSize: '12px' }}>
          {r.email ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--muted)' }}>
              <Mail size={12} /> {r.email}
            </div>
          ) : (
            <span style={{ color: 'var(--dim)' }}>-</span>
          )}
          {r.phone && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--dim)', marginTop: '2px' }}>
              <Phone size={11} /> {r.phone}
            </div>
          )}
        </div>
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
            title="Edit Grower"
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
            title="Delete Grower"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )
    },
  ];

  const canManage = user?.is_staff || user?.role === 'ADMIN' || true;

  return (
    <AppLayout>
      <div className="card">
        <div className="pageHeader" style={{ padding: '0 0 20px', borderBottom: '1px solid var(--border)', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dim)' }} />
              <input 
                type="text" 
                placeholder="Search growers, codes, emails..." 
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
              Showing {filtered.length} of {data.length} registered growers
            </span>
          </div>

          {canManage && (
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
              <Plus size={16} /> Add Grower
            </button>
          )}
        </div>

        <DataTable columns={columns} data={filtered} loading={loading} />
      </div>

      <GrowerModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        onSaved={fetchGrowers} 
        initialData={selectedRecord} 
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Grower Record"
        message={`Are you sure you want to delete grower "${deleteTarget?.name}" (${deleteTarget?.grower_code})? All associated field links and history may be affected.`}
        confirmLabel="Delete Grower"
        confirmVariant="danger"
        loading={deleteLoading}
      />
    </AppLayout>
  );
}
