import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { CategoryBento } from "@/components/category-grid";
import { Graphic } from "@/components/graphic";
import { HeroTag } from "@/components/home/hero-tag";
import { BrandDirectory, NewArrivals, PairSwitcher, PriceRule } from "@/components/home-sections";
import { HeroMotion, Parallax, Reveal } from "@/components/motion/motion";
import { Price } from "@/components/product-card";
import { brands, collectionProducts, findProduct, outfitPairs, productHref, productImage, shopCategories } from "@/lib/catalog";
import { graphicAlt, graphics, graphicSrc, pickGraphic } from "@/lib/graphics";

const campaignPhoto = "/products/new-balance-9060/8.webp";
const editPhoto = "/products/abercrombie-slim-zip-faux-suede-jacket/4x5/1.webp";
const pairPicks = {
  men: ["carhartt-wip-jace-shirt-jacket", "adidas-arsenal-spzl-f-c-track-top", "polo-ralph-lauren-striped-logo-rugby"],
  women: ["skims-teddy-boxy-zip-up-jacket", "adidas-originals-zebra-faux-fur-jacket", "abercrombie-wool-blend-barn-jacket"],
};
const pick = (slugs: string[]) => slugs.flatMap((slug) => outfitPairs.filter(({ top }) => top.slug === slug));

/** Trending pieces, alternating aisles so the first row shows the whole store. */
function justDropped(count: number) {
  const trending = collectionProducts("trending");
  const lanes = ["fashion", "sneakers", "watches"].map((category) => trending.filter((product) => product.category === category));
  const mixed = [];
  for (let i = 0; mixed.length < count && i < trending.length; i++) for (const lane of lanes) if (lane[i] && mixed.length < count) mixed.push(lane[i]);
  return mixed;
}

/** The campaign photo: 2.0 art when Codex delivers it, else the current campaign file, else the real New Balance shot. */
function HeroPhoto() {
  const wideId = pickGraphic("art-hero", "hero-campaign");
  const tallId = pickGraphic("art-hero-mobile", "hero-campaign-mobile");
  const wide = (wideId && graphicSrc(wideId, { versioned: true })) || campaignPhoto;
  const tall = tallId && graphicSrc(tallId, { versioned: true });
  const { width, height } = wideId ? graphics[wideId] : { width: 880, height: 880 };
  return (
    <picture className="hero-photo" data-hero-photo>
      {tall && <source media="(max-width: 63.99rem)" srcSet={tall} />}
      <img src={wide} alt={wideId ? graphicAlt(wideId) : "Two models wearing New Balance 9060 sneakers"} width={width} height={height} fetchPriority="high" decoding="async" />
    </picture>
  );
}

