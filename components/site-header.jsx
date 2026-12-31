"use client";

import Link from "next/link";
import { ArrowUpRight, Menu, Phone, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";

const links = [
  ["Services", "/#services"],
  ["Our work", "/#work"],
  ["Memberships", "/membership"],
  ["About", "/#about"],
  ["Contact", "/#contact"]
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const header = useRef(null);
  const path = usePathname();

  useEffect(() => {
    function scroll() {
      header.current?.classList.toggle("mastScrolled", window.scrollY > 40);
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);

  return (
    <header ref={header} className={`masthead${open ? " mastOpen" : ""}`} onKeyDown={e => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggle.current.focus();
      }
    }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="shell mastRow" onClick={e => { if (e.target.closest("a")) setOpen(false); }}>
        <Logo />
        <div className="mastActions">
          <Link href="/account" className="accountJump" title="My account" aria-label="My account"><UserRound size={20} /></Link>
          <Link className="sunBtn" href="/book">Book now <ArrowUpRight size={18} /></Link>
          <button type="button" className="menuToggle" ref={toggle} aria-expanded={open} aria-controls="mainMenu"
            aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="mainMenu" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
          ))}
          <Link className="smallOnly" href="/account"><UserRound size={18} /> My account</Link>
          <a className="smallOnly" href="tel:+14806754589"><Phone size={18} /> 480-675-4589</a>
        </nav>
      </div>
    </header>
  );
}
