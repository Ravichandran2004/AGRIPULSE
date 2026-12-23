import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { FormField, FormInput, FormSelect, FormRow, FormActions } from '../common/FormFields';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function GeoModal({ isOpen, onClose, onSaved, mode = 'country', initialData = null }) {
  const [countries, setCountries] = useState([]);
  const [regions, setRegions] = useState([]);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    country: '',
    region: '',
    city: '',
    address_line_1: '',
    postal_code: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    if (isOpen) {
      if (mode === 'region' || mode === 'location') {
        api('/countries/').then(res => setCountries(res?.results || res?.data || res || [])).catch(console.error);
      }
      if (mode === 'location') {
        api('/regions/').then(res => setRegions(res?.results || res?.data || res || [])).catch(console.error);
      }

      if (initialData) {
        setFormData({
          name: initialData.name || '',
          code: initialData.code || '',
          country: initialData.country || initialData.country_detail?.id || '',
          region: initialData.region || initialData.region_detail?.id || '',
          city: initialData.city || '',
          address_line_1: initialData.address_line_1 || '',
          postal_code: initialData.postal_code || '',
          status: initialData.status || 'ACTIVE'
        });
      } else {
        setFormData({
          name: '',
          code: '',
          country: '',
          region: '',
          city: '',
          address_line_1: '',
          postal_code: '',
          status: 'ACTIVE'
        });
      }
    }
  }, [isOpen, mode, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    let endpoint = '';
    let payload = {};

    if (mode === 'country') {
      endpoint = initialData ? `/countries/${initialData.id}/` : '/countries/';
      payload = { name: formData.name, code: formData.code.toUpperCase(), status: formData.status };
    } else if (mode === 'region') {
      endpoint = initialData ? `/regions/${initialData.id}/` : '/regions/';
      payload = { name: formData.name, code: formData.code.toUpperCase(), country: parseInt(formData.country), status: formData.status };
    } else {
      endpoint = initialData ? `/locations/${initialData.id}/` : '/locations/';
      payload = { 
        name: formData.name, 
        city: formData.city || formData.name, 
        address_line_1: formData.address_line_1 || null,
        postal_code: formData.postal_code || null,
        region: parseInt(formData.region), 
        status: formData.status 
      };
    }

    try {
      const method = initialData ? 'PUT' : 'POST';
      await api(endpoint, {
        method,
        body: JSON.stringify(payload)
      });
      showToast(`${mode.charAt(0).toUpperCase() + mode.slice(1)} "${formData.name}" saved successfully!`, 'success');
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || `Failed to save ${mode}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const titleMap = {
    country: initialData ? 'Edit Country' : 'Add New Country',
    region: initialData ? 'Edit Region' : 'Add New Region',
    location: initialData ? 'Edit Location' : 'Add New Farm Location',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={titleMap[mode] || 'Geography Management'}>
      <form onSubmit={handleSubmit}>
        {mode === 'country' && (
          <FormRow>
            <FormField label="Country Name" required>
              <FormInput 
                value={formData.name} 
                onChange={e => setFormData({ ...formData, name: e.target.value })} 
                placeholder="e.g. France"
                required 
              />
            </FormField>
            <FormField label="Country Code (ISO)" required>
              <FormInput 
                value={formData.code} 
                onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} 
                placeholder="e.g. FR"
                required 
              />
            </FormField>
          </FormRow>
        )}

        {mode === 'region' && (
          <>
            <FormRow>
              <FormField label="Region Name" required>
                <FormInput 
                  value={formData.name} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                  placeholder="e.g. Normandy"
                  required 
                />
              </FormField>
              <FormField label="Region Code" required>
                <FormInput 
                  value={formData.code} 
                  onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} 
                  placeholder="e.g. NO"
                  required 
                />
              </FormField>
            </FormRow>
            <FormField label="Country" required>
              <FormSelect 
                value={formData.country} 
                onChange={e => setFormData({ ...formData, country: e.target.value })} 
                required
              >
                <option value="">Select Country...</option>
                {countries.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                ))}
              </FormSelect>
            </FormField>
          </>
        )}

        {mode === 'location' && (
          <>
            <FormRow>
              <FormField label="Location / Commune Name" required>
                <FormInput 
                  value={formData.name} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                  placeholder="e.g. Caen North"
                  required 
                />
              </FormField>
              <FormField label="City / Town">
                <FormInput 
                  value={formData.city} 
                  onChange={e => setFormData({ ...formData, city: e.target.value })} 
                  placeholder="e.g. Caen" 
                />
              </FormField>
            </FormRow>
            <FormField label="Parent Region" required>
              <FormSelect 
                value={formData.region} 
                onChange={e => setFormData({ ...formData, region: e.target.value })} 
                required
              >
                <option value="">Select Region...</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.code}) — {r.country_detail?.name || 'Country'}
                  </option>
                ))}
              </FormSelect>
            </FormField>
            <FormRow>
              <FormField label="Address Line">
                <FormInput 
                  value={formData.address_line_1} 
                  onChange={e => setFormData({ ...formData, address_line_1: e.target.value })} 
                  placeholder="e.g. Agrarstrasse 14" 
                />
              </FormField>
              <FormField label="Postal Code">
                <FormInput 
                  value={formData.postal_code} 
                  onChange={e => setFormData({ ...formData, postal_code: e.target.value })} 
                  placeholder="e.g. 80331" 
                />
              </FormField>
            </FormRow>
          </>
        )}

        <FormField label="Status">
          <FormSelect 
            value={formData.status} 
            onChange={e => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </FormSelect>
        </FormField>

        <FormActions onCancel={onClose} saving={saving} submitLabel={initialData ? "Save Changes" : "Create Record"} />
      </form>
    </Modal>
  );
}
