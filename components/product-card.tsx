"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { Bookmark, Check, Heart, Minus, Plus, Share2, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { brandOf, categoryLabel, discountPercent, listedBy, productHref, productImage, productPhotos, products, savings, type Product } from "@/lib/catalog";
import { festival, inFestival } from "@/lib/festival";
import { formatPrice, localPrice, productPrice } from "@/lib/markets";
import { bagKey, maxBagQuantity } from "@/lib/bag";
import { ProductThumbnail } from "./product-thumbnail";
import { useStore } from "./store-context";
import { StorefrontPortal } from "./ui/storefront-portal";

export function useBagConfirmation(slug: string) {
  const { addMany } = useStore();
  const [confirmation, setConfirmation] = useState({ visible: false, revision: 0 });

  useEffect(() => {
    if (!confirmation.visible) return;
    const timer = window.setTimeout(() => setConfirmation((current) => ({ ...current, visible: false })), 1400);
    return () => window.clearTimeout(timer);
  }, [confirmation]);

  function confirm(variant = "", qty = 1, colour?: string, from?: Element | null) {
    const visible = addMany(Array.from({ length: qty }, () => ({ slug, variant, colour })), from);
    setConfirmation((previous) => ({ visible, revision: previous.revision + 1 }));
    return visible;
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
  const { pricing } = useStore();
  const off = discountPercent(product, pricing.festive);
  const festive = pricing.festive && inFestival(product.slug);
  return (
    <p className="price" data-size={size}>
      <strong className="price-ours"><span className="sr-only">{off > 0 ? "Our price " : "Price "}</span>{formatPrice(productPrice(product, pricing), pricing)}</strong>
      {off > 0 && <del className="price-retail"><span className="sr-only">Listed retail price </span>{formatPrice(localPrice(product.compareAt ?? 0, pricing), pricing)}</del>}
      {off > 0 && badge && <span className="price-off"><span className="price-off-sign" aria-hidden="true">-</span>{off}%<span className="price-off-word"> off</span></span>}
      {festive && <span className="price-festive">{festival.tag}</span>}
    </p>
  );
}

/** What the shopper keeps, from the two prices already on the label. */
export function Savings({ product }: { product: Product }) {
  const { pricing } = useStore();
  const saved = savings(product, pricing.festive);
  return saved > 0 ? <p className="savings">You save {formatPrice(localPrice(saved, pricing), pricing)} on {listedBy(product) ? `${listedBy(product)}'s listed price` : "the brand's own price"}.</p> : null;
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

/**
 * A product card. The photo carries the two actions (save, quick add); under it one fact per line:
 * name, then our price in bold with the brand retail struck through and a quiet percent-off pill, then colour.
 */
export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const href = productHref(product.slug);
  const inBag = useInBag(product.slug);
  const second = product.category === "fashion" ? productPhotos(product)[1] : undefined;
  const colour = product.colourways?.[0]?.label;
  return (
    <article className="card" data-in-bag={inBag} data-category={product.category} data-flip-id={product.slug}>
      <p className="card-top" aria-hidden="true"><span className="card-index num" /></p>
      <div className="card-photo">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="card-photo-link" data-cursor="View">
          <ProductThumbnail src={productImage(product.slug)} width={600} height={750} sizes="(max-width: 47.99rem) 46vw, (max-width: 63.99rem) 31vw, 23vw" loading={eager ? "eager" : "lazy"} />
          {second && <Image className="card-photo-alt" src={second} alt="" width={600} height={750} sizes="(max-width: 63.99rem) 31vw, 23vw" loading="lazy" />}
        </Link>
        <Favorite product={product} />
        <QuickShop items={[product]} />
      </div>
      <div className="card-body">
        <h3 className="card-name"><Link href={href}>{product.name}</Link></h3>
        <Price product={product} badge />
        {colour && <p className="card-colour">{colour}</p>}
        {inBag && <p className="card-state">In your bag</p>}
      </div>
    </article>
  );
}

// Brand logos for the saved card's chip (public/brands, sources.json): file and viewBox aspect. Other brands show their name.
const brandLogos: Record<string, [file: string, aspect: number]> = {
  adidas: ["adidas", 24 / 15.07], Nike: ["nike", 24 / 8.401], "New Balance": ["new-balance", 24 / 11.542], Casio: ["casio", 298 / 56.4],
  Fossil: ["fossil", 132.393 / 25.507], Swatch: ["swatch", 744.094 / 162.283], Bandai: ["bandai", 13.7 / 13.3],
};

/**
 * A saved find, after the owner's reference and asset board (15 Dec 2026): the percent off and the brand on the photo with
 * the heart, then the name, what it is, the price and a bag button that opens the same quick add as other cards.
 */
function SavedCard({ product }: { product: Product }) {
  const { pricing } = useStore();
  const href = productHref(product.slug);
  const off = discountPercent(product, pricing.festive);
  const brand = brandOf(product);
  const logo = brandLogos[brand];
  const gender = product.tags.includes("men") === product.tags.includes("women") ? "" : product.tags.includes("men") ? "Men's " : "Women's ";
  return (
    <article className="card saved-card" data-category={product.category}>
      <div className="card-photo">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="card-photo-link">
          <ProductThumbnail src={productImage(product.slug)} width={600} height={750} sizes="(max-width: 63.99rem) 46vw, 30vw" />
        </Link>
        {off > 0 && <span className="saved-off" aria-hidden="true">{off}% off</span>}
        <Favorite product={product} />
        <span className="saved-brand" aria-hidden="true">
          {logo ? <Image src={`/brands/${logo[0]}.svg`} alt="" width={Math.round(logo[1] * 22)} height={22} unoptimized /> : brand}
        </span>
      </div>
      <div className="card-body">
        <h3 className="card-name"><Link href={href}>{product.name}</Link></h3>
        <p className="saved-type">{gender}{gender ? categoryLabel(product.category).toLowerCase() : categoryLabel(product.category)}</p>
        <div className="saved-row"><Price product={product} badge /><QuickShop items={[product]} bag /></div>
      </div>
    </article>
  );
}

/** Quick add: the + on a card photo opens one product's purchase form, or a two-piece outfit with a size for each. */
export function QuickShop({ items, bag = false }: { items: Product[]; bag?: boolean }) {
  const [open, setOpen] = useState(false);
  const single = items.length === 1 ? items[0] : undefined;
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className={bag ? "icon-button saved-bag" : "icon-button quick-add"} aria-label={`Quick add: ${items.map(({ name }) => name).join(" and ")}`}>
        {bag ? <ShoppingBag size={20} strokeWidth={1.75} aria-hidden="true" /> : <Plus size={20} strokeWidth={2.25} aria-hidden="true" />}
      </Dialog.Trigger>
      <StorefrontPortal>
        <Dialog.Overlay className="panel-overlay" />
        <Dialog.Content className="quick-shop" data-items={items.length} aria-describedby={undefined}>
          <div className="panel-heading">
            <Dialog.Title>{single ? single.name : "Shop the look"}</Dialog.Title>
            <Dialog.Close className="icon-button" aria-label="Close"><X size={22} aria-hidden="true" /></Dialog.Close>
          </div>
          {single ? (
            <div className="quick-shop-single">
              <div className="quick-shop-photo"><Image src={productImage(single.slug)} alt={single.alt} width={600} height={750} sizes="(max-width: 47.99rem) 40vw, 260px" /></div>
              <div className="quick-shop-info">
                <p className="card-brand">{brandOf(single)}</p>
                <Price product={single} badge size="large" />
                <ProductPurchase product={single} colour={single.colourways?.[0]?.id} onAdded={() => setOpen(false)} />
                <Link className="text-link" href={productHref(single.slug)}>View full details</Link>
              </div>
            </div>
          ) : <OutfitPurchase items={items} onAdded={() => setOpen(false)} />}
        </Dialog.Content>
      </StorefrontPortal>
    </Dialog.Root>
  );
}

