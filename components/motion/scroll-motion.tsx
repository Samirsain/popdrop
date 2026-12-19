"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { usePathname } from "next/navigation";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const calm = "(prefers-reduced-motion: no-preference)";

/**
 * Storefront-wide scroll motion, set up again on each route:
 * display headings rise line by line from a mask, card photos are revealed from the bottom edge, [data-grow] bars fill,
 * the footer wordmark rises once, and buttons lean toward a mouse.
 * Server-rendered content stays readable without it; reduced motion turns all of it off.
 * ponytail: cards that filters swap in on the same route are not re-batched; key on search params if that matters.
 */
export function ScrollMotion() {
  const pathname = usePathname();

  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add(calm, () => {
      for (const heading of gsap.utils.toArray<HTMLElement>(".storefront .display-head")) {
        // SplitText labels the heading from textContent, which runs words joined by <br> together.
        const label = heading.innerText.replace(/\s+/g, " ").trim();
        SplitText.create(heading, {
          type: "lines", mask: "lines", autoSplit: true,
          onSplit: (self) => {
            heading.setAttribute("aria-label", label);
            return gsap.from(self.lines, {
              yPercent: 105, duration: 1.2, stagger: 0.09, ease: "expo.out",
              // Back to plain markup once it has played: no masks left to clip a descender or a focus ring.
              onComplete: () => { self.revert(); heading.removeAttribute("aria-label"); },
              scrollTrigger: { trigger: heading, start: "top 88%", once: true },
            });
          },
        });
      }

      // Cards already on screen stay put, so nothing that has been seen blinks out to come back.
      const below = gsap.utils.toArray<HTMLElement>(".storefront .card .card-photo, .storefront .aisle-pic, .storefront .category-tile").filter((photo) => !ScrollTrigger.isInViewport(photo));
      ScrollTrigger.batch(below, {
        start: "top 94%", once: true,
        onEnter: (batch) => gsap.fromTo(batch, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, stagger: 0.07, ease: "expo.out", clearProps: "clipPath" }),
      });

      for (const bar of gsap.utils.toArray<HTMLElement>("[data-grow]")) {
        gsap.from(bar, { scaleX: 0, transformOrigin: "left", duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: bar.parentElement, start: "top 88%", once: true } });
      }
      gsap.from(".footer-mark span", { yPercent: 100, duration: 1.2, stagger: 0.05, ease: "expo.out", scrollTrigger: { trigger: ".footer-mark", start: "top 97%", once: true } });
    });

    media.add(`(pointer: fine) and ${calm}`, () => {
      const buttons = gsap.utils.toArray<HTMLElement>(".storefront main :is(.button-primary, .button-outline)");
      const cleanups = buttons.map((button) => {
        const x = gsap.quickTo(button, "x", { duration: 0.4, ease: "power3.out" });
        const y = gsap.quickTo(button, "y", { duration: 0.4, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          const box = button.getBoundingClientRect();
          x(((event.clientX - box.left) / box.width - 0.5) * 10);
          y(((event.clientY - box.top) / box.height - 0.5) * 6);
        };
        const leave = () => gsap.to(button, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)", overwrite: true });
        button.addEventListener("pointermove", move);
        button.addEventListener("pointerleave", leave);
        return () => {
          button.removeEventListener("pointermove", move);
          button.removeEventListener("pointerleave", leave);
          gsap.set(button, { clearProps: "transform" });
        };
      });
      return () => cleanups.forEach((cleanup) => cleanup());
    });
  }, { dependencies: [pathname], revertOnUpdate: true });

  return null;
}
