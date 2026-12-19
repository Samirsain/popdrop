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
          <p>Browse recent arrivals in fashion, bags, footwear, watches, glasses and action figures.</p>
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

type Mood = { slug: string; title: string; description: string; count: number; products: Product[] };

function MoodDetail({ mood }: { mood: Mood }) {
  return (
    <div className="mood-detail">
      <p>{mood.description}</p>
      <Link className="mood-link" href={`/collections/${mood.slug}`}>View the edit · <span className="num">{mood.count}</span> pieces <ArrowRight size={15} aria-hidden="true" /></Link>
    </div>
  );
}

/** Shop by mood: edits that cut across aisles. Pick one on the left (chips on smaller screens); its first four pieces show as real product cards. */
export function ShopByMood({ moods }: { moods: Mood[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const mood = moods[open];
  if (!mood) return null;
  return (
    <section className="mood" aria-labelledby={`${id}-title`}>
      <div className="container">
        <p className="mood-eyebrow">The edits</p>
        <h2 id={`${id}-title`} className="mood-title">Shop by mood.</h2>
        <p className="mood-lede">Four edits that cut across every aisle.</p>
        <div className="mood-grid">
          <div>
            <ul className="mood-list" role="list">
              {moods.map((item, index) => (
                <li key={item.slug} data-open={index === open}>
                  <button type="button" aria-pressed={index === open} aria-controls={`${id}-cards`} onClick={() => setOpen(index)}>
                    <span className="mood-num num" aria-hidden="true">{pad(index + 1)}</span>
                    <span className="mood-name">{item.title}</span>
                  </button>
                  {index === open && <MoodDetail mood={item} />}
                </li>
              ))}
            </ul>
            {/* Smaller screens show the moods as chips, so the open mood's line and link sit under the row instead. */}
            <div className="mood-detail-below"><MoodDetail mood={mood} /></div>
          </div>
          <div className="mood-cards" id={`${id}-cards`} key={mood.slug}>
            {mood.products.slice(0, 4).map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
