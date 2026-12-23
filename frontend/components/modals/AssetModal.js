import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { FormField, FormInput, FormSelect, FormRow, FormActions } from '../common/FormFields';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AssetModal({ isOpen, onClose, onSaved, initialData }) {
  const [assetTypes, setAssetTypes] = useState([]);
  const [growers, setGrowers] = useState([]);
  const [fields, setFields] = useState([]);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    asset_code: '',
    name: '',
    asset_type: '',
    grower: '',
    field: '',
    hardware_id: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    if (isOpen) {
      Promise.all([
        api('/asset-types/'),
        api('/growers/'),
        api('/fields/')
      ]).then(([aRes, gRes, fRes]) => {
        setAssetTypes(aRes?.results || aRes?.data || aRes || []);
        setGrowers(gRes?.results || gRes?.data || gRes || []);
        setFields(fRes?.results || fRes?.data || fRes || []);
      }).catch(console.error);
      
      if (initialData) {
        setFormData({
          asset_code: initialData.asset_code || '',
          name: initialData.name || '',
          asset_type: initialData.asset_type || initialData.asset_type_id || '',
          grower: initialData.grower || initialData.grower_id || '',
          field: initialData.field || initialData.field_id || '',
          hardware_id: initialData.hardware_id || '',
          status: initialData.status || 'ACTIVE'
        });
      } else {
        setFormData({
          asset_code: '',
          name: '',
          asset_type: '',
          grower: '',
          field: '',
          hardware_id: '',
          status: 'ACTIVE'
        });
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.asset_type) {
      showToast('Please select a machinery asset type.', 'error');
      return;
    }
    if (!formData.grower) {
      showToast('Please select an assigned grower enterprise.', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      asset_code: formData.asset_code.toUpperCase(),
      name: formData.name,
      asset_type: parseInt(formData.asset_type),
      grower: parseInt(formData.grower),
      hardware_id: formData.hardware_id || null,
      status: formData.status || 'ACTIVE'
    };
    if (formData.field) {
      payload.field = parseInt(formData.field);
    } else {
      payload.field = null;
    }

    try {
      const isEdit = !!initialData;
      const url = isEdit ? `/assets/${initialData.id}/` : '/assets/';
      const method = isEdit ? 'PUT' : 'POST';

      await api(url, {
        method,
        body: JSON.stringify(payload)
      });
      showToast(isEdit ? `Asset "${formData.name}" updated!` : `Asset "${formData.name}" registered successfully!`, 'success');
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || `Failed to ${initialData ? 'update' : 'add'} asset`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Telemetry Asset" : "Register New Machine / Asset"}>
      <form onSubmit={handleSubmit}>
        <FormRow>
          <FormField label="Asset Code" required>
            <FormInput 
              value={formData.asset_code} 
              onChange={e => setFormData({ ...formData, asset_code: e.target.value.toUpperCase() })} 
              placeholder="e.g. A-012"
              required 
            />
          </FormField>
          <FormField label="Asset Name" required>
            <FormInput 
              value={formData.name} 
              onChange={e => setFormData({ ...formData, name: e.target.value })} 
              placeholder="e.g. Harvester 007 (Titan Pro)"
              required 
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Machinery Category" required>
            <FormSelect 
              value={formData.asset_type} 
              onChange={e => setFormData({ ...formData, asset_type: parseInt(e.target.value) || '' })} 
              required
            >
              <option value="">Select Asset Type...</option>
              {assetTypes.map(t => (
                <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
              ))}
            </FormSelect>
          </FormField>
          <FormField label="IoT Hardware / Telemetry ID">
            <FormInput 
              value={formData.hardware_id} 
              onChange={e => setFormData({ ...formData, hardware_id: e.target.value })} 
              placeholder="e.g. HE-007"
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Grower Entity" required>
            <FormSelect 
              value={formData.grower} 
              onChange={e => setFormData({ ...formData, grower: parseInt(e.target.value) || '' })} 
              required
            >
              <option value="">Select Grower...</option>
              {growers.map(g => (
                <option key={g.id} value={g.id}>{g.name} ({g.grower_code})</option>
              ))}
            </FormSelect>
          </FormField>
          <FormField label="Assigned Field Plot">
            <FormSelect 
              value={formData.field} 
              onChange={e => setFormData({ ...formData, field: parseInt(e.target.value) || '' })}
            >
              <option value="">No specific field (Depot / Transit)</option>
              {fields.map(f => (
                <option key={f.id} value={f.id}>{f.name} ({f.field_code})</option>
              ))}
            </FormSelect>
          </FormField>
        </FormRow>

        <FormField label="Operational Status">
          <FormSelect 
            value={formData.status} 
            onChange={e => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="ACTIVE">ACTIVE (In Service)</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
            <option value="INACTIVE">INACTIVE</option>
          </FormSelect>
        </FormField>

        <FormActions onCancel={onClose} saving={saving} submitLabel={initialData ? "Save Asset" : "Register Machine"} />
      </form>
    </Modal>
  );
}
