"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { brandOf, findProduct, productHref, productImage, savings, type Product } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-search";
import { formatPrice, localPrice } from "@/lib/markets";
import { ProductCard } from "./product-card";
import { useStore } from "./store-context";

const arrivalViews = [{ id: "all", label: "All" }, { id: "women", label: "Women" }, { id: "men", label: "Men" }] as const;
type ArrivalView = (typeof arrivalViews)[number]["id"];

export function NewArrivals({ selections }: { selections: Record<ArrivalView, Product[]> }) {
  const [view, setView] = useState<ArrivalView>("all");
  return (
    <>
      <div className="arrival-controls" role="group" aria-label="Filter new arrivals">
        {arrivalViews.map(({ id, label }) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
      </div>
      <div className="card-grid arrival-grid">
        {selections[view].map((product) => <ProductCard key={product.slug} product={product} />)}
      </div>
      <Link className="text-link arrival-link" href={catalogHref("/collections/new", { gender: view === "all" ? undefined : view })}>
        View all new arrivals <ArrowUpRight size={15} aria-hidden="true" />
      </Link>
    </>
  );
}

/** The pricing rule, worked through on one real product. */
export function PriceRule({ slug }: { slug: string }) {
  const { market } = useStore();
  const product = findProduct(slug);
  if (!product?.compareAt) return null;
  const money = (cents: number) => formatPrice(localPrice(cents, market), market);
  return (
    <figure className="rule-label" aria-label={`Worked example: ${product.name}`}>
      <figcaption><Link href={productHref(product.slug)}>{product.name}</Link></figcaption>
      <dl>
        <div><dt>{brandOf(product)} retail</dt><dd className="num"><del>{money(product.compareAt)}</del></dd></div>
        <div><dt>POPDROPS price</dt><dd className="num">{money(product.price)}</dd></div>
        <div><dt>You keep</dt><dd className="num">{money(savings(product))}</dd></div>
      </dl>
    </figure>
  );
}

type Pair = { top: Product; bottom: Product };

function PairTile({ pair }: { pair: Pair }) {
  const { market } = useStore();
  const both = [pair.top, pair.bottom];
  const money = (cents: number) => formatPrice(localPrice(cents, market), market);
  const total = both.reduce((sum, item) => sum + item.price, 0);
  const retail = both.reduce((sum, item) => sum + (item.compareAt ?? item.price), 0);
  return (
    <li className="pair">
      <div className="pair-photos" aria-hidden="true">
        {both.map((item) => <Image key={item.slug} src={productImage(item.slug)} alt="" width={500} height={625} sizes="(max-width: 60rem) 45vw, 15vw" />)}
      </div>
      <ul className="pair-names" role="list">
        {both.map((item) => <li key={item.slug}><Link href={productHref(item.slug)}>{item.name}</Link></li>)}
      </ul>
      <p className="pair-price">Both <strong className="num">{money(total)}</strong> <del className="num"><span className="sr-only">brand retail </span>{money(retail)}</del></p>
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
      <div className="segmented" role="tablist" aria-label="Outfits for" onKeyDown={move}>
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
