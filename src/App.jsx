import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Journey from './components/Journey';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Stage from './components/Stage';
import Wayfinder from './components/Wayfinder';
import { navLinks } from './data/portfolioData';
import useActiveSection from './hooks/useActiveSection';
import './App.css';

const SECTION_IDS = navLinks.map((link) => link.id);

export default function App() {
  const activeId = useActiveSection(SECTION_IDS) ?? 'top';

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Stage />
        <Navbar activeId={activeId} />
        <Wayfinder activeId={activeId} />
        <main id="main" tabIndex={-1}>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Journey />
          <Contact />
        </main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}
