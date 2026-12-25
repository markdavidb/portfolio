import localFont from "next/font/local";
import Computer from "./computer";
import { featuredProject } from "../portfolio-content";

const pixelFont = localFont({
  src: "../fonts/jersey-10/latin.woff2",
  preload: false,
});

// Add any JSX here. The mouse cycles through these screens and back to the smile.
const screens = [
  <a
    key={featuredProject.url}
    href={featuredProject.url}
    className={pixelFont.className}
  >
    <svg viewBox="0 0 36 22" fill="currentColor" aria-hidden="true">
      <path d="M8 0h20v2h2v4h2v2h4v2h-4v2h2v8h-2v2h-5v-3H9v3H4v-2H2v-8h2v-2H0V8h4V6h2V2h2z" />
      <path fill="#1031c3" d="M10 2h16v2h2v5H8V4h2zM5 12h6v3H5zm20 0h6v3h-6z" />
      <path fill="#91ceff" d="M12 3h3v2h-2v2h-3V5h2zM2 17h32v2H2z" />
    </svg>
    {featuredProject.name}
    <span>
      Visit site{" "}
      <svg viewBox="0 0 7 7" fill="currentColor" aria-hidden="true">
        <path d="M1 0h6v6H5V3H4v1H3v1H2v1H1v1H0V5h1V4h1V3h1V2H1z" />
      </svg>
    </span>
  </a>,
];

export default function Sculpture() {
  return (
    <Computer screens={screens}>
      <svg
        viewBox="0 0 600 600"
        aria-hidden="true"
        fill="none"
        stroke="#10141c"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <defs>
          <linearGradient id="crt" x2="0.25" y2="1">
            <stop stopColor="#1031c3" />
            <stop offset="0.55" stopColor="var(--accent)" />
            <stop offset="1" stopColor="#356aff" />
          </linearGradient>
          <path
            id="spark"
            fill="var(--accent)"
            stroke="none"
            d="M0-31Q3-3 25 0Q3 3 0 31Q-3 3-25 0Q-3-3 0-31"
          />
        </defs>

        <use href="#spark" x="63" y="156" />
        <use href="#spark" transform="translate(91 109) scale(.48)" />
        <use href="#spark" transform="translate(554 84) scale(.75)" />

        {/* Desk shadows and mouse cable */}
        <path
          fill="#dce4f3"
          stroke="none"
          d="m48 493 113-72 89-67 297 47q30 5 3 20l-113 57 86 16q22 7-2 20l-48 21-95-9-36 26q-8 6-24 3L53 510q-22-5-5-17Z"
        />
        <path d="M498 368c92 13 87 66 17 70-35 3-35 20-27 43" strokeWidth="5" />

        {/* Case, recessed foot and ventilation slots */}
        <path fill="#8795b3" d="m132 375 380-24v59l-105 51-275-47Z" />
        <path fill="#10141c" d="m407 461-275-47v-24l275 47Z" />
        <path
          fill="#fff"
          d="m123 102 97-46q9-4 21-2l260 44q27 4 27 31v253q0 16-14 22l-99 47Z"
        />
        <path
          fill="#b8c6df"
          d="m412 154 104-49q12 7 12 24v253q0 16-14 22l-99 47Z"
        />
        <path d="M455 136v273q0 21-13 29" strokeWidth="2" />
        <path
          d="m470 165 43-20m-43 30 43-20m-43 30 43-20m-43 30 43-20m-43 30 43-20"
          strokeWidth="5"
        />
        <path
          d="M471 353v42m10-47v42m10-47v42m10-47v42m10-47v42"
          strokeWidth="5"
        />

        <g transform="matrix(1 .17 0 1 113 98)">
          <rect width="312" height="300" rx="22" fill="#fdfefe" />
          <path
            d="M5 267v10q0 18 18 18h266q18 0 18-18V23q0-8-6-13v257q0 19-20 19H23q-15 0-18-19Z"
            fill="#dce4f3"
            stroke="none"
          />
          <rect x="23" y="23" width="266" height="196" rx="24" fill="#97a8c6" />
          <path
            d="M31 211 55 188h202l24 23q-6 7-16 7H47q-10 0-16-7Z"
            fill="#e7ecf6"
            stroke="none"
          />
          <rect x="35" y="35" width="242" height="173" rx="25" fill="#10141c" />
          <rect
            x="41"
            y="42"
            width="232"
            height="163"
            rx="21"
            fill="url(#crt)"
          />
          <path
            d="M54 80V66q0-11 12-11h33"
            stroke="white"
            strokeOpacity=".45"
            strokeWidth="6"
          />
          <g className="computer-face" fill="white" stroke="none">
            <g className="computer-eyes">
              <path d="M113 87h16v36h-16z" />
              <path className="computer-wink" d="M183 87h16v36h-16z" />
            </g>
            <path d="M113 141h13v12h60v-12h13v13h-12v12h-62v-12h-12Z" />
          </g>

          {/* Monogram and disk drive */}
          <g
            transform="translate(27 242) scale(.78)"
            fill="var(--accent)"
            stroke="none"
          >
            <path d="M0 31 10 3h7l3 14L31 3h7L28 31h-8l5-14-9 11-3-11-5 14ZM40 3h3C62 3 54 31 37 31h-7l3-8h5c7 0 11-12 3-12h-4z" />
          </g>
          <rect x="158" y="247" width="127" height="10" rx="5" fill="#10141c" />
          <circle
            cx="139"
            cy="252"
            r="4.5"
            fill="var(--accent)"
            stroke="none"
          />
        </g>

        {/* Keyboard */}
        <path
          fill="#9fafcc"
          d="M57 479l75-31 283 35v15l-72 45q-5 3-11 2L63 499q-6-1-6-7Z"
        />
        <g transform="matrix(1 .17 -1 .62 129 433)">
          <rect width="289" height="75" rx="6" fill="white" />
          <g strokeWidth="2.5">
            <rect x="13" y="10" width="263" height="55" rx="3" fill="#edf2fa" />
            <path fill="var(--accent)" d="M13 10h22v14H13zm225 28h38v14h-38z" />
            <path d="M13 24h263M13 38h263M13 52h263M44 52v13m30 0V52m133 0v13m34 0V52" />
            <path
              d="M34 17h222M45 31h201M61 45h178"
              strokeDasharray="2 20"
              strokeWidth="14"
              strokeLinecap="butt"
            />
          </g>
        </g>

        {/* Mouse */}
        <g transform="translate(20 0)">
          <path
            fill="#b8c6df"
            d="M407 502v9q0 11 27 15 17 3 29-4l31-20q5-4 5-13Z"
          />
          <path
            className="mouse-shell"
            fill="white"
            d="M411 494q26-23 44-26c25-4 55 16 39 26l-31 19q-14 8-39 2-26-6-13-21Z"
          />
          <path d="M438 474q36 1 41 29m-16-21 16-12" strokeWidth="2.5" />
        </g>
      </svg>
    </Computer>
  );
}
