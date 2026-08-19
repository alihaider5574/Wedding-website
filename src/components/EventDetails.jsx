import { useState, useEffect } from 'react';
import ScrollReveal from './ScrollReveal';
import { Church, Wine, MapPin, Clock, CalendarPlus } from 'lucide-react';
import { fetchSection } from '../api';
import './EventDetails.css';

function generateICS(data) {
  const date = data?.ceremony?.date || '20261018';
  const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Wedding//EN
BEGIN:VEVENT
DTSTART:${date.replace(/-/g, '')}T160000
DTEND:${date.replace(/-/g, '')}T230000
SUMMARY:Wedding Celebration
LOCATION:${data?.ceremony?.venue || 'The Grand Estate'}, ${data?.ceremony?.address?.replace(/\n/g, ', ') || ''}
DESCRIPTION:Join us for our wedding celebration!
END:VEVENT
END:VCALENDAR`;
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wedding.ics';
  a.click();
  URL.revokeObjectURL(url);
}

export default function EventDetails() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchSection('events').then(setData);
  }, []);

  if (!data) return null;

  return (
    <section className="section section--alt" id="details">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{data.label}</p>
          <h2 className="section-title">{data.title}</h2>
          <div className="ornament">
            <span className="ornament-icon">✦</span>
          </div>
          <p className="section-subtitle">{data.subtitle}</p>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <div className="details__cards">
            {/* Ceremony Card */}
            <div className="details__card">
              <div className="details__card-icon"><Church size={32} strokeWidth={1.5} /></div>
              <p className="details__card-label">{data.ceremony.label}</p>
              <h3 className="details__card-title">{data.ceremony.title}</h3>
              <div className="details__card-divider" />
              <p className="details__card-info">
                <Clock size={14} style={{ verticalAlign: 'middle', marginRight: '6px', opacity: 0.6 }} />
                {data.ceremony.time}
              </p>
              <p className="details__card-info">
                <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: '6px', opacity: 0.6 }} />
                {data.ceremony.location}
              </p>
              <p className="details__card-info">
                {data.ceremony.venue}<br />
                {data.ceremony.address.split('\n').map((line, i) => (
                  <span key={i}>{line}<br /></span>
                ))}
              </p>
              <p className="details__card-dress">{data.ceremony.dressCode}</p>
            </div>

            {/* Reception Card */}
            <div className="details__card">
              <div className="details__card-icon"><Wine size={32} strokeWidth={1.5} /></div>
              <p className="details__card-label">{data.reception.label}</p>
              <h3 className="details__card-title">{data.reception.title}</h3>
              <div className="details__card-divider" />
              <p className="details__card-info">
                <Clock size={14} style={{ verticalAlign: 'middle', marginRight: '6px', opacity: 0.6 }} />
                {data.reception.time}
              </p>
              <p className="details__card-info">
                <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: '6px', opacity: 0.6 }} />
                {data.reception.location}
              </p>
              <p className="details__card-info">
                {data.reception.venue}<br />
                {data.reception.address.split('\n').map((line, i) => (
                  <span key={i}>{line}<br /></span>
                ))}
              </p>
              <p className="details__card-dress">{data.reception.dressCode}</p>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={300}>
          <div className="details__map">
            <iframe
              src={data.mapEmbed}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Wedding venue location"
            />
          </div>
        </ScrollReveal>

        <ScrollReveal delay={400}>
          <div className="details__actions">
            <button className="btn btn--primary" onClick={() => generateICS(data)} id="add-to-calendar-btn">
              <CalendarPlus size={16} /> Add to Calendar
            </button>
            <a href={data.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn--outline">
              <MapPin size={16} /> Get Directions
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
