"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const scenes = [
  { photo: "/sonoran.webp", alt: "A graphite sport sedan reflecting the Arizona sunset", label: "Mobile auto detailing" },
  { photo: "/cockpit.webp", alt: "Sunlight on the leather interior of a Porsche", label: "Interior detailing" },
  { photo: "/work/audi.webp", alt: "Lucas polishing the Audi S4 in his detailing bay", label: "Paint correction", post: "https://www.instagram.com/lucent.autodetail/p/DdqIaZ_lAxt/" }
];

export function Showcase() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(true);
  const hero = useRef(null);
  const touch = useRef(null);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const setMotion = () => setPlaying(!motion.matches);
    setMotion();
    motion.addEventListener("change", setMotion);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(hero.current);
    return () => {
      motion.removeEventListener("change", setMotion);
      observer.disconnect();
    };
  }, []);

  function advance(offset) {
    setActive(i => (i + scenes.length + offset) % scenes.length);
  }

  return (
    <section className="panorama" ref={hero} aria-label="Lucent Auto Detail" onTouchStart={e => {
      const { clientX, clientY } = e.touches[0];
      touch.current = [clientX, clientY];
    }} onTouchEnd={e => {
      if (!touch.current) return;
      const { clientX, clientY } = e.changedTouches[0];
      const dx = clientX - touch.current[0];
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(clientY - touch.current[1]) * 2) advance(dx < 0 ? 1 : -1);
      touch.current = null;
    }}>
      <div className="desertPhotos">
        {scenes.map((s, i) => (
          <div key={s.photo} aria-hidden={active !== i} className={active === i ? "lit" : ""}>
            <Image src={s.photo} fill preload={i === 0} unoptimized alt={s.alt} />
          </div>
        ))}
      </div>
      <div className="shell heroBody">
        <div className="heroLead">
          <div className="trackLabel">Phoenix, Arizona</div>
          <h1><span>Mobile Auto</span><span>Detailing<span>.</span></span></h1>
          <p>Luxury-level detailing and ceramic coatings,<br className="wideOnly" /> straight to your driveway.</p>
          <div className="heroActions">
            <Link href="/book" className="sunBtn">Book a detail <ArrowUpRight size={20} /></Link>
            <a className="rimBtn" href="#services">Explore services</a>
          </div>
        </div>
      </div>
      <div className="shell heroBottom">
        {scenes[active].post && (
          <a href={scenes[active].post} className="heroCredit" target="_blank" rel="noreferrer">
            Audi S4 &middot; Paint correction <ArrowUpRight size={15} />
          </a>
        )}
        <a href="#contact" className="towns"><MapPin size={18} /> Paradise Valley <i /> Scottsdale <i /> Phoenix</a>
        <div className="slideTools" aria-label="Image slideshow">
          <button type="button" className="playToggle" aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            title={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
          </button>
          <span aria-label={scenes[active].label}>0{active + 1}</span>
          <div className="slideRail"><i key={active} style={{ animationPlayState: playing && inView ? "running" : "paused" }} onAnimationEnd={() => advance(1)} /></div>
          <span>03</span>
          <button className="roundButton" title="Previous photo" aria-label="Previous photo" onClick={() => advance(-1)}><ArrowLeft /></button>
          <button className="roundButton" title="Next photo" aria-label="Next photo" onClick={() => advance(1)}><ArrowRight /></button>
        </div>
      </div>
    </section>
  );
}
