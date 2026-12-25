import { portfolioContent as profile } from "../portfolio-content";

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading">Projects</h2>
      <article>
        <h3>
          <a href={profile.github + "/Pension-Route"}>
            Pension Route <span aria-hidden="true">↗</span>
          </a>
        </h3>
        <p>
          I built this Python desktop tool to practice web scraping. Select an
          Israeli pension provider to see which of its investment tracks has the
          highest year-to-date return.
        </p>
      </article>
    </section>
  );
}
