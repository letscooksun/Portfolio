import { profile } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <p>Designed and built with React, Vite, Three.js &amp; Framer Motion.</p>
      <a className="footer__top" href="#top">
        Back to top
      </a>
    </footer>
  );
}
