import { useEffect, useRef } from 'react';

export default function ScrollReveal({ 
  children, 
  animation = 'fade-up', 
  delay = 0, 
  threshold = 0.15,
  className = '',
  stagger = false
}) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            element.classList.add('reveal--visible');
          }, delay);
          observer.unobserve(element);
        }
      },
      { threshold, rootMargin: '0px 0px -50px 0px' }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [delay, threshold]);

  const animationClass = {
    'fade-up': 'reveal',
    'fade-in': 'reveal',
    'slide-left': 'reveal--left',
    'slide-right': 'reveal--right',
    'scale': 'reveal--scale',
  }[animation] || 'reveal';

  return (
    <div
      ref={ref}
      className={`${animationClass} ${stagger ? 'reveal-stagger' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
