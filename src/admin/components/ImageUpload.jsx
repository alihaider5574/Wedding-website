import { useState, useRef } from 'react';
import { API_BASE } from '../../api';

/**
 * Reusable image upload component with drag-and-drop.
 *
 * Props:
 *   endpoint    — API endpoint path (e.g. 'hero/image', 'gallery/upload', 'upload')
 *   extraFields — additional form fields to send with the upload (e.g. { milestoneIndex: 0 })
 *   currentUrl  — current image URL to show as preview
 *   onUploaded  — callback(url) called with the uploaded image URL
 *   label       — display label
 *   multiple    — allow multiple file selection (gallery use case)
 *   onMultiUploaded — callback([urls]) for multiple uploads
 */
export default function ImageUpload({
  endpoint = 'upload',
  extraFields = {},
  currentUrl,
  onUploaded,
  onMultiUploaded,
  label = 'Upload Image',
  multiple = false,
}) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState(currentUrl || null);
  const fileInputRef = useRef(null);

  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    Object.entries(extraFields).forEach(([k, v]) => formData.append(k, v));

    const res = await fetch(`${API_BASE}/${endpoint}`, {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    return json;
  };

  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setProgress(10);

    try {
      if (multiple && files.length > 1) {
        const results = [];
        for (let i = 0; i < files.length; i++) {
          const json = await uploadFile(files[i]);
          if (json.success) results.push(json.url);
          setProgress(Math.round(((i + 1) / files.length) * 100));
        }
        if (onMultiUploaded) onMultiUploaded(results);
      } else {
        setProgress(50);
        const json = await uploadFile(files[0]);
        if (json.success) {
          const url = json.url;
          setPreview(url);
          if (onUploaded) onUploaded(url);
        }
        setProgress(100);
      }
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 600);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    handleFiles(files);
  };

  const onFileInput = (e) => {
    handleFiles(Array.from(e.target.files));
    e.target.value = '';
  };

  return (
    <div className="img-upload">
      {label && <p className="img-upload__label">{label}</p>}

      <div
        className={`img-upload__zone ${dragging ? 'img-upload__zone--drag' : ''} ${uploading ? 'img-upload__zone--uploading' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
        aria-label="Upload image"
      >
        {uploading ? (
          <div className="img-upload__progress-wrap">
            <div className="img-upload__spinner" />
            <p className="img-upload__hint">Uploading… {progress}%</p>
            <div className="img-upload__progress-bar">
              <div className="img-upload__progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <>
            <div className="img-upload__icon">📁</div>
            <p className="img-upload__hint">
              {dragging ? 'Drop to upload' : `Drag & drop or click to choose${multiple ? ' (multiple ok)' : ''}`}
            </p>
            <p className="img-upload__sub">PNG, JPG, WEBP — max 10MB</p>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={onFileInput}
          style={{ display: 'none' }}
          aria-hidden="true"
        />
      </div>

      {preview && !multiple && (
        <div className="img-upload__preview">
          <img src={preview} alt="Preview" className="img-upload__preview-img" />
          <p className="img-upload__preview-label">Current image</p>
        </div>
      )}
    </div>
  );
}
