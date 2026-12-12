import { journey } from '../data/portfolioData';
import Card from './Card';

/*
 * Stops along the walk. Each shows the steps whose posters stand next to it.
 * Sides alternate, continuing from Projects: on narrow screens the camera swings to the
 * opposite side of each card, and that keeps it from walking through the displays.
 */
const STOPS = [
  { ids: ['btech'], side: 'right', z: -139 },
  { ids: ['frontend', 'backend'], side: 'left', z: -150 },
  { ids: ['internship', 'fullstack'], side: 'right', z: -166 },
];

function Step({ step }) {
  return (
    <article className="entry">
      <p className="card__kicker mono">
        <span>{step.marker}</span>
        <span>{step.period}</span>
      </p>
      <h3 className="card__title">{step.title}</h3>
      {step.org && <p className="card__meta">{step.org}</p>}
      <p className="card__text">{step.description}</p>
      {step.points && (
        <ul className="tags mono" aria-label="Details">
          {step.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default function Journey() {
  return (
    <section id="experience" aria-labelledby="journey-title">
      {STOPS.map(({ ids, side, z }, i) => (
        <Card key={ids[0]} side={side} stop={{ z, mood: 2 }}>
          {i === 0 && (
            <header className="card__opener">
              <h2 id="journey-title">
                My journey <span className="tone">so far.</span>
              </h2>
              <p className="card__text">
                No job titles to list yet. This is where I am, what I&apos;m learning, and where I&apos;m heading.
              </p>
            </header>
          )}
          {journey
            .filter((step) => ids.includes(step.id))
            .map((step) => (
              <Step key={step.id} step={step} />
            ))}
        </Card>
      ))}
    </section>
  );
}
