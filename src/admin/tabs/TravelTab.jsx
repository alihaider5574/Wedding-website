import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import SaveButton from '../components/SaveButton';

function ListEditor({ title, items, onChange, placeholder }) {
  const update = (i, val) => onChange(items.map((item, idx) => idx === i ? val : item));
  const add = () => onChange([...items, '']);
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));

  return (
    <div className="admin-card">
      <div className="admin-card__top-row">
        <h3 className="admin-card__title">{title}</h3>
        <button className="admin-btn-add-sm" onClick={add}>+ Add</button>
      </div>
      {items.map((item, i) => (
        <div className="admin-list-row" key={i}>
          <input
            className="admin-input"
            value={item}
            onChange={(e) => update(i, e.target.value)}
            placeholder={placeholder}
          />
          <button className="admin-btn-danger-sm" onClick={() => remove(i)}>✕</button>
        </div>
      ))}
    </div>
  );
}

export default function TravelTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSection('travel').then((d) => d && setData(d));
  }, []);

  const setField = (field, val) => setData((prev) => ({ ...prev, [field]: val }));

  const setHotel = (i, field, val) => {
    const hotels = data.hotels.map((h, idx) => idx === i ? { ...h, [field]: val } : h);
    setField('hotels', hotels);
  };

  const addHotel = () => {
    setField('hotels', [...data.hotels, { name: '', stars: 4, distance: '', description: '', link: '#', image: '' }]);
  };

  const removeHotel = (i) => setField('hotels', data.hotels.filter((_, idx) => idx !== i));

  const save = async () => {
    setSaving(true);
    const res = await updateSection('travel', data);
    setSaving(false);
    if (res?.success) toast('Travel section saved!', 'success');
    else toast('Failed to save travel section.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">Travel & Accommodation</h2>
        <p className="admin-tab__desc">Manage hotel listings, transport tips, and local attractions.</p>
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
            <label className="admin-label">Subtitle</label>
            <textarea className="admin-textarea" value={data.subtitle || ''} onChange={(e) => setField('subtitle', e.target.value)} rows={2} />
          </div>
        </div>
      </div>

      <h3 className="admin-section-heading">Hotels</h3>
      {data.hotels.map((hotel, i) => (
        <div className="admin-card" key={i}>
          <div className="admin-card__top-row">
            <h4 className="admin-card__subtitle">Hotel {i + 1}</h4>
            <button className="admin-btn-danger" onClick={() => removeHotel(i)}>Remove</button>
          </div>
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label className="admin-label">Hotel Name</label>
              <input className="admin-input" value={hotel.name} onChange={(e) => setHotel(i, 'name', e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Stars (1–5)</label>
              <input className="admin-input" type="number" min="1" max="5" value={hotel.stars} onChange={(e) => setHotel(i, 'stars', parseInt(e.target.value))} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Distance from Venue</label>
              <input className="admin-input" value={hotel.distance} onChange={(e) => setHotel(i, 'distance', e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Booking Link</label>
              <input className="admin-input" value={hotel.link} onChange={(e) => setHotel(i, 'link', e.target.value)} />
            </div>
            <div className="admin-form-group admin-form-group--full">
              <label className="admin-label">Description</label>
              <textarea className="admin-textarea" value={hotel.description} onChange={(e) => setHotel(i, 'description', e.target.value)} rows={2} />
            </div>
          </div>
        </div>
      ))}
      <button className="admin-btn-add" onClick={addHotel}>+ Add Hotel</button>

      <ListEditor
        title="Transport Information"
        items={data.transport || []}
        onChange={(val) => setField('transport', val)}
        placeholder="e.g. Complimentary valet parking is available"
      />

      <ListEditor
        title="Local Attractions"
        items={data.attractions || []}
        onChange={(val) => setField('attractions', val)}
        placeholder="e.g. Opus One Winery — world-class tastings"
      />

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} />
      </div>
    </div>
  );
}
