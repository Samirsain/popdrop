"use client";

import Link from "next/link";
import { useEffect, useId, useSyncExternalStore } from "react";
import { categoryLabel, pickForYou, productHref, productImage } from "@/lib/catalog";
import { readSeen, rememberSeen } from "@/lib/interests";
import { formatPrice, localPrice } from "@/lib/markets";
import { ProductCard } from "./product-card";
import { ProductThumbnail } from "./product-thumbnail";
import { useStore } from "./store-context";

// Cookies have no change event; each mount reads the current value.
const noSubscription = () => () => {};

/** Puts this product at the front of the pd_seen cookie when its page opens. */
export function useRecordView(slug: string) {
  useEffect(() => {
    document.cookie = rememberSeen(document.cookie, slug, location.protocol === "https:");
  }, [slug]);
}

/** Four products for an empty bag: like what this browser viewed and saved, or trending ones without history. */
export function PickedForYou({ layout, onNavigate }: { layout: "list" | "cards"; onNavigate?: () => void }) {
  const titleId = useId();
  const { favorites, pricing } = useStore();
  const cookies = useSyncExternalStore(noSubscription, () => document.cookie, () => "");
  const { items, personal } = pickForYou(readSeen(cookies), favorites);
  const Heading = layout === "cards" ? "h2" : "h3";

  return (
    <section className="picks" data-layout={layout} aria-labelledby={titleId}>
      <Heading id={titleId} className="picks-title">{personal ? "Picked for you" : "Trending now"}</Heading>
      {personal && <p className="picks-note">Based on what you viewed and saved.</p>}
      {layout === "cards"
        ? <div className="card-grid">{items.map((item) => <ProductCard key={item.slug} product={item} />)}</div>
        : <ul className="search-results" role="list">
          {items.map((item) => <li key={item.slug}>
            <Link href={productHref(item.slug)} onClick={onNavigate}>
              <ProductThumbnail src={productImage(item.slug)} width={56} height={56} unoptimized={Boolean(item.photo)} />
              <span>{item.name}<small>{categoryLabel(item.category)}</small></span>
              <strong className="num">{formatPrice(localPrice(item.price, pricing), pricing)}</strong>
            </Link>
          </li>)}
        </ul>}
    </section>
  );
}
