"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { bookableServices } from "../lib/services";

const photos = [
  ["lincoln2", "The clean cabin of a Lincoln Town Car after a full detail"],
  ["lincoln1", "Detailed Lincoln and Lucent’s mobile detailing truck"],
  ["air2", "Light leather interior after a detail"],
  ["audi", "Lucent preparing the paint on an Audi S4 for a ceramic coating"]
];

export function ServiceMenu() {
  const [open, setOpen] = useState(0);
  const [index, setIndex] = useState(0);
  const [photo, alt] = photos[index];

  return (
    <div className="serviceMenu">
      <div className="serviceStill" data-service={bookableServices[index].code}>
        <Image key={index} src={`/work/${photo}.webp`} alt={alt} fill unoptimized />
        <span>0{index + 1} / 04</span>
      </div>
      <div className="serviceList">
        {bookableServices.map((item, i) => (
          <div className="menuItem" key={item.code}>
            <h3>
              <button aria-expanded={open === i} aria-controls={item.code} onClick={() => {
                setOpen(open === i ? -1 : i);
                setIndex(i);
              }}>
                <small>0{i + 1}</small>{item.title}
                {open === i ? <Minus /> : <Plus />}
              </button>
            </h3>
            <div id={item.code} className="serviceBody" inert={open !== i}>
              <div>
                <p>{item.description}</p>
                <Link href={`/book?service=${item.code}`} className="textAction">
                  {item.code === "ceramic_consultation" ? "Book a consultation" : "Book this service"} <ArrowUpRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
