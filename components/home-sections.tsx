"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { productHref, productImage, type Product } from "@/lib/catalog";
import { Price, ProductCard } from "./product-card";

const pad = (value: number) => String(value).padStart(2, "0");

/** Just landed: a featured find beside a staggered rail, with keyboard-accessible arrows and native touch scrolling. */
export function NewArrivals({ products, featured }: { products: Product[]; featured?: Product }) {
  const [edges, setEdges] = useState({ previous: false, next: true });
  const rail = useRef<HTMLDivElement>(null);
  const railId = useId();
  useEffect(() => {
    const section = rail.current;
    if (!section) return;
    const update = () => {
      const previous = section.scrollLeft > 1;
      const next = section.scrollLeft + section.clientWidth < section.scrollWidth - 1;
      setEdges((current) => current.previous === previous && current.next === next ? current : { previous, next });
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(section);
    section.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      section.removeEventListener("scroll", update);
    };
  }, []);
  function move(direction: -1 | 1) {
    const section = rail.current;
    if (!section) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    section.scrollBy({ left: direction * section.clientWidth * 0.8, behavior });
  }
  const colour = featured?.colourways?.[0]?.label;
  return (
    <>
      <div className="arrivals-head">
        <div>
          <p className="kicker"><span className="num">01</span> — New in</p>
          <h2 id="new-title" className="display-head" data-reveal>Just landed</h2>
        </div>
        <div className="arrivals-intro">
          <p>Browse recent arrivals in fashion, footwear, watches and action figures.</p>
          <Link className="text-link" href="/collections/new">View all new in <Plus size={14} aria-hidden="true" /></Link>
        </div>
        <div className="arrival-controls">
          <button type="button" className="icon-button" aria-label="Previous arrivals" aria-controls={railId}
            disabled={!edges.previous} onClick={() => move(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
          <button type="button" className="icon-button" data-tone="ink" aria-label="Next arrivals" aria-controls={railId}
            disabled={!edges.next} onClick={() => move(1)}><ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="arrivals-body">
        {featured && (
          <article className="arrival-feature" aria-labelledby="arrival-feature-title">
            <Image src={productImage(featured.slug)} alt={featured.alt} width={900} height={1125} sizes="(max-width: 63.99rem) 100vw, 34vw" />
            <div className="arrival-feature-card">
              <p className="kicker">Featured find</p>
              <h3 id="arrival-feature-title">{featured.name}</h3>
              {colour && <p className="arrival-feature-colour">{colour}</p>}
              <Price product={featured} />
              <Link className="button button-primary" href={productHref(featured.slug)}>View product<span className="sr-only">: {featured.name}</span> <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </article>
        )}
        <div id={railId} ref={rail} className="arrival-grid" role="group" aria-label="New arrivals">
          {products.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      </div>
      <p className="arrivals-foot" aria-hidden="true"><span>Scroll to explore</span><span className="num">01 — {pad(products.length)}</span></p>
    </>
  );
}

type Edit = { id: string; title: string; description: string; href: string; linkLabel: string; count: number; image: string; alt: string; cutout: boolean };

/** Women, men and accessories on the orange panel: one edit open at a time, its photo shown beside the list. */
export function ShopByEdit({ edits }: { edits: Edit[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <section className="shop-edit" aria-labelledby={`${id}-title`}>
      <p className="shop-edit-ghost" aria-hidden="true">{edits[open]?.title}</p>
      <div className="container shop-edit-grid">
        <div className="shop-edit-copy">
          <h2 id={`${id}-title`} className="display-head">Shop by edit</h2>
          <p className="shop-edit-sub">Four edits, from wardrobe to shelf.</p>
          <ol className="shop-edit-list" role="list">
            {edits.map((edit, index) => (
              <li key={edit.id} data-open={open === index}>
                <h3>
                  <button type="button" aria-expanded={open === index} aria-controls={`${id}-${edit.id}`} onClick={() => setOpen(index)}>
                    <span className="shop-edit-num num" aria-hidden="true">{pad(index + 1)}</span>
                    <span className="shop-edit-name">{edit.title}</span>
                    <Plus className="shop-edit-icon" size={22} strokeWidth={1.5} aria-hidden="true" />
                    <span className="shop-edit-count"><span className="num">{edit.count}</span> pieces</span>
                  </button>
                </h3>
                <div id={`${id}-${edit.id}`} className="shop-edit-body" hidden={open !== index}>
                  <p>{edit.description}</p>
                  <Link className="button button-light" href={edit.href}>{edit.linkLabel} <ArrowRight size={16} aria-hidden="true" /></Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="shop-edit-figure">
          {edits.map((edit, index) => (
            <Image key={edit.id} src={edit.image} alt={open === index ? edit.alt : ""} aria-hidden={open !== index} data-active={open === index} data-cutout={edit.cutout}
              fill sizes="(max-width: 47.99rem) 100vw, 46vw" unoptimized />
          ))}
        </div>
      </div>
    </section>
  );
}
