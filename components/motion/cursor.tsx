"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

/** The orange dot that trails a mouse and grows over anything with data-cursor, showing its word. The real cursor stays. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const cursor = dot.current;
      if (!cursor) return;
      const word = cursor.firstElementChild as HTMLElement;
      const x = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3" });
      const y = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3" });
      const move = (event: PointerEvent) => {
        // It starts where the mouse is instead of flying in from the corner.
        if (!cursor.dataset.on) { x(event.clientX, event.clientX); y(event.clientY, event.clientY); cursor.dataset.on = "true"; }
        x(event.clientX);
        y(event.clientY);
        const target = (event.target as Element).closest<HTMLElement>("[data-cursor]");
        cursor.dataset.big = String(Boolean(target));
        if (target) word.textContent = target.dataset.cursor ?? "";
      };
      const leave = () => { delete cursor.dataset.on; };
      // Scrolling moves the card away from a still mouse.
      const scroll = () => { cursor.dataset.big = "false"; };
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("scroll", scroll);
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
        leave();
      };
    });
    return () => media.revert();
  }, []);
  return <div ref={dot} className="cursor" aria-hidden="true"><span /></div>;
}
