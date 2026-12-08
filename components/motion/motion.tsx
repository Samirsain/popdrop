"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef, type ComponentProps } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Motion is decoration: server-rendered content is fully visible, and these only animate from small offsets.
const calm = "(prefers-reduced-motion: no-preference)";
const heroSeen = "popdrops-hero-seen";

/** M01–M03: the hero headline, copy and photo settle in once per visit. */
export function HeroMotion({ children, ...props }: ComponentProps<"section">) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    try { if (sessionStorage.getItem(heroSeen)) return; } catch { /* storage blocked: animate anyway */ }
    const remember = () => { try { sessionStorage.setItem(heroSeen, "1"); } catch { /* ignore */ } };
    gsap.matchMedia().add({ wide: `(min-width: 48rem) and ${calm}`, narrow: `(max-width: 47.99rem) and ${calm}` }, (context) => {
      const { wide } = context.conditions as { wide: boolean };
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: remember });
      timeline.from("[data-hero-line] > span", { y: 28, opacity: 0.85, duration: wide ? 0.65 : 0.3, stagger: 0.08 })
        .from("[data-hero-fade]", { y: 12, opacity: 0.85, duration: 0.45, stagger: 0.06, ease: "power2.out" }, 0.15);
      if (wide) timeline.from("[data-hero-photo]", { scale: 1.025, duration: 0.9, ease: "power2.out" }, 0);
    });
  }, { scope });
  return <section ref={scope} {...props}>{children}</section>;
}

/** M05/M06: section headings rise in once; the first four tiles stagger in. */
export function Reveal({ children, ...props }: ComponentProps<"div">) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const root = scope.current;
    if (!root) return;
    gsap.matchMedia().add(`(min-width: 48rem) and ${calm}`, () => {
      for (const element of gsap.utils.toArray<HTMLElement>("[data-reveal]", root)) {
        gsap.from(element, { y: 12, opacity: 0.85, duration: 0.45, ease: "power2.out", scrollTrigger: { trigger: element, start: "top 88%", once: true } });
      }
      const tiles = gsap.utils.toArray<HTMLElement>(".card, .pair, .bento-tile", root).slice(0, 4);
      if (tiles.length) gsap.from(tiles, { y: 10, opacity: 0.85, duration: 0.35, stagger: 0.045, ease: "power2.out", scrollTrigger: { trigger: tiles[0], start: "top 90%", once: true } });
    });
  }, { scope });
  return <div ref={scope} {...props}>{children}</div>;
}

/** M08: an editorial photo drifts ±18px inside its clipped frame while scrolling (wide screens only). */
export function Parallax({ children, ...props }: ComponentProps<"div">) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const frame = scope.current;
    const layer = frame?.firstElementChild;
    if (!frame || !layer) return;
    gsap.matchMedia().add(`(min-width: 64rem) and ${calm}`, () => {
      gsap.fromTo(layer, { y: -18 }, { y: 18, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 0.4 } });
    });
  }, { scope });
  return <div ref={scope} data-parallax {...props}>{children}</div>;
}

/** M09: the POPDROPS bar shrinks from the retail length to its real 70%; the numbers never move. */
export function SavingsBars({ children, ...props }: ComponentProps<"div">) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const root = scope.current;
    if (!root) return;
    gsap.matchMedia().add(calm, () => {
      gsap.from(gsap.utils.toArray<HTMLElement>("[data-bar-grow]", root), { scaleX: 1, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: root, start: "top 85%", once: true } });
    });
  }, { scope });
  return <div ref={scope} {...props}>{children}</div>;
}
