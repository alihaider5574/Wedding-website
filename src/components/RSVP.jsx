import { useState } from 'react';
import ScrollReveal from './ScrollReveal';
import { Mail, Heart, Check } from 'lucide-react';
import { submitRSVP } from '../api';
import './RSVP.css';

const INITIAL_FORM = {
  name: '', email: '', attendance: '', guestCount: '1', meal: '', songRequest: '', notes: '',
};

export default function RSVP() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Please enter your name';
    if (!form.email.trim()) errs.email = 'Please enter your email';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Please enter a valid email';
    if (!form.attendance) errs.attendance = 'Please let us know if you can attend';
    if (form.attendance === 'yes' && !form.meal) errs.meal = 'Please select a meal preference';
    return errs;
  };

  const handleChange = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    const result = await submitRSVP(form);
    if (result.success) {
      setSubmitted(true);
    } else if (result.errors) {
      setErrors(result.errors);
    }
    setSubmitting(false);
  };

  return (
    <section className="section rsvp" id="rsvp">
      <div className="container container--narrow">
        <ScrollReveal>
          <p className="section-label">Respond</p>
          <h2 className="section-title">RSVP</h2>
          <div className="ornament">
            <span className="ornament-icon" style={{ color: 'var(--gold-light)' }}><Mail size={16} /></span>
          </div>
          <p className="section-subtitle">Kindly respond by September 1, 2026 — we can't wait to celebrate with you</p>
        </ScrollReveal>

        {submitted ? (
          <ScrollReveal animation="scale">
            <div className="rsvp__success">
              <div className="rsvp__success-icon"><Check size={36} /></div>
              <h3 className="rsvp__success-title">Thank You!</h3>
              <p className="rsvp__success-text">Your response has been received. We're so grateful and can't wait to celebrate with you.</p>
            </div>
          </ScrollReveal>
        ) : (
          <ScrollReveal delay={200}>
            <form className="rsvp__form" onSubmit={handleSubmit} noValidate>
              <div className="rsvp__row">
                <div className="form-group">
                  <label className="form-label" htmlFor="rsvp-name">Full Name</label>
                  <input type="text" id="rsvp-name" className="form-input" placeholder="Your full name" value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
                  {errors.name && <p className="form-error">{errors.name}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="rsvp-email">Email Address</label>
                  <input type="email" id="rsvp-email" className="form-input" placeholder="your@email.com" value={form.email} onChange={(e) => handleChange('email', e.target.value)} />
                  {errors.email && <p className="form-error">{errors.email}</p>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Will you attend?</label>
                <div className="rsvp__attendance">
                  <div className={`rsvp__attendance-option ${form.attendance === 'yes' ? 'rsvp__attendance-option--active' : ''}`} onClick={() => handleChange('attendance', 'yes')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleChange('attendance', 'yes')}>
                    <Heart size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Joyfully Accept
                  </div>
                  <div className={`rsvp__attendance-option ${form.attendance === 'no' ? 'rsvp__attendance-option--active' : ''}`} onClick={() => handleChange('attendance', 'no')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleChange('attendance', 'no')}>
                    Regretfully Decline
                  </div>
                </div>
                {errors.attendance && <p className="form-error">{errors.attendance}</p>}
              </div>

              {form.attendance === 'yes' && (
                <>
                  <div className="rsvp__row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="rsvp-guests">Number of Guests</label>
                      <select id="rsvp-guests" className="form-select" value={form.guestCount} onChange={(e) => handleChange('guestCount', e.target.value)}>
                        <option value="1">1 Guest</option>
                        <option value="2">2 Guests</option>
                        <option value="3">3 Guests</option>
                        <option value="4">4 Guests</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="rsvp-meal">Meal Preference</label>
                      <select id="rsvp-meal" className="form-select" value={form.meal} onChange={(e) => handleChange('meal', e.target.value)}>
                        <option value="">Select a preference</option>
                        <option value="beef">Filet Mignon</option>
                        <option value="fish">Pan-Seared Salmon</option>
                        <option value="chicken">Herb-Roasted Chicken</option>
                        <option value="vegetarian">Garden Risotto (Vegetarian)</option>
                        <option value="vegan">Grilled Vegetable Stack (Vegan)</option>
                      </select>
                      {errors.meal && <p className="form-error">{errors.meal}</p>}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="rsvp-song">Song Request</label>
                    <input type="text" id="rsvp-song" className="form-input" placeholder="What song will get you on the dance floor?" value={form.songRequest} onChange={(e) => handleChange('songRequest', e.target.value)} />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="rsvp-notes">Notes or Dietary Restrictions</label>
                <textarea id="rsvp-notes" className="form-textarea" placeholder="Anything we should know?" value={form.notes} onChange={(e) => handleChange('notes', e.target.value)} />
              </div>

              <div className="rsvp__submit-wrap">
                <button type="submit" className="rsvp__submit" disabled={submitting} id="rsvp-submit-btn">
                  {submitting ? 'Sending...' : 'Send Response'}
                </button>
              </div>
            </form>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
