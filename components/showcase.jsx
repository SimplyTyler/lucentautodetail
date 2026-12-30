"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { useRef, useState } from "react";
import { services } from "../lib/services";
import { SiteHeader } from "./site-header";

export function Showcase() {
  const [slide, setSlide] = useState(0);
  const start = useRef(null);
  function change(delta) {
    setSlide(i => (i + delta + services.length) % services.length);
  }

  return (
    <section className="showcase" aria-label="Lucent Auto Detail" onTouchStart={e => {
      const { clientX, clientY } = e.touches[0];
      start.current = [clientX, clientY];
    }} onTouchEnd={e => {
      if (!start.current) return;
      const { clientX, clientY } = e.changedTouches[0];
      const dx = clientX - start.current[0];
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(clientY - start.current[1]) * 2) change(dx < 0 ? 1 : -1);
      start.current = null;
    }}>
      <SiteHeader />
      <div className="showPhotos">
        {services.map((s, i) => (
          <Image key={s.code} className={slide === i ? "showCurrent" : ""} src={s.photo} alt={s.alt}
            aria-hidden={slide !== i} fill preload={i === 0} unoptimized />
        ))}
      </div>
      <div className="chromeShell showMain">
        <div className="showText">
          <div className="serviceRegion"><MapPin size={16} />Paradise Valley <i /> Scottsdale <i /> Phoenix</div>
          <h1>Mobile Auto<br /><span className="polished">Detailing</span></h1>
          <p>Luxury-level care, straight to your driveway.</p>
          <div className="showActions">
            <Link href="/book" className="silverBtn"><CalendarDays size={19} />Book a detail</Link>
            <a href="#services" className="clearBtn">Explore services <ArrowDown size={17} /></a>
          </div>
        </div>
      </div>
      <div className="chromeShell showControls">
        <div className="photoIndex">
          <span>0{slide + 1}</span>
          {services.map((s,i) => <button key={s.code} type="button" aria-label={s.title} aria-pressed={slide === i} onClick={() => setSlide(i)} />)}
          <span>0{services.length}</span>
        </div>
        <div className="photoNav">
          <span aria-live="polite" aria-atomic="true"><span key={slide}>{services[slide].title}</span></span>
          <button aria-label="Previous photo" title="Previous photo" onClick={() => change(-1)}><ArrowLeft size={20} /></button>
          <button aria-label="Next photo" title="Next photo" onClick={() => change(1)}><ArrowRight size={20} /></button>
        </div>
      </div>
    </section>
  );
}
