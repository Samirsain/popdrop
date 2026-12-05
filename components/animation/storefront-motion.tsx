"use client";

import { usePathname } from "next/navigation";
import { domAnimation, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import { useAnimate } from "motion/react-mini";
import { useEffect, useRef, type ReactNode } from "react";

export function StorefrontMotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user"><LazyMotion features={domAnimation} strict>{children}</LazyMotion></MotionConfig>;
}

export function PageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const element = scope.current;
    if (reduced || pathname.startsWith("/checkout") || !element) return;
    const entrance = animate(element, { opacity: [.86, 1] }, { duration: .22, ease: "easeOut" });
    return () => {
      entrance.stop();
      element.style.removeProperty("opacity");
    };
  }, [animate, pathname, reduced, scope]);

  return <div ref={scope}>{children}</div>;
}
