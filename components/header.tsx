"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { productHref, productImage, shopCategories } from "@/lib/catalog";
import { bagKey, describeLine } from "@/lib/bag";
import { formatPrice } from "@/lib/markets";
import { sheetDrag } from "./motion/sheet-drag";
import { PickedForYou } from "./picked-for-you";
import { QuantityStepper } from "./product-card";
import { SearchPanel } from "./search-panel";
import { useStore } from "./store-context";
import { StorefrontPortal } from "./ui/storefront-portal";

const more = [{ label: "Women", href: "/collections/women" }, { label: "Men", href: "/collections/men" }];
const primaryLinks = [{ label: "Shop all", href: "/shop" }, ...more, { label: "New in", href: "/collections/new" }];

export function RegionSelect({ id }: { id: string }) {
  const { market, setMarket, countries } = useStore();
  return (
    <label className="region-field" htmlFor={id}><span>Country and currency</span>
      <select id={id} value={market} onChange={(event) => setMarket(event.target.value)}>
        {countries.map(({ code, name, currency }) => <option key={code} value={code}>{name} ({currency})</option>)}
      </select>
    </label>
  );
}

function BagPanel({ close, emptyArt }: { close: () => void; emptyArt?: ReactNode }) {
  const { added, bag, setQty, pricing } = useStore();
  const existing = new Set(bag.map(bagKey));
  const additions = added.filter((line) => existing.has(bagKey(line)));
  const highlights = new Set(additions.map(bagKey));
  const lines = bag.map((line) => describeLine(line, pricing)).filter((line) => line !== null)
    .sort((first, second) => Number(highlights.has(bagKey(second))) - Number(highlights.has(bagKey(first))));
  const count = lines.reduce((total, line) => total + line.qty, 0);
  const subtotal = lines.reduce((total, line) => total + line.total, 0);
  const saved = lines.reduce((total, line) => total + line.retail - line.total, 0);

  if (!lines.length) return (
    <div className="bag-empty">
      {emptyArt ?? <ShoppingBag className="empty-icon" size={56} strokeWidth={1.6} aria-hidden="true" />}
      <p className="bag-empty-title">Your bag is empty.</p>
      <p className="bag-empty-note">Everything here is 30% under listed retail.</p>
      <Link className="button button-primary" href="/shop" onClick={close}>Shop all products <ArrowRight size={18} aria-hidden="true" /></Link>
      <PickedForYou layout="list" onNavigate={close} />
    </div>
  );

  return (
    <>
      {additions.length > 0 && (
        <p className="bag-added" role="status"><Check size={18} strokeWidth={2.5} aria-hidden="true" />
          <span><strong>Added to bag</strong> {additions.length === 1
            ? describeLine(additions[0], pricing)?.label
            : `${additions.reduce((total, line) => total + line.qty, 0)} items`}</span>
        </p>
      )}
      <p className="bag-count-line" aria-live="polite">{count} {count === 1 ? "item" : "items"}</p>
      <ul className="bag-lines" role="list">
        {lines.map((line) => {
          const { slug, variant, colour, qty, product, colourway, label } = line;
          return <li key={bagKey(line)} data-just-added={highlights.has(bagKey(line))}>
            <Image src={colourway?.image ?? productImage(slug)} alt="" width={80} height={100} />
            <div className="bag-line-details">
              <Link href={productHref(slug, colour, variant)} onClick={close}>{product.name}</Link>
              {colourway && <small>{colourway.label}</small>}
              {variant && <small>Size {variant}</small>}
              <QuantityStepper quantity={qty} item={label} onChange={(next) => setQty(slug, variant, next, colour)} />
            </div>
            <div className="bag-line-end"><strong className="num">{formatPrice(line.total, pricing)}</strong><button type="button" className="text-button" onClick={() => setQty(slug, variant, 0, colour)}>Remove<span className="sr-only"> {label}</span></button></div>
          </li>;
        })}
      </ul>
      <div className="bag-summary">
        <RegionSelect id="bag-region" />
        <dl className="bag-totals">
          <div className="bag-subtotal"><dt>Subtotal</dt><dd className="num">{formatPrice(subtotal, pricing)} {pricing.currency}</dd></div>
          {saved > 0 && <div><dt>You save on brand retail</dt><dd className="num">{formatPrice(saved, pricing)}</dd></div>}
          <div><dt>Shipping and tax</dt><dd>Pending for live orders</dd></div>
        </dl>
        <Link href="/checkout" className="button button-primary" onClick={close}>Continue to checkout</Link>
        <p className="bag-notice">Preview store: checkout runs in test mode and no order ships.</p>
        <button type="button" className="text-button" onClick={close}>Keep shopping</button>
      </div>
    </>
  );
}

