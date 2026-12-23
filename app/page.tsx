import { portfolioContent } from "./portfolio-content";

export default function Home() {
  return (
    <main className="portfolio">
      <header className="portfolio-header">
        {portfolioContent.name} / Portfolio
      </header>

      <section className="portfolio-intro" aria-labelledby="portfolio-title">
        <p className="portfolio-status">{portfolioContent.status}</p>
        <h1 id="portfolio-title">{portfolioContent.title}</h1>
        <p className="portfolio-description">{portfolioContent.description}</p>
      </section>
    </main>
  );
}
