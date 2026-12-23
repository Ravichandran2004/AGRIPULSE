import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { FormField, FormInput, FormSelect, FormRow, FormActions } from '../common/FormFields';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function MasterVarietyModal({ isOpen, onClose, onSaved, initialData }) {
  const [crops, setCrops] = useState([]);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    crop: '',
    maturity_days: 90,
    expected_yield_per_ha: 40.0,
    description: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    if (isOpen) {
      api('/crops/')
        .then(res => setCrops(res?.results || res?.data || res || []))
        .catch(console.error);

      if (initialData) {
        setFormData({
          name: initialData.name || '',
          code: initialData.code || '',
          crop: initialData.crop || initialData.crop_detail?.id || '',
          maturity_days: initialData.maturity_days || 90,
          expected_yield_per_ha: initialData.expected_yield_per_ha || 40.0,
          description: initialData.description || '',
          status: initialData.status || 'ACTIVE'
        });
      } else {
        setFormData({
          name: '',
          code: '',
          crop: '',
          maturity_days: 90,
          expected_yield_per_ha: 40.0,
          description: '',
          status: 'ACTIVE'
        });
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.code) {
      showToast('Please enter both name and unique code.', 'error');
      return;
    }
    setSaving(true);
    try {
      const isEdit = !!initialData;
      const url = isEdit ? `/varieties/${initialData.id}/` : '/varieties/';
      const method = isEdit ? 'PUT' : 'POST';

      const payload = {
        name: formData.name,
        code: formData.code.toUpperCase(),
        crop: parseInt(formData.crop) || (crops[0]?.id || 1),
        maturity_days: parseInt(formData.maturity_days) || 90,
        expected_yield_per_ha: parseFloat(formData.expected_yield_per_ha) || 40.0,
        description: formData.description || '',
        status: formData.status || 'ACTIVE'
      };

      await api(url, {
        method,
        body: JSON.stringify(payload)
      });
      
      showToast(isEdit ? `Variety ${formData.name} updated!` : `Variety ${formData.name} created successfully!`, 'success');
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || 'Failed to save variety catalog entry', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Crop Variety Definition" : "Add Crop Variety to Catalog"}>
      <form onSubmit={handleSubmit}>
        <FormRow>
          <FormField label="Variety Name" required>
            <FormInput 
              value={formData.name} 
              onChange={e => setFormData({ ...formData, name: e.target.value })} 
              placeholder="e.g. Russet Burbank"
              required 
            />
          </FormField>
          <FormField label="Variety Code" required>
            <FormInput 
              value={formData.code} 
              onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} 
              placeholder="e.g. RB"
              required 
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Crop Classification" required>
            <FormSelect 
              value={formData.crop} 
              onChange={e => setFormData({ ...formData, crop: parseInt(e.target.value) || '' })}
            >
              <option value="">Select Crop...</option>
              {crops.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
              ))}
            </FormSelect>
          </FormField>
          <FormField label="Maturity Cycle (Days)">
            <FormInput 
              type="number" 
              value={formData.maturity_days} 
              onChange={e => setFormData({ ...formData, maturity_days: e.target.value })} 
              placeholder="e.g. 90" 
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Expected Yield (tonnes/ha)">
            <FormInput 
              type="number" 
              step="0.1" 
              value={formData.expected_yield_per_ha} 
              onChange={e => setFormData({ ...formData, expected_yield_per_ha: e.target.value })} 
              placeholder="e.g. 42.5" 
            />
          </FormField>
          <FormField label="Catalog Status">
            <FormSelect 
              value={formData.status} 
              onChange={e => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="TRIAL">TRIAL</option>
              <option value="INACTIVE">INACTIVE</option>
            </FormSelect>
          </FormField>
        </FormRow>

        <FormActions onCancel={onClose} saving={saving} submitLabel={initialData ? "Save Changes" : "Register Variety"} />
      </form>
    </Modal>
  );
}
