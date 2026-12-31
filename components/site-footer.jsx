import Link from "next/link";
import { ArrowUp, ArrowUpRight, Camera, Mail, Phone } from "lucide-react";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer id="contact" className="lucentFoot">
      <div className="shell">
        <div className="contactStrip">
          <h2>Ready to <em>roll?</em></h2>
          <Link href="/book" className="sunBtn">Book now <ArrowUpRight size={20} /></Link>
        </div>
        <div className="footGrid">
          <div>
            <Logo />
            <p>Mobile service in Paradise Valley,<br />Scottsdale and Phoenix, Arizona.</p>
          </div>
          <div>
            <strong>Lucent</strong>
            <Link href="/#services">Services</Link>
            <Link href="/#work">Our work</Link>
            <Link href="/#about">About Lucas</Link>
          </div>
          <div>
            <strong>Members</strong>
            <Link href="/membership">Plans</Link>
            <Link href="/account">Account</Link>
            <Link href="/portal">Member portal</Link>
          </div>
          <div>
            <strong>Contact Lucas</strong>
            <a href="tel:+14806754589"><Phone size={16} />480-675-4589</a>
            <a href="mailto:lucentdetail1@gmail.com"><Mail size={16} />lucentdetail1@gmail.com</a>
            <a href="https://www.instagram.com/lucent.autodetail/"><Camera size={16} />@lucent.autodetail</a>
          </div>
        </div>
        <div className="footLegal">&copy; {new Date().getFullYear()} Lucent Auto Detail
          <a href="#top">Back to top <ArrowUp size={15} /></a>
        </div>
      </div>
    </footer>
  );
}
