import { useState, useEffect } from 'react';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Our Story', href: '#story' },
  { label: 'Details', href: '#details' },
  { label: 'Travel', href: '#travel' },
  { label: 'Wedding Party', href: '#party' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Registry', href: '#registry' },
  { label: 'FAQ', href: '#faq' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setDrawerOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`} id="navbar">
      <div className="navbar__inner">
        <a href="#hero" className="navbar__logo" onClick={(e) => handleLinkClick(e, '#hero')}>
          A & I
        </a>

        {/* Desktop Links */}
        <div className="navbar__links">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="navbar__link"
              onClick={(e) => handleLinkClick(e, link.href)}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#rsvp"
            className="navbar__rsvp-btn"
            onClick={(e) => handleLinkClick(e, '#rsvp')}
          >
            RSVP
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          className={`navbar__toggle ${drawerOpen ? 'navbar__toggle--open' : ''}`}
          onClick={() => setDrawerOpen(!drawerOpen)}
          aria-label="Toggle navigation menu"
        >
          <span className="navbar__toggle-bar"></span>
          <span className="navbar__toggle-bar"></span>
          <span className="navbar__toggle-bar"></span>
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`navbar__drawer-overlay ${drawerOpen ? 'navbar__drawer-overlay--visible' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />
      <div className={`navbar__drawer ${drawerOpen ? 'navbar__drawer--open' : ''}`}>
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="navbar__drawer-link"
            onClick={(e) => handleLinkClick(e, link.href)}
          >
            {link.label}
          </a>
        ))}
        <a
          href="#rsvp"
          className="btn btn--primary"
          style={{ marginTop: '1rem' }}
          onClick={(e) => handleLinkClick(e, '#rsvp')}
        >
          RSVP
        </a>
      </div>
    </nav>
  );
}
