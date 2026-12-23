import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Search, Globe, Map, MapPin, Plus, Edit2, Trash2 } from 'lucide-react';
import GeoModal from '../components/modals/GeoModal';

export default function CountriesRegions() {
  const [countries, setCountries] = useState([]);
  const [regions, setRegions] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('countries'); // 'countries' | 'regions' | 'locations'
  const [search, setSearch] = useState('');

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { showToast } = useToast();

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api('/countries/'),
      api('/regions/'),
      api('/locations/')
    ])
      .then(([c, r, l]) => {
        setCountries(c?.results || c?.data || c || []);
        setRegions(r?.results || r?.data || r || []);
        setLocations(l?.results || l?.data || l || []);
      })
      .catch(err => {
        console.error(err);
        showToast('Failed to load geographical master data', 'error');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const endpoint = deleteTarget.type === 'country' 
        ? `/countries/${deleteTarget.id}/` 
        : deleteTarget.type === 'region' 
          ? `/regions/${deleteTarget.id}/` 
          : `/locations/${deleteTarget.id}/`;
      
      await api(endpoint, { method: 'DELETE' });
      showToast(`${deleteTarget.type} "${deleteTarget.name}" deleted successfully.`, 'success');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.message || `Failed to delete ${deleteTarget.type}`, 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredCountries = countries.filter(r =>
    !search || r.name?.toLowerCase().includes(search.toLowerCase()) || r.code?.toLowerCase().includes(search.toLowerCase())
  );
  const filteredRegions = regions.filter(r =>
    !search || r.name?.toLowerCase().includes(search.toLowerCase()) || r.country_detail?.name?.toLowerCase().includes(search.toLowerCase())
  );
  const filteredLocations = locations.filter(r =>
    !search || r.name?.toLowerCase().includes(search.toLowerCase()) || r.city?.toLowerCase().includes(search.toLowerCase()) || r.region_detail?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const countryColumns = [
    { label: 'Code', render: r => <span style={{ fontFamily: 'monospace', color: 'var(--muted)', fontSize: '12px', fontWeight: 700, background: 'rgba(34,197,94,0.1)', padding: '2px 6px', borderRadius: '4px' }}>{r.code || '-'}</span> },
    { label: 'Country Name', render: r => <div style={{ fontWeight: 600 }}>{r.name || '-'}</div> },
    { label: 'Regions', render: r => r.region_count ?? '-' },
    { label: 'Growers', render: r => r.grower_count ?? '-' },
    { label: 'Status', render: r => <StatusBadge status={r.status || 'ACTIVE'} /> },
    {
      label: 'Actions',
      render: r => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => { setSelectedRecord(r); setShowModal(true); }} style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: 'var(--primary)', cursor: 'pointer', padding: '6px', borderRadius: '6px' }} title="Edit">
            <Edit2 size={14} />
          </button>
          <button onClick={() => setDeleteTarget({ id: r.id, name: r.name, type: 'country' })} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--danger)', cursor: 'pointer', padding: '6px', borderRadius: '6px' }} title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      )
    }
  ];

  const regionColumns = [
    { label: 'Code', render: r => <span style={{ fontFamily: 'monospace', color: 'var(--muted)', fontSize: '12px', fontWeight: 700, background: 'rgba(34,197,94,0.1)', padding: '2px 6px', borderRadius: '4px' }}>{r.code || '-'}</span> },
    { label: 'Region Name', render: r => <div style={{ fontWeight: 600 }}>{r.name || '-'}</div> },
    { label: 'Country', render: r => r.country_detail?.name || '-' },
    { label: 'Locations', render: r => r.location_count ?? '-' },
    { label: 'Growers', render: r => r.grower_count ?? '-' },
    { label: 'Status', render: r => <StatusBadge status={r.status || 'ACTIVE'} /> },
    {
      label: 'Actions',
      render: r => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => { setSelectedRecord(r); setShowModal(true); }} style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: 'var(--primary)', cursor: 'pointer', padding: '6px', borderRadius: '6px' }} title="Edit">
            <Edit2 size={14} />
          </button>
          <button onClick={() => setDeleteTarget({ id: r.id, name: r.name, type: 'region' })} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--danger)', cursor: 'pointer', padding: '6px', borderRadius: '6px' }} title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      )
    }
  ];

  const locationColumns = [
    { label: 'Location / Area', render: r => <div style={{ fontWeight: 600, color: 'var(--text)' }}>{r.name || '-'}</div> },
    { label: 'City', render: r => r.city || '-' },
    { label: 'Parent Region', render: r => r.region_detail?.name || '-' },
    { label: 'Country', render: r => r.region_detail?.country_detail?.name || '-' },
    { 
      label: 'Growers Assigned', 
      render: r => {
        const count = r.grower_count || 0;
        const names = r.grower_names || [];
        if (count === 0) return <span style={{ color: 'var(--dim)', fontStyle: 'italic', fontSize: '12px' }}>No growers linked</span>;
        return (
          <div>
            <span style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '4px',
              fontSize: '11px', 
              fontWeight: 700, 
              background: 'rgba(34, 197, 94, 0.12)', 
              color: 'var(--green)', 
              padding: '2px 8px', 
              borderRadius: '10px' 
            }}>
              {count} {count === 1 ? 'Grower' : 'Growers'}
            </span>
            {names.length > 0 && (
              <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '3px', maxWidth: '170px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={names.join(', ')}>
                {names.join(', ')}
              </div>
            )}
          </div>
        );
      }
    },
    { 
      label: 'Fields Assigned', 
      render: r => {
        const count = r.field_count || 0;
        const names = r.assigned_field_names || [];
        if (count === 0) return <span style={{ color: 'var(--dim)', fontStyle: 'italic', fontSize: '12px' }}>No fields linked</span>;
        return (
          <div>
            <span style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '4px',
              fontSize: '11px', 
              fontWeight: 700, 
              background: 'rgba(56, 189, 248, 0.12)', 
              color: '#38bdf8', 
              padding: '2px 8px', 
              borderRadius: '10px' 
            }}>
              {count} {count === 1 ? 'Field' : 'Fields'}
            </span>
            {names.length > 0 && (
              <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '3px', maxWidth: '170px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={names.join(', ')}>
                {names.join(', ')}
              </div>
            )}
          </div>
        );
      }
    },
    { label: 'Status', render: r => <StatusBadge status={r.status || 'ACTIVE'} /> },
    {
      label: 'Actions',
      render: r => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => { setSelectedRecord(r); setShowModal(true); }} style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: 'var(--primary)', cursor: 'pointer', padding: '6px', borderRadius: '6px' }} title="Edit">
            <Edit2 size={14} />
          </button>
          <button onClick={() => setDeleteTarget({ id: r.id, name: r.name, type: 'location' })} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--danger)', cursor: 'pointer', padding: '6px', borderRadius: '6px' }} title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      )
    }
  ];

  const tabStyle = (active) => ({
    padding: '8px 16px', borderRadius: '8px', fontWeight: 600, fontSize: '13px',
    background: active ? 'var(--primary)' : 'transparent',
    color: active ? '#fff' : 'var(--muted)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'all 0.15s ease'
  });

  return (
    <AppLayout>
      <div className="card">
        <div className="pageHeader" style={{ padding: '0 0 16px', borderBottom: '1px solid var(--border)', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border)', gap: '4px' }}>
            <button style={tabStyle(tab === 'countries')} onClick={() => { setTab('countries'); setSearch(''); }}>
              <Globe size={14} /> Countries ({countries.length})
            </button>
            <button style={tabStyle(tab === 'regions')} onClick={() => { setTab('regions'); setSearch(''); }}>
              <Map size={14} /> Regions ({regions.length})
            </button>
            <button style={tabStyle(tab === 'locations')} onClick={() => { setTab('locations'); setSearch(''); }}>
              <MapPin size={14} /> Farm Locations ({locations.length})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dim)' }} />
              <input
                type="text" 
                placeholder={`Search ${tab}...`}
                value={search} 
                onChange={e => setSearch(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', padding: '8px 12px 8px 32px', borderRadius: '8px', color: 'var(--text)', outline: 'none', fontSize: '13px', width: '220px' }}
              />
            </div>

            <button
              onClick={() => { setSelectedRecord(null); setShowModal(true); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(34,197,94,0.3)'
              }}
            >
              <Plus size={15} /> Add {tab === 'countries' ? 'Country' : tab === 'regions' ? 'Region' : 'Location'}
            </button>
          </div>
        </div>

        {tab === 'countries' && <DataTable columns={countryColumns} data={filteredCountries} loading={loading} />}
        {tab === 'regions' && <DataTable columns={regionColumns} data={filteredRegions} loading={loading} />}
        {tab === 'locations' && <DataTable columns={locationColumns} data={filteredLocations} loading={loading} />}
      </div>

      {/* Geography Create / Edit Modal */}
      <GeoModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSaved={loadData}
        mode={tab === 'countries' ? 'country' : tab === 'regions' ? 'region' : 'location'}
        initialData={selectedRecord}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title={`Delete ${deleteTarget?.type}`}
        message={`Are you sure you want to delete ${deleteTarget?.type} "${deleteTarget?.name}"? Any dependent regions, locations, or growers may be affected.`}
        confirmLabel="Confirm Delete"
        confirmVariant="danger"
        loading={deleteLoading}
      />
    </AppLayout>
  );
}
