"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Expand, X } from "lucide-react";

const profile = "https://www.instagram.com/lucent.autodetail/";
const projects = [
  ["audi", "Audi S4", "Paint correction & ceramic coating", "p/DdqIaZ_lAxt", "ceramic_consultation", "Lucas polishing a gray Audi S4"],
  ["foam", "Lucid Air", "Foam wash", "reel/DhRd1q5TPyU", "exterior_reset", "Foam wash on a Lucid Air in a driveway"],
  ["porsche", "Porsche", "Interior detailing", "reel/DHW-1CRycHc", "interior_focus", "Detailing the controls of a Porsche"],
  ["lincoln1", "Lincoln Town Car", "Full detail", "p/DhOVWFZmDrc", "full_detail", "Lincoln Town Car after a full detail with Lucent’s service truck"],
  ["cargo", "Cargo area", "Carpet finishing", "p/DgGvj3UiSI3", "interior_focus", "Fresh stripes in the cargo carpet"],
  ["wash", "BMW", "Exterior detailing", "reel/DhRctuUz9om", "exterior_reset", "Rinsing the front of a gray BMW"],
  ["amg", "Mercedes-AMG", "Mat cleaning", "p/DhOU61NGIRj", "interior_focus", "Lucent’s striped finish on an AMG mat"],
  ["air2", "Lucid Air", "Leather & upholstery", "p/DhRdw1dGBy-", "interior_focus", "Clean light leather rear seats"],
  ["lincoln2", "Lincoln Town Car", "Interior detailing", "p/DhOVWFZmDrc", "interior_focus", "Wood trim and steering wheel of the Lincoln Town Car"]
];

export function ProjectGallery() {
  const reel = useRef(null);
  const modal = useRef(null);
  const swipe = useRef(null);
  const [current, setCurrent] = useState(0);
  const [position, setPosition] = useState("start");
  const [file, car, detail, post, service, alt] = projects[current];

  function step(direction) {
    const track = reel.current;
    track.scrollBy({ left: direction * (track.children[1].offsetLeft - track.children[0].offsetLeft) });
  }

  function shift(offset) {
    setCurrent(i => (i + projects.length + offset) % projects.length);
  }

  return (
    <section id="work" className="galleryBand featureBand">
      <div className="shell">
        <div className="featureHead">
          <div>
            <a className="socialLink" href={profile} target="_blank" rel="noreferrer"><Camera size={17} /> @lucent.autodetail <ArrowUpRight size={16} /></a>
            <h2>Our work<em>.</em></h2>
          </div>
          <div className="galleryArrows">
            <button className="roundButton" title="Previous projects" aria-label="Previous projects" disabled={position === "start"} onClick={() => step(-1)}><ArrowLeft /></button>
            <button className="roundButton" title="More projects" aria-label="More projects" disabled={position === "end"} onClick={() => step(1)}><ArrowRight /></button>
          </div>
        </div>
        <div className="workReel" ref={reel} onScroll={e => {
          const { scrollWidth, scrollLeft, clientWidth } = e.currentTarget;
          setPosition(scrollLeft < 2 ? "start" : scrollLeft + clientWidth >= scrollWidth - 2 ? "end" : "middle");
        }}>
          {projects.map(([photo, name, job,,, caption], i) => (
            <button key={photo} className="project" aria-label={`View ${name}: ${job}`} onClick={() => {
              setCurrent(i);
              modal.current.showModal();
            }}>
              <span><Image src={`/work/${photo}.webp`} alt={caption} fill unoptimized /><Expand size={20} /></span>
              <strong>{name}</strong>
              <small>{job}</small>
            </button>
          ))}
        </div>
      </div>
      <dialog className="photoViewer" aria-label="Lucent project" ref={modal}
        onKeyDown={e => {
          if (e.key === "ArrowLeft") shift(-1);
          if (e.key === "ArrowRight") shift(1);
        }}
        onClick={e => { if (e.target === modal.current) modal.current.close(); }}>
        <div className="viewerInside">
          <button className="roundButton exitViewer" aria-label="Close photo" title="Close" onClick={() => modal.current.close()}><X /></button>
          <div key={file} className="photoStage"
            onTouchStart={e => { swipe.current = e.touches[0]; }}
            onTouchEnd={e => {
              if (!swipe.current) return;
              const dx = e.changedTouches[0].clientX - swipe.current.clientX;
              const dy = e.changedTouches[0].clientY - swipe.current.clientY;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 2) shift(dx < 0 ? 1 : -1);
              swipe.current = null;
            }}>
            <Image src={`/work/${file}.webp`} alt={alt} fill unoptimized />
          </div>
          <div className="viewerInfo">
            <div className="galleryArrows">
              <button className="roundButton" title="Previous image" aria-label="Previous image" onClick={() => shift(-1)}><ArrowLeft /></button>
              {current + 1} / {projects.length}
              <button className="roundButton" title="Next image" aria-label="Next image" onClick={() => shift(1)}><ArrowRight /></button>
            </div>
            <div aria-live="polite"><h3>{car}</h3><p>{detail}</p></div>
            <a href={`${profile}${post}/`} className="socialLink" target="_blank" rel="noreferrer">View on Instagram <ArrowUpRight size={16} /></a>
            <Link href={`/book?service=${service}`} className="sunBtn" onClick={() => modal.current.close()}>Book this service <ArrowUpRight size={18} /></Link>
          </div>
        </div>
      </dialog>
    </section>
  );
}
