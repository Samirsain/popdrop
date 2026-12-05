"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export function CampaignMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const featured = document.querySelector<HTMLElement>("[data-featured-image]");
      if (!featured) return;

      gsap.from(featured, {
        yPercent: 2.5,
        scale: 1.065,
        duration: .9,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: featured, start: "top 83%", once: true },
      });
    });

    media.add("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const scroll = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        prevent: (node) => Boolean(node.closest(".rw, [role=dialog], dialog")),
      });
      const stop = scroll.on("scroll", () => ScrollTrigger.update());
      return () => {
        stop();
        scroll.destroy();
      };
    });

    return () => media.revert();
  }, []);
  return null;
}