export default function HomePage() {
  const alphabetical = [...brands].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })).map(({ name, slug, count }) => ({ name, slug, count }));
  const featured = findProduct("new-balance-9060");
  const newProducts = collectionProducts("new");
  const tagPoster = graphicSrc(pickGraphic("art-pop-tag-svg", "art-pop-tag") ?? "art-pop-tag");
  const editArt = pickGraphic("art-editorial-winter", "home-edit") ?? "home-edit";
  const savingsArt = graphicSrc("art-savings-tag", { versioned: true });
  const orbit = graphicSrc("art-orbit", { versioned: true });
  const grain = graphicSrc("art-grain");
  const texture = grain ? { "--grain": `url("${grain}")` } as CSSProperties : undefined;

  return (
    <div className="home-shop">
      <HeroMotion className="hero on-dark with-grain" aria-labelledby="hero-title" style={texture}>
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="kicker" data-hero-fade>Curated finds / 01</p>
            <h1 id="hero-title">
              <span className="hero-line" data-hero-line><span>Find what&apos;s</span></span>
              <span className="hero-line" data-hero-line><span>popping<span className="lime">.</span></span></span>
            </h1>
            <p className="hero-sub" data-hero-fade>Fashion, sneakers and watches from brands you know — 30% below listed US brand retail.</p>
            <div className="hero-actions" data-hero-fade>
              <Link className="button button-primary" href="/shop">Explore the drops <ArrowUpRight size={18} aria-hidden="true" /></Link>
              <Link className="button button-ghost" href="/collections/new">Shop new arrivals</Link>
            </div>
            <p className="hero-index" aria-hidden="true">The Drop Studio / 001</p>
          </div>
          <div className="hero-stage">
            <HeroPhoto />
            {orbit && <span className="hero-orbit mask-art" style={{ "--art": `url("${orbit}")` } as CSSProperties} aria-hidden="true" />}
            <HeroTag poster={tagPoster} />
            {featured && (
              <Link className="hero-feature" href={productHref(featured.slug)}>
                <Image src={productImage(featured.slug)} alt="" width={120} height={150} sizes="72px" />
                <div>
                  <p className="kicker">Featured find</p>
                  <p className="hero-feature-name">{featured.name}</p>
                  <Price product={featured} />
                </div>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </HeroMotion>

      <section className="value-strip" aria-label="Why shop POPDROPS">
        <ul className="container value-list" role="list">
          <li><a href="#brands-title"><strong className="num">{brands.length}</strong> brands you already know</a></li>
          <li><Link href="/about"><strong>30% under</strong> each brand&apos;s US retail</Link></li>
          <li><Link href="/categories"><strong className="num">{shopCategories.length}</strong> aisles: {shopCategories.map(({ label }) => label.toLowerCase()).join(", ")}</Link></li>
        </ul>
      </section>

      <section className="section" aria-labelledby="new-title">
        <Reveal className="container">
          <NewArrivals selections={{
            all: justDropped(4),
            women: newProducts.filter((product) => product.tags.includes("women")).slice(0, 4),
            men: newProducts.filter((product) => product.tags.includes("men")).slice(0, 4),
          }} />
        </Reveal>
      </section>

      <section className="section" aria-labelledby="categories-title">
        <Reveal className="container">
          <div className="section-head">
            <h2 id="categories-title" data-reveal>Shop by category.</h2>
            <Link className="text-link" href="/shop">Explore the catalog <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          <CategoryBento />
        </Reveal>
      </section>

      <section className="edit-split" aria-labelledby="edit-title">
        <Parallax className="edit-photo">
          <Graphic id={editArt} className="edit-art" sizes="(max-width: 63.99rem) 100vw, 58vw">
            <Image className="graphic-art" src={editPhoto} alt="A model wearing the Abercrombie Slim Zip Faux Suede Jacket" width={1000} height={1250} sizes="(max-width: 63.99rem) 100vw, 58vw" />
          </Graphic>
        </Parallax>
        <div className="edit-panel on-dark with-grain" style={texture}>
          <p className="kicker">The edit / Winter</p>
          <h2 id="edit-title">The winter edit.</h2>
          <p>Faux suede, wool blends and soft knits for colder days, each 30% under the brand&apos;s own US price.</p>
          <Link className="button button-primary" href="/collections/new">Shop the edit <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="section" aria-labelledby="pairs-title">
        <Reveal className="container">
          <div className="section-head">
            <div className="section-title">
              <h2 id="pairs-title" data-reveal>Wear it together.</h2>
              <p className="section-note">A top and a bottom picked as one outfit. Choose a size for each.</p>
            </div>
          </div>
          <PairSwitcher men={pick(pairPicks.men)} women={pick(pairPicks.women)} />
        </Reveal>
      </section>

      <section className="proof on-dark" aria-labelledby="rule-title">
        <div className="container proof-grid">
          <div className="proof-copy">
            {savingsArt && <span className="proof-art mask-art" style={{ "--art": `url("${savingsArt}")` } as CSSProperties} aria-hidden="true" />}
            <p className="kicker">Price promise</p>
            <p className="proof-figure num" aria-hidden="true">−30%</p>
            <h2 id="rule-title">The brand&apos;s price, minus 30%.</h2>
            <p className="lead">Every product shows the brand&apos;s own US retail beside ours, so the saving is easy to check.</p>
            <Link className="text-link" href="/about">How POPDROPS works <ArrowUpRight size={15} aria-hidden="true" /></Link>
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
          <BrandDirectory brands={alphabetical} />
        </div>
      </section>
    </div>
  );
}
