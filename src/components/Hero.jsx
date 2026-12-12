import { m } from 'framer-motion';
import { ArrowUpRight, Download, GraduationCap } from 'lucide-react';
import { about, profile, socialLinks } from '../data/portfolioData';
import { HERO_Z } from '../stage/walk';
import { linkProps } from '../utils/links';
import { lineReveal, rise, stagger } from '../utils/motion';

const fact = (label) => about.facts.find((item) => item.label === label)?.value;

export default function Hero() {
  const { name, headline, summary, currentlyLearning, status, resumeUrl } = profile;

  /* The name runs straight into the sentence, so it continues in lower case. */
  const lead = headline.lead.charAt(0).toLowerCase() + headline.lead.slice(1);

  return (
    <section id="top" className="hero" aria-labelledby="hero-title" data-z={HERO_Z} data-mood="0">
      <m.div className="hero__inner" variants={stagger(0.09, 0.25)} initial="hidden" animate="visible">
        <div className="hero__lead">
          <h1 id="hero-title" className="hero__title">
            <span className="mask">
              <m.span variants={lineReveal}>{name} —</m.span>
            </span>{' '}
            <span className="mask tone">
              <m.span variants={lineReveal}>
                {lead} {headline.emphasis}
              </m.span>
            </span>
          </h1>
          <m.p className="hero__statement" variants={rise}>
            {summary}
          </m.p>
          <m.div className="hero__actions" variants={rise}>
            <a className="pill pill--solid" href="#projects">
              View my work
              <ArrowUpRight className="pill__arrow" aria-hidden="true" />
            </a>
            {resumeUrl ? (
              <a className="pill pill--glass" href={resumeUrl} download="Shuvayan_Sarkar_Resume.pdf">
                Download resume
                <Download className="pill__icon" aria-hidden="true" />
              </a>
            ) : (
              <span className="pill is-disabled">Resume coming soon</span>
            )}
          </m.div>
        </div>

        <m.aside className="hero__card" variants={rise} aria-label="Education">
          <GraduationCap className="hero__card-icon" strokeWidth={1.4} aria-hidden="true" />
          <p className="hero__card-title">
            B.Tech, ECE
            <span className="tone">Class of 2029</span>
          </p>
          <p className="hero__card-note">
            {fact('College')}, CGPA {fact('CGPA')}
          </p>
        </m.aside>

        <m.div className="hero__foot" variants={rise}>
          <ul className="hero__socials" aria-label="Elsewhere">
            {socialLinks.map(({ id, label, href, ...link }) => (
              <li key={id}>
                <a href={href} {...linkProps(link)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <dl className="hero__meta">
            <div>
              <dt>Currently</dt>
              <dd>Learning {currentlyLearning}</dd>
            </div>
            <div>
              <dt>Building</dt>
              <dd>SkillBridge</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{status}</dd>
            </div>
          </dl>
          <a className="hero__scroll" href="#about">
            <span>Scroll</span>
            <i aria-hidden="true" />
          </a>
        </m.div>
      </m.div>
    </section>
  );
}
