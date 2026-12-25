import Link from "next/link";
import Navigation from "./navigation";
import { portfolioContent as profile } from "../portfolio-content";
import Arrow from "./arrow";

export default function Header() {
  return (
    <header>
      <Link className="brand" href="/" aria-label={profile.name + " home"}>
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
      <Navigation />
      <a className="connect" href={profile.linkedin}>
        Let’s talk <Arrow />
      </a>
    </header>
  );
}
