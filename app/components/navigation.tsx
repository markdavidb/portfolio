"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/about#projects", label: "Projects" },
];

export default function Navigation() {
  const pathname = usePathname();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, [pathname]);

  const inProjects = pathname === "/about" && hash === "#projects";
  const current = inProjects ? "/about#projects" : pathname;
  const currentType = inProjects ? "location" : "page";

  return (
    <nav aria-label="Main">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          onNavigate={() => setHash(new URL(href, window.location.href).hash)}
          aria-current={current === href ? currentType : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
