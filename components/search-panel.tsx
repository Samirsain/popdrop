"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { categories, categoryLabel, productHref, productImage } from "@/lib/catalog";
import { catalogHref, findProducts, matchingCategories, maxSearchLength, searchQuery } from "@/lib/catalog-search";
import { formatPrice, localPrice } from "@/lib/markets";
import { ProductThumbnail } from "./product-thumbnail";
import { useStore } from "./store-context";

const previewLimit = 5;

export function SearchPanel({ close, inputRef }: { close: () => void; inputRef: RefObject<HTMLInputElement | null> }) {
  const router = useRouter();
  const inputId = useId();
  const resultsRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const { market } = useStore();
  const query = searchQuery(value);
  const { items, approximate } = findProducts(query);
  const groups = query ? matchingCategories(query) : categories;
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
        <label className="sr-only" htmlFor={inputId}>Search products</label>
        <div className="search-field">
          <Search size={20} aria-hidden="true" />
          <input id={inputId} ref={inputRef} type="search" name="q" placeholder="Try sneakers or headphones" maxLength={maxSearchLength} autoComplete="off" value={value} onChange={(event) => setValue(event.target.value)} />
          {value && <button type="button" className="icon-button search-clear" aria-label="Clear search" onClick={() => { setValue(""); inputRef.current?.focus(); }}><X size={17} aria-hidden="true" /></button>}
        </div>
        <button className="button button-primary" type="submit">Search</button>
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
              <strong>{formatPrice(localPrice(item.price, market), market)}</strong>
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </li>)}
        </ul>}
        {items.length > previewLimit && <Link className="inline-link search-all" href={fullResults} onNavigate={close} data-search-suggestion>
          View all {items.length} matches <ArrowRight size={17} aria-hidden="true" />
        </Link>}
        {groups.length > 0 && <nav className="search-categories" aria-label={query ? "Matching categories" : "Browse categories"}>
          <p>{query ? "Matching categories" : "Browse categories"}</p>
          <div className="chips">{groups.map(({ label, slug }) => (
            <Link className="chip" href={`/collections/${slug}`} key={slug} onNavigate={close} data-search-suggestion>{label}</Link>
          ))}</div>
        </nav>}
        {query && !items.length && !groups.length && (
          <Link href="/categories" className="inline-link search-all" onNavigate={close} data-search-suggestion>Browse categories <ArrowRight size={17} aria-hidden="true" /></Link>
        )}
      </div>
    </div>
  );
}
