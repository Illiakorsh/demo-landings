import Link from "next/link";
import { SITE } from "@/lib/site";

export function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#ffb547" />
      <path d="M6 15.5 10 11l3 3 5-6" fill="none" stroke="#1a1204" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <nav className="nav" aria-label="Main">
        <Link className="brand" href="/">
          <Logo />
          {SITE.name}
        </Link>
        <ul>
          <li><Link href="/#product">Product</Link></li>
          <li><Link href="/#how">How it works</Link></li>
          <li><Link href="/#pricing">Pricing</Link></li>
          <li><Link href="/#faq">FAQ</Link></li>
        </ul>
        <div className="nav-end">
          <Link className="btn btn-primary btn-sm" href="/#demo">
            Book a demo
          </Link>
        </div>
      </nav>
    </header>
  );
}
