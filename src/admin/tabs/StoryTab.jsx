import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import ImageUpload from '../components/ImageUpload';
import SaveButton from '../components/SaveButton';

export default function StoryTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSection('story').then((d) => d && setData(d));
  }, []);

  const setField = (field, val) => setData((prev) => ({ ...prev, [field]: val }));

  const setMilestone = (index, field, val) => {
    const updated = data.milestones.map((m, i) => i === index ? { ...m, [field]: val } : m);
    setField('milestones', updated);
  };

  const addMilestone = () => {
    setField('milestones', [...data.milestones, { year: '', title: '', description: '', image: '' }]);
  };

  const removeMilestone = (index) => {
    setField('milestones', data.milestones.filter((_, i) => i !== index));
  };

  const save = async () => {
    setSaving(true);
    const res = await updateSection('story', data);
    setSaving(false);
    if (res?.success) toast('Our Story section saved!', 'success');
    else toast('Failed to save story section.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">Our Story</h2>
        <p className="admin-tab__desc">Edit the timeline milestones, labels, and photos.</p>
      </div>

      <div className="admin-card">
        <h3 className="admin-card__title">Section Header</h3>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label className="admin-label">Label</label>
            <input className="admin-input" value={data.label} onChange={(e) => setField('label', e.target.value)} />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Title</label>
            <input className="admin-input" value={data.title} onChange={(e) => setField('title', e.target.value)} />
          </div>
          <div className="admin-form-group admin-form-group--full">
            <label className="admin-label">Subtitle</label>
            <textarea className="admin-textarea" value={data.subtitle} onChange={(e) => setField('subtitle', e.target.value)} rows={3} />
          </div>
        </div>
      </div>

      <h3 className="admin-section-heading">Milestones</h3>
      {data.milestones.map((m, i) => (
        <div className="admin-card admin-card--milestone" key={i}>
          <div className="admin-card__top-row">
            <h4 className="admin-card__subtitle">Milestone {i + 1}</h4>
            <button className="admin-btn-danger" onClick={() => removeMilestone(i)}>Remove</button>
          </div>
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label className="admin-label">Year / Period</label>
              <input className="admin-input" value={m.year} onChange={(e) => setMilestone(i, 'year', e.target.value)} placeholder="Summer 2019" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Title</label>
              <input className="admin-input" value={m.title} onChange={(e) => setMilestone(i, 'title', e.target.value)} placeholder="How We Met" />
            </div>
            <div className="admin-form-group admin-form-group--full">
              <label className="admin-label">Description</label>
              <textarea className="admin-textarea" value={m.description} onChange={(e) => setMilestone(i, 'description', e.target.value)} rows={3} />
            </div>
          </div>
          <ImageUpload
            endpoint="story/image"
            extraFields={{ milestoneIndex: i }}
            currentUrl={m.image}
            onUploaded={(url) => setMilestone(i, 'image', url)}
            label={`Milestone ${i + 1} Photo`}
          />
        </div>
      ))}

      <button className="admin-btn-add" onClick={addMilestone}>+ Add Milestone</button>

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} />
      </div>
    </div>
  );
}
