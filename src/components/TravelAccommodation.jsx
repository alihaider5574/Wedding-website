import { useState, useEffect } from 'react';
import ScrollReveal from './ScrollReveal';
import { Hotel, Star, MapPin, Car, Compass, Plane, Train, ChevronRight } from 'lucide-react';
import { fetchSection } from '../api';
import './TravelAccommodation.css';

const TRANSPORT_ICONS = [Plane, Car, Car, Train];
const ATTRACTION_ICON = Compass;

export default function TravelAccommodation() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchSection('travel').then(setData);
  }, []);

  if (!data) return null;

  return (
    <section className="section" id="travel">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{data.label}</p>
          <h2 className="section-title">{data.title}</h2>
          <div className="ornament">
            <span className="ornament-icon"><MapPin size={16} /></span>
          </div>
          <p className="section-subtitle">{data.subtitle}</p>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <div className="travel__grid">
            {data.hotels.map((hotel, i) => (
              <div className="travel__card" key={i}>
                <div className="travel__card-icon"><Hotel size={22} /></div>
                <h3 className="travel__card-name">{hotel.name}</h3>
                <div className="travel__card-rating">
                  {Array.from({ length: hotel.stars }).map((_, j) => (
                    <Star key={j} size={12} fill="currentColor" />
                  ))}
                </div>
                <p className="travel__card-distance">{hotel.distance}</p>
                <p className="travel__card-desc">{hotel.description}</p>
                <a href={hotel.link} className="travel__card-link" target="_blank" rel="noopener noreferrer">
                  Book Now <ChevronRight size={12} style={{ verticalAlign: 'middle' }} />
                </a>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={300}>
          <div className="travel__info">
            <div className="travel__info-section">
              <h3 className="travel__info-title"><Car size={20} /> Getting Around</h3>
              <div className="travel__info-list">
                {data.transport.map((tip, i) => {
                  const Icon = TRANSPORT_ICONS[i] || Car;
                  return (
                    <div className="travel__info-item" key={i}>
                      <Icon size={16} />
                      <span>{tip}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="travel__info-section">
              <h3 className="travel__info-title"><Compass size={20} /> While You're Here</h3>
              <div className="travel__info-list">
                {data.attractions.map((item, i) => (
                  <div className="travel__info-item" key={i}>
                    <ATTRACTION_ICON size={16} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
