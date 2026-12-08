"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

// Three.js loads only here, only on eligible screens, so no other route ships it.
const PopTagScene = dynamic(() => import("@/components/three/pop-tag-scene"), { ssr: false });

const eligibleQuery = "(min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
let webgl: boolean | undefined;

function eligible() {
  if (!window.matchMedia(eligibleQuery).matches) return false;
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return false;
  if (webgl === undefined) {
    try { webgl = Boolean(document.createElement("canvas").getContext("webgl2")); } catch { webgl = false; }
  }
  return webgl;
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(eligibleQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** S01 on eligible desktops; elsewhere (or if WebGL fails) the poster, when Codex has delivered it. */
export function HeroTag({ poster }: { poster: string | null }) {
  const anchor = useRef<HTMLDivElement>(null);
  const canRender = useSyncExternalStore(subscribe, eligible, () => false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const live = canRender && !failed;

  return (
    <div className="hero-tag" ref={anchor} aria-hidden="true" data-ready={live && ready}>
      {poster && (
        <Image className="hero-tag-poster" src={poster} alt="" width={1024} height={1024}
          sizes="(max-width: 63.99rem) 26vw, 14vw" unoptimized={poster.split("?")[0].endsWith(".svg")} />
      )}
      {live && (
        <div className="hero-tag-canvas">
          <SceneBoundary onError={() => setFailed(true)}>
            <PopTagScene anchor={anchor} onReady={() => setReady(true)} onFailed={() => setFailed(true)} />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
