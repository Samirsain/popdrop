"use client";

import { listedBy, savings, type Product } from "@/lib/catalog";
import { formatPrice, localPrice, productPrice } from "@/lib/markets";
import { useStore } from "./store-context";

/** The product's two prices as bars, with where the retail price comes from. */
export function PriceBars({ product }: { product: Product }) {
  const { pricing } = useStore();
  const saved = savings(product, pricing.festive);
  if (!saved || !product.compareAt) return null;
  const retail = localPrice(product.compareAt, pricing);
  const ours = productPrice(product, pricing);
  const source = listedBy(product);
  return (
    <section className="price-bars dark" aria-labelledby="price-bars-title">
      <div className="container">
        <h2 id="price-bars-title" className="display-head">Price, <em>side by side.</em></h2>
        <div className="price-bars-body">
          <dl>
            <div><dt>{source ?? "Brand's US store"}</dt><dd><i aria-hidden="true"><b data-grow /></i><span className="num">{formatPrice(retail, pricing)}</span></dd></div>
            <div data-ours><dt>POPDROPS</dt><dd><i aria-hidden="true"><b data-grow style={{ width: `${ours / retail * 100}%` }} /></i><span className="num">{formatPrice(ours, pricing)}</span></dd></div>
          </dl>
          <div className="price-bars-note">
            <p>You keep <strong className="num">{formatPrice(retail - ours, pricing)}</strong></p>
            <p className="mono">Retail price listed by {source ?? "the brand's US store"}, checked December 2026.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
