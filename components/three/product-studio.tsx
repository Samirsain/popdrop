"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, RotateCcw, RotateCw, X } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import "./product-studio.css";

const CloudRunnerCanvas = dynamic(() => import("./cloud-runner-canvas").then((module) => module.CloudRunnerCanvas), { ssr: false });
const studioMedia = "(min-width: 960px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function watchStudio(change: () => void) {
  const media = window.matchMedia(studioMedia);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

function desktopSupportsStudio() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return window.matchMedia(studioMedia).matches && (device.deviceMemory ?? 8) >= 4
    && (device.hardwareConcurrency || 8) >= 4 && !device.connection?.saveData;
}

export function ProductStudio() {
  const capable = useSyncExternalStore(watchStudio, desktopSupportsStudio, () => false);
  return (
    <div className="featured-image product-studio">
      <div className="featured-image-frame" data-featured-image>
        <Image src="/home/cloud-runner-feature.webp" alt="Cloud Runner sneaker suspended above a graphite studio plinth"
          fill sizes="(max-width: 820px) 94vw, (max-width: 1440px) 49vw, 690px" />
      </div>
      {capable && <InteractiveStudio />}
    </div>
  );
}

function InteractiveStudio() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [tilt, setTilt] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "unavailable">("idle");
  const active = open && status !== "unavailable";
  const ready = active && status === "ready";

  function toggle() {
    setOpen(!active);
    setTilt(0);
    setStatus(active ? "idle" : "loading");
  }

  return (
    <>
      <div id={id} className="studio-canvas" data-ready={ready} aria-hidden="true">
        {active && <CloudRunnerCanvas tilt={tilt} onReady={() => setStatus("ready")} onUnavailable={() => setStatus("unavailable")} />}
      </div>
      <div className="studio-controls">
        <button type="button" className="studio-button" onClick={toggle} aria-controls={id} aria-expanded={active}>
          {active ? <><X size={17} aria-hidden="true" /> Back to photo</> : <><Box size={18} aria-hidden="true" /> Explore 3D stage</>}
        </button>
        {ready && <div className="studio-tilt" role="group" aria-label="Adjust stage angle">
          <button type="button" className="studio-button" aria-label="Tilt left" disabled={tilt <= -.36} onClick={() => setTilt((angle) => Math.max(-.36, angle - .12))}><RotateCcw size={18} aria-hidden="true" /></button>
          <button type="button" className="studio-button" aria-label="Tilt right" disabled={tilt >= .36} onClick={() => setTilt((angle) => Math.min(.36, angle + .12))}><RotateCw size={18} aria-hidden="true" /></button>
        </div>}
      </div>
      <p className="sr-only" role="status">{status === "loading" ? "Opening the interactive stage."
        : ready ? "Interactive stage ready. Move the pointer or use the tilt controls."
          : status === "unavailable" ? "The interactive stage is unavailable on this device. The product photo is visible." : ""}</p>
    </>
  );
}
