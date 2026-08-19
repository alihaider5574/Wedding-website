import { useState, useEffect } from 'react';
import ScrollReveal from './ScrollReveal';
import { Users } from 'lucide-react';
import { fetchSection } from '../api';
import './WeddingParty.css';

function PartyMember({ member, delay }) {
  return (
    <ScrollReveal delay={delay} animation="scale">
      <div className="party__member">
        <div className="party__photo-wrap">
          <img src={member.image} alt={member.name} className="party__photo" loading="lazy" />
        </div>
        <h3 className="party__name">{member.name}</h3>
        <p className="party__role">{member.role}</p>
        <p className="party__bio">{member.bio}</p>
      </div>
    </ScrollReveal>
  );
}

export default function WeddingParty() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchSection('party').then(setData);
  }, []);

  if (!data) return null;

  return (
    <section className="section section--alt" id="party">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{data.label}</p>
          <h2 className="section-title">{data.title}</h2>
          <div className="ornament">
            <span className="ornament-icon"><Users size={16} /></span>
          </div>
          <p className="section-subtitle">{data.subtitle}</p>
        </ScrollReveal>

        <h3 className="party__side-label">The Bride's Side</h3>
        <div className="party__grid">
          {data.bridesmaids.map((member, i) => (
            <PartyMember key={member.name} member={member} delay={i * 150} />
          ))}
        </div>

        <h3 className="party__side-label">The Groom's Side</h3>
        <div className="party__grid">
          {data.groomsmen.map((member, i) => (
            <PartyMember key={member.name} member={member} delay={i * 150} />
          ))}
        </div>
      </div>
    </section>
  );
}
