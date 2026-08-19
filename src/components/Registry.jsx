import { useState, useEffect } from 'react';
import ScrollReveal from './ScrollReveal';
import { Gift, Home, Plane, ChevronRight } from 'lucide-react';
import { fetchSection } from '../api';
import './Registry.css';

const ICON_MAP = { home: Home, plane: Plane, gift: Gift };

export default function Registry() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchSection('registry').then(setData);
  }, []);

  if (!data) return null;

  return (
    <section className="section" id="registry">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{data.label}</p>
          <h2 className="section-title">{data.title}</h2>
          <div className="ornament">
            <span className="ornament-icon"><Gift size={16} /></span>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <p className="registry__note">{data.note}</p>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <div className="registry__grid">
            {data.registries.map((reg, i) => {
              const Icon = ICON_MAP[reg.icon] || Gift;
              return (
                <div className="registry__card" key={i}>
                  <div className="registry__card-icon"><Icon size={24} /></div>
                  <h3 className="registry__card-name">{reg.name}</h3>
                  <p className="registry__card-desc">{reg.description}</p>
                  <a href={reg.link} className="registry__card-link" target="_blank" rel="noopener noreferrer">
                    View Registry <ChevronRight size={14} />
                  </a>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
