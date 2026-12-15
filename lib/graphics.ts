import "server-only";

import type { Metadata } from "next";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Artwork slots, paths relative to public/. graphics/ is briefed in work.md; art/ (POPDROPS 2.0) in codex-banner.md. */
export const graphics = {
  "hero-campaign": { file: "graphics/hero-campaign.webp", width: 2400, height: 1500, alt: "Two models in layered streetwear and New Balance 9060 sneakers" },
  "hero-campaign-mobile": { file: "graphics/hero-campaign-mobile.webp", width: 1200, height: 1500, alt: "Two models in layered streetwear and New Balance 9060 sneakers" },
  "hero-foreground": { file: "graphics/hero-foreground.webp", width: 2400, height: 1500, alt: "" },
  "category-fashion": { file: "graphics/category-fashion.webp", width: 1200, height: 1500, alt: "A model wearing the Aritzia Claudette jacket" },
  "category-footwear": { file: "graphics/category-footwear.webp", width: 1200, height: 1500, alt: "New Balance 9060 sneakers worn with dark trousers" },
  "category-watches": { file: "graphics/category-watches.webp", width: 1200, height: 1500, alt: "A Swatch See Thru Black watch worn with a blue sleeve" },
  // Not delivered yet: the figures tile shows its product-photo stand-in.
  "category-glasses": { file: "graphics/category-glasses.webp", width: 1200, height: 1500, alt: "" },
  "category-figures": { file: "graphics/category-figures.webp", width: 1200, height: 1500, alt: "" },
  "confirmation-packing": { file: "graphics/confirmation-packing.webp", width: 1600, height: 1200, alt: "A POPDROPS order packed in a kraft box with white tissue" },
  "og-default": { file: "graphics/og-default.png", width: 1200, height: 630, alt: "POPDROPS. Real brands. 30% under retail." },
  "icon-512": { file: "graphics/icon-512.png", width: 512, height: 512, alt: "POPDROPS app icon" },
  "icon-192": { file: "graphics/icon-192.png", width: 192, height: 192, alt: "POPDROPS app icon" },
  "apple-touch-icon": { file: "graphics/apple-touch-icon.png", width: 180, height: 180, alt: "POPDROPS home-screen icon" },
  "banner-fashion": { file: "graphics/banner-fashion.webp", width: 2880, height: 960, alt: "A model wearing the Free People velvet military jacket" },
  "banner-footwear": { file: "graphics/banner-footwear.webp", width: 2880, height: 960, alt: "Five sneakers arranged along a pale stone ledge" },
  "banner-watches": { file: "graphics/banner-watches.webp", width: 2880, height: 960, alt: "Five watches laid out on light linen" },
  "banner-men": { file: "graphics/banner-men.webp", width: 2880, height: 960, alt: "A model wearing the Carhartt WIP Jace denim jacket" },
  "banner-women": { file: "graphics/banner-women.webp", width: 2880, height: 960, alt: "The Aritzia Claudette jacket styled with dark trousers" },
  "banner-new": { file: "graphics/banner-new.webp", width: 2880, height: 960, alt: "Two models wearing adidas Chinese New Year jackets" },
  "banner-savings": { file: "graphics/banner-savings.webp", width: 2880, height: 960, alt: "A jacket, sneaker and watch styled with blank tags" },
  "home-edit": { file: "graphics/home-edit.webp", width: 2880, height: 1200, alt: "A model wearing the Abercrombie faux suede jacket" },
  "home-edit-mobile": { file: "graphics/home-edit-mobile.webp", width: 1200, height: 1500, alt: "A model wearing the Abercrombie faux suede jacket" },
  "about-hero": { file: "graphics/about-hero.webp", width: 2400, height: 1350, alt: "Jackets, sneakers and watches arranged on a pale stone table" },
  "empty-bag": { file: "graphics/empty-bag.webp", width: 1000, height: 1000, alt: "" },
  "not-found": { file: "graphics/not-found.webp", width: 1600, height: 1200, alt: "An empty clothing rail with four hangers" },
  "og-fashion": { file: "graphics/og-fashion.png", width: 1200, height: 630, alt: "POPDROPS Fashion. Real brands, 30% under retail." },
  "og-footwear": { file: "graphics/og-footwear.png", width: 1200, height: 630, alt: "POPDROPS Footwear. Real brands, 30% under retail." },
  "og-watches": { file: "graphics/og-watches.png", width: 1200, height: 630, alt: "POPDROPS Watches. Real brands, 30% under retail." },
  // POPDROPS 2.0 art (codex-banner.md). Alt text comes from public/art/manifest.json when Codex records it.
  "art-hero": { file: "art/hero-campaign.webp", width: 1800, height: 1600, alt: "POPDROPS campaign: models in layered streetwear and sneakers" },
  "art-hero-mobile": { file: "art/hero-campaign-mobile.webp", width: 960, height: 1200, alt: "POPDROPS campaign: models in layered streetwear and sneakers" },
  "art-hero-cutout": { file: "art/hero-cutout.webp", width: 880, height: 1100, alt: "" },
  // Transparent cutouts of real catalog products (codex-cutouts.md). Pages draw them uncropped on the section colour.
  "art-edit-women": { file: "art/edit-women.webp", width: 1200, height: 1500, alt: "A model in the Aritzia Claudette UnReal Leather Jacket" },
  "art-edit-men": { file: "art/edit-men.webp", width: 1200, height: 1500, alt: "A model in the Polo Ralph Lauren Striped Logo Rugby" },
  "art-edit-accessories": { file: "art/edit-accessories.webp", width: 1200, height: 1500, alt: "The Air Jordan 4 Retro \"Tour Yellow\" sneaker with the Fossil Neutra Chronograph watch" },
  "art-story-footwear": { file: "art/story-footwear.webp", width: 1000, height: 1250, alt: "A pair of Nike Dunk Low Retro sneakers in light blue suede" },
  "art-story-fashion": { file: "art/story-fashion.webp", width: 1600, height: 1200, alt: "A model in the SKIMS Teddy Boxy Zip-Up Jacket" },
  "art-story-watches": { file: "art/story-watches.webp", width: 1000, height: 1250, alt: "The Fossil Carraway 30mm watch with a gold-tone case and brown leather strap" },
  "art-story-glasses": { file: "art/story-glasses.webp", width: 1000, height: 563, alt: "Shady Rays Classic Timber sunglasses in a woodgrain frame" },
  "art-story-figures": { file: "art/story-figures.webp", width: 1000, height: 1250, alt: "The Medicom MAFEX Spider-Man Classic Costume figure in a crouching pose" },
  "art-category-fashion": { file: "art/category-fashion.webp", width: 1200, height: 1500, alt: "" },
  "art-category-fashion-wide": { file: "art/category-fashion-wide.webp", width: 1600, height: 650, alt: "" },
  "art-category-footwear": { file: "art/category-footwear.webp", width: 1600, height: 900, alt: "" },
  "art-category-watches": { file: "art/category-watches.webp", width: 1600, height: 900, alt: "" },
  "art-editorial-winter": { file: "art/editorial-winter.webp", width: 1600, height: 1200, alt: "A model in a layered winter jacket" },
  "art-savings-tag": { file: "art/savings-tag.svg", width: 640, height: 480, alt: "" },
  "art-collection-men": { file: "art/collection-men.webp", width: 1600, height: 650, alt: "" },
  "art-collection-women": { file: "art/collection-women.webp", width: 1600, height: 650, alt: "" },
  "art-about": { file: "art/about-curation.webp", width: 1600, height: 1000, alt: "Streetwear, sneakers and a watch laid out on pale stone" },
  // /about's two photo slots for the owner's art (15 Dec 2026); until the files land, /about shows art-about and art-category-footwear.
  "art-about-hero": { file: "art/about-hero.webp", width: 1600, height: 1000, alt: "A sweatshirt, a watch and sneakers laid out on pale stone" },
  "art-about-drops": { file: "art/about-drops.webp", width: 1600, height: 900, alt: "" },
  "art-grain": { file: "art/grain.svg", width: 256, height: 256, alt: "" },
  "art-asterisk": { file: "art/pop-asterisk.svg", width: 96, height: 96, alt: "" },
  "art-orbit": { file: "art/orbit-grid.svg", width: 640, height: 640, alt: "" },
  "art-empty-bag": { file: "art/empty-bag.webp", width: 720, height: 582, alt: "" },
  "art-empty-saved": { file: "art/empty-saved.svg", width: 128, height: 128, alt: "" },
} as const;

