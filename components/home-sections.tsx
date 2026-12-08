"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { brandOf, findProduct, productHref, productImage, savings, type Product } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-search";
import { formatPrice, localPrice } from "@/lib/markets";
import { SavingsBars } from "./motion/motion";
import { ProductCard, QuickShop } from "./product-card";
import { useStore } from "./store-context";

const arrivalViews = [{ id: "all", label: "All" }, { id: "women", label: "Women" }, { id: "men", label: "Men" }] as const;
type ArrivalView = (typeof arrivalViews)[number]["id"];

/** Just dropped: heading left, audience switch and View all right, then four real arrivals. */
export function NewArrivals({ selections }: { selections: Record<ArrivalView, Product[]> }) {
  const [view, setView] = useState<ArrivalView>("all");
  const products = selections[view];
  return (
    <>
      <div className="section-head">
        <h2 id="new-title" data-reveal>Just dropped.</h2>
        <div className="section-tools">
          <div className="pill-switch" role="group" aria-label="Show new arrivals for">
            {arrivalViews.map(({ id, label }) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
          </div>
          <Link className="text-link" href={catalogHref("/collections/new", { gender: view === "all" ? undefined : view })}>
            View all new arrivals <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
      {products.length
        ? <div className="card-grid arrival-grid">{products.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
        : <p className="muted">No new arrivals here yet. <Link href="/collections/new">See every new arrival</Link>.</p>}
    </>
  );
}

/** The pricing rule, proven on one real product: retail, our price at 70% of it, and the difference. */
export function PriceRule({ slug }: { slug: string }) {
  const { market } = useStore();
  const product = findProduct(slug);
  if (!product?.compareAt) return null;
  const money = (cents: number) => formatPrice(localPrice(cents, market), market);
  const ratio = product.price / product.compareAt;
  return (
    <figure className="proof-panel" aria-label={`Worked example: ${product.name}`}>
      <figcaption>
        <span className="kicker">Worked example</span>
        <Link href={productHref(product.slug)}>{product.name}</Link>
      </figcaption>
      <SavingsBars className="proof-bars">
        <dl>
          <div className="proof-row">
            <dt>{brandOf(product)} US retail</dt>
            <dd className="num"><del>{money(product.compareAt)}</del></dd>
            <span className="proof-bar" aria-hidden="true"><span style={{ transform: "scaleX(1)" }} /></span>
          </div>
          <div className="proof-row" data-ours>
            <dt>POPDROPS price</dt>
            <dd className="num">{money(product.price)}</dd>
            <span className="proof-bar" aria-hidden="true"><span data-bar-grow style={{ transform: `scaleX(${ratio})` }} /></span>
          </div>
          <div className="proof-row" data-saving>
            <dt>You save</dt>
            <dd className="num">{money(savings(product))}</dd>
          </div>
        </dl>
      </SavingsBars>
      <p className="proof-source">Retail price from the brand&apos;s US store, December 2026.</p>
    </figure>
  );
}

type Pair = { top: Product; bottom: Product };

function PairTile({ pair }: { pair: Pair }) {
  const { market } = useStore();
  const both = [pair.top, pair.bottom];
  const money = (cents: number) => formatPrice(cents, market);
  const total = both.reduce((sum, item) => sum + localPrice(item.price, market), 0);
  const retail = both.every((item) => item.compareAt) ? both.reduce((sum, item) => sum + localPrice(item.compareAt ?? 0, market), 0) : 0;
  return (
    <li className="pair">
      <div className="pair-photos">
        {both.map((item) => (
          <Link key={item.slug} href={productHref(item.slug)} tabIndex={-1} aria-hidden="true">
            <Image src={productImage(item.slug)} alt="" width={500} height={625} sizes="(max-width: 47.99rem) 42vw, 15vw" />
          </Link>
        ))}
      </div>
      <ul className="pair-names" role="list">
        {both.map((item) => <li key={item.slug}><span className="card-brand">{brandOf(item)}</span> <Link href={productHref(item.slug)}>{item.name}</Link></li>)}
      </ul>
      <div className="pair-foot">
        <p className="pair-price">Both <strong className="num">{money(total)}</strong>{retail > total && <del className="num"><span className="sr-only">brand retail </span>{money(retail)}</del>}</p>
        <QuickShop items={both} label="Shop the look" className="button button-outline" />
      </div>
    </li>
  );
}

/** Outfit pairs from the research sheets, switched between men's and women's. */
export function PairSwitcher({ men, women }: { men: Pair[]; women: Pair[] }) {
  const tabs = [{ id: "men", label: "Men", pairs: men }, { id: "women", label: "Women", pairs: women }];
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function move(event: KeyboardEvent) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const next = (active + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setActive(next);
    buttons.current[next]?.focus();
  }
  return (
    <div className="switcher">
      <div className="pill-switch" role="tablist" aria-label="Outfits for" onKeyDown={move}>
        {tabs.map((tab, index) => (
          <button key={tab.id} ref={(node) => { buttons.current[index] = node; }} type="button" role="tab" id={`pairs-tab-${tab.id}`}
            aria-selected={active === index} aria-controls={`pairs-${tab.id}`} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)}>{tab.label}</button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <ul key={tab.id} id={`pairs-${tab.id}`} className="pair-grid" role="tabpanel" aria-labelledby={`pairs-tab-${tab.id}`} hidden={active !== index}>
          {tab.pairs.map((pair) => <PairTile key={pair.top.slug} pair={pair} />)}
        </ul>
      ))}
    </div>
  );
}

type BrandEntry = { name: string; slug: string; count: number };

/** Brands A to Z as plain text links, filtered as you type. */
export function BrandDirectory({ brands }: { brands: BrandEntry[] }) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = needle ? brands.filter(({ name }) => name.toLowerCase().includes(needle)) : brands;
  return (
    <div className="brand-directory">
      <div className="search-field brand-search">
        <Search size={18} aria-hidden="true" />
        <label className="sr-only" htmlFor={inputId}>Find a brand</label>
        <input id={inputId} type="search" placeholder="Find a brand" autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} />
        {query && <button type="button" className="icon-button search-clear" aria-label="Clear brand search" onClick={() => setQuery("")}><X size={17} aria-hidden="true" /></button>}
      </div>
      <p className="sr-only" role="status">{needle ? `${shown.length} ${shown.length === 1 ? "brand" : "brands"} found` : ""}</p>
      {shown.length ? (
        <ul className="brand-list" role="list">
          {shown.map(({ name, slug, count }) => (
            <li key={slug}><Link href={catalogHref("/shop", { brand: slug })}>{name}</Link> <span className="brand-count num" aria-label={`${count} products`}>{count}</span></li>
          ))}
        </ul>
      ) : (
        <p className="brand-empty">No brand matches “{query.trim()}”. <button type="button" className="text-button" onClick={() => setQuery("")}>Clear search</button></p>
      )}
    </div>
  );
}
