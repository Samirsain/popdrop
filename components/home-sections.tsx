"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useId, useState } from "react";
import { type Product } from "@/lib/catalog";
import { ProductCard } from "./product-card";

const pad = (value: number) => String(value).padStart(2, "0");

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
        <h2 id={`${id}-title`} className="display-head">Shop by <em>mood.</em></h2>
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
