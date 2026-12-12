import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { navLinks, profile, socialLinks } from '../data/portfolioData';
import { linkProps } from '../utils/links';

const DESKTOP_QUERY = '(min-width: 1021px)';
const number = (i) => String(i + 1).padStart(2, '0');

export default function Navbar({ activeId }) {
  const [isOpen, setIsOpen] = useState(false);
  const list = useRef(null);

  /* Slide the filled pill under the current link. */
  useLayoutEffect(() => {
    const place = () => {
      const current = list.current?.querySelector('[aria-current="true"]');
      if (!current) return;
      list.current.style.setProperty('--marker-x', `${current.parentElement.offsetLeft}px`);
      list.current.style.setProperty('--marker-w', `${current.offsetWidth}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list.current);
    return () => observer.disconnect();
  }, [activeId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onKeyDown = (event) => event.key === 'Escape' && setIsOpen(false);
    const onBreakpoint = (event) => event.matches && setIsOpen(false);

    document.documentElement.classList.add('is-locked');
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onBreakpoint);
    return () => {
      document.documentElement.classList.remove('is-locked');
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onBreakpoint);
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);
  const current = (id) => (activeId === id ? 'true' : undefined);

  return (
    <header className="nav" data-open={isOpen}>
      <a href="#top" className="nav__brand" onClick={closeMenu}>
        <span className="nav__mark" aria-hidden="true">
          {profile.initials}
        </span>
        {profile.name}
      </a>

      <nav className="nav__bar" aria-label="Primary">
        <ul className="nav__list" ref={list}>
          {navLinks.map((link, i) => (
            <li key={link.id}>
              <a href={`#${link.id}`} aria-current={current(link.id)}>
                <span className="nav__num" aria-hidden="true">
                  {number(i)}
                </span>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="nav__side">
        <p className="nav__status">
          <i aria-hidden="true" />
          {profile.status}
        </p>
        <button
          type="button"
          className="nav__toggle"
          aria-expanded={isOpen}
          aria-controls="menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? 'Close' : 'Menu'}
          <span className="nav__toggle-icon" aria-hidden="true" />
        </button>
      </div>

      <div id="menu" className="menu" data-open={isOpen}>
        <nav aria-label="Mobile">
          <ul className="menu__list">
            {navLinks.map((link, i) => (
              <li key={link.id} style={{ '--i': i }}>
                <a href={`#${link.id}`} aria-current={current(link.id)} onClick={closeMenu}>
                  <span className="mono" aria-hidden="true">
                    {number(i)}
                  </span>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="menu__foot">
          {socialLinks.map(({ id, label, href, ...link }) => (
            <li key={id}>
              <a className="link" href={href} {...linkProps(link)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
