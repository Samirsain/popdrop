"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so scrubbed effects stay in step, and the header's hide-on-the-way-down
 * (`data-nav` on <html>, read by editorial.css). Neither runs with reduced motion, which leaves native scrolling.
 * It also keeps every ScrollTrigger measured when the page changes height.
 */
export function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const root = document.documentElement;
      const lenis = new Lenis({
        duration: 1.15, anchors: { offset: -90 }, stopInertiaOnNavigate: true, allowNestedScroll: true,
        // Radix marks the body while a dialog is open: the wheel then belongs to the dialog, not the page.
        prevent: () => document.body.hasAttribute("data-scroll-locked"),
      });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      let last = window.scrollY;
      const nav = () => {
        const y = window.scrollY;
        if (Math.abs(y - last) < 4) return;
        const keep = y < 400 || y < last || document.querySelector(".site-header :focus-visible");
        root.dataset.nav = keep ? "shown" : "hidden";
        last = y;
      };
      window.addEventListener("scroll", nav, { passive: true });
      return () => {
        window.removeEventListener("scroll", nav);
        delete root.dataset.nav;
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    });
    // Anything that changes the page's height (the pinned aisles, a filter, an open accordion, late fonts) moves every trigger.
    let timer = 0;
    const resize = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(true), 200);
    });
    resize.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      resize.disconnect();
      media.revert();
    };
  }, []);
  return null;
}
