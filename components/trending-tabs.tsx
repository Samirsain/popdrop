"use client";

import { useState } from "react";
import { ProductCard } from "./product-card";
import type { Product } from "@/lib/catalog";

/** Trending products with one tab per aisle; the tabs only filter what is already on the page. */
export function TrendingTabs({ products, aisles }: { products: Product[]; aisles: { slug: string; label: string }[] }) {
  const [aisle, setAisle] = useState("");
  const shown = (aisle ? products.filter((product) => product.category === aisle) : products).slice(0, 5);
  return (
    <>
      <div className="about-tabs" role="group" aria-label="Show trending products from">
        {[{ slug: "", label: "All" }, ...aisles].map(({ slug, label }) => (
          <button key={slug || "all"} type="button" aria-pressed={aisle === slug} onClick={() => setAisle(slug)}>{label}</button>
        ))}
      </div>
      <div className="about-trending card-grid">{shown.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
    </>
  );
}
