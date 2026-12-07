import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryTiles } from "@/components/category-grid";
import { Graphic } from "@/components/graphic";
import { NewArrivals, PairSwitcher, PriceRule } from "@/components/home-sections";
import { Price } from "@/components/product-card";
import { brands, collectionProducts, findProduct, outfitPairs, productHref, productImage } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-search";
import { graphicSrc } from "@/lib/graphics";

const campaignPhoto = "/products/new-balance-9060/8.webp";
const pairPicks = {
  men: ["carhartt-wip-jace-shirt-jacket", "adidas-arsenal-spzl-f-c-track-top", "polo-ralph-lauren-striped-logo-rugby"],
  women: ["skims-teddy-boxy-zip-up-jacket", "adidas-originals-zebra-faux-fur-jacket", "abercrombie-wool-blend-barn-jacket"],
};
const pick = (slugs: string[]) => slugs.flatMap((slug) => outfitPairs.filter(({ top }) => top.slug === slug));

/** Trending pieces, alternating aisles so the first rows show the whole store. */
function justDropped(count: number) {
  const trending = collectionProducts("trending");
  const lanes = ["fashion", "sneakers", "watches"].map((category) => trending.filter((product) => product.category === category));
  const mixed = [];
  for (let i = 0; mixed.length < count && i < trending.length; i++) for (const lane of lanes) if (lane[i] && mixed.length < count) mixed.push(lane[i]);
  return mixed;
}

export default function HomePage() {
  const alphabetical = [...brands].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
  const editWide = graphicSrc("home-edit");
  const editTall = graphicSrc("home-edit-mobile");
  const featured = findProduct("new-balance-9060");
  const newProducts = collectionProducts("new");
  const hasForeground = Boolean(graphicSrc("hero-campaign") && graphicSrc("hero-foreground"));

  return (
    <div className="home-shop">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-stage">
          <Graphic id="hero-campaign" className="hero-art hero-art-wide" sizes="100vw" preload>
            <Image className="graphic-art" src={campaignPhoto} alt="New Balance campaign" width={880} height={880} sizes="100vw" loading="eager" />
          </Graphic>
          <Graphic id="hero-campaign-mobile" className="hero-art hero-art-tall" sizes="100vw" preload>
            <Image className="graphic-art" src={campaignPhoto} alt="New Balance campaign" width={880} height={880} sizes="100vw" loading="eager" />
          </Graphic>
          {hasForeground && <>
            <div className="hero-wordmark" aria-hidden="true">POPDROPS</div>
            <Graphic id="hero-foreground" className="hero-art hero-foreground" sizes="100vw" preload />
          </>}
        </div>
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title">Find what&apos;s popping.</h1>
            <p>Fashion, sneakers and watches from brands you already know.</p>
            <Link className="button hero-cta" href="/collections/new">Shop the edit <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          {featured && <Link className="hero-spotlight" href={productHref(featured.slug)}>
            <Image src={productImage(featured.slug)} alt="" width={80} height={100} sizes="80px" />
            <div>
              <p className="spotlight-caption">Shop the campaign</p>
              <h2>{featured.name}</h2>
              <Price product={featured} />
            </div>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>}
        </div>
      </section>

      <section className="section arrival-section" aria-labelledby="new-title">
        <div className="container">
          <div className="arrival-heading">
            <h2 id="new-title">Just dropped</h2>
          </div>
          <NewArrivals selections={{
            all: justDropped(4),
            women: newProducts.filter((product) => product.tags.includes("women")).slice(0, 4),
            men: newProducts.filter((product) => product.tags.includes("men")).slice(0, 4),
          }} />
        </div>
      </section>

      <section className="section shopping-categories" aria-labelledby="categories-title">
        <div className="container">
          <div className="section-head"><h2 id="categories-title">Shop by category</h2><Link className="text-link" href="/shop">Explore the catalog <ArrowUpRight size={15} aria-hidden="true" /></Link></div>
          <CategoryTiles />
        </div>
      </section>

      {(editWide || editTall) && (
        <section className="campaign-edit" aria-labelledby="edit-title">
          <Graphic id={editWide ? "home-edit" : "home-edit-mobile"} className="campaign-edit-art" sizes="100vw" />
          <Graphic id={editTall ? "home-edit-mobile" : "home-edit"} className="campaign-edit-art campaign-edit-art-mobile" sizes="100vw" />
          <div className="container campaign-edit-copy">
            <h2 id="edit-title">The winter edit.</h2>
            <Link href="/collections/new" className="button">Shop new arrivals</Link>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="pairs-title">
        <div className="container">
          <div className="section-head">
            <h2 id="pairs-title">Wear it together.</h2>
            <p className="section-note">Tops and bottoms picked as one outfit.</p>
          </div>
          <PairSwitcher men={pick(pairPicks.men)} women={pick(pairPicks.women)} />
        </div>
      </section>

      <section className="section section-soft" aria-labelledby="rule-title">
        <div className="container rule-grid">
          <div className="rule-copy">
            <h2 id="rule-title">The brand&apos;s price, minus 30%.</h2>
            <p className="lead">Every product shows the brand&apos;s own US retail beside ours, so the saving is easy to check.</p>
            <Link className="text-link" href="/about">How POPDROPS works</Link>
          </div>
          <PriceRule slug="carhartt-wip-single-knee-pant" />
        </div>
      </section>

      <section className="section" aria-labelledby="brands-title">
        <div className="container">
          <div className="section-head">
            <h2 id="brands-title">Brands A to Z.</h2>
            <p className="section-note"><span className="num">{brands.length}</span> brands in the store.</p>
          </div>
          <ul className="brand-list" role="list">
            {alphabetical.map(({ name, slug, count }) => (
              <li key={slug}><Link href={catalogHref("/shop", { brand: slug })}>{name}</Link> <span className="brand-count num" aria-label={`${count} products`}>{count}</span></li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
