import Link from "next/link";
import { portfolioContent as profile } from "../portfolio-content";

export const metadata = {
  title: "About & projects | " + profile.name,
  description: profile.background,
};

export default function About() {
  return (
    <main className="about">
      <Link className="back" href="/">
        ← Home
      </Link>
      <h1>
        About me<span>.</span>
      </h1>
      <p>{profile.background}</p>
      <p>{profile.education}</p>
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
            Israeli pension provider to see which of its investment tracks has
            the highest year-to-date return.
          </p>
        </article>
      </section>
    </main>
  );
}
