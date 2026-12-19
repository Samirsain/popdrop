import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus, ShieldCheck, Sparkle, Tag, Truck } from "lucide-react";
import { HandbagBanner } from "@/components/art-banner";
import { FestivalBand } from "@/components/home/festival-band";
import { HomeMotion } from "@/components/home/home-motion";
import { Aisles, Arrivals, BigPromise, BrandList, PriceSteps, Statement } from "@/components/home/sections";
import { Ticker } from "@/components/home/ticker";
import { ShopByMood } from "@/components/home-sections";
import { HeroMotion } from "@/components/motion/motion";
import { brands, collectionProducts, moodEdits, products, shopCategories } from "@/lib/catalog";
import { festivalOn } from "@/lib/festival";

const tickerFacts = ["30% under listed retail", `${products.length} products`, `${brands.length} brands`, `${shopCategories.length} aisles`, "Prices in your currency"];
const questions = [
  ["How are POPDROPS prices set?", "Each product shows a listed retail price beside the POPDROPS price, and ours is 30% below it. The listed price comes from the brand’s US store or, where the product page says so, from a retailer."],
  ["Can I place a real order?", "This storefront is a preview. Checkout runs in test mode and no order ships."],
  ["Where can I see the available sizes?", "Choose from the sizes shown on each product page. Watches and other items sold without a size choice can be added directly."],
];

/** Trending pieces, alternating aisles so the row shows the whole store. */
function justDropped(count: number) {
  const trending = collectionProducts("trending");
  const lanes = shopCategories.map(({ slug }) => trending.filter((product) => product.category === slug));
  const mixed = [];
  for (let i = 0; mixed.length < count && i < trending.length; i++) for (const lane of lanes) if (lane[i] && mixed.length < count) mixed.push(lane[i]);
  return mixed;
}

// The hero's logo marquee: carried brands only, so every logo leads to real products. Each SVG in public/brands is named
// after the brand's slug (sources.json); the aspect is its viewBox and the height evens out the marks' visual weight.
const heroLogos = [["Nike", 24 / 8.401, 26], ["adidas", 24 / 15.07, 34], ["New Balance", 24 / 11.542, 30], ["Casio", 298 / 56.4, 18]] as const;
const heroBrands = heroLogos.flatMap(([name, aspect, height]) => {
  const brand = brands.find((entry) => entry.name === name);
  return brand ? [{ name, slug: brand.slug, height, width: Math.round(aspect * height) }] : [];
});
const heroBenefits = [[Tag, "30% under listed retail"], [Truck, "Worldwide shipping"], [ShieldCheck, "Authentic brands"]] as const;

export default function HomePage() {
  // Shop by mood: each edit's size and first four pieces, worked out per request so Gifts follows the live prices.
  const moods = moodEdits.map(({ slug, title, description }) => {
    const items = collectionProducts(slug);
    return { slug, title, description, count: items.length, products: items.slice(0, 4) };
  });

  return (
    <div className="home-shop">
      <HeroMotion className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="hero-badge" data-hero-fade><Sparkle size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />Curated finds</p>
            <h1 id="hero-title">
              <span className="hero-line" data-hero-line><span>Wear less.</span></span>
              <span className="hero-line hero-line-accent" data-hero-line><span>Mean <span className="hero-more">more.<svg viewBox="0 0 240 24" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M4 20C64 10 150 6 236 8" /></svg></span></span></span>
            </h1>
            <p className="hero-sub" data-hero-fade>Fashion, bags, sneakers, watches, glasses and action figures from brands you know, each 30% under its listed retail price.</p>
            <div className="hero-actions" data-hero-fade>
              <Link className="button button-primary" href="/shop">Shop collection <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link className="button button-outline" href="/about">Our story</Link>
            </div>
          </div>
          <div className="hero-visual" data-hero-photo>
            <Image src="/art/hero-duo.webp" alt="Two models in POPDROPS streetwear and grey running sneakers, sitting on concrete blocks in front of an orange arc"
              width={1172} height={1003} sizes="(max-width: 63.99rem) 100vw, 56vw" priority />
          </div>
          <p className="hero-dots" aria-hidden="true"><i /><i /><i /></p>
        </div>
        <div className="container hero-proof">
          <ul className="hero-benefits" role="list">
            {heroBenefits.map(([Icon, label]) => <li key={label}><Icon size={26} strokeWidth={1.6} aria-hidden="true" />{label}</li>)}
          </ul>
          {/* Two copies of the row scroll as one loop; the second is hidden from assistive tech and the tab order. */}
          <nav className="hero-brands" aria-label="Brands we carry">
            <div className="hero-brands-track">
              {[0, 1].map((copy) => (
                <ul key={copy} role="list" aria-hidden={copy ? true : undefined}>
                  {heroBrands.map(({ name, slug, width, height }) => (
                    <li key={slug}><Link href={`/shop?brand=${slug}`} tabIndex={copy ? -1 : undefined}>
                      <Image src={`/brands/${slug}.svg`} alt={name} width={width} height={height} unoptimized style={{ "--h": `${height}px` } as React.CSSProperties} />
                    </Link></li>
                  ))}
                </ul>
              ))}
            </div>
          </nav>
        </div>
      </HeroMotion>

      <Ticker facts={tickerFacts} />

      {/* The storefront renders per request; the server's time seeds the countdown so it matches the price switch. */}
      {/* eslint-disable-next-line react-hooks/purity */}
      {festivalOn() && <FestivalBand now={Date.now()} />}

      <Statement />

      <Aisles />

      <PriceSteps />

      <Arrivals products={justDropped(4)} />

      <HandbagBanner />

      <ShopByMood moods={moods} />

      <BigPromise />

      <BrandList />

      <section className="home-faq" aria-labelledby="home-faq-title">
        <div className="container home-faq-grid">
          <div>
            <h2 id="home-faq-title" className="display-head">Good <em>to know.</em></h2>
            <Link className="text-link" href="/faq">See all questions <Plus size={14} aria-hidden="true" /></Link>
          </div>
          <div className="faq-list">
            {questions.map(([question, answer], index) => (
              <details key={question}><summary><span className="num">0{index + 1}</span>{question}</summary><p>{answer}</p></details>
            ))}
          </div>
        </div>
      </section>

      <HomeMotion />
    </div>
  );
}
