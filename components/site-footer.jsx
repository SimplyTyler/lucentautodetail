import Link from "next/link";
import { ArrowUpRight, Camera, Mail, Phone } from "lucide-react";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="lucentFoot" id="contact">
      <div className="chromeShell">
        <div className="footGrid">
          <div>
            <Logo />
            <p>Paradise Valley, Scottsdale<br />and Phoenix, Arizona</p>
          </div>
          <div>
            <strong>Explore</strong>
            <Link href="/#services">Services</Link>
            <Link href="/#about">About Lucent</Link>
            <Link href="/book">Book now <ArrowUpRight size={15} /></Link>
          </div>
          <div>
            <strong>Memberships</strong>
            <Link href="/membership">Build a plan</Link>
            <Link href="/account">Account</Link>
            <Link href="/portal">Member portal</Link>
          </div>
          <div>
            <strong>Contact Lucas</strong>
            <a href="tel:+14806754589"><Phone size={16} />480-675-4589</a>
            <a href="mailto:lucentdetail1@gmail.com"><Mail size={16} />lucentdetail1@gmail.com</a>
            <a href="https://www.instagram.com/lucent.autodetail/"><Camera size={16} />lucent.autodetail</a>
          </div>
        </div>
        <div className="footLegal">&copy; {new Date().getFullYear()} Lucent Auto Detail</div>
      </div>
    </footer>
  );
}
