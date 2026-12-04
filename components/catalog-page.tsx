import Link from "next/link";
import { ProductCard } from "./product-card";
import { categories, type Product } from "@/lib/catalog";

export function CatalogPage({ title, current, items, base, sort, category }: {
  title: string; current: string; items: Product[]; base: string; sort?: string; category?: string;
}) {
  return (
    <div className="shell interior section">
      <p className="breadcrumb"><Link href="/">Home</Link> / {current}</p>
      <h1>{title}</h1>
      <p className="page-description">Mock products and prices for the storefront preview.</p>
      <div className="catalog-tools">
        <nav className="chips" aria-label="Shop by category">
          {[{ slug: "", label: "All drops" }, ...categories].map(({ slug, label }) => (
            <Link className="chip" href={slug ? `/collections/${slug}` : "/shop"} key={slug} aria-current={(category || "") === slug && (slug || base === "/shop") ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <form method="get" action={base} className="sort-form">
          {category && base === "/shop" && <input name="category" type="hidden" value={category} />}
          <label htmlFor="catalog-sort">Sort</label>
          <select id="catalog-sort" name="sort" defaultValue={sort ?? ""}>
            <option value="">Featured</option><option value="new">New arrivals</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
          </select>
          <button type="submit" className="button button-outline">Apply</button>
        </form>
      </div>
      <p className="catalog-count">{items.length} {items.length === 1 ? "find" : "finds"}</p>
      {items.length ? <div className="product-grid">{items.map((item) => <ProductCard key={item.slug} product={item} />)}</div> : <p>No products in this collection yet.</p>}
    </div>
  );
}
