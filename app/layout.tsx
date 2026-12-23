import Link from "next/link";
import type { Metadata } from "next";
import "./globals.css";
import { portfolioContent as profile } from "./portfolio-content";
import PortfolioChat from "./portfolio-chat";

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.role}`,
  description: profile.description,
};

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M3 13 13 3M3 3h10v10" />
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      {/* Browser integrations can add classes to body before React hydrates. */}
      <body suppressHydrationWarning>
        <div className="portfolio">
          <header>
            <Link
              className="brand"
              href="/"
              aria-label={profile.name + " home"}
            >
              <svg
                aria-hidden="true"
                width="54"
                height="34"
                viewBox="0 0 54 34"
                fill="currentColor"
              >
                <path d="M0 31 10 3h7l3 14L31 3h7L28 31h-8l5-14-9 11-3-11-5 14Z" />
                <path d="M40 3h3C62 3 54 31 37 31h-7l3-8h5c7 0 11-12 3-12h-4z" />
              </svg>
            </Link>
            <nav aria-label="Main">
              <Link href="/">Home</Link>
              <Link href="/about">About</Link>
              <Link href="/about#projects">Projects</Link>
            </nav>
            <a className="connect" href={profile.linkedin}>
              Let’s talk <Arrow />
            </a>
          </header>
          {children}
          <footer>
            <a href={profile.github}>
              GitHub <Arrow />
            </a>
            <a href={profile.linkedin}>
              LinkedIn <Arrow />
            </a>{" "}
            <span>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M17 8c0 4-7 10-7 10S3 12 3 8a7 7 0 1 1 14 0Z" />
                <circle cx="10" cy="8" r="2.4" />
              </svg>
              Tel Aviv District, Israel
            </span>
          </footer>
        </div>
        <PortfolioChat />
      </body>
    </html>
  );
}
