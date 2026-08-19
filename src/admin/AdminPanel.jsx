import { useState } from 'react';
import './AdminPanel.css';
import Toast from './components/Toast';

import HeroTab from './tabs/HeroTab';
import StoryTab from './tabs/StoryTab';
import EventsTab from './tabs/EventsTab';
import TravelTab from './tabs/TravelTab';
import PartyTab from './tabs/PartyTab';
import GalleryTab from './tabs/GalleryTab';
import RSVPTab from './tabs/RSVPTab';
import RegistryTab from './tabs/RegistryTab';
import FAQTab from './tabs/FAQTab';
import FooterTab from './tabs/FooterTab';

const PIN_CODE = 'wedding2026';

const TABS = [
  { id: 'hero', label: 'Hero', icon: '🖼️' },
  { id: 'story', label: 'Our Story', icon: '📖' },
  { id: 'events', label: 'Event Details', icon: '📅' },
  { id: 'travel', label: 'Travel & Stay', icon: '🏨' },
  { id: 'party', label: 'Wedding Party', icon: '👥' },
  { id: 'gallery', label: 'Gallery', icon: '📷' },
  { id: 'rsvp', label: 'RSVP', icon: '📋' },
  { id: 'registry', label: 'Registry', icon: '🎁' },
  { id: 'faq', label: 'FAQ', icon: '❓' },
  { id: 'footer', label: 'Footer', icon: '🔗' },
];

export default function AdminPanel() {
  const [authenticated, setAuthenticated] = useState(() => {
    return localStorage.getItem('wedding_admin_auth') === 'true';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [activeTab, setActiveTab] = useState('hero');
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (pinInput === PIN_CODE) {
      localStorage.setItem('wedding_admin_auth', 'true');
      setAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('wedding_admin_auth');
    setAuthenticated(false);
  };

  if (!authenticated) {
    return (
      <div className="admin-gate">
        <div className="admin-gate__card">
          <div className="admin-gate__icon">💒</div>
          <h1 className="admin-gate__title">Wedding Admin</h1>
          <p className="admin-gate__desc">Enter your passkey to manage wedding website content & uploads.</p>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              className="admin-input admin-gate__input"
              placeholder="Passkey"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            {pinError && <p className="admin-btn-danger-sm" style={{ color: 'var(--admin-danger)', marginBottom: '1rem' }}>Incorrect passkey</p>}
            <button type="submit" className="admin-gate__btn">Access Admin</button>
          </form>
          <p className="admin-gate__hint">Default passkey: <code>wedding2026</code></p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__header">
          <h1 className="admin-sidebar__title">Wedding Admin</h1>
          <div className="admin-sidebar__subtitle">Backend Material Manager</div>
        </div>

        <nav className="admin-sidebar__nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`admin-nav-item ${activeTab === t.id ? 'admin-nav-item--active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <a href="/" className="admin-btn-view-site" target="_blank" rel="noreferrer">
            ↗ View Public Website
          </a>
          <button className="admin-btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Tab View */}
      <main className="admin-main">
        {activeTab === 'hero' && <HeroTab toast={addToast} />}
        {activeTab === 'story' && <StoryTab toast={addToast} />}
        {activeTab === 'events' && <EventsTab toast={addToast} />}
        {activeTab === 'travel' && <TravelTab toast={addToast} />}
        {activeTab === 'party' && <PartyTab toast={addToast} />}
        {activeTab === 'gallery' && <GalleryTab toast={addToast} />}
        {activeTab === 'rsvp' && <RSVPTab toast={addToast} />}
        {activeTab === 'registry' && <RegistryTab toast={addToast} />}
        {activeTab === 'faq' && <FAQTab toast={addToast} />}
        {activeTab === 'footer' && <FooterTab toast={addToast} />}
      </main>
    </div>
  );
}
