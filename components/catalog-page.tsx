import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CatalogSort } from "./catalog-sort";
import { ProductCard } from "./product-card";
import { categories, productImage, productSorts, sortProducts, type Category, type Product } from "@/lib/catalog";
import { catalogHref, findProducts, maxSearchLength, searchQuery } from "@/lib/catalog-search";

export type CatalogFilters = { q?: string | string[]; category?: string | string[]; sort?: string | string[] };

export function CatalogPage({ title, catalog, base, filters, collectionCategory }: {
  title: string;
  catalog: Product[];
  base: string;
  filters: CatalogFilters;
  collectionCategory?: Category;
}) {
  const query = searchQuery(filters.q);
  const sort = typeof filters.sort === "string" && Object.hasOwn(productSorts, filters.sort) ? filters.sort : "";
  const category = categories.find(({ slug }) => slug === (collectionCategory ?? filters.category));
  const categoryHero = (collectionCategory || (base === "/shop" && !query)) ? category : undefined;
  const pageTitle = categoryHero?.label ?? (query && base === "/shop" ? "Search results" : title);
  const scoped = !collectionCategory && (base !== "/shop" || Boolean(query));
  const formCategory = collectionCategory ? undefined : category?.slug;
  const available = category ? catalog.filter((item) => item.category === category.slug) : catalog;
  const found = query ? findProducts(query, available) : { items: available, approximate: false };
  const items = sortProducts(found.items, sort);
  const clearSearch = catalogHref(base, { category: formCategory, sort });
  const allCategories = catalogHref(scoped ? base : "/shop", { q: query, sort });

  return (
    <div className="shell interior section catalog-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / {categoryHero
          ? <><Link href="/categories">Categories</Link> / </>
          : (base !== "/shop" || query) && <><Link href="/shop">Shop</Link> / </>}
        <span aria-current="page">{pageTitle}</span>
      </nav>
      {categoryHero ? (
        <section className="category-hero" aria-labelledby="category-title">
          <div>
            <h1 id="category-title">{pageTitle}</h1>
            <p>{categoryHero.description}</p>
          </div>
          <Image className="category-hero-image" src={productImage(categoryHero.image)} alt="" width={340} height={340} sizes="(max-width: 560px) 32vw, 270px" loading="eager" />
        </section>
      ) : <h1>{pageTitle}</h1>}
      <div className="catalog-tools">
        <nav className="chips catalog-category-nav" aria-label="Shop by category">
          <Link className="chip" href={allCategories} aria-current={!category ? "page" : undefined}>All categories</Link>
          {categories.map(({ slug, label }) => (
            <Link className="chip" key={slug} aria-current={category?.slug === slug ? "page" : undefined}
              href={scoped ? catalogHref(base, { q: query, category: slug, sort }) : catalogHref(`/collections/${slug}`, { q: query, sort })}>
              {label}
            </Link>
          ))}
        </nav>
        <Form action={base} className="catalog-controls" role="search" aria-label="Catalog search" prefetch={false} scroll={false}>
          {formCategory && <input name="category" type="hidden" value={formCategory} />}
          <div className="catalog-search">
            <div className="search-field">
              <Search size={18} aria-hidden="true" />
              <label htmlFor="catalog-search" className="sr-only">Search this catalog</label>
              <input id="catalog-search" type="search" name="q" key={query} defaultValue={query} maxLength={maxSearchLength}
                placeholder={category ? `Search ${category.label.toLowerCase()}` : "Search products"} />
              {query && <Link className="icon-button search-clear" href={clearSearch} scroll={false} aria-label="Clear catalog search"><X size={17} aria-hidden="true" /></Link>}
            </div>
            <button className="button button-outline" type="submit">Search</button>
          </div>
          <CatalogSort sort={sort} />
        </Form>
      </div>
      <div className="catalog-results-meta">
        <p className="catalog-count" aria-live="polite">
          {query ? <>{items.length} {found.approximate ? "close " : ""}{items.length === 1 ? "match" : "matches"} for <strong>“{query}”</strong></>
            : <>{items.length} {items.length === 1 ? "product" : "products"}</>}
        </p>
        <p>Demo catalog</p>
      </div>
      {items.length ? (
        <div className="product-grid">{items.map((item, index) => <ProductCard key={item.slug} product={item} eager={index < 2} />)}</div>
      ) : (
        <div className="catalog-empty">
          <h2>{query ? "No matching products" : "No products in this category"}</h2>
          {query && <p>Try a different product name or browse another category.</p>}
          <div>
            {query && <Link href={clearSearch} className="button button-primary">Clear search</Link>}
            <Link href={category ? allCategories : "/categories"} className={`button ${query ? "button-outline" : "button-primary"}`}>
              {category ? query ? "Search all categories" : "View all categories" : "Browse categories"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
