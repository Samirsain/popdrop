"use client";

import Script from "next/script";
import { useCallback } from "react";
import { RunwaySection } from "./runway-hero";
import { useStore, type BagItem } from "./store-context";

export function RunwayHero() {
  const { addMany, market } = useStore();
  const sectionRef = useCallback((section: HTMLElement | null) => {
    if (!section) return;
    function addRunwayItems(event: Event) {
      const detail = (event as CustomEvent<{ items: BagItem[]; added: boolean }>).detail;
      detail.added = addMany(detail.items);
    }
    section.addEventListener("popdrops:runway-add", addRunwayItems);
    return () => section.removeEventListener("popdrops:runway-add", addRunwayItems);
  }, [addMany]);

  return (
    <>
      <RunwaySection market={market} sectionRef={sectionRef} />
      <Script src="/runway.js" strategy="afterInteractive" />
    </>
  );
}
