import { m } from 'framer-motion';
import { ArrowDown, ArrowRight, Download, FileText } from 'lucide-react';
import { profile, socialLinks } from '../data/portfolioData';
import { EASE_BOUNCE, fadeIn, fadeUp, lineReveal, popIn, stagger } from '../utils/motion';
import { linkProps } from '../utils/links';
import { ConfettiShapes, SquiggleUnderline, toneAt } from './PlayfulDecor';

const CODE_LINES = [
  [['kw', 'const '], ['var', 'shuvayan'], ['punc', ' = {']],
  [['key', '  degree'], ['punc', ': '], ['str', '"B.Tech, ECE"'], ['punc', ',']],
  [['key', '  graduating'], ['punc', ': '], ['num', '2029'], ['punc', ',']],
  [['key', '  focus'], ['punc', ': ['], ['str', '"JavaScript"'], ['punc', ', '], ['str', '"React"'], ['punc', '],']],
  [['key', '  building'], ['punc', ': '], ['str', '"SkillBridge"'], ['punc', ',']],
  [['key', '  nextUp'], ['punc', ': '], ['str', '"full-stack"'], ['punc', ',']],
  [['key', '  openTo'], ['punc', ': '], ['str', '"internships"'], ['punc', ',']],
  [['punc', '};']],
];

const MARQUEE_ITEMS = [
  'Frontend Engineering',
  'React',
  'Next.js',
  'Tailwind CSS',
  'JavaScript ES6+',
  'SkillBridge',
  "B.Tech ECE '29",
  'Open to Internships',
];

