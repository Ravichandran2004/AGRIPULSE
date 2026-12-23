import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { FormField, FormInput, FormSelect, FormRow, FormActions } from '../common/FormFields';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function FieldModal({ isOpen, onClose, onSaved, initialData }) {
  const [growers, setGrowers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [soilTypes, setSoilTypes] = useState([]);
  const [irrigationTypes, setIrrigationTypes] = useState([]);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    field_code: '',
    name: '',
    grower: '',
    location: '',
    area_ha: '',
    crop_year: new Date().getFullYear(),
    soil_type: '',
    irrigation_type: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    if (isOpen) {
      Promise.all([
        api('/growers/'),
        api('/locations/'),
        api('/soil-types/'),
        api('/irrigation-types/')
      ]).then(([gRes, lRes, sRes, iRes]) => {
        setGrowers(gRes?.results || gRes?.data || gRes || []);
        setLocations(lRes?.results || lRes?.data || lRes || []);
        setSoilTypes(sRes?.results || sRes?.data || sRes || []);
        setIrrigationTypes(iRes?.results || iRes?.data || iRes || []);
      }).catch(console.error);

      if (initialData) {
        setFormData({
          field_code: initialData.field_code || '',
          name: initialData.name || '',
          grower: initialData.grower || initialData.grower_id || '',
          location: initialData.location || initialData.location_id || '',
          area_ha: initialData.area_ha || '',
          crop_year: initialData.crop_year || new Date().getFullYear(),
          soil_type: initialData.soil_type || initialData.soil_type_id || '',
          irrigation_type: initialData.irrigation_type || initialData.irrigation_type_id || '',
          status: initialData.status || 'ACTIVE'
        });
      } else {
        setFormData({
          field_code: '',
          name: '',
          grower: '',
          location: '',
          area_ha: '',
          crop_year: new Date().getFullYear(),
          soil_type: '',
          irrigation_type: '',
          status: 'ACTIVE'
        });
      }
    }
  }, [isOpen, initialData]);

  // If a grower is picked and has a location, auto-suggest grower's location
  const handleGrowerChange = (growerId) => {
    const gid = parseInt(growerId) || '';
    const selected = growers.find(g => g.id === gid);
    setFormData(prev => ({
      ...prev,
      grower: gid,
      location: prev.location || (selected?.location?.id || selected?.location || '')
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.grower) {
      showToast('Please assign this field to a registered grower.', 'error');
      return;
    }
    if (!formData.location) {
      showToast('Please select a farm location.', 'error');
      return;
    }
    setSaving(true);
    try {
      const isEdit = !!initialData;
      const url = isEdit ? `/fields/${initialData.id}/` : '/fields/';
      const method = isEdit ? 'PUT' : 'POST';

      const payload = {
        field_code: formData.field_code.toUpperCase(),
        name: formData.name,
        grower: parseInt(formData.grower),
        location: parseInt(formData.location),
        area_ha: parseFloat(formData.area_ha) || 0,
        crop_year: parseInt(formData.crop_year) || new Date().getFullYear(),
        soil_type: formData.soil_type ? parseInt(formData.soil_type) : null,
        irrigation_type: formData.irrigation_type ? parseInt(formData.irrigation_type) : null,
        status: formData.status || 'ACTIVE'
      };

      await api(url, {
        method,
        body: JSON.stringify(payload)
      });
      
      showToast(isEdit ? `Field "${formData.name}" updated successfully!` : `Field "${formData.name}" created successfully!`, 'success');
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || `Failed to ${initialData ? 'update' : 'add'} field`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Cultivation Field" : "Register New Agricultural Field"}>
      <form onSubmit={handleSubmit}>
        <FormRow>
          <FormField label="Field Code" required>
            <FormInput 
              value={formData.field_code} 
              onChange={e => setFormData({ ...formData, field_code: e.target.value.toUpperCase() })} 
              placeholder="e.g. F-012"
              required 
            />
          </FormField>
          <FormField label="Field Name / Identifier" required>
            <FormInput 
              value={formData.name} 
              onChange={e => setFormData({ ...formData, name: e.target.value })} 
              placeholder="e.g. Almere North Plot 2"
              required 
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Partner Grower" required>
            <FormSelect 
              value={formData.grower} 
              onChange={e => handleGrowerChange(e.target.value)} 
              required
            >
              <option value="">Select Partner Grower...</option>
              {growers.map(g => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.grower_code})
                </option>
              ))}
            </FormSelect>
          </FormField>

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
                return (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} {regName ? `(${regName}, ${ctryName})` : ''}
                  </option>
                );
              })}
            </FormSelect>
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Total Cultivated Area (ha)" required>
            <FormInput 
              type="number" 
              step="0.01" 
              value={formData.area_ha} 
              onChange={e => setFormData({ ...formData, area_ha: e.target.value })} 
              placeholder="e.g. 240.00"
              required 
            />
          </FormField>

          <FormField label="Crop Harvest Year" required>
            <FormInput 
              type="number" 
              value={formData.crop_year} 
              onChange={e => setFormData({ ...formData, crop_year: e.target.value })} 
              placeholder="2026"
              required 
            />
          </FormField>
        </FormRow>

        <FormRow>
          <FormField label="Soil Classification">
            <FormSelect 
              value={formData.soil_type} 
              onChange={e => setFormData({ ...formData, soil_type: parseInt(e.target.value) || '' })}
            >
              <option value="">Select Soil Type...</option>
              {soilTypes.map(st => (
                <option key={st.id} value={st.id}>{st.name}</option>
              ))}
            </FormSelect>
          </FormField>

          <FormField label="Irrigation Infrastructure">
            <FormSelect 
              value={formData.irrigation_type} 
              onChange={e => setFormData({ ...formData, irrigation_type: parseInt(e.target.value) || '' })}
            >
              <option value="">Select Irrigation Type...</option>
              {irrigationTypes.map(it => (
                <option key={it.id} value={it.id}>{it.name}</option>
              ))}
            </FormSelect>
          </FormField>
        </FormRow>

        <FormField label="Field Status">
          <FormSelect 
            value={formData.status} 
            onChange={e => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="FALLOW">FALLOW</option>
            <option value="PREPARATION">PREPARATION</option>
            <option value="INACTIVE">INACTIVE</option>
          </FormSelect>
        </FormField>

        <FormActions onCancel={onClose} saving={saving} submitLabel={initialData ? "Save Field" : "Create Field"} />
      </form>
    </Modal>
  );
}
