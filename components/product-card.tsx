"use client";

import Link from "next/link";
import { Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import Image from "next/image";
import { brandOf, discountPercent, productHref, productImage, productPhotos, products, savings, type Product } from "@/lib/catalog";
import { formatPrice, localPrice } from "@/lib/markets";
import { bagKey, maxBagQuantity } from "@/lib/bag";
import { ProductThumbnail } from "./product-thumbnail";
import { useStore } from "./store-context";

export function useBagConfirmation(slug: string) {
  const { addMany } = useStore();
  const [confirmation, setConfirmation] = useState({ visible: false, revision: 0 });

  useEffect(() => {
    if (!confirmation.visible) return;
    const timer = window.setTimeout(() => setConfirmation((current) => ({ ...current, visible: false })), 1400);
    return () => window.clearTimeout(timer);
  }, [confirmation]);

  function confirm(variant = "", qty = 1, colour?: string) {
    const visible = addMany(Array.from({ length: qty }, () => ({ slug, variant, colour })));
    setConfirmation((previous) => ({ visible, revision: previous.revision + 1 }));
  }

  return { confirmation, confirm };
}

/** True when any line of this product is in the bag: drawn as the tape band on its label. */
function useInBag(slug: string) {
  const { bag } = useStore();
  return bag.some((line) => line.slug === slug);
}

/** The markdown: our price, the brand's retail struck through, and the percentage off. */
export function Price({ product, badge = false, size = "card" }: { product: Product; badge?: boolean; size?: "card" | "large" }) {
  const { market } = useStore();
  const off = discountPercent(product);
  return (
    <p className="price" data-size={size}>
      <strong className="price-ours"><span className="sr-only">{off > 0 ? "Our price " : "Price "}</span>{formatPrice(localPrice(product.price, market), market)}</strong>
      {off > 0 && <del className="price-retail"><span className="sr-only">Brand retail price </span>{formatPrice(localPrice(product.compareAt ?? 0, market), market)}</del>}
      {off > 0 && badge && <span className="price-off">{off}% off</span>}
    </p>
  );
}

/** What the shopper keeps, from the two prices already on the label. */
export function Savings({ product }: { product: Product }) {
  const { market } = useStore();
  const saved = savings(product);
  return saved > 0 ? <p className="savings">You save {formatPrice(localPrice(saved, market), market)} on the brand&apos;s own price.</p> : null;
}

export function Favorite({ product, labelled = false }: { product: Product; labelled?: boolean }) {
  const { favorites, toggleFavorite } = useStore();
  const active = favorites.includes(product.slug);
  return (
    <button type="button" className={labelled ? "save-button" : "icon-button save-pin"} aria-pressed={active}
      aria-label={labelled ? undefined : `Save ${product.name}`} onClick={() => toggleFavorite(product.slug)}>
      <Heart size={18} aria-hidden="true" fill={active ? "currentColor" : "none"} />
      {labelled && <span>{active ? "Saved" : "Save"}</span>}
    </button>
  );
}

/** A product card: photo (second photo on hover), brand, name, price. The whole card is one link. */
export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const href = productHref(product.slug);
  const inBag = useInBag(product.slug);
  const second = product.category === "fashion" ? productPhotos(product)[1] : undefined;
  return (
    <article className="card" data-in-bag={inBag}>
      <div className="card-photo">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="card-photo-link">
          <ProductThumbnail src={productImage(product.slug)} width={600} height={750} sizes="(max-width: 40rem) 46vw, (max-width: 60rem) 31vw, 23vw" loading={eager ? "eager" : "lazy"} />
          {second && <Image className="card-photo-alt" src={second} alt="" width={600} height={750} sizes="(max-width: 60rem) 31vw, 23vw" loading="lazy" />}
        </Link>
        <Favorite product={product} />
      </div>
      <div className="card-body">
        <p className="card-brand">{brandOf(product)}</p>
        <h3 className="card-name"><Link href={href}>{product.name}</Link></h3>
        <Price product={product} badge />
        {inBag && <p className="card-state">In your bag</p>}
      </div>
    </article>
  );
}

