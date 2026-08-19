import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import SaveButton from '../components/SaveButton';

const ICONS = ['home', 'plane', 'gift', 'heart', 'star', 'camera'];

export default function RegistryTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSection('registry').then((d) => d && setData(d));
  }, []);

  const setField = (field, val) => setData((prev) => ({ ...prev, [field]: val }));

  const setRegistry = (i, field, val) => {
    const registries = data.registries.map((r, idx) => idx === i ? { ...r, [field]: val } : r);
    setField('registries', registries);
  };

  const addRegistry = () => {
    setField('registries', [...data.registries, { name: '', description: '', icon: 'gift', link: '#' }]);
  };

  const removeRegistry = (i) => setField('registries', data.registries.filter((_, idx) => idx !== i));

  const save = async () => {
    setSaving(true);
    const res = await updateSection('registry', data);
    setSaving(false);
    if (res?.success) toast('Registry saved!', 'success');
    else toast('Failed to save registry.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">Registry</h2>
        <p className="admin-tab__desc">Manage registry entries and the introductory note.</p>
      </div>

      <div className="admin-card">
        <h3 className="admin-card__title">Section Header</h3>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label className="admin-label">Label</label>
            <input className="admin-input" value={data.label || ''} onChange={(e) => setField('label', e.target.value)} />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Title</label>
            <input className="admin-input" value={data.title || ''} onChange={(e) => setField('title', e.target.value)} />
          </div>
          <div className="admin-form-group admin-form-group--full">
            <label className="admin-label">Note / Intro Text</label>
            <textarea className="admin-textarea" value={data.note || ''} onChange={(e) => setField('note', e.target.value)} rows={3} />
          </div>
        </div>
      </div>

      <h3 className="admin-section-heading">Registry Items</h3>
      {data.registries.map((reg, i) => (
        <div className="admin-card" key={i}>
          <div className="admin-card__top-row">
            <h4 className="admin-card__subtitle">{reg.name || `Registry ${i + 1}`}</h4>
            <button className="admin-btn-danger" onClick={() => removeRegistry(i)}>Remove</button>
          </div>
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label className="admin-label">Registry Name</label>
              <input className="admin-input" value={reg.name} onChange={(e) => setRegistry(i, 'name', e.target.value)} placeholder="Crate & Barrel" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Icon</label>
              <select className="admin-select" value={reg.icon} onChange={(e) => setRegistry(i, 'icon', e.target.value)}>
                {ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
              </select>
            </div>
            <div className="admin-form-group admin-form-group--full">
              <label className="admin-label">Description</label>
              <textarea className="admin-textarea" value={reg.description} onChange={(e) => setRegistry(i, 'description', e.target.value)} rows={2} />
            </div>
            <div className="admin-form-group admin-form-group--full">
              <label className="admin-label">Link URL</label>
              <input className="admin-input" value={reg.link} onChange={(e) => setRegistry(i, 'link', e.target.value)} placeholder="https://..." />
            </div>
          </div>
        </div>
      ))}
      <button className="admin-btn-add" onClick={addRegistry}>+ Add Registry</button>

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} />
      </div>
    </div>
  );
}
