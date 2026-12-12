import { m } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { resumeLink, socialLinks, socials } from '../data/portfolioData';
import useContactAvailability from '../hooks/useContactAvailability';
import useCopyToClipboard from '../hooks/useCopyToClipboard';
import { linkProps } from '../utils/links';
import { inViewOnce, rise } from '../utils/motion';
import ContactForm from './ContactForm';

const CHANNELS = [...socialLinks.filter(({ id }) => id !== 'email'), ...(resumeLink ? [resumeLink] : [])];

function EmailAddress() {
  const [user, domain] = socials.email.split('@');
  return (
    <a className="contact__address" href={`mailto:${socials.email}`}>
      {user}
      <wbr />
      <span className="contact__at">@</span>
      {domain}
    </a>
  );
}

export default function Contact() {
  const formEnabled = useContactAvailability();
  const [copied, copy] = useCopyToClipboard();

  return (
    <>
      <div className="approach approach--short" aria-hidden="true" />
      <section id="contact" aria-labelledby="contact-title">
        <m.div
          className="contact__inner"
          data-z="-202"
          data-mood="2"
          variants={rise}
          initial="hidden"
          whileInView="visible"
          viewport={inViewOnce}
        >
          <h2 id="contact-title" className="contact__title">
            Have something in mind? <span className="tone">Let&apos;s connect.</span>
          </h2>
          <p className="contact__body">
            I&apos;m always interested in learning, collaborating and discussing interesting ideas around technology
            and development.
          </p>

          <div className="contact__mail">
            <EmailAddress />
            <button type="button" className="pill pill--glass contact__copy" onClick={() => copy(socials.email)}>
              {copied ? 'Copied' : 'Copy email'}
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? 'Email address copied to clipboard' : ''}
            </span>
          </div>

          <ul className="contact__links" aria-label="Contact channels">
            {CHANNELS.map(({ id, label, href, ...link }) => (
              <li key={id}>
                <a className="pill pill--glass" href={href} {...linkProps(link)}>
                  {label}
                  <ArrowUpRight className="pill__arrow" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </m.div>

        {formEnabled && <ContactForm />}
      </section>
    </>
  );
}
