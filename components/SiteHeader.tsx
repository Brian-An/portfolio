"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/projects", label: "Projects" },
  { href: "/lab", label: "Lab" },
  { href: "/photography", label: "Photos" },
  { href: "/writing", label: "Writing" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      {pathname === "/" ? <h1 className="site-name">Brian An</h1> : <Link href="/" className="site-name inline-link">Brian An</Link>}
      <nav aria-label="Main">
        <ul className="site-nav">
          {NAV.map(({ href, label }) => (
            <li key={href}><Link href={href} className="inline-link" aria-current={pathname === href ? "page" : undefined}>{label}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
