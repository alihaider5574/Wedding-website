import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import SaveButton from '../components/SaveButton';

function EventBlock({ title, data, onChange }) {
  const fields = [
    { key: 'label', label: 'Label' },
    { key: 'title', label: 'Title' },
    { key: 'time', label: 'Time' },
    { key: 'location', label: 'Location' },
    { key: 'venue', label: 'Venue' },
    { key: 'address', label: 'Address' },
    { key: 'dressCode', label: 'Dress Code' },
  ];
  return (
    <div className="admin-card">
      <h3 className="admin-card__title">{title}</h3>
      <div className="admin-form-grid">
        {fields.map(({ key, label }) => (
          <div className="admin-form-group" key={key}>
            <label className="admin-label">{label}</label>
            {key === 'address' ? (
              <textarea className="admin-textarea" value={data[key] || ''} onChange={(e) => onChange(key, e.target.value)} rows={2} />
            ) : (
              <input className="admin-input" value={data[key] || ''} onChange={(e) => onChange(key, e.target.value)} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function EventsTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSection('events').then((d) => d && setData(d));
  }, []);

  const setTop = (field, val) => setData((prev) => ({ ...prev, [field]: val }));
  const setBlock = (block, field, val) => setData((prev) => ({ ...prev, [block]: { ...prev[block], [field]: val } }));

  const save = async () => {
    setSaving(true);
    const res = await updateSection('events', data);
    setSaving(false);
    if (res?.success) toast('Events section saved!', 'success');
    else toast('Failed to save events.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">Event Details</h2>
        <p className="admin-tab__desc">Edit ceremony and reception details, dress codes, and map settings.</p>
      </div>

      <div className="admin-card">
        <h3 className="admin-card__title">Section Header</h3>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label className="admin-label">Label</label>
            <input className="admin-input" value={data.label || ''} onChange={(e) => setTop('label', e.target.value)} />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Title</label>
            <input className="admin-input" value={data.title || ''} onChange={(e) => setTop('title', e.target.value)} />
          </div>
          <div className="admin-form-group admin-form-group--full">
            <label className="admin-label">Subtitle</label>
            <input className="admin-input" value={data.subtitle || ''} onChange={(e) => setTop('subtitle', e.target.value)} />
          </div>
        </div>
      </div>

      <EventBlock
        title="Ceremony"
        data={data.ceremony || {}}
        onChange={(f, v) => setBlock('ceremony', f, v)}
      />

      <EventBlock
        title="Reception"
        data={data.reception || {}}
        onChange={(f, v) => setBlock('reception', f, v)}
      />

      <div className="admin-card">
        <h3 className="admin-card__title">Map & Directions</h3>
        <div className="admin-form-grid">
          <div className="admin-form-group admin-form-group--full">
            <label className="admin-label">Google Maps Embed URL</label>
            <textarea className="admin-textarea" value={data.mapEmbed || ''} onChange={(e) => setTop('mapEmbed', e.target.value)} rows={3} />
          </div>
          <div className="admin-form-group admin-form-group--full">
            <label className="admin-label">Directions Link URL</label>
            <input className="admin-input" value={data.directionsUrl || ''} onChange={(e) => setTop('directionsUrl', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} />
      </div>
    </div>
  );
}
