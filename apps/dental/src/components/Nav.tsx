"use client";

import Link from "next/link";
import { useState } from "react";

const LINKS = [
  { href: "/#services", label: "Services" },
  { href: "/#prices", label: "Prices" },
  { href: "/#approach", label: "Our approach" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="nav" data-open={open ? "" : undefined}>
      <ul className="nav-links nav-start">
        {LINKS.slice(0, 3).map((l) => (
          <li key={l.href}>
            <Link href={l.href}>{l.label}</Link>
          </li>
        ))}
      </ul>
      <Link className="brand" href="/" onClick={close}>
        <span className="brand-name">Hollowmere</span>
        <span className="brand-sub">Dental Studio, Port Ellery</span>
      </Link>
      <div className="nav-end">
        <ul className="nav-links">
          {LINKS.slice(3).map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <Link className="btn btn-primary btn-sm nav-book" href="/#book" onClick={close}>
          Book a visit
        </Link>
        <button className="menu-btn" type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          Menu
        </button>
      </div>
      <ul className="mobile-menu" id="mobile-menu" hidden={!open}>
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} onClick={close}>
              {l.label}
            </Link>
          </li>
        ))}
        <li className="menu-book">
          <Link href="/#book" onClick={close}>
            Book a visit
          </Link>
        </li>
      </ul>
    </header>
  );
}
