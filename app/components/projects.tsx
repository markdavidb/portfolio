import { projects } from "../portfolio-content";
import Arrow from "./arrow";

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading">Projects</h2>
      {projects.map((project) => (
        <article key={project.url}>
          <h3>
            <a href={project.url}>
              {project.name} <Arrow />
            </a>
          </h3>
          <p>{project.description}</p>
        </article>
      ))}
    </section>
  );
}
