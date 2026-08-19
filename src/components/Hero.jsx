import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { fetchSection } from '../api';
import './Hero.css';

function getTimeRemaining(dateStr) {
  const target = new Date(dateStr);
  const now = new Date();
  const diff = target - now;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function Hero() {
  const [data, setData] = useState(null);
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    fetchSection('hero').then((d) => {
      if (d) {
        setData(d);
        setTime(getTimeRemaining(d.weddingDate));
      }
    });
  }, []);

  useEffect(() => {
    if (!data) return;
    const interval = setInterval(() => {
      setTime(getTimeRemaining(data.weddingDate));
    }, 1000);
    return () => clearInterval(interval);
  }, [data]);

  const scrollToStory = () => {
    document.querySelector('#story')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!data) return <section className="hero" id="hero"><div className="hero__overlay" /></section>;

  return (
    <section className="hero" id="hero">
      <img
        src={data.heroImage}
        alt={`${data.name1} and ${data.name2}`}
        className="hero__bg"
        loading="eager"
      />
      <div className="hero__overlay" />

      <div className="hero__content">
        <p className="hero__pre-title">{data.preTitle}</p>
        <h1 className="hero__names">
          {data.name1} <span className="hero__ampersand">&</span> {data.name2}
        </h1>
        <div className="hero__divider" />
        <p className="hero__date">
          {new Date(data.weddingDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
        <p className="hero__venue">{data.venue}</p>

        <div className="hero__countdown">
          <div className="hero__countdown-item">
            <div className="hero__countdown-value">{String(time.days).padStart(2, '0')}</div>
            <div className="hero__countdown-label">Days</div>
          </div>
          <span className="hero__countdown-separator">:</span>
          <div className="hero__countdown-item">
            <div className="hero__countdown-value">{String(time.hours).padStart(2, '0')}</div>
            <div className="hero__countdown-label">Hours</div>
          </div>
          <span className="hero__countdown-separator">:</span>
          <div className="hero__countdown-item">
            <div className="hero__countdown-value">{String(time.minutes).padStart(2, '0')}</div>
            <div className="hero__countdown-label">Minutes</div>
          </div>
          <span className="hero__countdown-separator">:</span>
          <div className="hero__countdown-item">
            <div className="hero__countdown-value">{String(time.seconds).padStart(2, '0')}</div>
            <div className="hero__countdown-label">Seconds</div>
          </div>
        </div>

        <div className="hero__cta">
          <a href="#rsvp" className="btn btn--white" onClick={(e) => {
            e.preventDefault();
            document.querySelector('#rsvp')?.scrollIntoView({ behavior: 'smooth' });
          }}>
            {data.ctaText}
          </a>
        </div>
      </div>

      <div className="hero__scroll" onClick={scrollToStory}>
        <span className="hero__scroll-text">Scroll</span>
        <ChevronDown size={20} className="hero__scroll-icon" />
      </div>
    </section>
  );
}
