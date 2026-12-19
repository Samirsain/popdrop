"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const calm = "(prefers-reduced-motion: no-preference)";
const all = <T extends Element = HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector);

/** The home page's scroll effects, for the markup in sections.tsx. With reduced motion only the step drawing still changes. */
export function HomeMotion() {
  useGSAP(() => {
    const media = gsap.matchMedia();

    // The step in view picks the drawing. This is content, so it runs with reduced motion too (CSS drops the fade there).
    const steps = all(".step");
    const drawings = all(".steps-drawing");
    const label = document.querySelector("[data-step-label]");
    steps.forEach((step, index) => ScrollTrigger.create({
      trigger: step, start: "top 60%", end: "bottom 60%",
      onToggle: ({ isActive }) => {
        if (!isActive) return;
        drawings.forEach((drawing, at) => { drawing.dataset.on = String(at === index); });
        steps.forEach((entry, at) => { entry.dataset.on = String(at === index); });
        if (label) label.textContent = `Step ${index + 1} of ${steps.length}`;
      },
    }));

    media.add(calm, () => {
      gsap.fromTo("[data-word]", { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".statement-text", start: "top 80%", end: "bottom 45%", scrub: true } });
      gsap.fromTo(".steps-bar i", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".steps-list", start: "top 60%", end: "bottom 60%", scrub: true } });
      gsap.fromTo(".promise-fill", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", scrollTrigger: { trigger: ".promise-line", start: "top 80%", end: "bottom 40%", scrub: true } });
      gsap.from(".brand-list li", { x: 60, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: ".brand-list ul", start: "top 85%", once: true } });
      gsap.fromTo(".steps-stage [data-draw]", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.03, scrollTrigger: { trigger: ".steps-stage", start: "top 80%", once: true } });
      const list = document.querySelector<HTMLElement>(".steps-list");
      if (list) list.dataset.dim = "true";
      return () => { if (list) delete list.dataset.dim; };
    });

    // Wide screens: the aisles section grows by the row's overflow and its stage sticks, so the scroll moves the row sideways.
    // Sticky, not a GSAP pin, which would wrap React's own nodes in a spacer.
    media.add(`(min-width: 64rem) and (min-height: 40rem) and (pointer: fine) and ${calm}`, () => {
      const section = document.querySelector<HTMLElement>("[data-aisles]");
      const stage = section?.querySelector<HTMLElement>(".aisles-stage");
      const track = section?.querySelector<HTMLElement>(".aisles-track");
      if (!section || !stage || !track) return;
      section.dataset.pinned = "true";
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const size = () => { section.style.height = `${stage.offsetHeight + distance()}px`; };
      size();
      ScrollTrigger.addEventListener("refreshInit", size);
      const slide = gsap.to(track, { x: () => -distance(), ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true } });
      all(".aisle-pic img").forEach((photo) => gsap.fromTo(photo, { rotate: -5 }, { rotate: 4, ease: "none", scrollTrigger: { trigger: photo, containerAnimation: slide, start: "left right", end: "right left", scrub: true } }));
      // Tabbing to an aisle that is off to the side scrolls the page to where that aisle shows.
      const reveal = (event: FocusEvent) => {
        const panel = (event.target as HTMLElement).closest<HTMLElement>(".aisles-track li");
        if (!panel || !(event.target as HTMLElement).matches(":focus-visible")) return;
        stage.scrollLeft = 0;
        const along = Math.min(distance(), Math.max(0, panel.offsetLeft - (window.innerWidth - panel.offsetWidth) / 2));
        window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + along, behavior: "instant" });
      };
      track.addEventListener("focusin", reveal);
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", size);
        track.removeEventListener("focusin", reveal);
        delete section.dataset.pinned;
        section.style.height = "";
      };
    });
  });
  return null;
}
