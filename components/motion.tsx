"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

export function StoreMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const stage = document.querySelector<HTMLElement>("[data-drop-stage]");
    const plate = stage?.querySelector<HTMLElement>("[data-stage-plate]");
    const runner = stage?.querySelector<HTMLElement>("[data-stage-runner]");
    const shadow = stage?.querySelector<HTMLElement>("[data-stage-shadow]");

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const compact = window.matchMedia("(max-width: 820px)").matches;
      const heroLines = document.querySelectorAll("[data-hero-line]");
      const heroDetails = document.querySelectorAll("[data-hero-detail]");
      const stageEntry = document.querySelectorAll("[data-stage-entry]");
      if (heroLines.length || heroDetails.length || stageEntry.length) {
        const arrival = gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform,opacity" } });
        if (heroLines.length) arrival.from(heroLines, { yPercent: 64, opacity: 0.15, duration: 0.58, stagger: 0.08 }, 0);
        if (heroDetails.length) arrival.from(heroDetails, { y: 9, opacity: 0.55, duration: 0.4, stagger: 0.065 }, 0.25);
        if (stageEntry.length) arrival.from(stageEntry, { xPercent: -2.5, yPercent: compact ? 6 : 10, z: compact ? 0 : -75, rotation: -5, duration: 0.83 }, 0.08);
        if (shadow) arrival.from(shadow, { opacity: 0.28, duration: 0.67, clearProps: "opacity" }, 0.14);
      }

      const featured = document.querySelector<HTMLElement>("[data-featured-image]");
      if (featured) {
        gsap.from(featured, {
          yPercent: 2.5,
          scale: 1.065,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: featured, start: "top 83%", once: true },
        });
      }
    });

    media.add("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      if (!stage || !plate || !runner || !shadow) return;
      const planes = [
        { element: plate, distance: -8 },
        { element: shadow, distance: 6 },
        { element: runner, distance: 24 },
      ].map(({ element, distance }) => ({
        distance,
        moveX: gsap.quickTo(element, "x", { duration: 0.48, ease: "power3.out" }),
        moveY: gsap.quickTo(element, "y", { duration: 0.48, ease: "power3.out" }),
      }));

      function move(horizontal: number, vertical: number) {
        for (const { distance, moveX, moveY } of planes) {
          moveX(horizontal * distance);
          moveY(vertical * distance * 0.75);
        }
      }

      function onMove(event: PointerEvent) {
        if (event.pointerType === "touch") return;
        const { left, top, width, height } = (event.currentTarget as HTMLElement).getBoundingClientRect();
        move((event.clientX - left) / width - 0.5, (event.clientY - top) / height - 0.5);
      }
      function reset() { move(0, 0); }
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", reset);
      stage.addEventListener("pointercancel", reset);
      return () => {
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerleave", reset);
        stage.removeEventListener("pointercancel", reset);
      };
    });

    return () => media.revert();
  }, []);
  return null;
}
