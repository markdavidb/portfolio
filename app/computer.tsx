"use client";

import { useState, type ReactNode } from "react";

export default function Computer({
  children,
  screens,
}: {
  children: ReactNode;
  screens: ReactNode[];
}) {
  const [index, setIndex] = useState(0);
  const last = index === screens.length;
  const label = last ? "Go back" : index === 0 ? "Click me" : "Next";

  return (
    <div className="illustration" data-active={index > 0}>
      {children}
      {screens.length > 0 && (
        <button
          type="button"
          className="computer-mouse"
          aria-label={
            last
              ? "Go back to the smile"
              : `${label} to change the computer screen`
          }
          onClick={() => setIndex(last ? 0 : index + 1)}
        >
          <span>{label}</span>
          <svg
            viewBox="0 0 64 72"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 68C53 65 65 25 24 11m4 19L21 10l21-5" />
          </svg>
        </button>
      )}
      <div className="computer-screen" aria-live="polite" aria-atomic="true">
        {index > 0 ? screens[index - 1] : null}
      </div>
    </div>
  );
}
