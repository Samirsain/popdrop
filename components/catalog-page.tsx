import Form from "next/form";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { SubmitSelect } from "./catalog-sort";
import { Graphic } from "./graphic";
import { ProductCard } from "./product-card";
import { brandOf, brandSlug, brands, categories, productSorts, shopCategories, sortProducts, type Category, type Product } from "@/lib/catalog";
import { catalogHref, findProducts, maxSearchLength, searchQuery, type CatalogQuery } from "@/lib/catalog-search";
import type { GraphicId } from "@/lib/graphics";

export type CatalogFilters = { q?: string | string[]; category?: string | string[]; sort?: string | string[]; gender?: string | string[]; type?: string | string[]; brand?: string | string[] };

const pick = <T extends string>(value: unknown, allowed: readonly T[]) => (typeof value === "string" && (allowed as readonly string[]).includes(value) ? value as T : undefined);
const genders = [["", "Everyone"], ["men", "Men"], ["women", "Women"]] as const;
const types = [["", "Everything"], ["tops", "Tops"], ["bottoms", "Bottoms"]] as const;

/** Shop, collections and search results: one product grid with every filter held in the URL. */
export function CatalogPage({ title, catalog, base, filters, collectionCategory, fixedGender, banner }: {
  title: string;
  catalog: Product[];
  base: string;
  filters: CatalogFilters;
  collectionCategory?: Category;
  fixedGender?: boolean;
  banner?: GraphicId;
}) {
  const q = searchQuery(filters.q);
  const sort = pick(filters.sort, Object.keys(productSorts)) ?? "";
  const aisle = categories.find(({ slug }) => slug === (collectionCategory ?? filters.category));
  const gender = fixedGender ? undefined : pick(filters.gender, ["men", "women"]);
  const type = aisle?.slug === "fashion" ? pick(filters.type, ["tops", "bottoms"]) : undefined;
  const scoped = aisle ? catalog.filter((item) => item.category === aisle.slug) : catalog;
  const narrowed = scoped.filter((item) => (!gender || item.tags.includes(gender)) && (!type || item.tags.includes(type)));
  const brandOptions = brands
    .map((brand) => ({ ...brand, count: narrowed.filter((item) => brandOf(item) === brand.name).length }))
    .filter(({ count }) => count > 0);
  const brand = brandOptions.find(({ slug }) => slug === filters.brand);
  const branded = brand ? narrowed.filter((item) => brandSlug(brandOf(item)) === brand.slug) : narrowed;
  const found = q ? findProducts(q, branded) : { items: branded, approximate: false };
  const items = sortProducts(found.items, sort);
  const state: CatalogQuery = { q, category: collectionCategory ? undefined : aisle?.slug, gender, type, brand: brand?.slug, sort };
  const href = (next: CatalogQuery) => catalogHref(base, { ...state, ...next });
  const aisleHref = (slug?: Category) => slug
    ? catalogHref(`/collections/${slug}`, { ...state, category: undefined, type: slug === "fashion" ? type : undefined })
    : catalogHref("/shop", { ...state, category: undefined, type: undefined });
  const active = [
    q && { label: `“${q}”`, clear: href({ q: undefined }) },
    gender && { label: gender === "men" ? "Men" : "Women", clear: href({ gender: undefined }) },
    type && { label: type === "tops" ? "Tops" : "Bottoms", clear: href({ type: undefined }) },
    brand && { label: brand.name, clear: href({ brand: undefined }) },
  ].filter((entry): entry is { label: string; clear: string } => Boolean(entry));
  const heading = q && !collectionCategory && base === "/shop" ? "Search results" : aisle && !collectionCategory ? aisle.label : title;

  return (
    <div className="catalog">
      <header className="page-head catalog-head">
        <div className="container page-head-inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <ol role="list"><li><Link href="/">Home</Link></li>{base !== "/shop" && <li><Link href="/shop">All products</Link></li>}<li aria-current="page">{heading}</li></ol>
          </nav>
        </div>
        <div className="container page-head-inner catalog-title">
          <h1>{heading}</h1>
          <p className="page-count"><span className="num">{items.length}</span> {items.length === 1 ? "product" : "products"}{aisle ? `. ${aisle.description}` : ""}</p>
        </div>
        {banner && !q && <div className="container"><Graphic id={banner} className="collection-banner" sizes="(max-width: 1440px) 100vw, 1440px" preload /></div>}
      </header>

      <div className="container catalog-tools">
        {!collectionCategory && (
          <nav className="tabs" aria-label="Categories">
            <Link href={aisleHref()} aria-current={!aisle ? "page" : undefined}>All</Link>
            {shopCategories.map(({ slug, label }) => <Link key={slug} href={aisleHref(slug)} aria-current={aisle?.slug === slug ? "page" : undefined}>{label}</Link>)}
          </nav>
        )}
        {!fixedGender && (
          <nav className="tabs" aria-label="Who it's for">
            {genders.map(([value, label]) => <Link key={label} href={href({ gender: value || undefined, brand: undefined })} aria-current={(gender ?? "") === value ? "page" : undefined}>{label}</Link>)}
          </nav>
        )}
        {aisle?.slug === "fashion" && (
          <nav className="tabs" aria-label="Tops or bottoms">
            {types.map(([value, label]) => <Link key={label} href={href({ type: value || undefined, brand: undefined })} aria-current={(type ?? "") === value ? "page" : undefined}>{label}</Link>)}
          </nav>
        )}
        <Form action={base} className="catalog-form" role="search" aria-label="Search and sort" prefetch={false} scroll={false}>
          {state.category && <input name="category" type="hidden" value={state.category} />}
          {gender && <input name="gender" type="hidden" value={gender} />}
          {type && <input name="type" type="hidden" value={type} />}
          <div className="search-field">
            <Search size={18} aria-hidden="true" />
            <label htmlFor="catalog-search" className="sr-only">Search {aisle ? aisle.label.toLowerCase() : "all products"}</label>
            <input id="catalog-search" type="search" name="q" key={q} defaultValue={q} maxLength={maxSearchLength}
              placeholder={aisle ? `Search ${aisle.label.toLowerCase()}` : "Search products or brands"} />
          </div>
          <SubmitSelect id="catalog-brand" name="brand" label="Brand" value={brand?.slug ?? ""}
            options={[["", "All brands"], ...brandOptions.map(({ slug, name, count }): [string, string] => [slug, `${name} (${count})`])]} />
          <SubmitSelect id="catalog-sort" name="sort" label="Sort" value={sort} options={Object.entries(productSorts)} />
          <button className="button button-quiet" type="submit">Apply</button>
        </Form>
      </div>

      <div className="container catalog-results">
        <div className="results-meta">
          <p aria-live="polite">{q
            ? <>{items.length} {found.approximate ? "close " : ""}{items.length === 1 ? "match" : "matches"} for “{q}”</>
            : <>Showing {items.length} of {scoped.length}</>}</p>
          {active.length > 0 && (
            <ul className="active-filters" role="list" aria-label="Active filters">
              {active.map(({ label, clear }) => <li key={label}><Link href={clear} scroll={false}>{label}<X size={14} aria-hidden="true" /><span className="sr-only"> remove filter</span></Link></li>)}
              {active.length > 1 && <li><Link className="text-link" href={catalogHref(base, { category: state.category, sort })} scroll={false}>Clear all</Link></li>}
            </ul>
          )}
        </div>
        {items.length ? (
          <div className="card-grid">{items.map((item, index) => <ProductCard key={item.slug} product={item} eager={index < 4} />)}</div>
        ) : (
          <div className="empty-state">
            <h2>{q ? "No products match." : "Nothing here yet."}</h2>
            <p>{q ? "Try a brand or product name, or clear a filter." : "Clear a filter to see more."}</p>
            <div className="empty-actions">
              <Link href={catalogHref(base, { category: state.category })} className="button button-primary">Clear filters</Link>
              <Link href="/shop" className="text-link">See all products</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