export type GraphicId = keyof typeof graphics;

/** The served path when the artwork has been delivered, otherwise null so the page shows its photo fallback. */
export function graphicSrc(id: GraphicId, { versioned = false } = {}) {
  const { file } = graphics[id];
  const artwork = statSync(join(process.cwd(), "public", file), { throwIfNoEntry: false });
  if (!artwork?.isFile()) return null;
  // A replaced file must bypass the image optimizer's cache for its previous contents.
  return `/${file}${versioned ? `?v=${Math.trunc(artwork.mtimeMs)}` : ""}`;
}

/** The first slot whose file has been delivered: the 2.0 art first, then older artwork. */
export function pickGraphic(...ids: GraphicId[]) {
  return ids.find((id) => graphicSrc(id));
}

/** Alt text: what Codex recorded in public/art/manifest.json for that file, else the slot's own. */
export function graphicAlt(id: GraphicId) {
  const { file, alt } = graphics[id];
  if (!file.startsWith("art/")) return alt;
  try {
    const manifest = JSON.parse(readFileSync(join(process.cwd(), "public", "art", "manifest.json"), "utf8")) as { file?: string; alt?: unknown; decorative?: unknown }[];
    const entry = manifest.find((item) => `art/${item.file}` === file);
    if (entry?.decorative === true) return "";
    return typeof entry?.alt === "string" ? entry.alt : alt;
  } catch {
    return alt;
  }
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
