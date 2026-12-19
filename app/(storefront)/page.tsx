import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus, ShieldCheck, Sparkle, Tag, Truck } from "lucide-react";
import { CategoryTiles } from "@/components/category-grid";
import { HandbagBanner } from "@/components/handbag-banner";
import { FestivalBand } from "@/components/home/festival-band";
import { NewArrivals, ShopByMood } from "@/components/home-sections";
import { HeroMotion, Reveal } from "@/components/motion/motion";
import { Price, Savings } from "@/components/product-card";
import { brands, categoryLabel, collectionProducts, findProduct, productHref, productImage, moodEdits, products, shopCategories } from "@/lib/catalog";
import { festivalOn } from "@/lib/festival";
import { graphicSrc } from "@/lib/graphics";

const featuredSlug = "new-balance-9060";
const styledSlugs = ["jacquemus-denim-collared-button-up-jacket", "new-balance-9060", "timex-t80"];
const heroPieceSlug = "prada-aimee-medium-shoulder-bag";
const aisleList = shopCategories.map(({ label }, index) => index ? label.toLowerCase() : label).join(", ").replace(/, (?=[^,]+$)/, " and ");
// Why POPDROPS: a real price card for one product shows how every price reads.
const proofSlug = "new-balance-9060";
const questions = [
  ["How are POPDROPS prices set?", "Each product shows a listed retail price beside the POPDROPS price, and ours is 30% below it. The listed price comes from the brand’s US store or, where the product page says so, from a retailer."],
  ["Can I place a real order?", "This storefront is a preview. Checkout runs in test mode and no order ships."],
  ["Where can I see the available sizes?", "Choose from the sizes shown on each product page. Watches and other items sold without a size choice can be added directly."],
];

/** Trending pieces, alternating aisles so the rail shows the whole store. */
function justDropped(count: number) {
  const trending = collectionProducts("trending");
  const lanes = shopCategories.map(({ slug }) => trending.filter((product) => product.category === slug && product.slug !== featuredSlug));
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
  const featured = findProduct(featuredSlug);
  const proof = findProduct(proofSlug);
  const heroPiece = findProduct(heroPieceSlug);
  const styled = styledSlugs.flatMap((slug) => findProduct(slug) ?? []);
  const cutout = graphicSrc("art-hero-cutout", { versioned: true });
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

      {/* The storefront renders per request; the server's time seeds the countdown so it matches the price switch. */}
      {/* eslint-disable-next-line react-hooks/purity */}
      {festivalOn() && <FestivalBand now={Date.now()} />}

      <section className="home-arrivals" aria-labelledby="new-title">
        <Reveal className="container">
          <NewArrivals products={justDropped(10)} featured={featured} />
        </Reveal>
      </section>

      <HandbagBanner />

      <ShopByMood moods={moods} />

      <section className="editorial-story" aria-labelledby="story-title">
        <Reveal className="container">
          <div className="why-top">
            <div className="why-copy">
              <p className="kicker"><span className="num">03</span> — The standard</p>
              <h2 id="story-title" className="display-head" data-reveal>Why<br />POPDROPS</h2>
              <p className="why-statement" data-reveal>Fashion, bags, sneakers, watches, glasses and collector figures from brands you know, with the listed retail price right beside ours.</p>
            </div>
            {proof && (
              <figure className="why-proof">
                <Link className="why-proof-photo" href={productHref(proof.slug)}>
                  <Image src={productImage(proof.slug)} alt={proof.alt} width={600} height={750} sizes="(max-width: 47.99rem) 40vw, 12rem" />
                </Link>
                <figcaption>
                  <p className="why-proof-kicker">How every price reads</p>
                  <p className="why-proof-name">{proof.name}</p>
                  <Price product={proof} badge size="large" />
                  <Savings product={proof} />
                </figcaption>
              </figure>
            )}
          </div>
          <dl className="why-stats">
            <div><dt>Real products, photographed as sold</dt><dd className="num">{products.length}</dd></div>
            <div><dt>Brands you already know</dt><dd className="num">{brands.length}</dd></div>
            <div><dt>Under listed retail</dt><dd className="num">30%</dd></div>
            <div><dt>Aisles: {aisleList}</dt><dd className="num">{shopCategories.length}</dd></div>
          </dl>
        </Reveal>
      </section>

      <section className="collection" aria-labelledby="collection-title">
        <div className="container">
          <div className="collection-head">
            <p className="collection-eyebrow">The collection</p>
            <h2 id="collection-title" className="collection-title">Explore the essentials.</h2>
          </div>
          <CategoryTiles />
        </div>
      </section>

      <section className="home-looks" aria-labelledby="looks-title">
        <Reveal className="container">
          <div className="looks-head">
            <div>
              <p className="kicker"><span className="num">04</span> — Style it</p>
              <h2 id="looks-title" className="display-head" data-reveal>Three finds.<br />Three ways.</h2>
            </div>
            <p className="section-note">Layer a streetwear staple with a chunky sneaker or a classic watch. Explore each item in the catalog.</p>
          </div>
          <div className="looks-grid">
            <ol className="looks-row" role="list">
              {styled.map((product) => (
                <li key={product.slug} className="look-card">
                  <Link href={productHref(product.slug)} className="look-photo" tabIndex={-1} aria-hidden="true">
                    <Image src={productImage(product.slug)} alt="" width={600} height={750} sizes="(max-width: 47.99rem) 70vw, 21vw" />
                  </Link>
                  <p className="kicker">{categoryLabel(product.category)}</p>
                  <h3>{product.name}</h3>
                  <Price product={product} />
                  <Link className="text-link" href={productHref(product.slug)}>View product<span className="sr-only">: {product.name}</span> <Plus size={14} aria-hidden="true" /></Link>
                </li>
              ))}
            </ol>
            {heroPiece && (
              <article className="look-hero" aria-labelledby="look-hero-title">
                <Link href={productHref(heroPiece.slug)} className="look-photo" tabIndex={-1} aria-hidden="true">
                  <Image src={productImage(heroPiece.slug)} alt="" width={800} height={1000} sizes="(max-width: 63.99rem) 90vw, 28vw" />
                </Link>
                <p className="kicker">Hero piece</p>
                <h3 id="look-hero-title">{heroPiece.name}</h3>
                <Price product={heroPiece} size="large" />
                <Link className="button button-primary" href={productHref(heroPiece.slug)}>View product<span className="sr-only">: {heroPiece.name}</span> <ArrowRight size={16} aria-hidden="true" /></Link>
              </article>
            )}
          </div>
        </Reveal>
      </section>

      <section className="home-faq" aria-labelledby="home-faq-title">
        <div className="container home-faq-grid">
          <div>
            <p className="kicker"><span className="num">05</span> — Good to know</p>
            <h2 id="home-faq-title" className="display-head">Questions?</h2>
            <Link className="text-link" href="/faq">See all questions <Plus size={14} aria-hidden="true" /></Link>
          </div>
          <div className="faq-list">
            {questions.map(([question, answer], index) => (
              <details key={question}><summary><span className="num">0{index + 1}</span>{question}</summary><p>{answer}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section className="home-campaign" aria-labelledby="campaign-title">
        {cutout && <Image className="campaign-figures" src={cutout} alt="" width={880} height={1100} unoptimized loading="lazy" />}
        <div className="container home-campaign-copy">
          <p className="kicker"><span className="num">06</span> — New drops</p>
          <h2 id="campaign-title">New drops, first.<span> See what just landed.</span></h2>
          <Link className="button button-primary" href="/collections/new">Shop new arrivals <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
