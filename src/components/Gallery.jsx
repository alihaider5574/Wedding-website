import { useState, useEffect, useCallback } from 'react';
import ScrollReveal from './ScrollReveal';
import { Camera, ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchSection } from '../api';
import './Gallery.css';

export default function Gallery() {
  const [data, setData] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    fetchSection('gallery').then(setData);
  }, []);

  const photos = data?.photos || [];

  const openLightbox = (index) => {
    setActiveIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    document.body.style.overflow = '';
  };

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + photos.length) % photos.length);
  }, [photos.length]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % photos.length);
  }, [photos.length]);

  useEffect(() => {
    const handleKey = (e) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, prev, next]);

  if (!data) return null;

  return (
    <section className="section" id="gallery">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{data.label}</p>
          <h2 className="section-title">{data.title}</h2>
          <div className="ornament">
            <span className="ornament-icon"><Camera size={16} /></span>
          </div>
          <p className="section-subtitle">{data.subtitle}</p>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <div className="gallery__grid">
            {photos.map((photo, index) => (
              <div
                className="gallery__item"
                key={index}
                onClick={() => openLightbox(index)}
                role="button"
                tabIndex={0}
                aria-label={`View ${photo.alt}`}
                onKeyDown={(e) => e.key === 'Enter' && openLightbox(index)}
              >
                <img src={photo.src} alt={photo.alt} className="gallery__img" loading="lazy" />
                <div className="gallery__zoom-icon"><ZoomIn size={16} /></div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>

      {/* Lightbox */}
      <div className={`lightbox ${lightboxOpen ? 'lightbox--open' : ''}`}>
        <div className="lightbox__overlay" onClick={closeLightbox} />
        <div className="lightbox__content">
          <button className="lightbox__close" onClick={closeLightbox} aria-label="Close lightbox"><X size={20} /></button>
          <button className="lightbox__nav lightbox__nav--prev" onClick={prev} aria-label="Previous photo"><ChevronLeft size={24} /></button>
          <img src={photos[activeIndex]?.src} alt={photos[activeIndex]?.alt} className="lightbox__img" />
          <button className="lightbox__nav lightbox__nav--next" onClick={next} aria-label="Next photo"><ChevronRight size={24} /></button>
        </div>
      </div>
    </section>
  );
}
