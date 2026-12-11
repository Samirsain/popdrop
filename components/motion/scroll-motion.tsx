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
 * display headings rise line by line from a mask, product cards rise in batches,
 * [data-parallax] elements drift with the scroll, and primary buttons lean toward a mouse.
 * Server-rendered content stays readable without it; reduced motion turns all of it off.
 * ponytail: cards that filters swap in on the same route are not re-batched; key on search params if that matters.
 */
export function ScrollMotion() {
  const pathname = usePathname();

  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add(calm, () => {
      for (const heading of gsap.utils.toArray<HTMLElement>(".storefront .display-head, .home-campaign h2")) {
        // SplitText labels the heading from textContent, which runs words joined by <br> together.
        const label = heading.innerText.replace(/\s+/g, " ").trim();
        SplitText.create(heading, {
          type: "lines", mask: "lines", autoSplit: true,
          onSplit: (self) => {
            heading.setAttribute("aria-label", label);
            return gsap.from(self.lines, {
              yPercent: 105, duration: 0.9, stagger: 0.09, ease: "expo.out",
              scrollTrigger: { trigger: heading, start: "top 88%", once: true },
            });
          },
        });
      }

      ScrollTrigger.batch(".storefront .card-grid > *, .storefront .arrival-grid > *", {
        start: "top 92%", once: true,
        onEnter: (batch) => gsap.from(batch, { y: 28, opacity: 0.3, duration: 0.7, stagger: 0.07, ease: "power3.out", overwrite: true }),
      });
    });

    media.add(`(min-width: 64rem) and ${calm}`, () => {
      for (const element of gsap.utils.toArray<HTMLElement>("[data-parallax]")) {
        // yPercent, so it stacks with the y offsets the entrance timelines use.
        gsap.to(element, {
          yPercent: Number(element.dataset.parallax) || -8, ease: "none",
          scrollTrigger: { trigger: element.closest("section") ?? element, start: "top bottom", end: "bottom top", scrub: 0.6 },
        });
      }
    });

    media.add(`(pointer: fine) and ${calm}`, () => {
      const buttons = gsap.utils.toArray<HTMLElement>(".storefront main .button-primary");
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
