import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import { API_BASE } from '../../api';
import ImageUpload from '../components/ImageUpload';
import SaveButton from '../components/SaveButton';

export default function GalleryTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = () => fetchSection('gallery').then((d) => d && setData(d));
  useEffect(() => { load(); }, []);

  const setAlt = (i, val) => {
    const photos = data.photos.map((p, idx) => idx === i ? { ...p, alt: val } : p);
    setData((prev) => ({ ...prev, photos }));
  };

  const handleMultiUpload = (urls) => {
    // After multi-upload, refresh from backend to get updated photos array
    load();
    toast(`${urls.length} photo(s) uploaded!`, 'success');
  };

  const deletePhoto = async (i) => {
    if (!confirm('Delete this photo?')) return;
    setDeleting(i);
    const res = await fetch(`${API_BASE}/gallery/${i}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) {
      setData(json.data);
      toast('Photo deleted.', 'success');
    } else {
      toast('Failed to delete photo.', 'error');
    }
    setDeleting(null);
  };

  const save = async () => {
    setSaving(true);
    const res = await updateSection('gallery', data);
    setSaving(false);
    if (res?.success) toast('Gallery saved!', 'success');
    else toast('Failed to save gallery.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">Gallery</h2>
        <p className="admin-tab__desc">Upload new photos, manage captions, and remove existing images.</p>
      </div>

      <div className="admin-card">
        <h3 className="admin-card__title">Section Header</h3>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label className="admin-label">Label</label>
            <input className="admin-input" value={data.label || ''} onChange={(e) => setData((p) => ({ ...p, label: e.target.value }))} />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Title</label>
            <input className="admin-input" value={data.title || ''} onChange={(e) => setData((p) => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="admin-form-group admin-form-group--full">
            <label className="admin-label">Subtitle</label>
            <input className="admin-input" value={data.subtitle || ''} onChange={(e) => setData((p) => ({ ...p, subtitle: e.target.value }))} />
          </div>
        </div>
      </div>

      <div className="admin-card">
        <h3 className="admin-card__title">Upload New Photos</h3>
        <ImageUpload
          endpoint="gallery/upload"
          multiple={true}
          onMultiUploaded={handleMultiUpload}
          onUploaded={() => { load(); toast('Photo uploaded!', 'success'); }}
          label="Add Photos to Gallery"
        />
      </div>

      <h3 className="admin-section-heading">Current Photos ({data.photos.length})</h3>
      <div className="gallery-admin-grid">
        {data.photos.map((photo, i) => (
          <div className="gallery-admin-item" key={i}>
            <div className="gallery-admin-img-wrap">
              <img src={photo.src} alt={photo.alt} className="gallery-admin-img" />
              <button
                className={`gallery-admin-delete ${deleting === i ? 'gallery-admin-delete--busy' : ''}`}
                onClick={() => deletePhoto(i)}
                aria-label="Delete photo"
              >
                {deleting === i ? '…' : '✕'}
              </button>
            </div>
            <input
              className="admin-input gallery-admin-alt"
              value={photo.alt}
              onChange={(e) => setAlt(i, e.target.value)}
              placeholder="Alt text / caption"
            />
          </div>
        ))}
      </div>

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} label="Save Alt Texts" />
      </div>
    </div>
  );
}
