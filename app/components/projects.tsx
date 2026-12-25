import { featuredProject } from "../portfolio-content";

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading">Projects</h2>
      <article>
        <h3>
          <a href={featuredProject.url}>
            {featuredProject.name} <span aria-hidden="true">↗</span>
          </a>
        </h3>
        <p>
          I built a digital service log for Israeli drivers. For each car, you
          can search past repairs, store receipts and insurance documents, and
          set reminders for upcoming maintenance.
        </p>
      </article>
    </section>
  );
}
