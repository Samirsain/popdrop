import Link from "next/link";
import { ArrowRight, ArrowUpRight, Box, CircleDollarSign, Compass } from "lucide-react";
import { CampaignMotion } from "@/components/animation/campaign-motion";
import { CategoryGrid } from "@/components/category-grid";
import { ProductStudio } from "@/components/three/product-studio";
import { Price, ProductCard, TrendingProducts } from "@/components/product-card";
import { RunwayHero } from "@/components/runway-storefront";
import { ShoeAtelier } from "@/components/shoe-atelier";
import { collectionProducts, products } from "@/lib/catalog";

const featured = products[0];
const pillars = [
  { Icon: Compass, title: "Trend-led discovery", detail: "A rotating edit of things catching our eye." },
  { Icon: Box, title: "A mix worth exploring", detail: "Tech, streetwear, collectibles, and the good stuff in between." },
  { Icon: CircleDollarSign, title: "Accessible prices", detail: "A good find should feel good at the register, too." },
];

export default function HomePage() {
  return (
    <>
      <RunwayHero />
      <div className="drop-strip">
        <div className="shell strip-inner"><span>Fresh drops</span><span>Good finds</span><span>Better prices</span><span>Find what&apos;s popping.</span></div>
      </div>

      <ShoeAtelier catalog={collectionProducts("shoe-atelier")} />

      <section id="trending" className="shell section">
        <div className="section-heading"><div><h2>Trending right now.</h2><p>A find worth sharing.</p></div><Link href="/collections/trending" className="inline-link">View all drops <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
        <TrendingProducts catalog={collectionProducts("trending")} />
      </section>

      <section id="collections" className="category-band section">
        <div className="shell">
          <div className="section-heading"><div><h2>Find your next thing.</h2><p>Shop by category.</p></div></div>
          <CategoryGrid />
        </div>
      </section>

      <section className="shell section" aria-label="Featured drop" data-featured>
        <div className="featured">
          <ProductStudio />
          <div className="featured-copy">
            <h2>Cloud Runner.</h2>
            <p>Gray mesh, sculpted soles, and a hit of lime.</p>
            <Price product={featured} />
            <Link className="button button-primary" href={`/products/${featured.slug}`}>Shop this drop <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="shell section deals-section">
        <div className="section-heading"><div><h2>Good finds. Better prices.</h2><p>A look at the deals in our demo catalog.</p></div><Link href="/collections/deals" className="inline-link">Explore deals <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
        <div className="product-grid deals-grid">{collectionProducts("deals").map((product) => <ProductCard key={product.slug} product={product} />)}</div>
      </section>

      <section className="brand-band">
        <div className="shell section brand-grid">
          <div><h2>Discovery is the good part.</h2><Link className="inline-link" href="/about">About POPDROPS <ArrowRight size={18} aria-hidden="true" /></Link></div>
          <ul>{pillars.map(({ Icon, title, detail }) => <li key={title}><Icon size={24} aria-hidden="true" /><div><strong>{title}</strong><p>{detail}</p></div></li>)}</ul>
        </div>
      </section>
      <CampaignMotion />
    </>
  );
}