/** Both pieces of an outfit: each needs its own size before one Add both to bag. Nothing is pre-selected. */
function OutfitPurchase({ items, onAdded }: { items: Product[]; onAdded: () => void }) {
  const { addMany, ready, pricing } = useStore();
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const total = items.reduce((sum, item) => sum + productPrice(item, pricing), 0);
  return (
    <form className="outfit-purchase" noValidate onSubmit={(event) => {
      event.preventDefault();
      const lacking = items.find((item) => item.variants && !sizes[item.slug]);
      if (lacking) {
        setChecked(true);
        event.currentTarget.querySelector<HTMLInputElement>(`[data-sizes="${lacking.slug}"] input`)?.focus();
        return;
      }
      const picked = items.map((item) => ({ slug: item.slug, variant: sizes[item.slug] ?? "", colour: item.colourways?.[0]?.id }));
      if (addMany(picked, (event.nativeEvent as SubmitEvent).submitter)) onAdded();
    }}>
      <ul className="outfit-items" role="list">
        {items.map((item) => (
          <li key={item.slug}>
            <Image src={productImage(item.slug)} alt="" width={300} height={375} sizes="96px" />
            <div className="outfit-item-body">
              <p className="card-brand">{brandOf(item)}</p>
              <Link className="outfit-item-name" href={productHref(item.slug)}>{item.name}</Link>
              <Price product={item} />
              {item.variants && <SizeField product={item} value={sizes[item.slug] ?? ""} missing={checked && !sizes[item.slug]}
                onChange={(size) => setSizes((current) => ({ ...current, [item.slug]: size }))} />}
            </div>
          </li>
        ))}
      </ul>
      <button className="button button-primary" type="submit" disabled={!ready}><ShoppingBag size={18} aria-hidden="true" />Add both to bag · <span className="num">{formatPrice(total, pricing)}</span></button>
    </form>
  );
}

