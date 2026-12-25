"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/about#projects", label: "Projects" },
];

function subscribeToHash(onChange: () => void) {
  // Next.js can update the fragment with pushState, which skips hashchange.
  if ("navigation" in window && window.navigation instanceof EventTarget) {
    const navigation = window.navigation;
    navigation.addEventListener("currententrychange", onChange);
    return () => navigation.removeEventListener("currententrychange", onChange);
  }

  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

export default function Navigation() {
  const pathname = usePathname();
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => "",
  );
  const inProjects = pathname === "/about" && hash === "#projects";
  const current = inProjects ? "/about#projects" : pathname;
  const currentType = inProjects ? "location" : "page";

  return (
    <nav aria-label="Main">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={current === href ? currentType : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
