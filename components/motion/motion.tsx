"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef, type ComponentProps } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Motion is decoration: server-rendered content is fully visible, and these only animate from small offsets.
const calm = "(prefers-reduced-motion: no-preference)";
const heroSeen = "popdrops-hero-seen";

/** The layered wordmark, campaign cutout and copy arrive in sequence once per visit. */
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
      if (scope.current?.querySelector("[data-hero-mark]")) {
        timeline.from("[data-hero-mark]", { y: wide ? 72 : 36, opacity: 0.45, duration: wide ? 0.9 : 0.5, stagger: 0.1 }, 0)
          .from("[data-hero-accent]", { clipPath: "inset(100% 0 0 0)", duration: wide ? 1 : 0.55 }, 0.06)
          .from("[data-hero-photo]", { y: wide ? 46 : 18, opacity: 0.8, duration: wide ? 0.95 : 0.5 }, 0.15);
      } else if (wide) {
        timeline.from("[data-hero-photo]", { scale: 1.025, duration: 0.9, ease: "power2.out" }, 0);
      }
    });
  }, { scope });
  return <section ref={scope} {...props}>{children}</section>;
}

/** M05/M06: section copy rises in once; the first four looks or gallery tiles stagger in. */
export function Reveal({ children, ...props }: ComponentProps<"div">) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const root = scope.current;
    if (!root) return;
    gsap.matchMedia().add(`(min-width: 48rem) and ${calm}`, () => {
      // Display headings and product cards are animated by ScrollMotion.
      for (const element of gsap.utils.toArray<HTMLElement>("[data-reveal]:not(.display-head)", root)) {
        gsap.from(element, { y: 12, opacity: 0.85, duration: 0.45, ease: "power2.out", scrollTrigger: { trigger: element, start: "top 88%", once: true } });
      }
      const tiles = gsap.utils.toArray<HTMLElement>(".look-card, .category-tiles li", root).slice(0, 4);
      if (tiles.length) gsap.from(tiles, { y: 10, opacity: 0.85, duration: 0.35, stagger: 0.045, ease: "power2.out", scrollTrigger: { trigger: tiles[0], start: "top 90%", once: true } });
    });
  }, { scope });
  return <div ref={scope} {...props}>{children}</div>;
}
