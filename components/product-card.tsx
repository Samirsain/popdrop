"use client";

import Link from "next/link";
import { Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { categories, categoryLabel, productImage, products, type Product } from "@/lib/catalog";
import { formatPrice, localPrice } from "@/lib/markets";
import { maxBagQuantity } from "@/lib/bag";
import { ProductThumbnail } from "./product-thumbnail";
import { useStore } from "./store-context";
import { useEffect, useId, useState } from "react";
import { m } from "motion/react";

export function useBagConfirmation(slug: string) {
  const { addMany } = useStore();
  const [confirmation, setConfirmation] = useState({ visible: false, revision: 0 });

  useEffect(() => {
    if (!confirmation.visible) return;
    const timer = window.setTimeout(() => {
      setConfirmation((current) => ({ ...current, visible: false }));
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [confirmation]);

  function confirm(variant = "", qty = 1, colour?: string) {
    const visible = addMany(Array.from({ length: qty }, () => ({ slug, variant, colour })));
    setConfirmation((previous) => ({ visible, revision: previous.revision + 1 }));
  }

  return { confirmation, confirm };
}

function QuickAdd({ product }: { product: Product }) {
  const { ready } = useStore();
  const { confirmation, confirm } = useBagConfirmation(product.slug);
  return (
    <m.button type="button" className="icon-button quick-add add-control" data-added={confirmation.visible} aria-label={`Add ${product.name} to bag`} disabled={!ready} whileTap={{ scale: .96 }} onClick={() => confirm()}>
      <span key={confirmation.revision} className="bag-action-icon" aria-hidden="true">{confirmation.visible ? <Check size={20} strokeWidth={2.5} /> : <ShoppingBag size={18} />}</span>
    </m.button>
  );
}

export function Price({ product }: { product: Product }) {
  const { market } = useStore();
  const price = localPrice(product.price, market);
  const compare = localPrice(product.compareAt ?? 0, market);
  return (
    <div className="prices">
      <strong>{formatPrice(price, market)}</strong>
      {compare > price && <><del>{formatPrice(compare, market)}</del><span className="discount">−{Math.round((compare - price) * 100 / compare)}%</span></>}
    </div>
  );
}

export function Favorite({ product }: { product: Product }) {
  const { favorites, toggleFavorite } = useStore();
  const active = favorites.includes(product.slug);
  return <button type="button" className="icon-button favorite" aria-pressed={active} aria-label={`Save ${product.name}`} onClick={() => toggleFavorite(product.slug)}><Heart size={18} aria-hidden="true" fill={active ? "currentColor" : "none"} /></button>;
}

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const href = `/products/${product.slug}`;
  return (
    <m.article className="product-card" initial={eager ? false : { y: 6 }}
      whileInView={{ y: 0 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .27, ease: "easeOut" }}>
      <div className="product-picture">
        <Link className="product-image-link" href={href} tabIndex={-1} aria-hidden="true">
          <ProductThumbnail src={productImage(product.slug)} width={512} height={512} sizes="(max-width: 560px) 45vw, (max-width: 920px) 31vw, 25vw" loading={eager ? "eager" : "lazy"} unoptimized={Boolean(product.photo)} />
        </Link>
        {product.tags.includes("new") && <span className="product-badge">Just dropped</span>}
        <Favorite product={product} />
      </div>
      <div className="product-info">
        <div>
          <p className="caption">{categoryLabel(product.category)}</p>
          <h3><Link href={href}>{product.name}</Link></h3>
          <Price product={product} />
        </div>
        {product.variants
          ? <Link href={href} className="icon-button quick-add" aria-label={`Choose options for ${product.name}`}><Plus size={20} /></Link>
          : <QuickAdd product={product} />}
      </div>
    </m.article>
  );
}

export function SavedProducts() {
  const { favorites } = useStore();
  const saved = products.filter(({ slug }) => favorites.includes(slug));
  if (!saved.length) return <div className="saved-products"><p>Save products with the heart button to find them here.</p><Link className="button button-primary" href="/shop">Browse drops</Link></div>;
  return <div className="saved-products product-grid">{saved.map((product) => <ProductCard key={product.slug} product={product} />)}</div>;
}

export function TrendingProducts({ catalog }: { catalog: Product[] }) {
  const [category, setCategory] = useState("all");
  const visible = category === "all" ? catalog.slice(0, 4) : catalog.filter((item) => item.category === category);
  return (
    <>
      <div className="chips" aria-label="Filter trending products">
        {[{ slug: "all", label: "All drops" }, ...categories].map(({ slug, label }) =>
          <button type="button" className="chip" aria-pressed={category === slug} onClick={() => setCategory(slug)} key={slug}>{label}</button>)}
      </div>
      {visible.length ? <div className="product-grid">{visible.map((product) => <ProductCard product={product} key={product.slug} />)}</div>
        : <p className="catalog-count" role="status">No trending items in this category. <Link className="inline-link" href={`/collections/${category}`}>Browse the collection</Link></p>}
    </>
  );
}

export function QuantityStepper({ quantity, onChange, item }: { quantity: number; onChange: (next: number) => void; item: string }) {
  return (
    <div className="quantity" role="group" aria-label={`Quantity of ${item}`}>
      <button type="button" disabled={quantity <= 1} aria-label={`Decrease quantity of ${item}`} onClick={() => onChange(quantity - 1)}><Minus size={13} aria-hidden="true" /></button>
      <span aria-live="polite">{quantity}</span>
      <button type="button" disabled={quantity >= maxBagQuantity} aria-label={`Increase quantity of ${item}`} onClick={() => onChange(quantity + 1)}><Plus size={13} aria-hidden="true" /></button>
    </div>
  );
}

export function ProductPurchase({ product, colour, initialSize = "" }: { product: Product; colour?: string; initialSize?: string }) {
  const sizeLabel = useId();
  const [variant, setVariant] = useState(initialSize);
  const [quantity, setQuantity] = useState(1);
  const { confirmation, confirm } = useBagConfirmation(product.slug);
  return (
    <form className="purchase" onSubmit={(event) => { event.preventDefault(); confirm(variant, quantity, colour); }}>
      {product.variants && (
        <label><span id={sizeLabel}>Size</span>
          <select aria-labelledby={sizeLabel} value={variant} required onChange={(event) => setVariant(event.target.value)}>
            <option value="">Select a size</option>
            {product.variants.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      )}
      <div className="purchase-quantity"><span>Quantity</span><QuantityStepper quantity={quantity} onChange={setQuantity} item={product.name} /></div>
      <div className="purchase-actions">
        <button className="button button-primary add-control" type="submit" data-added={confirmation.visible}>
          <span key={confirmation.revision} className="bag-action-icon" aria-hidden="true">{confirmation.visible ? <Check size={18} strokeWidth={2.5} /> : <ShoppingBag size={18} />}</span>
          {confirmation.visible ? "Added to bag" : "Add to bag"}
        </button>
        <Favorite product={product} />
      </div>
    </form>
  );
}
