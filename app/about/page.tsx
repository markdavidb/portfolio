import Link from "next/link";
import Projects from "../components/projects";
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
      <Projects />
    </main>
  );
}
