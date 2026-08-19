import { useState, useEffect } from 'react';
import ScrollReveal from './ScrollReveal';
import { HelpCircle, Plus } from 'lucide-react';
import { fetchSection } from '../api';
import './FAQ.css';

export default function FAQ() {
  const [data, setData] = useState(null);
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    fetchSection('faq').then(setData);
  }, []);

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  if (!data) return null;

  return (
    <section className="section section--alt" id="faq">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{data.label}</p>
          <h2 className="section-title">{data.title}</h2>
          <div className="ornament">
            <span className="ornament-icon"><HelpCircle size={16} /></span>
          </div>
          <p className="section-subtitle">{data.subtitle}</p>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <div className="faq__list">
            {data.questions.map((item, index) => (
              <div className={`faq__item ${openIndex === index ? 'faq__item--open' : ''}`} key={index}>
                <button className="faq__question" onClick={() => toggle(index)} aria-expanded={openIndex === index} id={`faq-question-${index}`}>
                  <span>{item.q}</span>
                  <span className="faq__icon"><Plus size={14} /></span>
                </button>
                <div className="faq__answer" role="region">
                  <p className="faq__answer-text">{item.a}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
