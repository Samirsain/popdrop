import type { Metadata } from "next";
import Link from "next/link";
import { CategoryTiles } from "@/components/category-grid";
import { brands, shopCategories } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-search";

export const metadata: Metadata = {
  title: "Categories and brands",
  description: "Shop POPDROPS by category or brand: fashion, bags, footwear, watches, glasses and action figures.",
};

export default function CategoriesPage() {
  return (
    <>
      <header className="page-head">
        <div className="container page-head-inner">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol role="list"><li><Link href="/">Home</Link></li><li aria-current="page">Categories and brands</li></ol></nav>
          <h1>Categories and brands.</h1>
          <p className="page-count"><span className="num">{shopCategories.length}</span> categories, <span className="num">{brands.length}</span> brands. <Link className="text-link" href="/shop">See every product</Link></p>
        </div>
      </header>
      <section className="section" aria-label="Categories">
        <div className="container"><CategoryTiles headingLevel="h2" /></div>
      </section>
      <section className="section section-soft" aria-labelledby="directory-title">
        <div className="container">
          <div className="section-head"><h2 id="directory-title">Brands by category.</h2></div>
          <div className="directory">
            {shopCategories.map((aisle) => (
              <nav key={aisle.slug} aria-labelledby={`directory-${aisle.slug}`}>
                <h3 id={`directory-${aisle.slug}`}>{aisle.label}</h3>
                <ul role="list">
                  {brands.filter(({ categories }) => (categories as string[]).includes(aisle.slug)).map(({ name, slug }) => (
                    <li key={slug}><Link href={catalogHref(`/collections/${aisle.slug}`, { brand: slug })}>{name}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
