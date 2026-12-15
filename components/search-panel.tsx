"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { aisleArt, brands, categoryLabel, productHref, productImage, shopCategories } from "@/lib/catalog";
import { catalogHref, findProducts, matchingCategories, maxSearchLength, searchQuery } from "@/lib/catalog-search";
import { formatPrice, productPrice } from "@/lib/markets";
import { ProductThumbnail } from "./product-thumbnail";
import { useStore } from "./store-context";

const previewLimit = 5;
// The six brands with the most finds, each with its logo from public/brands (sources.json): the viewBox aspect and a height
// that evens out marks and wordmarks.
const brandLogos = [
  ["adidas", "adidas", 24 / 15.07, 20], ["Fossil", "fossil", 132.393 / 25.507, 12], ["Swatch", "swatch", 744.094 / 162.283, 14],
  ["Carhartt WIP", "carhartt-wip-mark", 37.367 / 39.523, 24], ["Bandai", "bandai", 13.7 / 13.3, 22], ["Casio", "casio", 298 / 56.4, 13],
] as const;
const featuredBrands = brandLogos.flatMap(([name, logo, aspect, height]) => {
  const brand = brands.find((entry) => entry.name === name);
  return brand ? [{ name, slug: brand.slug, logo, height, width: Math.round(aspect * height) }] : [];
});

/**
 * The search overlay, after the owner's reference (public/graphics/image copy 7.png, 15 Dec 2026): one large field with live
 * product suggestions while typing, then the aisles as product cards and the top brands as logo chips. Enter opens every match.
 */
export function SearchPanel({ close, inputRef }: { close: () => void; inputRef: RefObject<HTMLInputElement | null> }) {
  const router = useRouter();
  const inputId = useId();
  const aislesId = useId();
  const brandsId = useId();
  const resultsRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const { pricing } = useStore();
  const query = searchQuery(value);
  const { items, approximate } = findProducts(query);
  const groups = query ? matchingCategories(query) : shopCategories;
  const fullResults = catalogHref("/shop", { q: query });

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const options = Array.from(resultsRef.current?.querySelectorAll<HTMLAnchorElement>("[data-search-suggestion]") ?? []);
    const index = options.findIndex((option) => option === event.target);
    if (!options.length || (event.target !== inputRef.current && index < 0)) return;
    event.preventDefault();
    if (event.target === inputRef.current) {
      options[event.key === "ArrowDown" ? 0 : options.length - 1].focus();
    } else if (event.key === "ArrowUp" && index === 0) {
      inputRef.current?.focus();
    } else {
      options[Math.max(0, Math.min(index + (event.key === "ArrowDown" ? 1 : -1), options.length - 1))]?.focus();
    }
  }

  return (
    <div className="search-panel-body" onKeyDown={moveFocus}>
      <form className="search-panel-form" action="/shop" role="search" onSubmit={(event) => {
        event.preventDefault();
        close();
        router.push(fullResults);
      }}>
        <label className="sr-only" htmlFor={inputId}>Search products, brands or categories</label>
        <div className="search-field search-field-hero">
          <Search size={22} aria-hidden="true" />
          <input id={inputId} ref={inputRef} type="search" name="q" maxLength={maxSearchLength} autoComplete="off" enterKeyHint="search"
            placeholder="Search for products, brands or categories…" value={value} onChange={(event) => setValue(event.target.value)} />
          {value && <button type="button" className="icon-button search-clear" aria-label="Clear search" onClick={() => { setValue(""); inputRef.current?.focus(); }}><X size={18} aria-hidden="true" /></button>}
          <button className="search-submit" type="submit" aria-label="Search"><ArrowRight size={20} aria-hidden="true" /></button>
        </div>
      </form>
      <div className="search-panel-results" ref={resultsRef}>
        {query && <p className="panel-hint search-count" role="status">
          {items.length ? `${items.length} ${approximate ? "close " : ""}${items.length === 1 ? "match" : "matches"}` : "No products match your search."}
        </p>}
        {items.length > 0 && <ul className="search-results" aria-label="Product suggestions">
          {items.slice(0, previewLimit).map((item) => <li key={item.slug}>
            <Link href={productHref(item.slug)} prefetch={false} onNavigate={close} data-search-suggestion>
              <ProductThumbnail src={productImage(item.slug)} width={56} height={56} unoptimized={Boolean(item.photo)} />
              <span>{item.name}<small>{categoryLabel(item.category)}</small></span>
              <strong>{formatPrice(productPrice(item, pricing), pricing)}</strong>
            </Link>
          </li>)}
        </ul>}
        {items.length > previewLimit && <Link className="inline-link search-all" href={fullResults} onNavigate={close} data-search-suggestion>
          View all {items.length} matches
        </Link>}
        {groups.length > 0 && <nav className="search-section" aria-labelledby={aislesId}>
          <div className="search-section-head">
            <h3 id={aislesId}>{query ? "Matching categories" : "Browse categories"}</h3>
            <Link className="search-view-all" href="/categories" onNavigate={close}>View all <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ul className="search-aisles" role="list">{groups.map(({ label, slug }) => {
            const { src, width, height } = aisleArt[slug];
            return <li key={slug}><Link href={`/collections/${slug}`} onNavigate={close} data-search-suggestion>
              <span className="search-aisle-art"><Image src={src} alt="" width={width} height={height} sizes="(max-width: 47.99rem) 40vw, 12rem" /></span>
              {label}
            </Link></li>;
          })}</ul>
        </nav>}
        {!query && <nav className="search-section" aria-labelledby={brandsId}>
          <div className="search-section-head">
            <h3 id={brandsId}>Shop by brand</h3>
            <Link className="search-view-all" href="/categories" onNavigate={close}>View all <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ul className="search-brands" role="list">{featuredBrands.map(({ name, slug, logo, width, height }) => (
            <li key={slug}><Link href={catalogHref("/shop", { brand: slug })} onNavigate={close} data-search-suggestion>
              <Image src={`/brands/${logo}.svg`} alt="" width={width} height={height} unoptimized style={{ height }} />{name}
            </Link></li>
          ))}</ul>
        </nav>}
        {query && !items.length && !groups.length && (
          <Link href="/categories" className="inline-link search-all" onNavigate={close} data-search-suggestion>Browse categories</Link>
        )}
      </div>
    </div>
  );
}
