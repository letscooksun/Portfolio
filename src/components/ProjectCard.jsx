import { m } from 'framer-motion';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { fadeUp } from '../utils/motion';
import { externalLinkProps } from '../utils/links';
import { GithubIcon } from './brandIcons';

const LINK_ICONS = { github: GithubIcon, live: ArrowUpRight };

function MediaPlaceholder({ variant, name }) {
  if (variant === 'future') {
    return (
      <div className="placeholder placeholder--future bg-dots">
        <span className="placeholder__plus icon-badge icon-badge--amber" aria-hidden="true">
          <Plus size={24} strokeWidth={2.5} />
        </span>
        <span className="placeholder__note">Slot reserved</span>
      </div>
    );
  }

  return (
    <div
      className={`placeholder placeholder--${variant} bg-dots`}
      role="img"
      aria-label={`${name} preview placeholder. Screenshot coming soon.`}
    >
      <div className="placeholder__window" aria-hidden="true">
        <div className="placeholder__chrome">
          <i className="dot-pink" />
          <i className="dot-amber" />
          <i className="dot-mint" />
          <span className="placeholder__url">{name.toLowerCase().replace(/\s+/g, '-')}</span>
        </div>
        <div className="placeholder__body">
          {variant === 'platform' ? (
            <>
              <div className="sk-sidebar">
                <span className="sk sk--w60" />
                <span className="sk sk--w80" />
                <span className="sk sk--w70" />
                <span className="sk sk--w50" />
              </div>
              <div className="sk-main">
                <span className="sk sk--bar" />
                <div className="sk-cards">
                  {[0, 1, 2].map((n) => (
                    <div className="sk-card" key={n}>
                      <span className="sk-avatar" />
                      <span className="sk sk--w80" />
                      <span className="sk sk--w50" />
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="sk-page">
              <span className="sk sk--w30 sk--accent" />
              <span className="sk sk--display" />
              <span className="sk sk--display sk--w60" />
              <span className="sk sk--w70" />
              <span className="sk sk--w50" />
              <div className="sk-buttons">
                <span className="sk sk--pill sk--solid" />
                <span className="sk sk--pill" />
              </div>
            </div>
          )}
        </div>
      </div>
      <span className="placeholder__note">Screenshot coming soon</span>
    </div>
  );
}

function ProjectLink({ kind, label, href }) {
  const Icon = LINK_ICONS[kind] ?? ArrowUpRight;

  if (!href) {
    return (
      <span className="project-link is-disabled" title={`${label} not available yet`}>
        <span className="project-link__icon" aria-hidden="true">
          <Icon size={15} strokeWidth={2.5} />
        </span>
        <span>{label}</span>
        <span className="soon-chip">Soon</span>
      </span>
    );
  }

  const isLive = kind === 'live';

  return (
    <a className={`project-link${isLive ? ' project-link--live' : ''}`} href={href} {...externalLinkProps}>
      {!isLive && (
        <span className="project-link__icon" aria-hidden="true">
          <Icon size={15} strokeWidth={2.5} />
        </span>
      )}
      <span>{label}</span>
      <span className={isLive ? 'btn__circle' : 'project-link__arrow-badge'} aria-hidden="true">
        <ArrowUpRight size={15} strokeWidth={2.5} />
      </span>
    </a>
  );
}

export default function ProjectCard({ project }) {
  const { index, name, category, status, description, highlights, stack, image, placeholder, links, featured, isReserved } =
    project;

  const cardShadow = featured
    ? 'sticker-card--pink'
    : isReserved
      ? ''
      : 'sticker-card--violet';

  const classes = [
    'project-card',
    'sticker-card',
    !isReserved && 'sticker-card--interactive',
    cardShadow,
    featured && 'project-card--featured',
    isReserved && 'project-card--reserved',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <m.article className={classes} variants={fadeUp} aria-labelledby={`project-${project.id}`}>
      {featured && (
        <span className="project-card__featured-badge" aria-hidden="true">
          Featured
        </span>
      )}

      <div className="project-card__media">
        {image ? (
          <img
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <MediaPlaceholder variant={placeholder} name={name} />
        )}
      </div>

      <div className="project-card__body">
        <p className="project-card__meta">
          <span className="project-card__index">{index}</span>
          <span className="project-card__category">{category}</span>
          {status && <span className="project-card__status">{status}</span>}
        </p>

        <h3 id={`project-${project.id}`} className="project-card__title">
          {name}
        </h3>
        <p className="project-card__description">{description}</p>

        {highlights.length > 0 && (
          <ul className="project-card__highlights" aria-label="Focus areas">
            {highlights.map((item) => (
              <li key={item}>
                <span className="highlight-check icon-badge icon-badge--mint" aria-hidden="true">
                  <Check size={12} strokeWidth={3} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {!isReserved && (
          <div className="project-card__stack">
            {stack.length > 0 ? (
              <ul className="tag-list" aria-label="Built with">
                {stack.map((tech, idx) => {
                  const tagTones = ['violet', 'pink', 'amber', 'mint'];
                  return (
                    <li className={`tag tag--${tagTones[idx % tagTones.length]}`} key={tech}>
                      {tech}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="project-card__pending">Tech stack details coming soon</p>
            )}
          </div>
        )}

        <div className="project-card__links">
          {links.map((link) => (
            <ProjectLink key={link.label} {...link} />
          ))}
        </div>
      </div>
    </m.article>
  );
}
