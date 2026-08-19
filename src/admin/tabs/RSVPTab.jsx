import { useState, useEffect } from 'react';
import { API_BASE } from '../../api';

export default function RSVPTab({ toast }) {
  const [data, setData] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/rsvp`);
      const json = await res.json();
      if (json.success) setData(json);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { load(); }, []);

  const deleteRSVP = async (id) => {
    if (!confirm('Remove this RSVP?')) return;
    setDeleting(id);
    const res = await fetch(`${API_BASE}/rsvp/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) { toast('RSVP removed.', 'success'); load(); }
    else toast('Failed to remove RSVP.', 'error');
    setDeleting(null);
  };

  if (!data) return <div className="admin-loading">Loading…</div>;

  const { summary, responses } = data;
  const attending = responses.filter((r) => r.attendance === 'yes');
  const meals = {};
  attending.forEach((r) => { if (r.meal) meals[r.meal] = (meals[r.meal] || 0) + 1; });
  const mealLabels = { beef: 'Filet Mignon', fish: 'Salmon', chicken: 'Chicken', vegetarian: 'Garden Risotto', vegan: 'Vegan Stack' };

  return (
    <div className="admin-tab">
      <div className="admin-tab__header">
        <h2 className="admin-tab__title">RSVP Responses</h2>
        <p className="admin-tab__desc">View guest responses, meal preferences, song requests, and manage entries.</p>
      </div>

      {/* Stats */}
      <div className="rsvp-stats-grid">
        <div className="rsvp-stat-card rsvp-stat-card--total">
          <div className="rsvp-stat-card__value">{summary.total}</div>
          <div className="rsvp-stat-card__label">Total Responses</div>
        </div>
        <div className="rsvp-stat-card rsvp-stat-card--attending">
          <div className="rsvp-stat-card__value">{summary.attending}</div>
          <div className="rsvp-stat-card__label">Attending</div>
        </div>
        <div className="rsvp-stat-card rsvp-stat-card--declined">
          <div className="rsvp-stat-card__value">{summary.declined}</div>
          <div className="rsvp-stat-card__label">Declined</div>
        </div>
        <div className="rsvp-stat-card rsvp-stat-card--guests">
          <div className="rsvp-stat-card__value">{summary.totalGuests}</div>
          <div className="rsvp-stat-card__label">Total Guests</div>
        </div>
      </div>

      {/* Meal Preferences */}
      {Object.keys(meals).length > 0 && (
        <div className="admin-card">
          <h3 className="admin-card__title">Meal Preferences</h3>
          <div className="rsvp-meals">
            {Object.entries(meals).map(([key, count]) => (
              <div className="rsvp-meal-row" key={key}>
                <span className="rsvp-meal-label">{mealLabels[key] || key}</span>
                <div className="rsvp-meal-bar-wrap">
                  <div className="rsvp-meal-bar" style={{ width: `${(count / attending.length) * 100}%` }} />
                </div>
                <span className="rsvp-meal-count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Song Requests */}
      {attending.filter(r => r.songRequest).length > 0 && (
        <div className="admin-card">
          <h3 className="admin-card__title">🎵 Song Requests</h3>
          <ul className="rsvp-songs">
            {attending.filter(r => r.songRequest).map((r) => (
              <li key={r.id} className="rsvp-song-item">
                <span className="rsvp-song-name">{r.name}</span>
                <span className="rsvp-song-req">"{r.songRequest}"</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Responses Table */}
      <div className="admin-card rsvp-table-card">
        <h3 className="admin-card__title">All Responses</h3>
        {responses.length === 0 ? (
          <p className="rsvp-empty">No responses yet — share the wedding site link with your guests!</p>
        ) : (
          <div className="rsvp-table-wrap">
            <table className="rsvp-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Guests</th>
                  <th>Meal</th>
                  <th>Notes</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {responses.map((r) => (
                  <tr key={r.id} className={r.attendance === 'yes' ? 'rsvp-row--attending' : 'rsvp-row--declined'}>
                    <td>{r.name}</td>
                    <td className="rsvp-email">{r.email}</td>
                    <td>
                      <span className={`rsvp-badge ${r.attendance === 'yes' ? 'rsvp-badge--yes' : 'rsvp-badge--no'}`}>
                        {r.attendance === 'yes' ? '✓ Attending' : '✕ Declined'}
                      </span>
                    </td>
                    <td>{r.guestCount}</td>
                    <td>{r.meal ? (mealLabels[r.meal] || r.meal) : '—'}</td>
                    <td className="rsvp-notes">{r.notes || '—'}</td>
                    <td className="rsvp-date">{new Date(r.submittedAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="admin-btn-danger-sm"
                        onClick={() => deleteRSVP(r.id)}
                        disabled={deleting === r.id}
                      >
                        {deleting === r.id ? '…' : '✕'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