export function SavedProducts({ emptyArt }: { emptyArt?: ReactNode }) {
  const { favorites, ready } = useStore();
  const saved = products.filter(({ slug }) => favorites.includes(slug));
  if (!ready) return <p role="status" className="muted">Loading your saved finds…</p>;
  if (!saved.length) return (
    <div className="empty-state">
      <div className="empty-illustration">
        {emptyArt}
        <h2 className="empty-illustration-label">Nothing saved yet.</h2>
      </div>
      <p>Tap the heart on any label to keep it here for later.</p>
      <Link className="button button-primary" href="/shop">Shop all products</Link>
    </div>
  );
  return <div className="card-grid">{saved.map((product) => <ProductCard key={product.slug} product={product} />)}</div>;
}

export function QuantityStepper({ quantity, onChange, item }: { quantity: number; onChange: (next: number) => void; item: string }) {
  return (
    <div className="quantity" role="group" aria-label={`Quantity of ${item}`}>
      <button type="button" disabled={quantity <= 1} aria-label={`Decrease quantity of ${item}`} onClick={() => onChange(quantity - 1)}><Minus size={14} aria-hidden="true" /></button>
      <span aria-live="polite" className="num">{quantity}</span>
      <button type="button" disabled={quantity >= maxBagQuantity} aria-label={`Increase quantity of ${item}`} onClick={() => onChange(quantity + 1)}><Plus size={14} aria-hidden="true" /></button>
    </div>
  );
}

/** Size, quantity and Add to bag. Sizes are a radio group so the chosen one carries its notch. */
export function ProductPurchase({ product, colour, initialSize = "", compact = false }: { product: Product; colour?: string; initialSize?: string; compact?: boolean }) {
  const legend = useId();
  const sizeError = useId();
  const [variant, setVariant] = useState(initialSize);
  const [quantity, setQuantity] = useState(1);
  const [missingSize, setMissingSize] = useState(false);
  const { bag, ready } = useStore();
  const { confirmation, confirm } = useBagConfirmation(product.slug);
  const inBag = bag.some((line) => bagKey(line) === bagKey({ slug: product.slug, variant, colour: colour ?? product.colourways?.[0]?.id }));

  return (
    <form className="purchase" data-compact={compact} noValidate onSubmit={(event) => {
      event.preventDefault();
      if (product.variants && !variant) { setMissingSize(true); return; }
      confirm(variant, quantity, colour);
    }}>
      {product.variants && (
        <fieldset className="sizes" aria-describedby={missingSize ? sizeError : undefined}>
          <legend id={legend}>Size</legend>
          <div className="size-grid">
            {product.variants.map((size) => (
              <label key={size} className="size-chip">
                <input type="radio" name={`size-${product.slug}`} value={size} checked={variant === size}
                  onChange={() => { setVariant(size); setMissingSize(false); }} />
                <span>{size}</span>
              </label>
            ))}
          </div>
          {missingSize && <p className="field-error" id={sizeError} role="alert">Pick a size first.</p>}
        </fieldset>
      )}
      <div className="purchase-row">
        {!compact && <QuantityStepper quantity={quantity} onChange={setQuantity} item={product.name} />}
        <button className="button button-primary add-to-bag" type="submit" disabled={!ready} data-added={confirmation.visible}>
          <span key={confirmation.revision} aria-hidden="true">{confirmation.visible ? <Check size={18} strokeWidth={2.5} /> : <ShoppingBag size={18} />}</span>
          {confirmation.visible ? "Added to bag" : "Add to bag"}
        </button>
        {!compact && <Favorite product={product} labelled />}
      </div>
      {inBag && !confirmation.visible && <p className="tape-note">This size is already in your bag.</p>}
    </form>
  );
}
