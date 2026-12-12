import { projects } from '../data/portfolioData';
import ProjectCard from './ProjectCard';

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title">
      {projects.map((project, i) => (
        <ProjectCard
          key={project.id}
          project={project}
          side={i % 2 ? 'right' : 'left'}
          stop={{ z: -89 - i * 16, mood: 2 }}
        >
          {i === 0 && (
            <header className="card__opener">
              <h2 id="projects-title">
                Things I&apos;ve <span className="tone">been building.</span>
              </h2>
              <p className="card__text">
                A small but growing collection. Each project is a chance to learn something new and turn it into
                something that works.
              </p>
            </header>
          )}
        </ProjectCard>
      ))}
    </section>
  );
}
