import type { Metadata } from "next";
import { SavedProducts } from "@/components/product-card";
import { Graphic } from "@/components/graphic";

export const metadata: Metadata = { title: "Saved finds" };

export default function SavedPage() {
  return (
    <>
      <header className="page-head">
        <div className="container page-head-inner">
          <h1>Saved finds.</h1>
          <p className="page-count">Saved in this browser.</p>
        </div>
      </header>
      <div className="container catalog-results">
        <SavedProducts emptyArt={<Graphic id="empty-bag" className="empty-bag-art" sizes="200px" />} />
      </div>
    </>
  );
}