type Panel = "search" | "menu";

export function Header({ showAccount, emptyBagArt }: { showAccount: boolean; emptyBagArt?: ReactNode }) {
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
  const close = () => { closeBag(); setBrowsePanel(null); };
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <>
      <p className="price-banner"><Link href="/collections/deals">Every price is 30% under listed retail.</Link></p>
      <header className="site-header">
        <div className="container header-bar">
          <button type="button" className="icon-button header-menu" aria-label="Open menu" aria-haspopup="dialog" onClick={() => setBrowsePanel("menu")}><Menu size={22} aria-hidden="true" /></button>
          <Link href="/" className="header-logo" aria-label="POPDROPS home"><Image src="/brand/popdrops-primary-light.svg" alt="POPDROPS" width={628} height={112} loading="eager" /></Link>
          <nav className="header-nav" aria-label="Categories">
            {primaryLinks.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
          </nav>
          <div className="header-actions">
            <button type="button" className="icon-button header-search" aria-haspopup="dialog" aria-label="Search" disabled={!ready} onClick={() => setBrowsePanel("search")}><Search size={21} aria-hidden="true" /></button>
            {showAccount && <Link href="/account" prefetch={false} className="icon-button header-account" aria-label="Your account"><UserRound size={21} aria-hidden="true" /></Link>}
            <Link href="/saved" className="icon-button header-saved" aria-label="Saved finds" aria-current={current("/saved")}><Heart size={21} aria-hidden="true" /></Link>
            <button ref={bagButton} type="button" className="bag-button" aria-haspopup="dialog" aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`} onClick={openBag}>
              <ShoppingBag size={20} aria-hidden="true" />
              <span className="bag-count num" data-bag-pop={bagRevision > 0} key={bagRevision} aria-hidden="true">{count}</span>
            </button>
          </div>
        </div>
      </header>
      <Dialog.Root open={panel !== null} onOpenChange={(next) => { if (!next) close(); }}>
        <StorefrontPortal>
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
            {/* Only search enters here; the menu and the bag (a side drawer or a bottom sheet) use editorial.css. */}
            <m.div className="panel" data-panel={panel ?? undefined}
              initial={reduced || panel !== "search" ? false : { opacity: .6, y: -12 }}
              animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: .26, ease: [.16, 1, .3, 1] }}>
              <div className="panel-heading" {...(panel === "bag" && sheetDrag(close))}>
                <div className="panel-title">
                  <Dialog.Title ref={title} tabIndex={-1}>{panel === "bag" ? "Your bag" : panel === "search" ? "Search POPDROPS" : "Menu"}{panel === "bag" && added.length > 0 && <span className="sr-only">, items added</span>}</Dialog.Title>
                  {panel === "search" && <p className="panel-sub">Find products, brands and more</p>}
                </div>
                <Dialog.Close className="icon-button" aria-label="Close"><X size={22} aria-hidden="true" /></Dialog.Close>
              </div>
              {panel === "search" && <SearchPanel close={close} inputRef={searchInput} />}
              {panel === "bag" && <BagPanel close={close} emptyArt={emptyBagArt} />}
              {panel === "menu" && <>
                <nav className="menu-nav" aria-label="Menu">
                  {shopCategories.map(({ slug, label }, index) => (
                    <Link key={slug} href={`/collections/${slug}`} aria-current={current(`/collections/${slug}`)} onClick={close}>
                      <span style={{ animationDelay: `${0.2 + index * 0.06}s` }}>{label}<small className="mono" aria-hidden="true">Aisle {index + 1}</small></span>
                    </Link>
                  ))}
                </nav>
                <nav className="menu-links" aria-label="More">
                  {[{ label: "All products", href: "/shop" }, ...more, { label: "New in", href: "/collections/new" }, { label: "Biggest savings", href: "/collections/deals" }, { label: "Under $100", href: "/collections/under" }, { label: "Saved finds", href: "/saved" }].map(({ href, label }) => (
                    <Link key={href} href={href} aria-current={current(href)} onClick={close}>{label}</Link>
                  ))}
                  {showAccount && <Link href="/account" prefetch={false} onClick={close}>Your account</Link>}
                </nav>
                <RegionSelect id="menu-region" />
              </>}
            </m.div>
          </Dialog.Content>
        </StorefrontPortal>
      </Dialog.Root>
    </>
  );
}
