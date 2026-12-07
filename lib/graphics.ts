import "server-only";

import type { Metadata } from "next";
import { statSync } from "node:fs";
import { join } from "node:path";

/** Campaign artwork slots. Each file is briefed in work.md and lands in public/graphics/. */
export const graphics = {
  "hero-campaign": { file: "hero-campaign.webp", width: 2400, height: 1500, alt: "Two models in layered streetwear and New Balance 9060 sneakers" },
  "hero-campaign-mobile": { file: "hero-campaign-mobile.webp", width: 1200, height: 1500, alt: "Two models in layered streetwear and New Balance 9060 sneakers" },
  "hero-foreground": { file: "hero-foreground.webp", width: 2400, height: 1500, alt: "" },
  "category-fashion": { file: "category-fashion.webp", width: 1200, height: 1500, alt: "A model wearing the Aritzia Claudette jacket" },
  "category-footwear": { file: "category-footwear.webp", width: 1200, height: 1500, alt: "New Balance 9060 sneakers worn with dark trousers" },
  "category-watches": { file: "category-watches.webp", width: 1200, height: 1500, alt: "A Swatch See Thru Black watch worn with a blue sleeve" },
  "confirmation-packing": { file: "confirmation-packing.webp", width: 1600, height: 1200, alt: "A POPDROPS order packed in a kraft box with white tissue" },
  "og-default": { file: "og-default.png", width: 1200, height: 630, alt: "POPDROPS. Real brands. 30% under retail." },
  "icon-512": { file: "icon-512.png", width: 512, height: 512, alt: "POPDROPS app icon" },
  "icon-192": { file: "icon-192.png", width: 192, height: 192, alt: "POPDROPS app icon" },
  "apple-touch-icon": { file: "apple-touch-icon.png", width: 180, height: 180, alt: "POPDROPS home-screen icon" },
  "banner-fashion": { file: "banner-fashion.webp", width: 2880, height: 960, alt: "A model wearing the Free People velvet military jacket" },
  "banner-footwear": { file: "banner-footwear.webp", width: 2880, height: 960, alt: "Five sneakers arranged along a pale stone ledge" },
  "banner-watches": { file: "banner-watches.webp", width: 2880, height: 960, alt: "Five watches laid out on light linen" },
  "banner-men": { file: "banner-men.webp", width: 2880, height: 960, alt: "A model wearing the Carhartt WIP Jace denim jacket" },
  "banner-women": { file: "banner-women.webp", width: 2880, height: 960, alt: "The Aritzia Claudette jacket styled with dark trousers" },
  "banner-new": { file: "banner-new.webp", width: 2880, height: 960, alt: "Two models wearing adidas Chinese New Year jackets" },
  "banner-savings": { file: "banner-savings.webp", width: 2880, height: 960, alt: "A jacket, sneaker and watch styled with blank tags" },
  "home-edit": { file: "home-edit.webp", width: 2880, height: 1200, alt: "A model wearing the Abercrombie faux suede jacket" },
  "home-edit-mobile": { file: "home-edit-mobile.webp", width: 1200, height: 1500, alt: "A model wearing the Abercrombie faux suede jacket" },
  "about-hero": { file: "about-hero.webp", width: 2400, height: 1350, alt: "Jackets, sneakers and watches arranged on a pale stone table" },
  "empty-bag": { file: "empty-bag.webp", width: 1000, height: 1000, alt: "" },
  "not-found": { file: "not-found.webp", width: 1600, height: 1200, alt: "An empty clothing rail with four hangers" },
  "og-fashion": { file: "og-fashion.png", width: 1200, height: 630, alt: "POPDROPS Fashion. Real brands, 30% under retail." },
  "og-footwear": { file: "og-footwear.png", width: 1200, height: 630, alt: "POPDROPS Footwear. Real brands, 30% under retail." },
  "og-watches": { file: "og-watches.png", width: 1200, height: 630, alt: "POPDROPS Watches. Real brands, 30% under retail." },
} as const;

export type GraphicId = keyof typeof graphics;

/** The served path when the artwork has been delivered, otherwise null so the page shows its photo fallback. */
export function graphicSrc(id: GraphicId, { versioned = false } = {}) {
  const { file } = graphics[id];
  const artwork = statSync(join(process.cwd(), "public", "graphics", file), { throwIfNoEntry: false });
  if (!artwork?.isFile()) return null;
  // A replaced file must bypass the image optimizer's cache for its previous contents.
  return `/graphics/${file}${versioned ? `?v=${Math.trunc(artwork.mtimeMs)}` : ""}`;
}

export function shareMetadata(id: GraphicId): Metadata {
  const url = graphicSrc(id);
  if (!url) return {};
  const { width, height, alt } = graphics[id];
  const images = [{ url, width, height, alt }];
  return {
    openGraph: { type: "website", siteName: "POPDROPS", images },
    twitter: { card: "summary_large_image", images },
  };
}
