import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import { api } from '../services/api';
import { useAuth } from '../utils/auth';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, Trash2, Sprout, Layers, Calendar, ChevronRight } from 'lucide-react';
import VarietyModal from '../components/modals/VarietyModal';
import MasterVarietyModal from '../components/modals/MasterVarietyModal';

export default function Varieties() {
  const [activeTab, setActiveTab] = useState('plantings'); // 'plantings' | 'catalog'
  const [plantingsData, setPlantingsData] = useState([]);
  const [catalogData, setCatalogData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Field Planting Modal
  const [showPlantingModal, setShowPlantingModal] = useState(false);
  const [selectedPlanting, setSelectedPlanting] = useState(null);

  // Master Variety Modal
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [selectedCatalog, setSelectedCatalog] = useState(null);

  // Confirm Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchPlantings = () => {
    setLoading(true);
    api('/field-varieties/')
      .then(res => setPlantingsData(res?.results || res?.data || res || []))
      .catch(err => {
        console.error(err);
        showToast('Failed to load field varieties', 'error');
      })
      .finally(() => setLoading(false));
  };

  const fetchCatalog = () => {
    setLoading(true);
    api('/varieties/')
      .then(res => setCatalogData(res?.results || res?.data || res || []))
      .catch(err => {
        console.error(err);
        showToast('Failed to load variety catalog', 'error');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (activeTab === 'plantings') {
      fetchPlantings();
    } else {
      fetchCatalog();
    }
  }, [activeTab]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      if (deleteTarget.type === 'planting') {
        await api(`/field-varieties/${deleteTarget.id}/`, { method: 'DELETE' });
        showToast('Field variety planting removed successfully.', 'success');
        fetchPlantings();
      } else {
        await api(`/varieties/${deleteTarget.id}/`, { method: 'DELETE' });
        showToast(`Variety ${deleteTarget.name} removed from catalog.`, 'success');
        fetchCatalog();
      }
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete record', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredPlantings = plantingsData.filter(r =>
    !search || 
    r.variety_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.field_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.grower_name?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCatalog = catalogData.filter(r =>
    !search || 
    r.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.code?.toLowerCase().includes(search.toLowerCase())
  );

  const plantingColumns = [
    { 
      label: 'Variety', 
      render: r => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(34, 197, 94, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sprout size={15} color="#22c55e" />
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text)' }}>{r.variety_name || '-'}</div>
            <div style={{ fontSize: '11px', color: 'var(--dim)' }}>ID #{r.id}</div>
          </div>
        </div>
      ) 
    },
    { 
      label: 'Field Plot', 
      render: r => (
        <div>
          <div style={{ fontWeight: 500, color: 'var(--text)' }}>{r.field_name || '-'}</div>
          <div style={{ fontSize: '11px', color: 'var(--dim)' }}>Field #{r.field}</div>
        </div>
      ) 
    },
    { label: 'Grower Partner', render: r => r.grower_name || '-' },
    { 
      label: 'Planted Area', 
      render: r => (
        <span style={{ fontWeight: 600, color: 'var(--muted)' }}>
          {r.planted_area_ha ? `${parseFloat(r.planted_area_ha).toFixed(2)} ha` : '-'}
        </span>
      ) 
    },
    { label: 'Seed (%)', render: r => r.seed_percentage ? `${parseFloat(r.seed_percentage).toFixed(1)}%` : '-' },
    { label: 'Ware (%)', render: r => r.ware_percentage ? `${parseFloat(r.ware_percentage).toFixed(1)}%` : '-' },
    { label: 'Tubers / Sets', render: r => r.sets ? Number(r.sets).toLocaleString() : '-' },
    { 
      label: 'Season Timeline', 
      render: r => (
        <div style={{ fontSize: '12px' }}>
          <div>🌱 Planted: {r.planting_date || '-'}</div>
          <div style={{ color: 'var(--dim)', marginTop: '2px' }}>🌾 Harvest: {r.expected_harvest_date || '-'}</div>
        </div>
      ) 
    },
    { label: 'Status', render: r => <StatusBadge status={r.status || 'ACTIVE'} /> },
    { 
      label: 'Actions', 
      render: r => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => { setSelectedPlanting(r); setShowPlantingModal(true); }} 
            style={{ 
              background: 'rgba(34, 197, 94, 0.1)', 
              border: '1px solid rgba(34, 197, 94, 0.2)', 
              color: 'var(--primary)', 
              cursor: 'pointer', 
              padding: '6px', 
              borderRadius: '6px' 
            }} 
            title="Edit Planting"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={() => setDeleteTarget({ id: r.id, name: `${r.variety_name} on ${r.field_name}`, type: 'planting' })} 
            style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              color: 'var(--danger, #ef4444)', 
              cursor: 'pointer', 
              padding: '6px', 
              borderRadius: '6px' 
            }} 
            title="Delete Planting"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ) 
    },
  ];

  const catalogColumns = [
    { 
      label: 'Code', 
      render: r => (
        <span style={{ fontFamily: 'monospace', color: 'var(--muted)', fontSize: '12px', background: 'rgba(34, 197, 94, 0.1)', padding: '3px 8px', borderRadius: '4px', fontWeight: 700 }}>
          {r.code || '-'}
        </span>
      ) 
    },
    { 
      label: 'Variety Name', 
      render: r => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text)' }}>{r.name || '-'}</div>
          <div style={{ fontSize: '11px', color: 'var(--dim)' }}>{r.crop_detail?.name || 'Potato'}</div>
        </div>
      ) 
    },
    { 
      label: 'Maturity Cycle', 
      render: r => (
        <span>{r.maturity_days ? `${r.maturity_days} days` : '-'}</span>
      ) 
    },
    { 
      label: 'Expected Yield', 
      render: r => (
        <span style={{ fontWeight: 600, color: 'var(--muted)' }}>
          {r.expected_yield_per_ha ? `${parseFloat(r.expected_yield_per_ha).toFixed(1)} t/ha` : '-'}
        </span>
      ) 
    },
    { label: 'Status', render: r => <StatusBadge status={r.status || 'ACTIVE'} /> },
    { 
      label: 'Actions', 
      render: r => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => { setSelectedCatalog(r); setShowCatalogModal(true); }} 
            style={{ 
              background: 'rgba(34, 197, 94, 0.1)', 
              border: '1px solid rgba(34, 197, 94, 0.2)', 
              color: 'var(--primary)', 
              cursor: 'pointer', 
              padding: '6px', 
              borderRadius: '6px' 
            }} 
            title="Edit Variety"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={() => setDeleteTarget({ id: r.id, name: `${r.name} (${r.code})`, type: 'catalog' })} 
            style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              color: 'var(--danger, #ef4444)', 
              cursor: 'pointer', 
              padding: '6px', 
              borderRadius: '6px' 
            }} 
            title="Delete Variety"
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
        {/* Header Tabs & Actions */}
        <div style={{ 
          padding: '0 0 16px', 
          borderBottom: '1px solid var(--border)', 
          marginBottom: '20px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '14px' 
        }}>
          {/* Tab Switcher */}
          <div style={{ 
            display: 'flex', 
            background: 'rgba(255,255,255,0.03)', 
            padding: '4px', 
            borderRadius: '10px', 
            border: '1px solid var(--border)',
            gap: '4px' 
          }}>
            <button
              onClick={() => { setActiveTab('plantings'); setSearch(''); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'plantings' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'plantings' ? '#fff' : 'var(--muted)',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <Sprout size={15} /> Field Allocations ({plantingsData.length})
            </button>
            <button
              onClick={() => { setActiveTab('catalog'); setSearch(''); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'catalog' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'catalog' ? '#fff' : 'var(--muted)',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <Layers size={15} /> Master Variety Catalog ({catalogData.length})
            </button>
          </div>

          {/* Search and Add Buttons */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dim)' }} />
              <input
                type="text"
                placeholder={activeTab === 'plantings' ? "Search fields or varieties..." : "Search variety code, name..."}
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
                  width: '240px'
                }}
              />
            </div>

            {activeTab === 'plantings' ? (
              <button 
                onClick={() => { setSelectedPlanting(null); setShowPlantingModal(true); }}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  background: 'var(--primary)', 
                  color: '#fff', 
                  border: 'none', 
                  padding: '9px 16px', 
                  borderRadius: '8px', 
                  fontSize: '13px', 
                  fontWeight: '600', 
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)'
                }}
              >
                <Plus size={16} /> Assign to Field
              </button>
            ) : (
              <button 
                onClick={() => { setSelectedCatalog(null); setShowCatalogModal(true); }}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  background: 'var(--primary)', 
                  color: '#fff', 
                  border: 'none', 
                  padding: '9px 16px', 
                  borderRadius: '8px', 
                  fontSize: '13px', 
                  fontWeight: '600', 
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)'
                }}
              >
                <Plus size={16} /> Add New Variety
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        {activeTab === 'plantings' ? (
          <DataTable columns={plantingColumns} data={filteredPlantings} loading={loading} />
        ) : (
          <DataTable columns={catalogColumns} data={filteredCatalog} loading={loading} />
        )}
      </div>

      {/* Field Planting Modal */}
      <VarietyModal 
        isOpen={showPlantingModal} 
        onClose={() => setShowPlantingModal(false)} 
        onSaved={fetchPlantings} 
        initialData={selectedPlanting} 
      />

      {/* Master Variety Modal */}
      <MasterVarietyModal
        isOpen={showCatalogModal}
        onClose={() => setShowCatalogModal(false)}
        onSaved={fetchCatalog}
        initialData={selectedCatalog}
      />

      {/* Custom Confirm Delete Dialog */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title={`Delete ${deleteTarget?.type === 'planting' ? 'Field Variety Allocation' : 'Variety from Catalog'}`}
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Confirm Delete"
        confirmVariant="danger"
        loading={deleteLoading}
      />
    </AppLayout>
  );
}
