import ProjectMedia from "@/components/ProjectMedia";
import { PROJECTS } from "@/constants/projects";

export default function Projects() {
  return (
    <section className="projects-page" aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">Projects</h1>
      <ul className="project-grid">
        {PROJECTS.map((project, index) => (
          <li key={project.link} className="project-card">
            <ProjectMedia media={project.media} title={project.title} priority={index < 2} />
            <div className="project-head">
              <h2><a className="inline-link chip" href={project.link} target="_blank" rel="noopener noreferrer">{project.title}</a></h2>
              <span className="project-year">{project.year}</span>
            </div>
            <p className="project-summary">{project.summary}</p>
            <ul className="project-points">
              {project.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
