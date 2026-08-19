import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { fetchSection } from '../api';
import './Footer.css';

const FOOTER_LINKS = [
  { label: 'Our Story', href: '#story' },
  { label: 'Details', href: '#details' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'RSVP', href: '#rsvp' },
  { label: 'Registry', href: '#registry' },
  { label: 'FAQ', href: '#faq' },
];

export default function Footer() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchSection('footer').then(setData);
  }, []);

  const handleClick = (e, href) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!data) return null;

  return (
    <footer className="footer" id="footer">
      <div className="container">
        <div className="footer__monogram">{data.monogram}</div>
        <div className="footer__divider" />
        <p className="footer__hashtag">{data.hashtag}</p>

        <nav className="footer__nav">
          {FOOTER_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="footer__nav-link" onClick={(e) => handleClick(e, link.href)}>
              {link.label}
            </a>
          ))}
        </nav>

        <p className="footer__contact">
          Questions? Reach out to {data.contactName} at{' '}
          <a href={`mailto:${data.contactEmail}`}>{data.contactEmail}</a>
        </p>
        <p className="footer__contact">
          or call at <a href={`tel:${data.contactPhone}`}>{data.contactPhone}</a>
        </p>

        <div className="footer__bottom">
          <p className="footer__credit">
            {data.creditText} <span className="footer__credit-heart"><Heart size={12} fill="currentColor" /></span>
          </p>
        </div>
      </div>
    </footer>
  );
}
