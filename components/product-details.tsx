"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, X, ZoomIn } from "lucide-react";
import { useState } from "react";
import { brandOf, brandSlug, listedBy, productPhotos, type Product } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-search";
import { useRecordView } from "./picked-for-you";
import { Price, ProductPurchase, Savings } from "./product-card";
import { Stars } from "./review-form";
import { StorefrontPortal } from "./ui/storefront-portal";

export function ProductDetails({ product, initialColour, initialSize, rating }: {
  product: Product; initialColour?: string; initialSize?: string; rating?: { average: number; count: number };
}) {
  useRecordView(product.slug);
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
  const go = (step: number) => {
    const next = (photoIndex + step + photos.length) % photos.length;
    setPlaying(false);
    if (colourPhotos) setShown(next);
    else setSelected(next);
  };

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
                  <StorefrontPortal>
                    <Dialog.Overlay className="panel-overlay" />
                    <Dialog.Content className="pdp-zoom-dialog" aria-describedby={undefined}>
                      <Dialog.Title className="sr-only">{product.name} photo</Dialog.Title>
                      <Dialog.Close className="icon-button pdp-zoom" aria-label="Close image zoom"><X size={22} aria-hidden="true" /></Dialog.Close>
                      <Image src={photo} alt={alt} width={1000} height={1250} sizes="(max-width: 900px) 95vw, 880px" />
                    </Dialog.Content>
                  </StorefrontPortal>
                </Dialog.Root>
              </>
            )}
          {photos.length > 1 && <>
            <button type="button" className="icon-button pdp-step" data-step="previous" aria-label="Previous photo" onClick={() => go(-1)}><ChevronLeft size={22} aria-hidden="true" /></button>
            <button type="button" className="icon-button pdp-step" data-step="next" aria-label="Next photo" onClick={() => go(1)}><ChevronRight size={22} aria-hidden="true" /></button>
            <p className="pdp-counter num" aria-live="polite"><span className="sr-only">Photo </span>{photoIndex + 1} / {photos.length}</p>
          </>}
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
        {rating && <a className="pdp-rating" href="#reviews">
          {rating.count ? <><Stars value={rating.average} /><span className="num" aria-hidden="true">{rating.average.toFixed(1)}</span>
            <span>{rating.count} {rating.count === 1 ? "review" : "reviews"}</span></> : <span>No reviews yet. Write the first.</span>}
        </a>}
        <Price product={product} badge size="large" />
        <Savings product={product} />
        <p className="pdp-description">{product.description}</p>
        {colour && <p className="pdp-colour" aria-live="polite">Colour — {colour.label}</p>}
        {colourPhotos && <div className="segmented" role="group" aria-label="Choose colour">
          {product.colourways?.map((option, index) => <button type="button" key={option.id} aria-pressed={selected === index} onClick={() => { setSelected(index); setShown(0); }}>{option.label}</button>)}
        </div>}
        <ProductPurchase product={product} colour={colour?.id} initialSize={initialSize} sticky />
        <ul className="pdp-promises" role="list">
          {product.compareAt && <li><strong>{listedBy(product) ? "Listed price shown" : "Brand retail shown"}</strong> {listedBy(product) ? `Reference price from ${listedBy(product)}, December 2026.` : "Retail price from the brand's US store, December 2026."}</li>}
          <li><strong>Preview checkout</strong> Checkout runs in test mode and no order ships.</li>
        </ul>
        <div className="pdp-copy">
          {product.details && <details open><summary><span className="num">01</span>Details</summary><dl className="spec-table">{product.details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>}
          <details open={!product.details}><summary><span className="num">{product.details ? "02" : "01"}</span>Shipping and returns</summary>
            <p>Free worldwide shipping, with an estimated arrival date at checkout. Return unused items with their tags within 14 days of delivery. Read the full <Link href="/shipping">shipping</Link> and <Link href="/returns">returns</Link> pages.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
