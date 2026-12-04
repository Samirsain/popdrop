"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useDeferredValue, useRef, useState, type Ref } from "react";
import { categoryLabel, productHref, productImage, products } from "@/lib/catalog";
import { formatPrice, isMarket, localPrice, markets } from "@/lib/markets";
import { QuantityStepper } from "./product-card";
import { bagKey, useStore } from "./store-context";

const nav = [
  { label: "Shop", href: "/shop" },
  { label: "Trending", href: "/collections/trending" },
  { label: "New arrivals", href: "/collections/new" },
  { label: "Shoe Atelier", href: "/collections/shoe-atelier" },
  { label: "Collections", href: "/#collections" },
];

export function RegionSelect({ id }: { id: string }) {
  const { market, setMarket } = useStore();
  return (
    <label className="region-field" htmlFor={id}>Country / currency
      <select id={id} value={market} onChange={(event) => {
        if (isMarket(event.target.value)) setMarket(event.target.value);
      }}>
        {Object.entries(markets).map(([key, item]) => <option key={key} value={key}>{item.name} · {item.currency}</option>)}
      </select>
    </label>
  );
}

function SearchPanel({ close, inputRef }: { close: () => void; inputRef: Ref<HTMLInputElement> }) {
  const [query, setQuery] = useState("");
  const { market } = useStore();
  const queryText = useDeferredValue(query.trim().toLowerCase());
  const terms = queryText ? queryText.split(/\s+/) : [];
  const results = terms.length ? products.filter((item) => {
    const colours = item.colourways?.map(({ label }) => label) ?? [];
    const searchable = [item.name, item.description, categoryLabel(item.category), ...item.tags.map((tag) => tag.replaceAll("-", " ")), ...colours].join(" ").toLowerCase();
    return terms.every((term) => searchable.includes(term));
  }) : [];

  return (
    <>
      <label className="search-field"><Search size={19} aria-hidden="true" /><span className="sr-only">Search products</span><input ref={inputRef} type="search" placeholder="Try sneakers or headphones" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <p className="panel-hint" role="status">{queryText ? `${results.length} ${results.length === 1 ? "find" : "finds"}` : "Search by product name or category."}</p>
      {queryText && results.length === 0 && <p>No matches. Try a different search.</p>}
      <ul className="search-results">
        {results.map((item) => <li key={item.slug}><Link href={productHref(item.slug)} onClick={close}><Image src={productImage(item.slug)} alt="" width={54} height={54} unoptimized={Boolean(item.photo)} /><span>{item.name}<small>{categoryLabel(item.category)} · {formatPrice(localPrice(item.price, market), market)}</small></span><ArrowUpRight size={18} aria-hidden="true" /></Link></li>)}
      </ul>
    </>
  );
}

function BagPanel({ close }: { close: () => void }) {
  const { bag, setQty, market } = useStore();
  const [showPreview, setShowPreview] = useState(false);
  const lines = bag.flatMap((line) => {
    const product = products.find((product) => product.slug === line.slug);
    return product ? [{ ...line, product }] : [];
  });
  const subtotal = lines.reduce((total, line) => total + localPrice(line.product.price, market) * line.qty, 0);

  if (!lines.length) return <div className="empty-bag"><ShoppingBag size={31} aria-hidden="true" /><p>Your bag is empty.</p><Link className="button button-primary" href="/shop" onClick={close}>Browse drops</Link><RegionSelect id="empty-bag-region" /></div>;

  return (
    <>
      <ul className="bag-lines">
        {lines.map((line) => {
          const { slug, variant, colour, qty, product } = line;
          const selection = product.colourways?.find(({ id }) => id === colour);
          const label = [product.name, selection?.label, variant].filter(Boolean).join(", ");
          return <li key={bagKey(line)}>
            <Image src={selection?.image ?? productImage(slug)} alt="" width={72} height={72} unoptimized={Boolean(product.photo)} />
            <div className="bag-line-details">
              <Link href={productHref(slug, colour, variant)} onClick={close}>{product.name}</Link>
              {selection && <small>{selection.label}</small>}
              {variant && <small>{variant}</small>}
              <QuantityStepper quantity={qty} item={label} onChange={(next) => setQty(slug, variant, next, colour)} />
            </div>
            <div className="bag-line-end"><strong>{formatPrice(localPrice(product.price, market) * qty, market)}</strong><button type="button" className="text-button" onClick={() => setQty(slug, variant, 0, colour)}>Remove<span className="sr-only"> {label}</span></button></div>
          </li>;
        })}
      </ul>
      <div className="bag-summary">
        <RegionSelect id="bag-region" />
        <div><strong>Subtotal</strong><strong>{formatPrice(subtotal, market)} {markets[market].currency}</strong></div>
        <p className="panel-hint">Preview prices exclude shipping and applicable taxes.</p>
        <button type="button" className="button button-primary" onClick={() => setShowPreview(true)}>Checkout preview</button>
        {showPreview && <p role="status" className="checkout-message">Checkout is a preview. Payments and orders will open at launch.</p>}
      </div>
    </>
  );
}

