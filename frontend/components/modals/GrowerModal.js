import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { FormField, FormInput, FormSelect, FormRow, FormActions } from '../common/FormFields';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function GrowerModal({ isOpen, onClose, onSaved, initialData }) {
  const [locations, setLocations] = useState([]);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    grower_code: '',
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    location: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    if (isOpen) {
      api('/locations/')
        .then(res => setLocations(res?.results || res?.data || res || []))
        .catch(console.error);

      if (initialData) {
        setFormData({
          grower_code: initialData.grower_code || '',
          name: initialData.name || '',
          contact_person: initialData.contact_person || '',
          email: initialData.email || '',
          phone: initialData.phone || '',
          location: initialData.location?.id || initialData.location_detail?.id || initialData.location || initialData.location_id || '',
          status: initialData.status || 'ACTIVE'
        });
      } else {
        setFormData({
          grower_code: '',
          name: '',
          contact_person: '',
          email: '',
          phone: '',
          location: '',
          status: 'ACTIVE'
        });
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.location) {
      showToast('Please select a valid farm location.', 'error');
      return;
    }
    setSaving(true);
    try {
      const isEdit = !!initialData;
      const url = isEdit ? `/growers/${initialData.id}/` : '/growers/';
      const method = isEdit ? 'PUT' : 'POST';
      
      await api(url, {
        method,
        body: JSON.stringify(formData)
      });
      showToast(isEdit ? `Grower ${formData.name} updated successfully!` : `Grower ${formData.name} added successfully!`, 'success');
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || `Failed to ${initialData ? 'update' : 'add'} grower`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const selectedLoc = locations.find(l => l.id === Number(formData.location));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Grower Details" : "Register New Grower"}>
      <form onSubmit={handleSubmit}>
        <FormRow>
          <FormField label="Grower Code" required>
            <FormInput 
              value={formData.grower_code} 
              onChange={e => setFormData({ ...formData, grower_code: e.target.value.toUpperCase() })} 
              placeholder="e.g. G-012"
              required 
            />
          </FormField>
          <FormField label="Grower Entity / Name" required>
            <FormInput 
              value={formData.name} 
              onChange={e => setFormData({ ...formData, name: e.target.value })} 
              placeholder="e.g. Highland Valley Agro"
              required 
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Contact Person">
            <FormInput 
              value={formData.contact_person} 
              onChange={e => setFormData({ ...formData, contact_person: e.target.value })} 
              placeholder="e.g. Liam O'Connor"
            />
          </FormField>
          <FormField label="Email Address">
            <FormInput 
              type="email" 
              value={formData.email} 
              onChange={e => setFormData({ ...formData, email: e.target.value })} 
              placeholder="e.g. contact@farm.com"
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Phone Number">
            <FormInput 
              type="tel" 
              value={formData.phone} 
              onChange={e => setFormData({ ...formData, phone: e.target.value })} 
              placeholder="e.g. +32 50 123 456"
            />
          </FormField>
          <FormField label="Operational Status">
            <FormSelect 
              value={formData.status} 
              onChange={e => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="ONBOARDING">ONBOARDING</option>
            </FormSelect>
          </FormField>
        </FormRow>

        <FormField label="Farm Operational Location" required>
          <FormSelect 
            value={formData.location} 
            onChange={e => setFormData({ ...formData, location: parseInt(e.target.value) || '' })} 
            required
          >
            <option value="">Select Location...</option>
            {locations.map(loc => {
              const regName = loc.region_detail?.name || '';
              const ctryName = loc.region_detail?.country_detail?.name || '';
              const locHierarchy = [loc.name, regName, ctryName].filter(Boolean).join(' — ');
              return (
                <option key={loc.id} value={loc.id}>
                  {locHierarchy}
                </option>
              );
            })}
          </FormSelect>
          {selectedLoc && (
            <div style={{ marginTop: '6px', fontSize: '11px', color: 'var(--muted)', display: 'flex', gap: '8px' }}>
              <span>📍 City: <strong>{selectedLoc.city || selectedLoc.name}</strong></span>
              <span>🗺️ Region: <strong>{selectedLoc.region_detail?.name || '-'}</strong></span>
              <span>🌍 Country: <strong>{selectedLoc.region_detail?.country_detail?.name || '-'}</strong></span>
            </div>
          )}
        </FormField>

        <FormActions onCancel={onClose} saving={saving} submitLabel={initialData ? "Save Changes" : "Create Grower"} />
      </form>
    </Modal>
  );
}
