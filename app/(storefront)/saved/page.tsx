import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { SavedProducts } from "@/components/product-card";
import { Graphic } from "@/components/graphic";
import { PromiseStrip } from "@/components/promise-strip";
import { pickGraphic } from "@/lib/graphics";

export const metadata: Metadata = { title: "Saved finds" };

/**
 * Saved finds, after the owner's reference (public/graphics/image copy 11.png, 15 Dec 2026). The list lives in this browser;
 * /saved?items=a,b,c (from Share list) shows someone else's list instead.
 */
export default async function SavedPage({ searchParams }: { searchParams: Promise<{ items?: string | string[] }> }) {
  const { items } = await searchParams;
  const shared = typeof items === "string" ? items.split(",").filter(Boolean).slice(0, 100) : undefined;
  const emptySaved = pickGraphic("art-empty-saved");
  return (
    <div className="saved">
      <header className="container saved-head">
        <nav className="breadcrumb" aria-label="Breadcrumb"><ol role="list"><li><Link href="/">Home</Link></li><li aria-current="page">Saved finds</li></ol></nav>
        <h1>{shared ? "A shared list" : "Saved finds"}<Heart className="saved-heart" size={40} strokeWidth={1.75} aria-hidden="true" /></h1>
        <p>{shared ? "Finds someone saved on POPDROPS. Tap a heart to keep any of them." : "Your handpicked favourites, all in one place."}</p>
      </header>
      <div className="container saved-body">
        <SavedProducts shared={shared} emptyArt={emptySaved && <Graphic id={emptySaved} className="empty-art" sizes="140px" />} />
        <PromiseStrip />
      </div>
    </div>
  );
}
