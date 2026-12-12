import { ArrowUpRight } from 'lucide-react';
import { externalLinkProps } from '../utils/links';
import Card from './Card';

function ProjectLink({ kind, label, href }) {
  if (!href) {
    return (
      <span className="pill is-disabled" title={`${label} not available yet`}>
        {label} <span className="mono">soon</span>
      </span>
    );
  }

  return (
    <a className={`pill${kind === 'live' ? ' pill--solid' : ''}`} href={href} {...externalLinkProps}>
      {label}
      <ArrowUpRight className="pill__arrow" aria-hidden="true" />
    </a>
  );
}

/* The matching screen stands in the 3D gallery; the image below only shows without WebGL. */
export default function ProjectCard({ project, side, stop, children }) {
  const { id, index, name, category, status, description, highlights, stack, image, links } = project;

  return (
    <Card as="article" side={side} stop={stop} aria-labelledby={`project-${id}`}>
      {children}
      <p className="card__kicker mono">
        <span>
          {index} / {category}
        </span>
        <span>{status}</span>
      </p>
      <h3 id={`project-${id}`} className="card__title">
        {name}
      </h3>
      {image && (
        <img
          className="card__shot"
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
        />
      )}
      <p className="card__text">{description}</p>

      {highlights.length > 0 && (
        <ul className="card__list" aria-label="Focus areas">
          {highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}

      {stack.length > 0 && (
        <ul className="tags mono" aria-label="Built with">
          {stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      )}

      <div className="card__actions">
        {links.map((link) => (
          <ProjectLink key={link.label} {...link} />
        ))}
      </div>
    </Card>
  );
}