type Panel = "search" | "bag" | "menu";

export function Header() {
  const pathname = usePathname();
  const [panel, setPanel] = useState<Panel | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const searchInput = useRef<HTMLInputElement | null>(null);
  const { bag, bagRevision } = useStore();
  const count = bag.reduce((total, line) => total + line.qty, 0);
  function open(next: Panel, button: HTMLButtonElement) { trigger.current = button; setPanel(next); }
  const close = () => setPanel(null);

  return (
    <>
      <div className="announcement"><Link href="/collections/new">New drops. Fresh finds. Discover what&apos;s popping.</Link></div>
      <header className="site-header">
        <div className="shell header-inner">
          <button type="button" className="icon-button mobile-menu" aria-label="Open menu" aria-haspopup="dialog" onClick={(e) => open("menu", e.currentTarget)}><Menu size={23} /></button>
          <Link href="/" className="header-logo" aria-label="POPDROPS home"><Image priority src="/brand/popdrops-primary-light.svg" alt="POPDROPS" width={176} height={32} /></Link>
          <nav className="main-nav" aria-label="Main navigation">{nav.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}</nav>
          <div className="header-actions">
            <button type="button" className="icon-button" aria-haspopup="dialog" aria-label="Search" onClick={(e) => open("search", e.currentTarget)}><Search size={22} /></button>
            <Link href="/saved" className="icon-button header-saved" aria-label="Saved finds"><Heart size={21} aria-hidden="true" /></Link>
            <button type="button" className="icon-button bag-trigger" aria-haspopup="dialog" aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`} onClick={(e) => open("bag", e.currentTarget)}>
              <span className="bag-visual" data-bag-pop={bagRevision > 0} key={bagRevision} aria-hidden="true">
                <ShoppingBag size={22} />
                <span className="bag-count">{count}</span>
              </span>
            </button>
          </div>
        </div>
      </header>
      <Dialog.Root open={panel !== null} onOpenChange={(next) => { if (!next) close(); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="panel-overlay" />
          <Dialog.Content className={`panel ${panel === "search" ? "panel-search" : ""}`} aria-describedby={undefined} onOpenAutoFocus={(event) => {
            if (!searchInput.current) return;
            event.preventDefault();
            searchInput.current.focus();
          }} onCloseAutoFocus={(event) => { event.preventDefault(); trigger.current?.focus(); }}>
            <div className="panel-heading">
              <Dialog.Title>{panel === "bag" ? "Your bag" : panel === "search" ? "Search drops" : "Browse POPDROPS"}</Dialog.Title>
              <Dialog.Close className="icon-button" aria-label="Close dialog"><X size={22} /></Dialog.Close>
            </div>
            {panel === "search" && <SearchPanel close={close} inputRef={searchInput} />}
            {panel === "bag" && <BagPanel close={close} />}
            {panel === "menu" && <><nav className="mobile-nav" aria-label="Mobile navigation">{[...nav, { label: "Saved finds", href: "/saved" }].map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={close}>{label}<ArrowUpRight size={19} aria-hidden="true" /></Link>)}</nav><RegionSelect id="mobile-region" /></>}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
