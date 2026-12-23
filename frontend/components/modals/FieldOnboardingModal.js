import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { FormField, FormInput, FormSelect, FormRow, FormActions } from '../common/FormFields';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, Sprout, Tractor, MapPin, Calendar } from 'lucide-react';

export default function FieldOnboardingModal({ isOpen, onClose, onCompleted }) {
  const [growers, setGrowers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [varieties, setVarieties] = useState([]);
  const [assets, setAssets] = useState([]);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const [step, setStep] = useState(1);

  // Field Data
  const [fieldData, setFieldData] = useState({
    field_code: '',
    name: '',
    grower: '',
    location: '',
    area_ha: '',
    crop_year: new Date().getFullYear(),
  });

  // Variety Data
  const [varietyData, setVarietyData] = useState({
    variety: '',
    planted_area_ha: '',
    seed_percentage: '',
    ware_percentage: '',
    sets: '',
    planting_date: new Date().toISOString().slice(0, 10),
  });

  // Asset Assignment
  const [selectedAsset, setSelectedAsset] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      Promise.all([
        api('/growers/'),
        api('/locations/'),
        api('/varieties/'),
        api('/assets/')
      ]).then(([gRes, lRes, vRes, aRes]) => {
        setGrowers(gRes?.results || gRes?.data || gRes || []);
        setLocations(lRes?.results || lRes?.data || lRes || []);
        setVarieties(vRes?.results || vRes?.data || vRes || []);
        setAssets(aRes?.results || aRes?.data || aRes || []);
      }).catch(console.error);

      setFieldData({
        field_code: `F-${String(Math.floor(Math.random() * 900) + 100)}`,
        name: '',
        grower: '',
        location: '',
        area_ha: '',
        crop_year: new Date().getFullYear(),
      });
      setVarietyData({
        variety: '',
        planted_area_ha: '',
        seed_percentage: '',
        ware_percentage: '',
        sets: '',
        planting_date: new Date().toISOString().slice(0, 10),
      });
      setSelectedAsset('');
    }
  }, [isOpen]);

  const handleGrowerChange = (gid) => {
    const id = parseInt(gid) || '';
    const selected = growers.find(g => g.id === id);
    setFieldData(prev => ({
      ...prev,
      grower: id,
      location: prev.location || (selected?.location?.id || selected?.location || '')
    }));
  };

  const handleCompleteOnboarding = async (e) => {
    e.preventDefault();
    if (!fieldData.name || !fieldData.grower || !fieldData.location) {
      showToast('Please complete all field setup details.', 'error');
      setStep(1);
      return;
    }
    setSaving(true);
    try {
      // 1. Create Field
      const fieldRes = await api('/fields/', {
        method: 'POST',
        body: JSON.stringify({
          field_code: fieldData.field_code.toUpperCase(),
          name: fieldData.name,
          grower: parseInt(fieldData.grower),
          location: parseInt(fieldData.location),
          area_ha: parseFloat(fieldData.area_ha) || 100,
          crop_year: parseInt(fieldData.crop_year) || 2026,
          status: 'ACTIVE'
        })
      });

      const newFieldId = fieldRes?.data?.id || fieldRes?.id;

      // 2. If variety selected, create FieldVariety
      if (newFieldId && varietyData.variety) {
        await api('/field-varieties/', {
          method: 'POST',
          body: JSON.stringify({
            field: newFieldId,
            variety: parseInt(varietyData.variety),
            planted_area_ha: parseFloat(varietyData.planted_area_ha) || parseFloat(fieldData.area_ha) || 100,
            seed_percentage: parseFloat(varietyData.seed_percentage) || 2.5,
            ware_percentage: parseFloat(varietyData.ware_percentage) || 95.0,
            sets: parseInt(varietyData.sets) || 50000,
            planting_date: varietyData.planting_date || null,
            status: 'ACTIVE'
          })
        });
      }

      // 3. If asset selected, link asset to this field
      if (newFieldId && selectedAsset) {
        await api(`/assets/${selectedAsset}/`, {
          method: 'PATCH',
          body: JSON.stringify({
            field: newFieldId,
            grower: parseInt(fieldData.grower)
          })
        });
      }

      showToast(`Field Onboarding Complete: ${fieldData.name} registered with crop and telemetry!`, 'success');
      onCompleted();
      onClose();
    } catch (err) {
      showToast(err.message || 'Onboarding failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="🌾 Unified Field Onboarding Pipeline">
      {/* Stepper Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '20px',
        padding: '6px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '10px',
        border: '1px solid var(--border)'
      }}>
        {[
          { id: 1, label: '1. Field Setup', icon: MapPin },
          { id: 2, label: '2. Variety Allocation', icon: Sprout },
          { id: 3, label: '3. Machinery Deployment', icon: Tractor }
        ].map(s => {
          const Icon = s.icon;
          const isActive = step === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                background: isActive ? 'var(--primary)' : 'transparent',
                color: isActive ? '#fff' : 'var(--muted)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <Icon size={14} /> {s.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleCompleteOnboarding}>
        {step === 1 && (
          <div>
            <FormRow>
              <FormField label="Field Code" required>
                <FormInput 
                  value={fieldData.field_code} 
                  onChange={e => setFieldData({ ...fieldData, field_code: e.target.value.toUpperCase() })} 
                  required 
                />
              </FormField>
              <FormField label="Field Name" required>
                <FormInput 
                  value={fieldData.name} 
                  onChange={e => setFieldData({ ...fieldData, name: e.target.value })} 
                  placeholder="e.g. West Polder Block 3"
                  required 
                />
              </FormField>
            </FormRow>

            <FormRow>
              <FormField label="Partner Grower" required>
                <FormSelect 
                  value={fieldData.grower} 
                  onChange={e => handleGrowerChange(e.target.value)} 
                  required
                >
                  <option value="">Select Grower...</option>
                  {growers.map(g => (
                    <option key={g.id} value={g.id}>{g.name} ({g.grower_code})</option>
                  ))}
                </FormSelect>
              </FormField>
              <FormField label="Location" required>
                <FormSelect 
                  value={fieldData.location} 
                  onChange={e => setFieldData({ ...fieldData, location: parseInt(e.target.value) || '' })} 
                  required
                >
                  <option value="">Select Location...</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} {loc.region_detail?.name ? `(${loc.region_detail.name})` : ''}
                    </option>
                  ))}
                </FormSelect>
              </FormField>
            </FormRow>

            <FormRow>
              <FormField label="Cultivated Area (ha)" required>
                <FormInput 
                  type="number" 
                  step="0.01" 
                  value={fieldData.area_ha} 
                  onChange={e => setFieldData({ ...fieldData, area_ha: e.target.value })} 
                  placeholder="e.g. 300.00"
                  required 
                />
              </FormField>
              <FormField label="Crop Harvest Year">
                <FormInput 
                  type="number" 
                  value={fieldData.crop_year} 
                  onChange={e => setFieldData({ ...fieldData, crop_year: e.target.value })} 
                />
              </FormField>
            </FormRow>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setStep(2)}
                style={{
                  padding: '8px 20px',
                  background: 'var(--primary)',
                  color: '#fff',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Next: Variety Setup →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <p style={{ fontSize: '13px', color: 'var(--dim)', marginBottom: '14px' }}>
              Allocate an initial crop strain and target seed density for <strong>{fieldData.name || 'this field'}</strong>:
            </p>

            <FormRow>
              <FormField label="Potato Variety" required>
                <FormSelect 
                  value={varietyData.variety} 
                  onChange={e => setVarietyData({ ...varietyData, variety: parseInt(e.target.value) || '' })}
                >
                  <option value="">Select Variety...</option>
                  {varieties.map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.code}) — {v.expected_yield_per_ha} t/ha</option>
                  ))}
                </FormSelect>
              </FormField>
              <FormField label="Planted Area (ha)">
                <FormInput 
                  type="number" 
                  step="0.01" 
                  value={varietyData.planted_area_ha} 
                  onChange={e => setVarietyData({ ...varietyData, planted_area_ha: e.target.value })} 
                  placeholder={fieldData.area_ha ? `Default: ${fieldData.area_ha} ha` : "Area"}
                />
              </FormField>
            </FormRow>

            <FormRow>
              <FormField label="Planting Date">
                <FormInput 
                  type="date" 
                  value={varietyData.planting_date} 
                  onChange={e => setVarietyData({ ...varietyData, planting_date: e.target.value })} 
                />
              </FormField>
              <FormField label="Expected Seed Sets (Tubers)">
                <FormInput 
                  type="number" 
                  value={varietyData.sets} 
                  onChange={e => setVarietyData({ ...varietyData, sets: e.target.value })} 
                />
              </FormField>
            </FormRow>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setStep(1)}
                style={{
                  padding: '8px 18px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border)',
                  color: 'var(--muted)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                style={{
                  padding: '8px 20px',
                  background: 'var(--primary)',
                  color: '#fff',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Next: Machinery Deployment →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <p style={{ fontSize: '13px', color: 'var(--dim)', marginBottom: '14px' }}>
              Optionally assign a telemetry tracking unit (Harvester, Tractor, or Sprayer) to deploy directly to this plot:
            </p>

            <FormField label="Select Telemetry Machine / Asset">
              <FormSelect 
                value={selectedAsset} 
                onChange={e => setSelectedAsset(e.target.value)}
              >
                <option value="">No machine assignment right now</option>
                {assets.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.asset_code}) — {a.asset_type_name || 'Machine'} [{a.hardware_id || 'Telemetry'}]
                  </option>
                ))}
              </FormSelect>
            </FormField>

            <div style={{
              background: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.2)',
              borderRadius: '10px',
              padding: '14px',
              marginTop: '16px',
              fontSize: '12px',
              color: 'var(--text)'
            }}>
              <div style={{ fontWeight: 600, color: 'var(--green)', marginBottom: '6px' }}>
                ✓ Summary of Onboarding Pipeline:
              </div>
              <div>• Field: <strong>{fieldData.name || 'New Field'}</strong> ({fieldData.field_code})</div>
              <div>• Area: <strong>{fieldData.area_ha || '0'} ha</strong> (Harvest Year {fieldData.crop_year})</div>
              <div>• Crop Variety: <strong>{varieties.find(v => v.id === Number(varietyData.variety))?.name || 'None selected'}</strong></div>
              <div>• Asset: <strong>{assets.find(a => a.id === Number(selectedAsset))?.name || 'None'}</strong></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => setStep(2)}
                style={{
                  padding: '8px 18px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border)',
                  color: 'var(--muted)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '9px 24px',
                  background: saving ? 'rgba(255,255,255,0.1)' : 'var(--primary)',
                  color: '#fff',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 14px rgba(34, 197, 94, 0.35)'
                }}
              >
                {saving ? 'Onboarding Field…' : 'Complete Field Onboarding ✓'}
              </button>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
