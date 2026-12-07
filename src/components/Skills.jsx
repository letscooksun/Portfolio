import { m } from 'framer-motion';
import { skillGroups } from '../data/portfolioData';
import { fadeUp, inViewOnce, stagger } from '../utils/motion';
import { toneAt } from './PlayfulDecor';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const GROUP_TONES = ['violet', 'pink', 'amber'];

export default function Skills() {
  return (
    <section id="skills" className="section section--alt" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeading
          id="skills-title"
          index="02"
          label="Toolkit"
          title="Technologies I work with."
          intro="The languages and tools I use to learn, experiment and build. Items marked as learning are where most of my time is going right now."
          tone="pink"
        />

        <div className="skills-stage">
          <svg
            className="skills__connector"
            viewBox="0 0 1100 120"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M120 60 C 260 12, 340 108, 550 60 C 760 12, 840 108, 980 60"
              stroke="#1E293B"
              strokeWidth="3"
              strokeDasharray="10 10"
              strokeLinecap="round"
            />
          </svg>

          <m.div
            className="skills__grid"
            variants={stagger(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={inViewOnce}
          >
            {skillGroups.map((group, groupIndex) => {
              const headerTone = GROUP_TONES[groupIndex % GROUP_TONES.length];
              return (
                <m.article
                  className={`skills__card sticker-card sticker-card--${headerTone}`}
                  key={group.id}
                  variants={fadeUp}
                >
                  <header className={`skills__card-head skills__card-head--${headerTone}`}>
                    <span className="skills__step" aria-hidden="true">
                      {String(groupIndex + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="skills__title">{group.title}</h3>
                      <p className="skills__caption">{group.caption}</p>
                    </div>
                  </header>

                  <ul className="skills__list">
                    {group.items.map(({ name, note, icon: Icon, learning }, itemIndex) => {
                      const itemTone = toneAt(groupIndex + itemIndex);
                      return (
                        <li className="skill" key={name}>
                          <span className={`skill__icon icon-badge icon-badge--${itemTone}`} aria-hidden="true">
                            <Icon size={17} strokeWidth={2.5} />
                          </span>
                          <span className="skill__text">
                            <span className="skill__name">{name}</span>
                            <span className="skill__note">{note}</span>
                          </span>
                          {learning && <span className="skill__badge">Learning</span>}
                        </li>
                      );
                    })}
                  </ul>
                </m.article>
              );
            })}
          </m.div>
        </div>

        <Reveal as="p" className="skills__footnote">
          No skill bars or percentages here. The projects below are a more honest measure.
        </Reveal>
      </div>
    </section>
  );
}