/** A size radio group; a missing choice shows its error beside the sizes. */
export function SizeField({ product, value, onChange, missing }: { product: Product; value: string; onChange: (size: string) => void; missing: boolean }) {
  const name = useId();
  const error = useId();
  return (
    <fieldset className="sizes" data-sizes={product.slug} aria-describedby={missing ? error : undefined}>
      <legend>{product.variantLabel ?? "Size"}</legend>
      <div className="size-grid">
        {product.variants?.map((size) => (
          <label key={size} className="size-chip">
            <input type="radio" name={name} value={size} checked={value === size} onChange={() => onChange(size)} />
            <span>{size}</span>
          </label>
        ))}
      </div>
      {missing && <p className="field-error" id={error} role="alert">Pick a {(product.variantLabel ?? "size").toLowerCase()} first.</p>}
    </fieldset>
  );
}

/**
 * Saved finds, newest save last as saved. With `shared` (from /saved?items=…) it shows that list instead, read-only apart
 * from each card's own heart. Share sends a link to the current list; Clear all asks for a second tap.
 */
export function SavedProducts({ emptyArt, shared }: { emptyArt?: ReactNode; shared?: string[] }) {
  const { favorites, ready, clearFavorites } = useStore();
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const saved = (shared ?? favorites).flatMap((slug) => products.filter((product) => product.slug === slug));
  if (!ready && !shared) return <p role="status" className="muted">Loading your saved finds…</p>;
  if (!saved.length) return (
    <div className="empty-state">
      {emptyArt ?? <Heart className="empty-icon" size={56} strokeWidth={1.6} aria-hidden="true" />}
      <h2>{shared ? "This shared list is empty." : "Save the finds you love."}</h2>
      <p>{shared ? "The link may be out of date. Browse the store instead." : "Tap the heart on any product to keep it here. Saved finds stay in this browser only."}</p>
      <Link className="button button-primary" href="/shop">Explore products</Link>
    </div>
  );

  async function share() {
    const url = `${location.origin}/saved?items=${saved.map(({ slug }) => slug).join(",")}`;
    try {
      if (navigator.share) await navigator.share({ title: "My POPDROPS saved finds", url });
      else { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 2500); }
    } catch { /* the share sheet was dismissed */ }
  }

  return (
    <>
      <div className="saved-bar">
        <p className="saved-count"><Bookmark size={16} aria-hidden="true" />{shared ? "Shared list" : "All saved"} <span className="num">({saved.length})</span></p>
        {!shared && <div className="saved-actions">
          <button type="button" className="saved-action" onClick={share}><Share2 size={17} aria-hidden="true" />{copied ? "Link copied" : "Share list"}</button>
          <button type="button" className="saved-action" data-confirming={confirming} onBlur={() => setConfirming(false)}
            onClick={() => { if (confirming) { clearFavorites(); setConfirming(false); } else setConfirming(true); }}>
            <Trash2 size={17} aria-hidden="true" />{confirming ? `Remove all ${saved.length}?` : "Clear all"}
          </button>
        </div>}
        <p className="sr-only" role="status">{copied ? "Link to your saved finds copied." : ""}</p>
      </div>
      <div className="card-grid saved-grid">{saved.map((product) => <SavedCard key={product.slug} product={product} />)}</div>
    </>
  );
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

