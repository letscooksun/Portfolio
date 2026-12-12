import { about } from '../data/portfolioData';
import Card from './Card';

export default function About() {
  const [first, ...others] = about.paragraphs;

  return (
    <>
      <div className="approach" aria-hidden="true" />
      <section id="about" aria-labelledby="about-title">
        <Card side="left" stop={{ z: -10, mood: 1 }}>
          <h2 id="about-title" className="card__title card__title--large">
            A little <span className="tone">about me.</span>
          </h2>
          <p className="card__lead">{about.lead}</p>
          <p className="card__text">{first}</p>
        </Card>

        <Card side="right" stop={{ z: -22, mood: 1 }}>
          {others.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="card__text">
              {paragraph}
            </p>
          ))}
          <dl className="facts" aria-label="At a glance">
            {about.facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card side="left" stop={{ z: -34, mood: 1 }}>
          <h3 className="card__title">
            Core <span className="tone">strengths.</span>
          </h3>
          <ol className="rows">
            {about.strengths.map(({ title, text }, i) => (
              <li key={title}>
                <span className="mono" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h4 className="rows__title">{title}</h4>
                  <p className="rows__note">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </section>
    </>
  );
}
