import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import ImageUpload from '../components/ImageUpload';
import SaveButton from '../components/SaveButton';

export default function HeroTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSection('hero').then((d) => d && setData(d));
  }, []);

  const set = (field, val) => setData((prev) => ({ ...prev, [field]: val }));

  const save = async () => {
    setSaving(true);
    const res = await updateSection('hero', data);
    setSaving(false);
    if (res?.success) toast('Hero section saved!', 'success');
    else toast('Failed to save hero section.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">Hero Section</h2>
        <p className="admin-tab__desc">Edit the full-screen hero banner — names, date, venue and background photo.</p>
      </div>

      <div className="admin-card">
        <h3 className="admin-card__title">Background Image</h3>
        <ImageUpload
          endpoint="hero/image"
          currentUrl={data.heroImage}
          onUploaded={(url) => set('heroImage', url)}
          label="Hero Background Photo"
        />
      </div>

      <div className="admin-card">
        <h3 className="admin-card__title">Text Content</h3>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label className="admin-label">Pre-Title (above names)</label>
            <input className="admin-input" value={data.preTitle} onChange={(e) => set('preTitle', e.target.value)} placeholder="Together with their families" />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Name 1</label>
            <input className="admin-input" value={data.name1} onChange={(e) => set('name1', e.target.value)} placeholder="Alexander" />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Name 2</label>
            <input className="admin-input" value={data.name2} onChange={(e) => set('name2', e.target.value)} placeholder="Isabella" />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Wedding Date & Time</label>
            <input className="admin-input" type="datetime-local" value={data.weddingDate?.slice(0, 16)} onChange={(e) => set('weddingDate', e.target.value)} />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Venue</label>
            <input className="admin-input" value={data.venue} onChange={(e) => set('venue', e.target.value)} placeholder="The Grand Estate, Napa Valley" />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">CTA Button Text</label>
            <input className="admin-input" value={data.ctaText} onChange={(e) => set('ctaText', e.target.value)} placeholder="Kindly Respond" />
          </div>
        </div>
      </div>

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} />
      </div>
    </div>
  );
}
