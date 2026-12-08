import type { Metadata } from "next";
import { SavedProducts } from "@/components/product-card";
import { Graphic } from "@/components/graphic";
import { pickGraphic } from "@/lib/graphics";

export const metadata: Metadata = { title: "Saved finds" };

export default function SavedPage() {
  const emptySaved = pickGraphic("art-empty-saved");
  return (
    <>
      <header className="page-head">
        <div className="container page-head-inner">
          <h1>Saved finds.</h1>
          <p className="page-count">Saved in this browser.</p>
        </div>
      </header>
      <div className="container catalog-results">
        <SavedProducts emptyArt={emptySaved && <Graphic id={emptySaved} className="empty-art" sizes="140px" />} />
      </div>
    </>
  );
}
