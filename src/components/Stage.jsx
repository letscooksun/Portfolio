import { useEffect, useRef, useState } from 'react';
import { journey, profile, projects, skillGroups } from '../data/portfolioData';

/*
 * Fixed 3D backdrop. Three.js is loaded separately, after the page itself, and the
 * opening panels part once the world is drawn. Without WebGL the page stays on the
 * plain sky background and works the same.
 */
const GIVE_UP_AFTER = 6000;

export default function Stage() {
  const container = useRef(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    let dispose;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const giveUp = setTimeout(() => setStatus((now) => (now === 'loading' ? 'late' : now)), GIVE_UP_AFTER);

    import('../stage/createStage')
      .then(({ createStage }) =>
        cancelled
          ? undefined
          : createStage({ container: container.current, projects, journey, skillGroups, reducedMotion }),
      )
      .then((cleanup) => {
        if (cancelled) {
          cleanup?.();
          return;
        }
        dispose = cleanup;
        setStatus('ready');
      })
      .catch((error) => {
        console.warn('3D stage unavailable, using the plain background.', error);
        if (!cancelled) setStatus('off');
      });

    return () => {
      cancelled = true;
      clearTimeout(giveUp);
      dispose?.();
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.stage = status;
  }, [status]);

  return (
    <>
      <div className="sky" aria-hidden="true" />
      <div className="stage" ref={container} aria-hidden="true" />
      <div className="curtain" data-open={status !== 'loading'} aria-hidden="true">
        <span className="curtain__half" />
        <span className="curtain__half" />
        <span className="curtain__core">
          <span className="curtain__mark">{profile.initials}</span>
          <span className="curtain__bar" />
        </span>
      </div>
    </>
  );
}
