"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { brands, categoryLabel, productHref, productImage, shopCategories } from "@/lib/catalog";
import { catalogHref, findProducts, matchingCategories, maxSearchLength, searchQuery } from "@/lib/catalog-search";
import { formatPrice, localPrice } from "@/lib/markets";
import { ProductThumbnail } from "./product-thumbnail";
import { useStore } from "./store-context";

const previewLimit = 5;
// The brands with the most finds, typed into the empty field one after another.
const featuredBrands = [...brands].sort((a, b) => b.count - a.count).slice(0, 6);
const hintWords = featuredBrands.map(({ name }) => name);

/** Types each word, holds it, erases it, then moves to the next. */
function useTypedHint(words: string[], paused: boolean) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (paused) return;
    let word = 0;
    let length = 0;
    let erasing = false;
    let timer = window.setTimeout(function tick() {
      length += erasing ? -1 : 1;
      setText(words[word].slice(0, length));
      let delay = erasing ? 35 : 80;
      if (!erasing && length === words[word].length) { erasing = true; delay = 1500; }
      else if (erasing && length === 0) { erasing = false; word = (word + 1) % words.length; delay = 350; }
      timer = window.setTimeout(tick, delay);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [words, paused]);
  return text;
}

export function SearchPanel({ close, inputRef }: { close: () => void; inputRef: RefObject<HTMLInputElement | null> }) {
  const router = useRouter();
  const inputId = useId();
  const resultsRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const { pricing } = useStore();
  const query = searchQuery(value);
  const { items, approximate } = findProducts(query);
  const groups = query ? matchingCategories(query) : shopCategories;
  const fullResults = catalogHref("/shop", { q: query });
  const stillHint = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const typed = useTypedHint(hintWords, stillHint || Boolean(value));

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
        <label className="sr-only" htmlFor={inputId}>Search products</label>
        <div className="search-field search-field-hero">
          <Search size={22} aria-hidden="true" />
          <input id={inputId} ref={inputRef} type="search" name="q" maxLength={maxSearchLength} autoComplete="off" value={value} onChange={(event) => setValue(event.target.value)} />
          {!value && <span className="search-hint" aria-hidden="true">Search {stillHint ? "products or brands" : <>{typed}<span className="search-caret" /></>}</span>}
          {value && <button type="button" className="icon-button search-clear" aria-label="Clear search" onClick={() => { setValue(""); inputRef.current?.focus(); }}><X size={18} aria-hidden="true" /></button>}
          <button className="search-submit" type="submit" aria-label="Search"><ArrowRight size={20} aria-hidden="true" /></button>
        </div>
      </form>
      <div className="search-panel-results" ref={resultsRef}>
        <p className="panel-hint search-count" role="status">
          {query && (items.length ? `${items.length} ${approximate ? "close " : ""}${items.length === 1 ? "match" : "matches"}` : "No products match your search.")}
        </p>
        {items.length > 0 && <ul className="search-results" aria-label="Product suggestions">
          {items.slice(0, previewLimit).map((item) => <li key={item.slug}>
            <Link href={productHref(item.slug)} prefetch={false} onNavigate={close} data-search-suggestion>
              <ProductThumbnail src={productImage(item.slug)} width={48} height={48} unoptimized={Boolean(item.photo)} />
              <span>{item.name}<small>{categoryLabel(item.category)}</small></span>
              <strong>{formatPrice(localPrice(item.price, pricing), pricing)}</strong>
            </Link>
          </li>)}
        </ul>}
        {items.length > previewLimit && <Link className="inline-link search-all" href={fullResults} onNavigate={close} data-search-suggestion>
          View all {items.length} matches
        </Link>}
        {groups.length > 0 && <nav className="search-categories" aria-label={query ? "Matching aisles" : "Browse aisles"}>
          <p>{query ? "Matching aisles" : "Browse aisles"}</p>
          <div className="chips">{groups.map(({ label, slug }) => (
            <Link className="chip" href={`/collections/${slug}`} key={slug} onNavigate={close} data-search-suggestion>{label}</Link>
          ))}</div>
        </nav>}
        {!query && <nav className="search-categories" aria-label="Shop by brand">
          <p>Shop by brand</p>
          <div className="chips">{featuredBrands.map(({ name, slug }) => (
            <Link className="chip" href={catalogHref("/shop", { brand: slug })} key={slug} onNavigate={close} data-search-suggestion>{name}</Link>
          ))}</div>
        </nav>}
        {query && !items.length && !groups.length && (
          <Link href="/categories" className="inline-link search-all" onNavigate={close} data-search-suggestion>Browse aisles</Link>
        )}
      </div>
    </div>
  );
}