/** Size, quantity and Add to bag. On the product page a bottom bar repeats the action on phones once the form scrolls away. */
export function ProductPurchase({ product, colour, initialSize = "", compact = false, sticky = false, onAdded }: {
  product: Product; colour?: string; initialSize?: string; compact?: boolean; sticky?: boolean; onAdded?: () => void;
}) {
  const [variant, setVariant] = useState(initialSize);
  const [quantity, setQuantity] = useState(1);
  const [missingSize, setMissingSize] = useState(false);
  const [barVisible, setBarVisible] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);
  const { bag, ready } = useStore();
  const { confirmation, confirm } = useBagConfirmation(product.slug);
  const inBag = bag.some((line) => bagKey(line) === bagKey({ slug: product.slug, variant, colour: colour ?? product.colourways?.[0]?.id }));
  const needsSize = Boolean(product.variants && !variant);

  useEffect(() => {
    const button = addButton.current;
    if (!sticky || !button) return;
    const observer = new IntersectionObserver(([entry]) => setBarVisible(!entry.isIntersecting));
    observer.observe(button);
    return () => observer.disconnect();
  }, [sticky]);

  return (
    <form className="purchase" data-compact={compact} noValidate onSubmit={(event) => {
      event.preventDefault();
      if (needsSize) {
        setMissingSize(true);
        event.currentTarget.querySelector<HTMLInputElement>(".sizes input")?.focus();
        return;
      }
      if (confirm(variant, quantity, colour, (event.nativeEvent as SubmitEvent).submitter)) onAdded?.();
    }}>
      {product.variants && <SizeField product={product} value={variant} missing={missingSize} onChange={(size) => { setVariant(size); setMissingSize(false); }} />}
      <div className="purchase-row">
        {!compact && <QuantityStepper quantity={quantity} onChange={setQuantity} item={product.name} />}
        <button ref={addButton} className="button button-primary add-to-bag" type="submit" disabled={!ready} data-added={confirmation.visible}>
          <span key={confirmation.revision} aria-hidden="true">{confirmation.visible ? <Check size={18} strokeWidth={2.5} /> : <ShoppingBag size={18} />}</span>
          {confirmation.visible ? "Added to bag" : "Add to bag"}
        </button>
        {!compact && <Favorite product={product} labelled />}
      </div>
      {inBag && !confirmation.visible && <p className="tape-note">This size is already in your bag.</p>}
      {sticky && (
        <div className="mobile-add-bar" data-visible={barVisible} inert={!barVisible}>
          <Price product={product} />
          <button className="button button-primary" type="submit" disabled={!ready}>{needsSize ? `Choose ${(product.variantLabel ?? "size").toLowerCase()}` : "Add to bag"}</button>
        </div>
      )}
    </form>
  );
}
