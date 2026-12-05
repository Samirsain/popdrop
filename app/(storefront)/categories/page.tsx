import type { Metadata } from "next";
import Link from "next/link";
import { CategoryGrid } from "@/components/category-grid";

export const metadata: Metadata = {
  title: "Shop by category",
  description: "Shop POPDROPS by category. Browse gadgets, sneakers, watches, collectibles, fashion, and lifestyle finds.",
};

export default function CategoriesPage() {
  return (
    <div className="category-directory">
      <div className="shell section interior catalog-page">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link> / <span aria-current="page">Categories</span></nav>
        <div className="category-directory-heading">
          <h1>Shop by category</h1>
          <Link className="button button-outline" href="/shop">View all products</Link>
        </div>
        <CategoryGrid eager />
      </div>
    </div>
  );
}
