import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import ImageUpload from '../components/ImageUpload';
import SaveButton from '../components/SaveButton';

function MemberCard({ member, index, side, onChange, onRemove }) {
  return (
    <div className="admin-card">
      <div className="admin-card__top-row">
        <h4 className="admin-card__subtitle">{member.name || `Member ${index + 1}`}</h4>
        <button className="admin-btn-danger" onClick={onRemove}>Remove</button>
      </div>
      <div className="admin-form-grid">
        <div className="admin-form-group">
          <label className="admin-label">Name</label>
          <input className="admin-input" value={member.name} onChange={(e) => onChange('name', e.target.value)} />
        </div>
        <div className="admin-form-group">
          <label className="admin-label">Role</label>
          <input className="admin-input" value={member.role} onChange={(e) => onChange('role', e.target.value)} placeholder="Maid of Honor" />
        </div>
        <div className="admin-form-group admin-form-group--full">
          <label className="admin-label">Bio</label>
          <textarea className="admin-textarea" value={member.bio} onChange={(e) => onChange('bio', e.target.value)} rows={2} />
        </div>
      </div>
      <ImageUpload
        endpoint="party/image"
        extraFields={{ side, index }}
        currentUrl={member.image}
        onUploaded={(url) => onChange('image', url)}
        label="Member Photo"
      />
    </div>
  );
}

export default function PartyTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSection('party').then((d) => d && setData(d));
  }, []);

  const setField = (field, val) => setData((prev) => ({ ...prev, [field]: val }));

  const updateMember = (side, i, field, val) => {
    const updated = data[side].map((m, idx) => idx === i ? { ...m, [field]: val } : m);
    setField(side, updated);
  };

  const addMember = (side) => {
    setField(side, [...data[side], { name: '', role: '', bio: '', image: '' }]);
  };

  const removeMember = (side, i) => {
    setField(side, data[side].filter((_, idx) => idx !== i));
  };

  const save = async () => {
    setSaving(true);
    const res = await updateSection('party', data);
    setSaving(false);
    if (res?.success) toast('Wedding party saved!', 'success');
    else toast('Failed to save wedding party.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">Wedding Party</h2>
        <p className="admin-tab__desc">Manage bridesmaids and groomsmen — names, roles, bios, and photos.</p>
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

      <h3 className="admin-section-heading">Bridesmaids</h3>
      {data.bridesmaids.map((m, i) => (
        <MemberCard
          key={i}
          member={m}
          index={i}
          side="bridesmaids"
          onChange={(field, val) => updateMember('bridesmaids', i, field, val)}
          onRemove={() => removeMember('bridesmaids', i)}
        />
      ))}
      <button className="admin-btn-add" onClick={() => addMember('bridesmaids')}>+ Add Bridesmaid</button>

      <h3 className="admin-section-heading" style={{ marginTop: '2rem' }}>Groomsmen</h3>
      {data.groomsmen.map((m, i) => (
        <MemberCard
          key={i}
          member={m}
          index={i}
          side="groomsmen"
          onChange={(field, val) => updateMember('groomsmen', i, field, val)}
          onRemove={() => removeMember('groomsmen', i)}
        />
      ))}
      <button className="admin-btn-add" onClick={() => addMember('groomsmen')}>+ Add Groomsman</button>

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} />
      </div>
    </div>
  );
}
