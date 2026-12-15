"use client";

import Link from "next/link";
import { useEffect, useId, useSyncExternalStore } from "react";
import { categoryLabel, pickForYou, productHref, productImage } from "@/lib/catalog";
import { readSeen, rememberSeen } from "@/lib/interests";
import { formatPrice, productPrice } from "@/lib/markets";
import { Favorite, ProductCard } from "./product-card";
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

/**
 * Four products for an empty bag: like what this browser viewed and saved, or trending ones without history. In the bag
 * drawer they are small cards two across (photo with a save heart, name, aisle, price); on checkout, full product cards.
 */
export function PickedForYou({ layout, onNavigate }: { layout: "list" | "cards"; onNavigate?: () => void }) {
  const titleId = useId();
  const { favorites, pricing } = useStore();
  const cookies = useSyncExternalStore(noSubscription, () => document.cookie, () => "");
  const { items, personal } = pickForYou(readSeen(cookies), favorites);
  const Heading = layout === "cards" ? "h2" : "h3";

  return (
    <section className="picks" data-layout={layout} aria-labelledby={titleId}>
      <div className="picks-head">
        <Heading id={titleId} className="picks-title">{personal ? "Picked for you" : "Trending now"}</Heading>
        {layout === "list" && <Link className="picks-more" href="/shop" onClick={onNavigate}>See more</Link>}
      </div>
      {personal && <p className="picks-note">Based on what you viewed and saved.</p>}
      {layout === "cards"
        ? <div className="card-grid">{items.map((item) => <ProductCard key={item.slug} product={item} />)}</div>
        : <ul className="picks-grid" role="list">
          {items.map((item) => <li key={item.slug} className="pick" data-category={item.category}>
            <Link href={productHref(item.slug)} onClick={onNavigate}>
              <span className="pick-photo"><ProductThumbnail src={productImage(item.slug)} width={300} height={375} sizes="(max-width: 30rem) 45vw, 13rem" unoptimized={Boolean(item.photo)} /></span>
              <span className="pick-name">{item.name}</span>
              <small>{categoryLabel(item.category)}</small>
              <strong className="num">{formatPrice(productPrice(item, pricing), pricing)}</strong>
            </Link>
            <Favorite product={item} />
          </li>)}
        </ul>}
    </section>
  );
}
