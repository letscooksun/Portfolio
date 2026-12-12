import { useEffect, useRef } from 'react';
import { measureFrames, sampleFrames } from '../stage/walk';

const LENGTH = 200;
const PLACES = {
  top: 'Plaza',
  about: 'Entrance',
  skills: 'Skills hall',
  projects: 'Gallery',
  experience: 'Journey',
  contact: 'Terrace',
};

/*
 * Follows the scroll position: switches the page between its night and day theme,
 * fills the line at the top, and moves the marker on the side rail.
 */
export default function Wayfinder({ activeId }) {
  const rail = useRef(null);
  const metres = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    let frames = [];

    const update = () => {
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      const { z, mood } = sampleFrames(frames, window.scrollY, 60);
      const walked = Math.min(1, Math.max(0, -z / LENGTH));
      const theme = mood > 0.5 && mood < 1.5 ? 'day' : 'night';

      root.style.setProperty('--progress', Math.min(1, window.scrollY / max));
      rail.current.style.setProperty('--walked', walked);
      metres.current.textContent = `${String(Math.round(walked * LENGTH)).padStart(3, '0')} / ${LENGTH} m`;
      if (root.dataset.theme !== theme) {
        root.dataset.theme = theme;
        themeColor?.setAttribute('content', theme === 'day' ? '#e6e5e6' : '#0b0a1c');
      }
    };
    const measure = () => {
      frames = measureFrames();
      update();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <div className="wayfinder" ref={rail} aria-hidden="true">
        <i />
        <span className="wayfinder__text">
          <span>{PLACES[activeId] ?? PLACES.top}</span>
          <span className="wayfinder__metres" ref={metres} />
        </span>
      </div>
    </>
  );
}
