import type { Metadata } from "next";
import { SavedProducts } from "@/components/product-card";

export const metadata: Metadata = { title: "Saved finds" };

export default function SavedPage() {
  return (
    <div className="shell interior section">
      <h1>Saved finds.</h1>
      <SavedProducts />
    </div>
  );
}
