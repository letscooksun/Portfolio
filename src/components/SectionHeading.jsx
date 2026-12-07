import Reveal from './Reveal';
import { SquiggleDivider, SquiggleUnderline } from './PlayfulDecor';

export default function SectionHeading({ id, index, label, title, intro, tone = 'violet' }) {
  return (
    <Reveal className="section-heading">
      <p className="section-heading__label">
        <span className={`section-heading__badge section-heading__badge--${tone}`}>
          <span className="section-heading__index">{index}</span>
          <span aria-hidden="true">/</span>
          <span>{label}</span>
        </span>
        <SquiggleDivider className={`section-heading__squiggle section-heading__squiggle--${tone}`} />
      </p>
      <div className="section-heading__row">
        <div className="section-heading__title-wrap">
          <h2 id={id} className="section-heading__title">
            {title}
          </h2>
          <SquiggleUnderline className={`section-heading__underline section-heading__underline--${tone}`} />
        </div>
        {intro && <p className="section-heading__intro">{intro}</p>}
      </div>
    </Reveal>
  );
}
