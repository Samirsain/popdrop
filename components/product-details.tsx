"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { X, ZoomIn } from "lucide-react";
import { useState } from "react";
import { productPhotos, type Product } from "@/lib/catalog";
import { Price, ProductPurchase } from "./product-card";

export function ProductDetails({ product, initialColour, initialSize }: { product: Product; initialColour?: string; initialSize?: string }) {
  const photos = productPhotos(product);
  const [selected, setSelected] = useState(Math.max(0, product.colourways?.findIndex(({ id }) => id === initialColour) ?? 0));
  const [failed, setFailed] = useState<string | null>(null);
  const colour = product.colourways?.[selected];
  const photo = photos[selected];
  const alt = colour ? `${product.alt} in ${colour.label}` : product.alt;

  return (
    <section className="pdp" aria-labelledby="product-title">
      <div className="pdp-gallery">
        <div className="pdp-photo">
          {failed === photo ? <p className="pdp-photo-message">Photo unavailable. {product.photo && <a href={product.photo.credit}>See the source photo</a>}</p> : (
            <>
              <Image src={photo} alt={alt} width={1200} height={1200} sizes="(max-width: 820px) 94vw, (max-width: 1440px) 48vw, 640px" unoptimized={Boolean(product.photo)} loading="eager" fetchPriority="high" onError={() => setFailed(photo)} />
              <Dialog.Root>
                <Dialog.Trigger className="icon-button pdp-zoom" aria-label="Zoom in on product photo"><ZoomIn size={20} aria-hidden="true" /></Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="panel-overlay" />
                  <Dialog.Content className="pdp-zoom-dialog" aria-describedby={undefined}>
                    <Dialog.Title className="sr-only">{product.name} photo</Dialog.Title>
                    <Dialog.Close className="icon-button pdp-zoom" aria-label="Close image zoom"><X size={22} aria-hidden="true" /></Dialog.Close>
                    <Image src={photo} alt={alt} width={1200} height={1200} sizes="(max-width: 900px) 95vw, 850px" unoptimized={Boolean(product.photo)} />
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            </>
          )}
        </div>
        {photos.length > 1 && <div className="pdp-thumbs" role="group" aria-label={product.colourways ? "Choose colour" : "Product photos"}>
          {photos.map((src, index) => (
            <button type="button" key={src} aria-label={product.colourways?.[index]?.label ?? `View photo ${index + 1}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <Image src={src} alt="" width={120} height={120} sizes="(max-width: 360px) 21vw, 110px" />
            </button>
          ))}
        </div>}
      </div>

      <div className="pdp-copy">
        <h1 id="product-title">{product.name}</h1>
        <Price product={product} />
        <p>{product.description}</p>
        {colour && <p className="pdp-colour" aria-live="polite"><strong>Colour</strong> {colour.label}</p>}
        <ProductPurchase product={product} colour={colour?.id} initialSize={initialSize} />
        <p className="preview-note">Storefront preview. Products and prices are illustrative.</p>
        {product.photo && <p className="preview-note">Photo by <a href={product.photo.credit}>{product.photo.by} on Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a></p>}
      </div>
    </section>
  );
}
