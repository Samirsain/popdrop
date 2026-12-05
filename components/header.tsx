"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { productHref, productImage } from "@/lib/catalog";
import { bagKey, describeLine } from "@/lib/bag";
import { formatPrice, isMarket, markets } from "@/lib/markets";
import { QuantityStepper } from "./product-card";
import { SearchPanel } from "./search-panel";
import { useStore } from "./store-context";

const nav = [
  { label: "Shop", href: "/shop" },
  { label: "Categories", href: "/categories" },
  { label: "Trending", href: "/collections/trending" },
  { label: "New arrivals", href: "/collections/new" },
  { label: "Shoe Atelier", href: "/collections/shoe-atelier" },
];

export function RegionSelect({ id }: { id: string }) {
  const { market, setMarket } = useStore();
  return (
    <label className="region-field" htmlFor={id}><span id={`${id}-label`}>Country / currency</span>
      <select id={id} aria-labelledby={`${id}-label`} value={market} onChange={(event) => {
        if (isMarket(event.target.value)) setMarket(event.target.value);
      }}>
        {Object.entries(markets).map(([key, item]) => <option key={key} value={key}>{item.name} · {item.currency}</option>)}
      </select>
    </label>
  );
}

function BagPanel({ close }: { close: () => void }) {
  const { added, bag, setQty, market } = useStore();
  const existing = new Set(bag.map(bagKey));
  const additions = added.filter((line) => existing.has(bagKey(line)));
  const highlights = new Set(additions.map(bagKey));
  const lines = bag.map((line) => describeLine(line, market)).filter((line) => line !== null)
    .sort((first, second) => Number(highlights.has(bagKey(second))) - Number(highlights.has(bagKey(first))));
  const count = lines.reduce((total, line) => total + line.qty, 0);
  const subtotal = lines.reduce((total, line) => total + line.total, 0);

  if (!lines.length) return <div className="empty-bag"><ShoppingBag size={31} aria-hidden="true" /><p>Your bag is empty.</p><Link className="button button-primary" href="/shop" onClick={close}>Browse drops</Link></div>;

  return (
    <>
      {additions.length > 0 && (
        <div className="bag-confirmation" role="status">
          <span className="bag-confirmation-icon"><Check size={20} strokeWidth={2.5} aria-hidden="true" /></span>
          <p><strong>Added to bag</strong><small>{additions.length === 1
            ? describeLine(additions[0], market)?.label
            : `${additions.reduce((total, line) => total + line.qty, 0)} items added`}</small></p>
        </div>
      )}
      <p className="bag-item-count" aria-live="polite">{count} {count === 1 ? "item" : "items"} in your bag</p>
      <ul className="bag-lines">
        {lines.map((line) => {
          const { slug, variant, colour, qty, product, colourway, label } = line;
          return <li key={bagKey(line)} data-just-added={highlights.has(bagKey(line))}>
            <Image src={colourway?.image ?? productImage(slug)} alt="" width={64} height={64} unoptimized={Boolean(product.photo)} />
            <div className="bag-line-details">
              <Link href={productHref(slug, colour, variant)} onClick={close}>{product.name}</Link>
              {colourway && <small>{colourway.label}</small>}
              {variant && <small>Size {variant}</small>}
              <QuantityStepper quantity={qty} item={label} onChange={(next) => setQty(slug, variant, next, colour)} />
            </div>
            <div className="bag-line-end"><strong>{formatPrice(line.total, market)}</strong><button type="button" className="text-button" onClick={() => setQty(slug, variant, 0, colour)}>Remove<span className="sr-only"> {label}</span></button></div>
          </li>;
        })}
      </ul>
      <div className="bag-summary">
        <RegionSelect id="bag-region" />
        <div><strong>Subtotal</strong><strong>{formatPrice(subtotal, market)} {markets[market].currency}</strong></div>
        <Link href="/checkout" className="button button-primary" onClick={close}>Review checkout <ArrowRight size={18} aria-hidden="true" /></Link>
        <button type="button" className="text-button bag-continue" onClick={close}>Continue shopping</button>
      </div>
    </>
  );
}

