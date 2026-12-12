import { useEffect, useRef, useState } from 'react';
import { skillGroups } from '../data/portfolioData';

/*
 * On wide screens the section is pinned and scrolling walks past one group at a time;
 * the buttons jump to a group. On small screens the groups simply stack.
 */
export default function Skills() {
  const section = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const update = () => {
      const { top, height } = section.current.getBoundingClientRect();
      const walked = -top / Math.max(1, height - window.innerHeight);
      const index = Math.floor(walked * skillGroups.length);
      setActive(Math.min(skillGroups.length - 1, Math.max(0, index)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const goTo = (index) => {
    const { top, height } = section.current.getBoundingClientRect();
    const track = height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + top + (track * (index + 0.5)) / skillGroups.length });
  };

  return (
    <section
      id="skills"
      className="skills"
      ref={section}
      aria-labelledby="skills-title"
      data-z="-46"
      data-z-end="-78"
      data-mood="1"
    >
      <div className="skills__stage">
        <div className="card">
          <h2 id="skills-title" className="card__title">
            Technologies <span className="tone">I work with.</span>
          </h2>
          <p className="card__text">
            The languages and tools I use to learn, experiment and build.
          </p>
          <div className="skills__filters">
            {skillGroups.map((group, i) => (
              <button
                key={group.id}
                type="button"
                className={`pill pill--caps${i === active ? ' pill--solid' : ''}`}
                aria-pressed={i === active}
                onClick={() => goTo(i)}
              >
                {group.title}
              </button>
            ))}
          </div>
        </div>

        <div className="skills__panels">
          {skillGroups.map((group, i) => (
            <article key={group.id} className="card skills__panel" data-active={i === active}>
              <p className="mono soft">{group.items.length} technologies</p>
              <h3 className="card__title">{group.title}</h3>
              <p className="card__text">{group.caption}</p>
              <ul className="skills__list">
                {group.items.map(({ name, note, learning }) => (
                  <li key={name}>
                    <span className="rows__title">{name}</span>
                    {(group.completed || learning) && (
                      <span className="skills__badge">{learning ? 'Learning' : 'Completed'}</span>
                    )}
                    <span className="rows__note">{note}</span>
                  </li>
                ))}
              </ul>
              {i === skillGroups.length - 1 && (
                <p className="skills__hint">
                  No skill bars or percentages here. The projects below are a more honest measure.
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
