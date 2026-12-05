"use client";

import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { products, productImage } from "@/lib/catalog";
import "./parcel-preview.css";

type ConfettiModule = typeof import("canvas-confetti");
type Confetti = ReturnType<ConfettiModule["create"]>;
type PackingItem = { label: string; qty: number };
const viewedPreviews = new Set<string>();
const motionQuery = "(prefers-reduced-motion: reduce)";

function packingPhotos(items: PackingItem[]) {
  const photos = items.flatMap(({ label, qty }) => {
    const [name, colour] = label.split(" · ");
    const product = products.find((entry) => entry.name === name);
    if (!product) return [];
    const photo = product.colourways?.find((option) => option.label === colour)?.image ?? productImage(product.slug);
    if (!photo.startsWith("/")) return [];
    const file = photo.slice(photo.lastIndexOf("/") + 1).replace(/\.webp$/, ".png");
    return [{ source: `/checkout/packing/${file}`, qty, cutout: file === "cloud-runner.png" || file === "signal-headphones.png" }];
  });

  if (photos.length === 1 && photos[0].qty > 1) return [photos[0], photos[0]];
  return photos.slice(0, 3);
}

function previouslyViewed(orderId: string) {
  try {
    return viewedPreviews.has(orderId) || sessionStorage.getItem(`popdrops-delivery:${orderId}`) === "seen";
  } catch {
    return viewedPreviews.has(orderId);
  }
}

function rememberPreview(orderId: string) {
  viewedPreviews.add(orderId);
  try {
    sessionStorage.setItem(`popdrops-delivery:${orderId}`, "seen");
  } catch {
    // The current browser session can still use the in-memory record.
  }
}

export function ParcelPreview({ orderId, items }: { orderId: string; items: PackingItem[] }) {
  const [replay, setReplay] = useState(0);
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cannonRef = useRef<Confetti | null>(null);
  const confettiModule = useRef<Promise<ConfettiModule | null> | null>(null);
  const photos = packingPhotos(items);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const stage = scene;
    const preference = window.matchMedia(motionQuery);
    if (preference.matches || (replay === 0 && previouslyViewed(orderId))) {
      stage.dataset.phase = "still";
      if (preference.matches) rememberPreview(orderId);
      return;
    }
    stage.dataset.phase = "preflight";

    let active = true;
    let viewport: IntersectionObserver | undefined;
    let deadline: number | undefined;

    function settle() {
      active = false;
      viewport?.disconnect();
      window.clearTimeout(deadline);
      cannonRef.current?.reset();
      stage.dataset.phase = "still";
    }

    function play() {
      if (!active || preference.matches) return;
      viewport?.disconnect();
      rememberPreview(orderId);
      confettiModule.current ??= import("canvas-confetti").then((module) => module.default).catch(() => null);
      stage.dataset.phase = "playing";
    }

    const assets = Promise.allSettled(Array.from(stage.querySelectorAll("img"), (image) => image.decode?.()));
    const waitLimit = new Promise<void>((resolve) => { deadline = window.setTimeout(resolve, 1600); });
    void Promise.race([assets, waitLimit]).then(() => {
      if (!active) return;
      window.clearTimeout(deadline);
      if (!("IntersectionObserver" in window)) {
        play();
        return;
      }
      viewport = new IntersectionObserver(([entry]) => { if (entry.intersectionRatio >= .22) play(); }, { threshold: .22 });
      viewport.observe(stage);
    });

    function handlePreference(event: MediaQueryListEvent) {
      if (event.matches) settle();
    }
    preference.addEventListener("change", handlePreference);

    return () => {
      settle();
      cannonRef.current = null;
      preference.removeEventListener("change", handlePreference);
    };
  }, [orderId, replay]);

  async function celebrateArrival() {
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    const engine = await confettiModule.current;
    if (!engine || !canvas || canvasRef.current !== canvas || scene?.dataset.phase !== "playing"
      || window.matchMedia(motionQuery).matches || !canvas.clientWidth || !canvas.clientHeight) return;

    try {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      const cannon = cannonRef.current ?? engine.create(canvas, { disableForReducedMotion: true });
      cannonRef.current = cannon;
      void cannon({
        particleCount: 24,
        angle: 99,
        spread: 68,
        startVelocity: 17,
        ticks: 35,
        scalar: .65,
        origin: { x: .565, y: .75 },
        colors: ["#C5F568", "#EFEEE6", "#747B60"],
      });
    } catch {
      // The confirmation and final scene still work without a canvas context.
    }
  }

  return (
    <figure className="parcel-preview">
      <div className="parcel-scene" key={replay} ref={sceneRef} data-phase="preflight" aria-hidden="true">
        <div className="parcel-station">
          <Image src="/checkout/popdrops-station.webp" fill alt="" sizes="(max-width: 880px) 91vw, 650px" loading="eager" />
          <span className="parcel-station-brand" />
        </div>
        <div className="parcel-route">
          <svg viewBox="0 0 600 400" fill="none" preserveAspectRatio="none">
            <path d="M186 339 C212 339 223 297 269 297 C304 297 316 321 336 347" strokeDasharray="2 7" strokeLinecap="round" />
            <path className="parcel-route-progress" d="M186 339 C212 339 223 297 269 297 C304 297 316 321 336 347" pathLength="1" strokeLinecap="round" />
            <circle cx="336" cy="347" r="6" />
          </svg>
        </div>
        <div className="parcel-doorstep">
          <Image src="/checkout/popdrops-doorstep-full.webp" fill alt="" sizes="(max-width: 880px) 91vw, 660px" loading="eager" fetchPriority="high" />
        </div>

        <div className="parcel-carry">
          <div className="parcel-shadow" />
          <div className="parcel-rig">
            <div className="parcel-face parcel-back" />
            <div className="parcel-face parcel-left" />
            <div className="parcel-face parcel-bottom" />
            <div className="parcel-items">
              {photos.map(({ source, cutout }, index) => (
                <div className="parcel-item" data-cutout={cutout} key={`${source}-${index}`} style={{ "--drop-delay": `${index * .155 + .04}s` } as CSSProperties}>
                  <Image src={source} width={140} height={140} loading="eager" unoptimized alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
                </div>
              ))}
            </div>
            <div className="parcel-face parcel-right" />
            <div className="parcel-face parcel-front">
              <span className="parcel-front-tape" />
              <span className="parcel-box-brand" />
              <span className="parcel-label" />
            </div>
            <div className="parcel-lid">
              <div className="parcel-flap parcel-flap-back" />
              <div className="parcel-flap parcel-flap-left" />
              <div className="parcel-flap parcel-flap-right" />
              <div className="parcel-flap parcel-flap-front" />
              <div className="parcel-tape" />
            </div>
          </div>
        </div>
        <canvas ref={canvasRef} className="parcel-confetti" onAnimationEnd={(event) => {
          if (event.animationName === "parcel-delight") void celebrateArrival();
        }} />
      </div>
      <figcaption className="parcel-caption">
        <div><span>Delivery preview</span><strong>From POPDROPS to your doorstep.</strong></div>
        <button type="button" className="parcel-replay" onClick={() => setReplay((count) => count + 1)}>
          <RotateCcw size={15} aria-hidden="true" /> Replay
        </button>
      </figcaption>
    </figure>
  );
}
