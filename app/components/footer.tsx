import { portfolioContent as profile } from "../portfolio-content";
import Arrow from "./arrow";

export default function Footer() {
  return (
    <footer>
      <a href={profile.github}>
        GitHub <Arrow />
      </a>
      <a href={profile.linkedin}>
        LinkedIn <Arrow />
      </a>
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
  );
}
