"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The orange strip under the hero: one loop of store facts that runs faster while the page scrolls. */
export function Ticker({ facts }: { facts: string[] }) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const loop = gsap.to(".ticker-row", { xPercent: -50, duration: 36, ease: "none", repeat: -1 });
      ScrollTrigger.create({
        trigger: scope.current, start: "top bottom", end: "bottom top",
        onToggle: ({ isActive }) => { loop.paused(!isActive); },
        onUpdate: (self) => {
          gsap.timeline({ overwrite: true })
            .to(loop, { timeScale: 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5), duration: 0.25, overwrite: true })
            .to(loop, { timeScale: 1, duration: 1.2 });
        },
      });
    });
  }, { scope });
  return (
    <div ref={scope} className="ticker" aria-hidden="true">
      {/* Two halves of two copies each, so one half is always wider than the screen. */}
      <p className="ticker-row">{[0, 1, 2, 3].flatMap((copy) => facts.map((fact) => <span key={`${copy}-${fact}`}>{fact}</span>))}</p>
    </div>
  );
}