function ProfilePanel() {
  const { avatar, initials, name, role } = profile;

  return (
    <div className="hero__visual-stage">
      <div className="hero__dots-frame bg-dots" aria-hidden="true" />

      <div className="profile-panel sticker-card sticker-card--violet">
        <div className="profile-panel__bar">
          <span className="profile-panel__dots" aria-hidden="true">
            <i className="dot-pink" />
            <i className="dot-amber" />
            <i className="dot-mint" />
          </span>
          <span className="profile-panel__file">about-me.js</span>
          <span className="profile-panel__lang">JS</span>
        </div>

        <div className="profile-panel__identity">
          {avatar ? (
            <img
              className="profile-panel__avatar profile-panel__avatar--blob"
              src={avatar.src}
              alt={avatar.alt}
              width="64"
              height="64"
            />
          ) : (
            <span className="profile-panel__avatar profile-panel__avatar--fallback" aria-hidden="true">
              {initials}
            </span>
          )}
          <div>
            <p className="profile-panel__name">{name}</p>
            <p className="profile-panel__role">{role} · ECE ’29</p>
          </div>
          <span className="profile-panel__sticker" aria-hidden="true">
            ECE ’29
          </span>
        </div>

        <pre className="profile-panel__code" aria-label="Profile summary written as a JavaScript object">
          <code>
            {CODE_LINES.map((tokens, line) => (
              <span className="code-line" key={line}>
                <span className="code-line__no" aria-hidden="true">
                  {line + 1}
                </span>
                <span>
                  {tokens.map(([type, text], i) => (
                    <span key={i} className={`tok-${type}`}>
                      {text}
                    </span>
                  ))}
                  {line === CODE_LINES.length - 1 && <span className="code-cursor" aria-hidden="true" />}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

function ResumeButton() {
  if (profile.resumeUrl) {
    return (
      <a className="btn btn--secondary" href={profile.resumeUrl} download="Shuvayan_Sarkar_Resume.pdf">
        <span className="btn__icon-wrap" aria-hidden="true">
          <Download className="btn__download" size={16} strokeWidth={2.5} />
        </span>
        Download resume
      </a>
    );
  }

  return (
    <span className="btn btn--secondary is-disabled" title="Resume coming soon">
      <span className="btn__icon-wrap" aria-hidden="true">
        <FileText size={16} strokeWidth={2.5} />
      </span>
      Resume
      <span className="soon-chip">Soon</span>
    </span>
  );
}

function MarqueeRibbon() {
  return (
    <div className="marquee" aria-label="Focus areas">
      <div className="marquee__track">
        {MARQUEE_ITEMS.map((item, idx) => (
          <span className="marquee__item" key={item}>
            <span className={`marquee__gem marquee__gem--${toneAt(idx)}`} aria-hidden="true" />
            <span>{item}</span>
          </span>
        ))}
        <span className="marquee__dup" aria-hidden="true">
          {MARQUEE_ITEMS.map((item, idx) => (
            <span className="marquee__item" key={`dup-${item}`}>
              <span className={`marquee__gem marquee__gem--${toneAt(idx)}`} />
              <span>{item}</span>
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

export default function Hero() {
  const { greeting, firstName, lastName, headline, summary, currentlyLearning, status } = profile;

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <ConfettiShapes variant="hero" />

      <div className="container hero__inner">
        <m.div
          className="hero__content"
          variants={stagger(0.07, 0.04)}
          initial="hidden"
          animate="visible"
        >
          <m.p className="hero__greeting" variants={popIn}>
            <span className="hero__greeting-dot" aria-hidden="true" />
            {greeting}
          </m.p>

          <h1 id="hero-title" className="hero__name">
            <span className="hero__name-line">
              <m.span variants={lineReveal}>{firstName}</m.span>
            </span>{' '}
            <span className="hero__name-line">
              <m.span variants={lineReveal}>
                {lastName}
                <span className="hero__name-dot" aria-hidden="true">
                  .
                </span>
              </m.span>
            </span>
          </h1>

          <m.p className="hero__headline" variants={fadeUp}>
            {headline.lead}{' '}
            <em className="hero__emphasis">
              {headline.emphasis}
              <SquiggleUnderline className="hero__underline" />
            </em>
          </m.p>

          <m.p className="hero__summary" variants={fadeUp}>
            {summary}
          </m.p>

          <m.div className="hero__actions" variants={fadeUp}>
            <a className="btn btn--primary" href="#projects">
              <span>View my work</span>
              <span className="btn__circle" aria-hidden="true">
                <ArrowRight size={16} strokeWidth={2.5} />
              </span>
            </a>
            <ResumeButton />
          </m.div>

          <m.ul className="hero__socials" variants={fadeUp} aria-label="Elsewhere">
            {socialLinks.map(({ id, label, href, icon: Icon, ...link }, idx) => (
              <li key={id}>
                <a className="hero__social" href={href} {...linkProps(link)}>
                  <span className={`icon-badge icon-badge--${toneAt(idx)} hero__social-icon`} aria-hidden="true">
                    <Icon size={15} strokeWidth={2.5} />
                  </span>
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </m.ul>
        </m.div>

        <m.aside
          className="hero__panel"
          aria-label="Profile at a glance"
          initial={{ opacity: 0, scale: 0.9, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2, ease: EASE_BOUNCE }}
        >
          <ProfilePanel />
        </m.aside>
      </div>

      <m.div
        className="container hero__footer"
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={0.45}
      >
        <div className="hero__footer-inner">
          <dl className="hero__meta">
            <div className="hero__meta-chip">
              <dt>Currently</dt>
              <dd>Learning {currentlyLearning}</dd>
            </div>
            <div className="hero__meta-chip">
              <dt>Studying</dt>
              <dd>B.Tech, ECE · 2029</dd>
            </div>
            <div className="hero__meta-chip">
              <dt>Status</dt>
              <dd>
                <span className="status-dot" aria-hidden="true" />
                {status}
              </dd>
            </div>
          </dl>

          <a className="scroll-cue" href="#about">
            <span>Scroll</span>
            <span className="scroll-cue__track" aria-hidden="true">
              <ArrowDown size={15} strokeWidth={2.5} />
            </span>
          </a>
        </div>
      </m.div>

      <MarqueeRibbon />
    </section>
  );
}
