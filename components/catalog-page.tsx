import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { Fragment } from "react";
import { ChristmasBanner } from "./art-banner";
import { FilterDrawer, SortSelect } from "./catalog-controls";
import { FlipGrid, GridDensity } from "./catalog-motion";
import { EditMast } from "./edit-mast";
import { ProductCard } from "./product-card";
import { brandOf, brandSlug, brands, categories, garmentTypes, moodEdits, productSorts, shopCategories, shopProducts, sortProducts, type Category, type Product } from "@/lib/catalog";
import { catalogHref, findProducts, maxSearchLength, searchQuery, type CatalogQuery } from "@/lib/catalog-search";
import { festival, festivalOn } from "@/lib/festival";

export type CatalogFilters = { q?: string | string[]; category?: string | string[]; sort?: string | string[]; gender?: string | string[]; type?: string | string[]; brand?: string | string[] };

const pick = <T extends string>(value: unknown, allowed: readonly T[]) => (typeof value === "string" && (allowed as readonly string[]).includes(value) ? value as T : undefined);
const genders = [["", "Everyone"], ["men", "Men"], ["women", "Women"]] as const;
/** One filter as links held in the URL, so each choice works without script and keeps the page where it is. */
function FilterChips({ id, title, options }: { id: string; title: string; options: { label: string; href: string; current: boolean; count?: number }[] }) {
  return (
    <nav className="filter-group" aria-labelledby={id}>
      <p id={id} className="filter-title">{title}</p>
      <div className="tabs">
        {options.map(({ label, href, current, count }) => (
          <Link key={label} href={href} scroll={false} aria-current={current ? "page" : undefined}>
            {label}{count !== undefined && <small className="num">{count}</small>}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Shop, collections and search results: one product grid with every filter held in the URL. */
export function CatalogPage({ title, catalog, base, filters, collectionCategory, fixedGender }: {
  title: string;
  catalog: Product[];
  base: string;
  filters: CatalogFilters;
  collectionCategory?: Category;
  fixedGender?: boolean;
}) {
  const q = searchQuery(filters.q);
  const sort = pick(filters.sort, Object.keys(productSorts)) ?? "";
  const aisle = categories.find(({ slug }) => slug === (collectionCategory ?? filters.category));
  const scoped = aisle ? catalog.filter((item) => item.category === aisle.slug) : catalog;
  // Action figures are for everyone: an aisle with no men's or women's pieces shows no gender filter and ignores one in the URL.
  const gendered = scoped.some((item) => item.tags.includes("men") || item.tags.includes("women"));
  const gender = fixedGender || !gendered ? undefined : pick(filters.gender, ["men", "women"]);
  const type = aisle?.slug === "fashion" ? pick(filters.type, garmentTypes.map(([tag]) => tag)) : undefined;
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
  // A collection that is not an aisle (men, women, new, deals, the edits) filters its own products by aisle in place, so
  // Footwear on Men stays men's footwear; /shop sends each aisle tile to that aisle's page.
  const inPlace = !collectionCategory && base !== "/shop";
  const aisleHref = (slug?: Category) => inPlace
    ? href({ category: slug, type: slug === "fashion" ? type : undefined, brand: undefined })
    : slug
      ? catalogHref(`/collections/${slug}`, { ...state, category: undefined, type: slug === "fashion" ? type : undefined })
      : catalogHref("/shop", { ...state, category: undefined, type: undefined });
  // Aisle tabs and cards: only aisles with products here. An aisle's own page links to the others, so it counts the whole store.
  const tabbed = collectionCategory ? shopProducts : catalog;
  const tileAisles = shopCategories.flatMap((category) => {
    const count = tabbed.filter((item) => item.category === category.slug).length;
    return count ? [{ ...category, count, current: aisle?.slug === category.slug, href: aisleHref(category.slug) }] : [];
  });
  const active = [
    q && { label: `“${q}”`, clear: href({ q: undefined }) },
    gender && { label: gender === "men" ? "Men" : "Women", clear: href({ gender: undefined }) },
    type && { label: garmentTypes.find(([tag]) => tag === type)?.[1] ?? type, clear: href({ type: undefined }) },
    brand && { label: brand.name, clear: href({ brand: undefined }) },
  ].filter((entry): entry is { label: string; clear: string } => Boolean(entry));
  // The festival edit opens on its own head (EditMast): one card per aisle with picks, each filtering the edit in place.
  const edit = base === `/collections/${festival.slug}`;
  const heading = edit ? title : q && !collectionCategory && base === "/shop" ? "Search results" : aisle && !collectionCategory && !inPlace ? aisle.label : title;
  // While the festival runs, its banner breaks up the full shop grid after two rows; searches and filtered aisles stay a plain grid.
  const promo = festivalOn() && base === "/shop" && !q && !aisle && items.length > 8;

  const aisleNames = shopCategories.map(({ label }) => label.toLowerCase()).join(", ").replace(/, (?=[^,]+$)/, " and ");
  // One quiet line beside the title: the aisle's, or the mood edit's.
  const intro = collectionCategory ? aisle?.description : base === "/shop" ? `Explore every find across ${aisleNames}.` : moodEdits.find(({ slug }) => base === `/collections/${slug}`)?.description;
  const result = `${items.length} ${items.length === 1 ? "product" : "products"}`;
  const filtersShown = (!fixedGender && gendered) || aisle?.slug === "fashion" || brandOptions.length > 1;
  const sorts = Object.entries(productSorts).map(([value, label]) => ({ value, label, href: href({ sort: value || undefined }) }));

  return (
    <div className="catalog" data-page={base === "/shop" ? "shop" : undefined}>
      <header className="catalog-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <ol role="list"><li><Link href="/">Home</Link></li>{base !== "/shop" && <li><Link href="/shop">All products</Link></li>}<li aria-current="page">{heading}</li></ol>
          </nav>
          {edit ? (
            <EditMast eyebrow="Collection" title={heading} festive explore inPlace aisles={tileAisles}
              intro={`Festive picks at an extra ${festival.extraOff}% off, on top of our 30% under retail.`}
              all={{ count: catalog.length, current: !aisle, href: aisleHref() }} />
          ) : (
          <div className="catalog-mast">
            <div className="catalog-title"><h1><span>{heading}</span></h1><span className="num" aria-hidden="true">{items.length}</span></div>
            {intro && <p className="catalog-intro">{intro}</p>}
          </div>
          )}
          {!edit && (
            <nav className="aisle-tabs" aria-label="Categories">
              {[{ slug: "all", label: "All", count: tabbed.length, current: !aisle, href: aisleHref() }, ...tileAisles].map(({ slug, label, count, current, href: tabHref }) => (
                <Link key={slug} href={tabHref} scroll={!inPlace} aria-current={current ? "page" : undefined}>{label} <span className="num">{count}</span></Link>
              ))}
            </nav>
          )}
        </div>
      </header>

      <div className="container catalog-layout" id="catalog-products">
        {/* One thin bar: Filter (opens a drawer), the count, search and sort. */}
        <div className="catalog-bar">
          {filtersShown && (
            <FilterDrawer active={active.length - (q ? 1 : 0)} result={result} clearHref={active.length > (q ? 1 : 0) ? catalogHref(base, { q, category: state.category, sort }) : undefined}>
              {!fixedGender && gendered && (
                <FilterChips id="filter-gender" title="Who it's for" options={genders.map(([value, label]) => ({
                  label, href: href({ gender: value || undefined, brand: undefined }), current: (gender ?? "") === value,
                }))} />
              )}
              {aisle?.slug === "fashion" && (
                <FilterChips id="filter-type" title="Type" options={[["", "Everything"] as const, ...garmentTypes.filter(([tag]) => scoped.some((item) => item.tags.includes(tag) && (!gender || item.tags.includes(gender))))].map(([value, label]) => ({
                  label, href: href({ type: value || undefined, brand: undefined }), current: (type ?? "") === value,
                }))} />
              )}
              {brandOptions.length > 1 && (
                <FilterChips id="filter-brand" title="Brand" options={[
                  { label: "All brands", href: href({ brand: undefined }), current: !brand },
                  ...brandOptions.map(({ slug, name, count }) => ({ label: name, count, href: href({ brand: slug }), current: brand?.slug === slug })),
                ]} />
              )}
            </FilterDrawer>
          )}
          <p className="catalog-count" aria-live="polite">{q
            ? <>{items.length} {found.approximate ? "close " : ""}{items.length === 1 ? "match" : "matches"} for “{q}”</>
            : result}</p>
          <Form action={base} className="catalog-form" data-active={Boolean(q)} role="search" aria-label={`Search ${aisle ? aisle.label.toLowerCase() : "all products"}`} prefetch={false} scroll={false}>
            {state.category && <input name="category" type="hidden" value={state.category} />}
            {gender && <input name="gender" type="hidden" value={gender} />}
            {type && <input name="type" type="hidden" value={type} />}
            {brand && <input name="brand" type="hidden" value={brand.slug} />}
            {sort && <input name="sort" type="hidden" value={sort} />}
            <div className="search-field">
              <Search size={18} aria-hidden="true" />
              <label htmlFor="catalog-search" className="sr-only">Search {aisle ? aisle.label.toLowerCase() : "all products"}</label>
              <input id="catalog-search" type="search" name="q" key={q} defaultValue={q} maxLength={maxSearchLength} enterKeyHint="search"
                placeholder={aisle ? `Search in ${aisle.label}` : "Search products or brands"} />
            </div>
          </Form>
          <SortSelect value={sort} options={sorts} />
          <GridDensity />
        </div>

        <div className="catalog-results">
          {items.length ? (
            <FlipGrid order={items.map(({ slug }) => slug).join()}>{items.map((item, index) => (
              <Fragment key={item.slug}>
                {promo && index === 8 && <ChristmasBanner />}
                <ProductCard product={item} eager={index < 4} />
              </Fragment>
            ))}</FlipGrid>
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
    </div>
  );
}
