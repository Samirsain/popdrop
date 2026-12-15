import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Fragment } from "react";
import { FilterDrawer, SortSelect } from "./catalog-controls";
import { EditMast } from "./edit-mast";
import { Graphic } from "./graphic";
import { ProductCard } from "./product-card";
import { brandOf, brandSlug, brands, categories, productImage, productSorts, shopCategories, sortProducts, type Category, type Product } from "@/lib/catalog";
import { catalogHref, findProducts, maxSearchLength, searchQuery, type CatalogQuery } from "@/lib/catalog-search";
import { festival, festivalOn } from "@/lib/festival";
import { graphicSrc, pickGraphic, type GraphicId } from "@/lib/graphics";

export type CatalogFilters = { q?: string | string[]; category?: string | string[]; sort?: string | string[]; gender?: string | string[]; type?: string | string[]; brand?: string | string[] };

const pick = <T extends string>(value: unknown, allowed: readonly T[]) => (typeof value === "string" && (allowed as readonly string[]).includes(value) ? value as T : undefined);
const genders = [["", "Everyone"], ["men", "Men"], ["women", "Women"]] as const;
const types = [["", "Everything"], ["tops", "Tops"], ["bottoms", "Bottoms"]] as const;
// Category tiles use the real-product cutouts from public/art, so every tile shows a whole product on one ground.
const aisleArt: Record<Category, GraphicId> = { fashion: "art-story-fashion", sneakers: "art-story-footwear", watches: "art-story-watches", figures: "art-story-figures", glasses: "art-story-glasses" };
// On a men's or women's page the fashion tile shows a model of that gender.
const fashionArt = { men: "art-edit-men", women: "art-edit-women" } as const;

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
  const scoped = aisle ? catalog.filter((item) => item.category === aisle.slug) : catalog;
  // Action figures are for everyone: an aisle with no men's or women's pieces shows no gender filter and ignores one in the URL.
  const gendered = scoped.some((item) => item.tags.includes("men") || item.tags.includes("women"));
  const gender = fixedGender || !gendered ? undefined : pick(filters.gender, ["men", "women"]);
  const type = aisle?.slug === "fashion" ? pick(filters.type, ["tops", "bottoms"]) : undefined;
  const who = gender ?? (fixedGender ? pick(base.split("/").pop(), ["men", "women"]) : undefined);
  const tileArt = (slug: Category) => graphicSrc(slug === "fashion" && who ? fashionArt[who] : aisleArt[slug]);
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
  // Aisle tiles and cards: only aisles with products here, each counted from this page's own catalog.
  const tileAisles = shopCategories.flatMap((category) => {
    const count = catalog.filter((item) => item.category === category.slug).length;
    return count ? [{ ...category, count, current: aisle?.slug === category.slug, href: aisleHref(category.slug) }] : [];
  });
  const active = [
    q && { label: `“${q}”`, clear: href({ q: undefined }) },
    gender && { label: gender === "men" ? "Men" : "Women", clear: href({ gender: undefined }) },
    type && { label: type === "tops" ? "Tops" : "Bottoms", clear: href({ type: undefined }) },
    brand && { label: brand.name, clear: href({ brand: undefined }) },
  ].filter((entry): entry is { label: string; clear: string } => Boolean(entry));
  // The festival edit opens on its own head (EditMast): one card per aisle with picks, each filtering the edit in place.
  const edit = base === `/collections/${festival.slug}`;
  const heading = edit ? title : q && !collectionCategory && base === "/shop" ? "Search results" : aisle && !collectionCategory && !inPlace ? aisle.label : title;
  // The winter edit breaks up the full shop grid after two rows; searches and filtered aisles stay a plain grid.
  const promo = base === "/shop" && !q && !aisle && items.length > 8 ? pickGraphic("art-editorial-winter") : undefined;
  // While the festival runs, the same slot sells its edit; the winter copy comes back when it ends.
  const promoCopy = festivalOn()
    ? { ghost: festival.name, kicker: "The Christmas edit", title: `Extra ${festival.extraOff}% on ${festival.picks.length} gift picks.`, body: "Hoodies, boots, watches and collector figures worth wrapping, on top of our 30% under retail.", href: `/collections/${festival.slug}`, cta: "Shop the edit" }
    : { ghost: "Winter", kicker: "The winter edit", title: "Layers for cooler days.", body: "Faux suede jackets, polar fleece and cable knits from the latest drops.", href: "/collections/fashion", cta: "Shop fashion" };

  // The Fashion aisle opens on the model from its campaign shoot, cut out over a tilted panel (public/art/fashion-model.webp).
  const figure = collectionCategory === "fashion" && !q;
  const eyebrow = aisle?.label ?? (base === "/shop" ? "Shop" : "Collection");
  const result = `${items.length} ${items.length === 1 ? "product" : "products"}`;
  const filtersShown = (!fixedGender && gendered) || aisle?.slug === "fashion" || brandOptions.length > 1;
  // /shop and the festival edit open on the card head (EditMast); /shop's line names its aisles.
  const cardHead = edit || base === "/shop";
  const aisleNames = shopCategories.map(({ label }) => label.toLowerCase()).join(", ").replace(/, (?=[^,]+$)/, " and ");
  const sorts = Object.entries(productSorts).map(([value, label]) => ({ value, label, href: href({ sort: value || undefined }) }));

  return (
    <div className="catalog" data-page={base === "/shop" ? "shop" : undefined}>
      <header className="catalog-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <ol role="list"><li><Link href="/">Home</Link></li>{base !== "/shop" && <li><Link href="/shop">All products</Link></li>}<li aria-current="page">{heading}</li></ol>
          </nav>
          {cardHead ? (
            <EditMast eyebrow={edit ? "Collection" : "Shop"} title={heading} festive={edit} explore={edit} inPlace={inPlace} aisles={tileAisles}
              intro={edit ? `Festive picks at an extra ${festival.extraOff}% off, on top of our 30% under retail.` : `Explore every find across ${aisleNames}.`}
              all={{ count: catalog.length, current: !aisle, href: aisleHref() }} />
          ) : (
          <div className="catalog-mast" data-art={figure ? "figure" : banner && !q ? "banner" : undefined}>
            <div className="catalog-lead">
              <div className="catalog-title">
                <p className="catalog-eyebrow">{eyebrow}</p>
                <h1>{heading}</h1>
                {aisle && !inPlace && <p className="catalog-intro">{aisle.description}</p>}
              </div>
              {!collectionCategory && (
                <nav className="aisle-tiles" aria-label="Categories">
                  {tileAisles.map(({ slug, label, image, count, current, href: tileHref }) => (
                    <Link key={slug} href={tileHref} scroll={!inPlace} aria-current={current ? "page" : undefined}>
                      <span className="aisle-art"><Image src={tileArt(slug) ?? productImage(image)} alt="" width={400} height={500} sizes="(max-width: 47.99rem) 25vw, 7rem" /></span>
                      <span className="aisle-label">{label} <span className="num">{count}</span></span>
                    </Link>
                  ))}
                  <Link href={aisleHref()} scroll={!inPlace} aria-current={!aisle ? "page" : undefined} data-all>
                    <span className="aisle-art">All <span className="num">{catalog.length}</span></span>
                    <span className="aisle-label">Everything</span>
                  </Link>
                </nav>
              )}
            </div>
            {figure ? (
              <div className="catalog-figure">
                <Image src="/art/fashion-model.webp" alt="A model in a black quilted jacket over a lime sweater" width={345} height={576} sizes="(max-width: 47.99rem) 48vw, 22rem" priority />
              </div>
            ) : banner && !q && <Graphic id={banner} className="collection-banner" sizes="(max-width: 47.99rem) 100vw, 44vw" preload />}
          </div>
          )}
        </div>
      </header>

      <div className="container catalog-layout" id="catalog-products">
        <Form action={base} className="catalog-form" role="search" aria-label={`Search ${aisle ? aisle.label.toLowerCase() : "all products"}`} prefetch={false} scroll={false}>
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

        {/* One Filter button (the filters open in a drawer), the count beside it, and sort as one dropdown. */}
        <div className="catalog-bar">
          {filtersShown && (
            <FilterDrawer active={active.length - (q ? 1 : 0)} result={result} clearHref={active.length > (q ? 1 : 0) ? catalogHref(base, { q, category: state.category, sort }) : undefined}>
              {!fixedGender && gendered && (
                <FilterChips id="filter-gender" title="Who it's for" options={genders.map(([value, label]) => ({
                  label, href: href({ gender: value || undefined, brand: undefined }), current: (gender ?? "") === value,
                }))} />
              )}
              {aisle?.slug === "fashion" && (
                <FilterChips id="filter-type" title="Type" options={types.map(([value, label]) => ({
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
          <SortSelect value={sort} options={sorts} />
        </div>

        <div className="catalog-results">
          {items.length ? (
            <div className="card-grid">{items.map((item, index) => (
              <Fragment key={item.slug}>
                {promo && index === 8 && (
                  <aside className="grid-promo" aria-labelledby="grid-promo-title">
                    <p className="grid-promo-ghost" aria-hidden="true">{promoCopy.ghost}</p>
                    <div className="grid-promo-copy">
                      <p className="kicker">{promoCopy.kicker}</p>
                      <h2 id="grid-promo-title">{promoCopy.title}</h2>
                      <p>{promoCopy.body}</p>
                      <Link className="button button-light" href={promoCopy.href}>{promoCopy.cta} <ArrowRight size={16} aria-hidden="true" /></Link>
                    </div>
                    <Graphic id={promo} className="grid-promo-art" sizes="(max-width: 47.99rem) 100vw, 40vw" />
                  </aside>
                )}
                <ProductCard product={item} eager={index < 4} />
              </Fragment>
            ))}</div>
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
