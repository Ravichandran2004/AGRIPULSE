import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { FormField, FormInput, FormSelect, FormRow, FormActions } from '../common/FormFields';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function VarietyModal({ isOpen, onClose, onSaved, initialData }) {
  const [fields, setFields] = useState([]);
  const [varieties, setVarieties] = useState([]);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    field: '',
    variety: '',
    planted_area_ha: '',
    seed_percentage: '2.0',
    ware_percentage: '95.0',
    sets: '',
    planting_date: '',
    expected_harvest_date: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    if (isOpen) {
      Promise.all([
        api('/fields/'),
        api('/varieties/')
      ]).then(([fRes, vRes]) => {
        setFields(fRes?.results || fRes?.data || fRes || []);
        setVarieties(vRes?.results || vRes?.data || vRes || []);
      }).catch(err => {
        console.error(err);
      });

      if (initialData) {
        setFormData({
          field: initialData.field || initialData.field_id || '',
          variety: initialData.variety || initialData.variety_id || '',
          planted_area_ha: initialData.planted_area_ha || '',
          seed_percentage: initialData.seed_percentage || '2.0',
          ware_percentage: initialData.ware_percentage || '95.0',
          sets: initialData.sets || '',
          planting_date: initialData.planting_date || '',
          expected_harvest_date: initialData.expected_harvest_date || '',
          status: initialData.status || 'ACTIVE'
        });
      } else {
        setFormData({
          field: '',
          variety: '',
          planted_area_ha: '',
          seed_percentage: '2.0',
          ware_percentage: '95.0',
          sets: '',
          planting_date: new Date().toISOString().slice(0, 10),
          expected_harvest_date: '',
          status: 'ACTIVE'
        });
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.field) {
      showToast('Please select a cultivation field.', 'error');
      return;
    }
    if (!formData.variety) {
      showToast('Please select a potato variety.', 'error');
      return;
    }
    setSaving(true);
    try {
      const isEdit = !!initialData;
      const url = isEdit ? `/field-varieties/${initialData.id}/` : '/field-varieties/';
      const method = isEdit ? 'PUT' : 'POST';

      const payload = {
        field: parseInt(formData.field),
        variety: parseInt(formData.variety),
        planted_area_ha: parseFloat(formData.planted_area_ha) || 0,
        seed_percentage: parseFloat(formData.seed_percentage) || 0,
        ware_percentage: parseFloat(formData.ware_percentage) || 0,
        sets: parseInt(formData.sets) || 0,
        planting_date: formData.planting_date || null,
        expected_harvest_date: formData.expected_harvest_date || null,
        status: formData.status || 'ACTIVE'
      };

      await api(url, {
        method,
        body: JSON.stringify(payload)
      });
      
      showToast(isEdit ? 'Variety planting allocation updated successfully!' : 'Variety allocated to field successfully!', 'success');
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || `Failed to ${initialData ? 'update' : 'add'} variety`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const selectedField = fields.find(f => f.id === Number(formData.field));
  const selectedVar = varieties.find(v => v.id === Number(formData.variety));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Variety Allocation" : "Assign Variety to Field"}>
      <form onSubmit={handleSubmit}>
        <FormRow>
          <FormField label="Field Plot" required>
            <FormSelect 
              value={formData.field} 
              onChange={e => setFormData({ ...formData, field: parseInt(e.target.value) || '' })} 
              required
            >
              <option value="">Select Field...</option>
              {fields.map(f => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.field_code}) — {f.grower_name || 'Grower'}
                </option>
              ))}
            </FormSelect>
          </FormField>

          <FormField label="Potato / Crop Variety" required>
            <FormSelect 
              value={formData.variety} 
              onChange={e => setFormData({ ...formData, variety: parseInt(e.target.value) || '' })} 
              required
            >
              <option value="">Select Variety...</option>
              {varieties.map(v => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.code}) — {v.maturity_days || 90} days maturity
                </option>
              ))}
            </FormSelect>
          </FormField>
        </FormRow>

        {selectedField && selectedVar && (
          <div style={{
            background: 'rgba(34, 197, 94, 0.08)',
            border: '1px solid rgba(34, 197, 94, 0.2)',
            borderRadius: '8px',
            padding: '10px 14px',
            marginBottom: '14px',
            fontSize: '12px',
            color: 'var(--muted)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}>
            <span>Field Total Area: <strong>{selectedField.area_ha} ha</strong></span>
            <span>Soil: <strong>{selectedField.soil_type_name || 'Standard'}</strong></span>
            <span>Expected Yield: <strong>{selectedVar.expected_yield_per_ha || 40} t/ha</strong></span>
          </div>
        )}

        <FormRow>
          <FormField label="Planted Area (ha)" required>
            <FormInput 
              type="number" 
              step="0.01" 
              value={formData.planted_area_ha} 
              onChange={e => setFormData({ ...formData, planted_area_ha: e.target.value })} 
              placeholder="e.g. 220.00"
              required 
            />
          </FormField>
          <FormField label="Sets Count (Tubers/Seeds)">
            <FormInput 
              type="number" 
              value={formData.sets} 
              onChange={e => setFormData({ ...formData, sets: e.target.value })} 
              placeholder="e.g. 50000" 
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Seed Ratio (%)">
            <FormInput 
              type="number" 
              step="0.1" 
              value={formData.seed_percentage} 
              onChange={e => setFormData({ ...formData, seed_percentage: e.target.value })} 
              placeholder="e.g. 2.5" 
            />
          </FormField>
          <FormField label="Ware Ratio (%)">
            <FormInput 
              type="number" 
              step="0.1" 
              value={formData.ware_percentage} 
              onChange={e => setFormData({ ...formData, ware_percentage: e.target.value })} 
              placeholder="e.g. 95.0" 
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Planting Date">
            <FormInput 
              type="date" 
              value={formData.planting_date} 
              onChange={e => setFormData({ ...formData, planting_date: e.target.value })} 
            />
          </FormField>
          <FormField label="Expected Harvest Date">
            <FormInput 
              type="date" 
              value={formData.expected_harvest_date} 
              onChange={e => setFormData({ ...formData, expected_harvest_date: e.target.value })} 
            />
          </FormField>
        </FormRow>

        <FormField label="Allocation Status">
          <FormSelect 
            value={formData.status} 
            onChange={e => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="HARVESTED">HARVESTED</option>
            <option value="INACTIVE">INACTIVE</option>
          </FormSelect>
        </FormField>

        <FormActions onCancel={onClose} saving={saving} submitLabel={initialData ? "Save Changes" : "Confirm Allocation"} />
      </form>
    </Modal>
  );
}
