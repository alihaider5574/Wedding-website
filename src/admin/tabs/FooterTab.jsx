import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import SaveButton from '../components/SaveButton';

export default function FooterTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSection('footer').then((d) => d && setData(d));
  }, []);

  const set = (field, val) => setData((prev) => ({ ...prev, [field]: val }));

  const save = async () => {
    setSaving(true);
    const res = await updateSection('footer', data);
    setSaving(false);
    if (res?.success) toast('Footer saved!', 'success');
    else toast('Failed to save footer.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  const fields = [
    { key: 'monogram', label: 'Monogram', placeholder: 'A & I' },
    { key: 'hashtag', label: 'Hashtag', placeholder: '#AlexanderAndIsabella' },
    { key: 'contactEmail', label: 'Contact Email', placeholder: 'wedding@example.com' },
    { key: 'contactPhone', label: 'Contact Phone', placeholder: '(555) 123-4567' },
    { key: 'contactName', label: 'Contact Name / Role', placeholder: 'Sarah Mitchell (Maid of Honor)' },
    { key: 'creditText', label: 'Credit Text', placeholder: 'Made with love for...' },
  ];

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">Footer</h2>
        <p className="admin-tab__desc">Edit the footer monogram, hashtag, and contact information.</p>
      </div>

      <div className="admin-card">
        <h3 className="admin-card__title">Footer Content</h3>
        <div className="admin-form-grid">
          {fields.map(({ key, label, placeholder }) => (
            <div className="admin-form-group" key={key}>
              <label className="admin-label">{label}</label>
              <input
                className="admin-input"
                value={data[key] || ''}
                onChange={(e) => set(key, e.target.value)}
                placeholder={placeholder}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} />
      </div>
    </div>
  );
}
