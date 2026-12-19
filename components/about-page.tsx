import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Layers, Tag, Zap } from "lucide-react";
import { aisleArt, brands, byAisleTurns, collectionProducts, shopCategories, shopProducts } from "@/lib/catalog";
import { pickGraphic } from "@/lib/graphics";
import { Graphic } from "./graphic";
import { PromiseStrip } from "./promise-strip";
import { TrendingTabs } from "./trending-tabs";

// Logos from public/brands (sources.json): the viewBox aspect and a height that evens out marks and wordmarks.
const logoRow = [["Nike", "nike", 24 / 8.401, 26], ["adidas", "adidas", 24 / 15.07, 34], ["New Balance", "new-balance", 24 / 11.542, 30], ["Casio", "casio", 298 / 56.4, 20], ["Fossil", "fossil", 132.393 / 25.507, 18]] as const;

/**
 * /about, after the owner's reference (public/graphics/image copy 10.png, 15 Dec 2026): the promise, four promises,
 * the aisles, the brands, why POPDROPS, trending products and new drops. Every count comes from the catalog. The two photo
 * slots (art-about-hero, art-about-drops) show the owner's art once it is delivered and existing art until then. The
 * reference's shopper numbers, ratings, quotes and newsletter are left out: the store has no such data or list yet.
 */
export function AboutPage() {
  const hero = pickGraphic("art-about-hero", "art-about");
  const drops = pickGraphic("art-about-drops", "art-category-footwear");
  const logos = logoRow.flatMap(([name, file, aspect, height]) => brands.some((brand) => brand.name === name) ? [{ name, file, height, width: Math.round(aspect * height) }] : []);
  const trending = byAisleTurns(collectionProducts("trending"));
  const aisles = shopCategories.filter(({ slug }) => trending.some((product) => product.category === slug)).map(({ slug, label }) => ({ slug, label }));

  return (
    <article className="about">
      <section className="about-hero" aria-labelledby="about-title">
        <div className="container about-hero-grid">
          <div className="about-hero-copy">
            <p className="about-eyebrow">Authentic brands, lower prices</p>
            <h1 id="about-title">Real brands, 30% under listed retail.</h1>
            <p>Fashion, bags, sneakers, watches, glasses and action figures from {brands.length} brands you know, each priced 30% under its listed retail.</p>
            <div className="about-actions">
              <Link className="button button-primary" href="/shop">Shop all products <ArrowRight size={18} aria-hidden="true" /></Link>
              <a className="button button-outline" href="#how-it-works">How it works</a>
            </div>
          </div>
        </div>
        {hero && <Graphic id={hero} className="about-hero-art" sizes="(max-width: 63.99rem) 100vw, 58vw" preload />}
        <p className="about-badge" aria-hidden="true"><span>Save</span><strong>30%</strong><span>vs retail</span></p>
      </section>

      <div className="container">
        <PromiseStrip />

        <section className="about-section" aria-labelledby="about-aisles">
          <div className="about-head">
            <div><p className="about-eyebrow">Shop by category</p><h2 id="about-aisles">Explore our collection</h2></div>
            <Link className="about-more" href="/categories">View all categories <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ul className="about-aisle-row" role="list">
            {shopCategories.map(({ slug, label }) => (
              <li key={slug}><Link href={`/collections/${slug}`}>
                <span className="about-aisle-art"><Image src={aisleArt[slug].src} alt="" width={aisleArt[slug].width} height={aisleArt[slug].height} sizes="(max-width: 47.99rem) 30vw, 12rem" /></span>
                {label}
              </Link></li>
            ))}
          </ul>
        </section>

        <section className="about-section about-brands" aria-labelledby="about-brands">
          <div>
            <p className="about-eyebrow">Top brands on POPDROPS</p>
            <h2 id="about-brands">Real brands, curated for you</h2>
            <p>Shop {brands.length} brands at prices under listed retail.</p>
          </div>
          <ul className="about-logo-grid" role="list">
            {logos.map(({ name, file, width, height }) => (
              <li key={file}><Link href={`/shop?brand=${file}`}><Image src={`/brands/${file}.svg`} alt={name} width={width} height={height} unoptimized style={{ height }} /></Link></li>
            ))}
            <li><Link href="/categories" className="about-logo-more">+ {brands.length - logos.length} more brands</Link></li>
          </ul>
        </section>

        <section className="about-why" id="how-it-works" aria-labelledby="about-why">
          <div className="about-why-title">
            <h2 id="about-why">Why shop at POPDROPS?</h2>
            <p>A smarter way to shop global brands.</p>
          </div>
          <ul role="list">
            <li><Layers size={26} strokeWidth={1.5} aria-hidden="true" /><strong>Curated selection</strong>{shopProducts.length} real products across {shopCategories.length} aisles.</li>
            <li><Tag size={26} strokeWidth={1.5} aria-hidden="true" /><strong>Clear savings</strong>The listed retail price sits beside our price on every product.</li>
            <li><BadgeCheck size={26} strokeWidth={1.5} aria-hidden="true" /><strong>Trusted quality</strong>Genuine brand products only, from brands you know.</li>
            <li><Zap size={26} strokeWidth={1.5} aria-hidden="true" /><strong>Smooth experience</strong>Prices in your currency, saved finds and a quick checkout.</li>
          </ul>
        </section>

        <section className="about-section" aria-labelledby="about-trending">
          <div className="about-head">
            <div><p className="about-eyebrow">Trending now</p><h2 id="about-trending">Trending right now</h2></div>
            <Link className="about-more" href="/collections/trending">View all <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <TrendingTabs products={trending} aisles={aisles} />
        </section>
      </div>

      <section className="container" aria-labelledby="about-drops">
        <div className="about-drops">
          {drops && <Graphic id={drops} className="about-drops-art" sizes="(max-width: 47.99rem) 100vw, 60vw" />}
          <div className="about-drops-copy">
            <p className="about-eyebrow">New arrivals</p>
            <h2 id="about-drops">New drops, first.</h2>
            <p>The latest styles, sneakers and collectables, all at 30% under listed retail.</p>
            <Link className="button button-light" href="/collections/new">Explore new arrivals <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </article>
  );
}
