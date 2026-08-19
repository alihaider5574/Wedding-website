import { useState, useEffect } from 'react';
import ScrollReveal from './ScrollReveal';
import { Heart } from 'lucide-react';
import { fetchSection } from '../api';
import './OurStory.css';

export default function OurStory() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchSection('story').then(setData);
  }, []);

  if (!data) return null;

  return (
    <section className="section story" id="story">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{data.label}</p>
          <h2 className="section-title">{data.title}</h2>
          <div className="ornament">
            <span className="ornament-icon"><Heart size={16} /></span>
          </div>
          <p className="section-subtitle">{data.subtitle}</p>
        </ScrollReveal>

        <div className="story__timeline">
          {data.milestones.map((milestone, index) => (
            <ScrollReveal
              key={index}
              animation={index % 2 === 0 ? 'slide-left' : 'slide-right'}
              delay={100}
            >
              <div className={`story__item story__item--${index % 2 === 0 ? 'left' : 'right'}`}>
                <div className="story__image-wrap">
                  <img
                    src={milestone.image}
                    alt={milestone.title}
                    className="story__image"
                    loading="lazy"
                  />
                </div>
                <div className="story__dot" />
                <div className="story__text">
                  <p className="story__year">{milestone.year}</p>
                  <h3 className="story__heading">{milestone.title}</h3>
                  <p className="story__description">{milestone.description}</p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