type Panel = "search" | "menu";

export function Header({ showAccount }: { showAccount: boolean }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [browsePanel, setBrowsePanel] = useState<Panel | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const bagButton = useRef<HTMLButtonElement | null>(null);
  const searchInput = useRef<HTMLInputElement | null>(null);
  const title = useRef<HTMLHeadingElement | null>(null);
  const { added, bag, bagRevision, bagOpen, openBag, closeBag, ready } = useStore();
  const panel = bagOpen ? "bag" : browsePanel;
  const count = bag.reduce((total, line) => total + line.qty, 0);
  function open(next: Panel) { setBrowsePanel(next); }
  const close = () => { closeBag(); setBrowsePanel(null); };

  return (
    <>
      <div className="announcement"><Link href="/collections/new">New drops. Fresh finds. Discover what&apos;s popping.</Link></div>
      <header className="site-header">
        <div className="shell header-inner">
          <button type="button" className="icon-button mobile-menu" aria-label="Open menu" aria-haspopup="dialog" onClick={() => open("menu")}><Menu size={23} /></button>
          <Link href="/" className="header-logo" aria-label="POPDROPS home"><Image src="/brand/popdrops-primary-light.svg" alt="POPDROPS" width={628} height={112} loading="eager" /></Link>
          <nav className="main-nav" aria-label="Main navigation">{nav.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}</nav>
          <div className="header-actions">
            <button type="button" className="icon-button search-trigger" aria-haspopup="dialog" aria-label="Search" disabled={!ready} onClick={() => open("search")}><Search size={21} aria-hidden="true" /><span aria-hidden="true">Search</span></button>
            <Link href="/saved" className="icon-button header-saved" aria-label="Saved finds"><Heart size={21} aria-hidden="true" /></Link>
            <button ref={bagButton} type="button" className="icon-button bag-trigger" aria-haspopup="dialog" aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`} onClick={openBag}>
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
          <Dialog.Content asChild aria-describedby={undefined} onOpenAutoFocus={(event) => {
            event.preventDefault();
            trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            (searchInput.current ?? title.current)?.focus();
          }} onCloseAutoFocus={(event) => {
            event.preventDefault();
            const previous = trigger.current;
            (previous?.isConnected && previous !== document.body ? previous : bagButton.current)?.focus({ preventScroll: true });
          }}>
            <m.div className={`panel panel-motion ${panel === "search" ? "panel-search" : panel === "bag" ? "panel-bag" : ""}`}
              initial={reduced ? false : panel === "search" ? { opacity: .7, y: -8 } : { opacity: .8, x: 24 }}
              animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: .24, ease: [.2, .8, .2, 1] }}>
              <div className="panel-heading">
                <Dialog.Title ref={title} tabIndex={-1}>{panel === "bag" ? "Your bag" : panel === "search" ? "Search drops" : "Browse POPDROPS"}{panel === "bag" && added.length > 0 && <span className="sr-only">, items added</span>}</Dialog.Title>
                <Dialog.Close className="icon-button" aria-label="Close dialog"><X size={22} /></Dialog.Close>
              </div>
              {panel === "search" && <SearchPanel close={close} inputRef={searchInput} />}
              {panel === "bag" && <BagPanel close={close} />}
              {panel === "menu" && <>
                <nav className="mobile-nav" aria-label="Mobile navigation">
                  {[...nav, { label: "Saved finds", href: "/saved" }].map(({ href, label }) => (
                    <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={close}>{label}<ArrowUpRight size={19} aria-hidden="true" /></Link>
                  ))}
                  {showAccount && <Link href="/account" prefetch={false} onClick={close}>Your account <ArrowUpRight size={19} aria-hidden="true" /></Link>}
                </nav>
                <RegionSelect id="mobile-region" />
              </>}
            </m.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
