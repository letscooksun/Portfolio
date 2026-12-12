import { useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { socials } from '../data/portfolioData';
import { CONTACT_LIMITS, normalizeContact, validateContact } from '../utils/contactValidation';
import { EASE_OUT, inViewOnce, rise } from '../utils/motion';

const EMPTY = { name: '', email: '', message: '', website: '' };
const FIELD_ORDER = ['name', 'email', 'message'];
const swap = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

async function submitContact(payload) {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });
  const result = await response.json().catch(() => ({}));
  return { ok: response.ok && result.ok === true, status: response.status, ...result };
}

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [notice, setNotice] = useState('');

  const isSubmitting = status === 'submitting';

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors(({ [name]: _cleared, ...rest }) => rest);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const contact = normalizeContact(values);
    const found = validateContact(contact);

    const focusFirstError = (fieldErrors) => {
      const first = FIELD_ORDER.find((field) => fieldErrors[field]);
      if (first) form.elements[first]?.focus();
    };

    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusFirstError(found);
      return;
    }

    setStatus('submitting');
    setNotice('');

    try {
      const result = await submitContact({ ...contact, website: values.website });

      if (result.ok) {
        setStatus('success');
        setValues(EMPTY);
        setErrors({});
        return;
      }

      if (result.status === 400 && result.errors) {
        setErrors(result.errors);
        setStatus('idle');
        focusFirstError(result.errors);
        return;
      }

      setStatus('error');
      setNotice(result.error || "Your message couldn't be sent right now.");
    } catch {
      setStatus('error');
      setNotice('Network problem — check your connection and try again.');
    }
  }

  const fieldProps = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    disabled: isSubmitting,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  });

  const fieldError = (name) =>
    errors[name] && (
      <p id={`contact-${name}-error`} className="field__error">
        {errors[name]}
      </p>
    );

  return (
    <m.div
      className="contact-form"
      data-z="-206"
      data-mood="2"
      variants={rise}
      initial="hidden"
      whileInView="visible"
      viewport={inViewOnce}
    >
      <AnimatePresence mode="wait" initial={false}>
        {status === 'success' ? (
          <m.div key="success" className="contact-form__success" role="status" {...swap}>
            <h3 className="contact-form__title">Message sent.</h3>
            <p className="contact-form__lead">
              Thanks for reaching out. I&apos;ll reply to the email address you shared as soon as I can.
            </p>
            <button type="button" className="pill" onClick={() => setStatus('idle')}>
              Send another message
            </button>
          </m.div>
        ) : (
          <m.form key="form" noValidate onSubmit={handleSubmit} aria-labelledby="contact-form-title" {...swap}>
            <div className="contact-form__head">
              <h3 id="contact-form-title" className="contact-form__title">
                Send a message
              </h3>
              <p className="contact-form__lead">It goes straight to my inbox.</p>
            </div>

            <div className="contact-form__row">
              <div className="field">
                <label className="field__label" htmlFor="contact-name">
                  Name
                </label>
                <input
                  className="field__control"
                  type="text"
                  autoComplete="name"
                  maxLength={CONTACT_LIMITS.name.max}
                  placeholder="Your name"
                  {...fieldProps('name')}
                />
                {fieldError('name')}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="contact-email">
                  Email
                </label>
                <input
                  className="field__control"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={CONTACT_LIMITS.email.max}
                  placeholder="you@example.com"
                  {...fieldProps('email')}
                />
                {fieldError('email')}
              </div>
            </div>

            <div className="field">
              <div className="field__label-row">
                <label className="field__label" htmlFor="contact-message">
                  Message
                </label>
                <span className="field__count" aria-hidden="true">
                  {values.message.length}/{CONTACT_LIMITS.message.max}
                </span>
              </div>
              <textarea
                className="field__control field__control--textarea"
                rows={6}
                maxLength={CONTACT_LIMITS.message.max}
                placeholder="What would you like to talk about?"
                {...fieldProps('message')}
              />
              {fieldError('message')}
            </div>

            {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
            <div className="field--trap" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={handleChange}
              />
            </div>

            {status === 'error' && (
              <p className="contact-form__notice" role="alert">
                <span>
                  {notice}{' '}
                  <a href={`mailto:${socials.email}`}>Email me directly</a>.
                </span>
              </p>
            )}

            <button type="submit" className="pill pill--solid" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send message'}
              {isSubmitting ? (
                <LoaderCircle className="pill__icon spin" aria-hidden="true" />
              ) : (
                <ArrowRight className="pill__icon" aria-hidden="true" />
              )}
            </button>
          </m.form>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {isSubmitting ? 'Sending your message' : ''}
      </span>
    </m.div>
  );
}
