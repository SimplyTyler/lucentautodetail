"use client";

import Link from "next/link";
import { ArrowUpRight, Menu, UserRound, X } from "lucide-react";
import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";

const links = [
  ["Home", "/"],
  ["Services", "/#services"],
  ["Memberships", "/#memberships"],
  ["About", "/#about"],
  ["Contact", "/#contact"]
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const path = usePathname();
  const account = <Link className="signInLink" href="/account"><UserRound size={18} /> Account</Link>;

  return (
    <header className="masthead" onKeyDown={e => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggle.current.focus();
      }
    }}>
      <div className="chromeShell mastRow" onClick={e => { if (e.target.closest("a")) setOpen(false); }}>
        <Logo />
        <nav id="mainMenu" className={open ? "menuShown" : ""} aria-label="Main navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href} aria-current={path === href || (path === "/membership" && label === "Memberships") ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {account}
        </nav>
        <div className="mastActions">
          {account}
          <Link className="silverBtn" href="/book">Book now <ArrowUpRight size={17} /></Link>
          <button type="button" className="menuToggle" ref={toggle} aria-expanded={open} aria-controls="mainMenu"
            aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
