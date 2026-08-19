import { useState, useEffect } from 'react';
import { fetchSection, updateSection } from '../../api';
import SaveButton from '../components/SaveButton';

export default function FAQTab({ toast }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSection('faq').then((d) => d && setData(d));
  }, []);

  const setField = (field, val) => setData((prev) => ({ ...prev, [field]: val }));

  const setQuestion = (i, field, val) => {
    const questions = data.questions.map((q, idx) => idx === i ? { ...q, [field]: val } : q);
    setField('questions', questions);
  };

  const addQuestion = () => {
    setField('questions', [...data.questions, { q: '', a: '' }]);
  };

  const removeQuestion = (i) => {
    setField('questions', data.questions.filter((_, idx) => idx !== i));
  };

  const save = async () => {
    setSaving(true);
    const res = await updateSection('faq', data);
    setSaving(false);
    if (res?.success) toast('FAQ saved!', 'success');
    else toast('Failed to save FAQ.', 'error');
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">FAQ</h2>
        <p className="admin-tab__desc">Add, edit, or remove frequently asked questions for your guests.</p>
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
            <input className="admin-input" value={data.subtitle || ''} onChange={(e) => setField('subtitle', e.target.value)} />
          </div>
        </div>
      </div>

      <h3 className="admin-section-heading">Questions & Answers</h3>
      {data.questions.map((item, i) => (
        <div className="admin-card" key={i}>
          <div className="admin-card__top-row">
            <h4 className="admin-card__subtitle">Q{i + 1}</h4>
            <button className="admin-btn-danger" onClick={() => removeQuestion(i)}>Remove</button>
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Question</label>
            <input className="admin-input" value={item.q} onChange={(e) => setQuestion(i, 'q', e.target.value)} placeholder="What is the dress code?" />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Answer</label>
            <textarea className="admin-textarea" value={item.a} onChange={(e) => setQuestion(i, 'a', e.target.value)} rows={3} placeholder="Your answer here…" />
          </div>
        </div>
      ))}
      <button className="admin-btn-add" onClick={addQuestion}>+ Add Question</button>

      <div className="admin-actions">
        <SaveButton onClick={save} saving={saving} />
      </div>
    </div>
  );
}
