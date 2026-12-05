"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Shuffle, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { shuffle, wallTiles, type Tile } from "../lib/atelier";
import { productHref, productImage, productPhotos, type Product } from "../lib/catalog";
import { formatPrice, localPrice } from "../lib/markets";
import { Price } from "./product-card";
import { maxBagQuantity } from "@/lib/bag";
import { useStore } from "./store-context";
import "./shoe-atelier.css";

const densities = [4, 6, 8] as const;
const pageSize = 12;
const soundKey = "popdrops-atelier-sound";
const soundEvent = "popdrops-atelier-sound-change";
let soundFallback = false;

function readSound() {
  try { return localStorage.getItem(soundKey) === "on"; }
  catch { return soundFallback; }
}

function subscribeToSound(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(soundEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(soundEvent, onChange);
  };
}

function AtelierQuickView({ tile, onNavigate }: { tile: Tile; onNavigate: () => void }) {
  const { product } = tile;
  const images = productPhotos(product);
  const [photo, setPhoto] = useState(tile.image);
  const colour = product.colourways?.[photo];
  const [size, setSize] = useState("");
  const [feedback, setFeedback] = useState("");
  const { add } = useStore();

  return (
    <>
      <Dialog.Close className="atelier-back"><ArrowLeft size={16} aria-hidden="true" /> Back</Dialog.Close>

      <div className="atelier-preview">
        <Image src={images[photo]} alt={colour ? `${product.alt} in ${colour.label}` : product.alt} width={1200} height={1200} sizes="(max-width: 580px) 92vw, 480px" />
      </div>
      <div className="atelier-thumbs" role="group" aria-label="Product photos">
        {images.map((src, index) => (
          <button type="button" key={src} aria-label={product.colourways?.[index]?.label ?? `View photo ${index + 1}`} aria-pressed={index === photo} onClick={() => { setPhoto(index); setFeedback(""); }}>
            <Image src={src} alt="" width={96} height={72} sizes="100px" />
          </button>
        ))}
      </div>

      <Dialog.Title className="atelier-product-title">{product.name}</Dialog.Title>
      <Price product={product} />
      <Dialog.Description className="atelier-product-note">{colour?.label && <>{colour.label} · </>}Storefront preview</Dialog.Description>

      <form className="atelier-purchase" onSubmit={(event) => {
        event.preventDefault();
        if (!size) return;
        if (add(product.slug, size, colour?.id)) onNavigate();
        else setFeedback(`The bag allows up to ${maxBagQuantity} of each item.`);
      }}>
        <fieldset>
          <legend>Size (EU)</legend>
          <div className="atelier-sizes">
            {product.variants?.map((variant) => (
              <label key={variant}>
                <input className="sr-only" type="radio" name="shoe-atelier-size" value={variant} checked={size === variant} onChange={() => { setSize(variant); setFeedback(""); }} />
                <span>{variant.replace("EU ", "")}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="atelier-add" disabled={!size}>{size ? "Add to bag" : "Select a size"}</button>
        {feedback && <p className="atelier-feedback" role="status">{feedback}</p>}
      </form>

      <Link className="atelier-details" href={productHref(product.slug, colour?.id, size)} onClick={onNavigate}>
        View full details <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </>
  );
}

export function ShoeAtelier({ catalog, standalone = false }: { catalog: Product[]; standalone?: boolean }) {
  const [tiles, setTiles] = useState(() => wallTiles(catalog, 17));
  const [density, setDensity] = useState<(typeof densities)[number]>(6);
  const [page, setPage] = useState(0);
  const [active, setActive] = useState<Tile | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const sound = useSyncExternalStore(subscribeToSound, readSound, () => false);
  const { market, bagOpen } = useStore();

  useEffect(() => () => {
    const context = audio.current;
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, []);

  function tick(activate = false) {
    if (!window.AudioContext) return;
    if (activate) audio.current ??= new window.AudioContext();
    const context = audio.current;
    if (!context) return;

    const play = () => {
      if (context.state !== "running") return;
      const time = context.currentTime;
      const note = context.createOscillator();
      const volume = context.createGain();
      note.frequency.setValueAtTime(560, time);
      volume.gain.setValueAtTime(0.035, time);
      volume.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
      note.connect(volume).connect(context.destination);
      note.start(time);
      note.stop(time + 0.05);
      note.onended = () => { note.disconnect(); volume.disconnect(); };
    };

    if (context.state === "running") play();
    else if (activate) void context.resume().then(play).catch(() => {});
  }

  function toggleSound() {
    const next = !sound;
    soundFallback = next;
    try { localStorage.setItem(soundKey, next ? "on" : "off"); }
    catch { /* Keep the setting for the current tab when storage is unavailable. */ }
    window.dispatchEvent(new Event(soundEvent));
    if (next) tick(true);
  }

  if (!tiles.length) return null;
  const visibleTiles = density === 4 ? tiles.slice(page * pageSize, (page + 1) * pageSize) : tiles;
  const pages = Math.ceil(tiles.length / pageSize);
  const Heading = standalone ? "h1" : "h2";

  return (
    <section className={`atelier${standalone ? " atelier-page" : ""}`} id="shoe-atelier" aria-labelledby="atelier-title">
      <div className="atelier-shell">
        <div className="atelier-head">
          <div>
            <p className="atelier-season">Summer 26</p>
            <Heading id="atelier-title">A place for every pair. <sup aria-label={`${tiles.length} shoes`}>{tiles.length}</sup></Heading>
          </div>
          <div className="atelier-controls">
            <div className="atelier-densities" role="group" aria-label="Grid size">
              {densities.map((columns) => (
                <button type="button" key={columns} aria-label={`Grid ${columns}`} aria-pressed={density === columns} onClick={() => {
                  setDensity(columns);
                  setPage(0);
                  if (sound) tick(true);
                }}>
                  <span className="atelier-bars" aria-hidden="true">
                    {Array.from({ length: columns }, (_, bar) => <i key={bar} />)}
                  </span>
                </button>
              ))}
            </div>
            <button type="button" className="atelier-shuffle" onClick={() => {
              setTiles(shuffle);
              setPage(0);
              if (sound) tick(true);
            }}><Shuffle size={17} aria-hidden="true" /> Shuffle</button>
            <button type="button" className="atelier-sound" aria-label="Sound" aria-pressed={sound} onClick={toggleSound}>
              {sound ? <Volume2 size={19} aria-hidden="true" /> : <VolumeX size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <ul className="atelier-wall" data-density={density} aria-label="Shoes on display">
          {visibleTiles.map((tile) => (
            <li key={tile.key}>
              <button type="button" className="atelier-tile" data-shoe={tile.product.slug} aria-haspopup="dialog" aria-label={`View ${tile.product.name}, colourway ${tile.image + 1}`}
                onPointerEnter={(event) => { if (sound && event.pointerType === "mouse") tick(); }}
                onClick={(event) => {
                  trigger.current = event.currentTarget;
                  setActive(tile);
                  if (sound) tick(true);
                }}>
                <span className="atelier-stage">
                  <Image src={tile.product.colourways?.[tile.image]?.image ?? tile.product.images?.[tile.image] ?? productImage(tile.product.slug)} alt="" width={1200} height={1200}
                    sizes="(max-width: 580px) 45vw, (max-width: 950px) 30vw, 24vw" />
                </span>
                <span className="atelier-shelf" aria-hidden="true" />
                <span className="atelier-tile-label" aria-hidden="true">
                  <strong>{tile.product.name}</strong>
                  <span>{formatPrice(localPrice(tile.product.price, market), market)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {density === 4 && pages > 1 && (
          <nav className="atelier-pages" aria-label="Shoe wall pagination">
            <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}><ArrowLeft size={16} aria-hidden="true" /> Previous</button>
            <div className="atelier-progress">
              <span aria-live="polite">{String(page + 1).padStart(2, "0")} / {String(pages).padStart(2, "0")}</span>
              <progress aria-label="Page progress" value={page + 1} max={pages} />
            </div>
            <button type="button" disabled={page === pages - 1} onClick={() => setPage(page + 1)}>Next <ArrowRight size={16} aria-hidden="true" /></button>
          </nav>
        )}
      </div>

      <Dialog.Root open={Boolean(active)} onOpenChange={(open) => { if (!open) setActive(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="panel-overlay atelier-overlay" />
          <Dialog.Content className="atelier-quick-view" onCloseAutoFocus={(event) => { event.preventDefault(); if (!bagOpen) trigger.current?.focus(); }}>
            {active && <AtelierQuickView key={active.key} tile={active} onNavigate={() => setActive(null)} />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
