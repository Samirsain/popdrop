"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { Play, X, ZoomIn } from "lucide-react";
import { useState } from "react";
import { brandOf, brandSlug, productPhotos, type Product } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-search";
import { Price, ProductPurchase, Savings } from "./product-card";

export function ProductDetails({ product, initialColour, initialSize }: { product: Product; initialColour?: string; initialSize?: string }) {
  const [selected, setSelected] = useState(Math.max(0, product.colourways?.findIndex(({ id }) => id === initialColour) ?? 0));
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const colour = product.colourways?.[selected];
  // A colour with its own gallery: thumbnails browse its photos and the colour chips pick the colour.
  const colourPhotos = colour?.images;
  const photos = colourPhotos ?? productPhotos(product);
  const photoIndex = colourPhotos ? shown : selected;
  const photo = photos[photoIndex];
  const alt = colour ? `${product.alt} in ${colour.label}` : product.alt;
  const brand = brandOf(product);

  return (
    <section className="pdp" aria-labelledby="product-title">
      <div className="pdp-gallery">
        <div className="pdp-photo">
          {playing && product.video ? <video src={product.video} poster={photos[0]} controls autoPlay muted loop playsInline aria-label={`${product.name} video`} />
            : failed === photo ? <p className="pdp-photo-message">This photo could not load.</p> : (
              <>
                <Image src={photo} alt={alt} width={1000} height={1250} sizes="(max-width: 60rem) 100vw, 56vw" loading="eager" fetchPriority="high" onError={() => setFailed(photo)} />
                <Dialog.Root>
                  <Dialog.Trigger className="icon-button pdp-zoom" aria-label="Zoom in on product photo"><ZoomIn size={20} aria-hidden="true" /></Dialog.Trigger>
                  <Dialog.Portal>
                    <Dialog.Overlay className="panel-overlay" />
                    <Dialog.Content className="pdp-zoom-dialog" aria-describedby={undefined}>
                      <Dialog.Title className="sr-only">{product.name} photo</Dialog.Title>
                      <Dialog.Close className="icon-button pdp-zoom" aria-label="Close image zoom"><X size={22} aria-hidden="true" /></Dialog.Close>
                      <Image src={photo} alt={alt} width={1000} height={1250} sizes="(max-width: 900px) 95vw, 880px" />
                    </Dialog.Content>
                  </Dialog.Portal>
                </Dialog.Root>
              </>
            )}
        </div>
        {(photos.length > 1 || product.video) && <div className="pdp-thumbs" role="group" aria-label={product.colourways && !colourPhotos ? "Choose colour" : "Product photos"}>
          {photos.map((src, index) => (
            <button type="button" key={src} aria-label={(!colourPhotos && product.colourways?.[index]?.label) || `View photo ${index + 1}`} aria-pressed={!playing && photoIndex === index} onClick={() => { setPlaying(false); if (colourPhotos) setShown(index); else setSelected(index); }}>
              <Image src={src} alt="" width={160} height={200} sizes="96px" />
            </button>
          ))}
          {product.video && <button type="button" className="pdp-video-thumb" aria-label="Play product video" aria-pressed={playing} onClick={() => setPlaying(true)}>
            <Image src={photos[0]} alt="" width={160} height={200} sizes="96px" />
            <Play size={18} aria-hidden="true" />
          </button>}
        </div>}
      </div>

      <div className="pdp-label">
        <p className="pdp-brand"><Link href={catalogHref("/shop", { brand: brandSlug(brand) })}>{brand}</Link></p>
        <h1 id="product-title">{product.name}</h1>
        <Price product={product} badge size="large" />
        <Savings product={product} />
        {colour && <p className="pdp-colour" aria-live="polite">Colour: {colour.label}</p>}
        {colourPhotos && <div className="segmented" role="group" aria-label="Choose colour">
          {product.colourways?.map((option, index) => <button type="button" key={option.id} aria-pressed={selected === index} onClick={() => { setSelected(index); setShown(0); }}>{option.label}</button>)}
        </div>}
        <ProductPurchase product={product} colour={colour?.id} initialSize={initialSize} />
        <p className="pdp-provenance">Retail price from the brand&apos;s US store, December 2026.</p>
        <div className="pdp-copy">
          <p>{product.description}</p>
          {product.details && <dl className="spec-table">{product.details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        </div>
      </div>
    </section>
  );
}
