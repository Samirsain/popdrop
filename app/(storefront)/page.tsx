import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import "@fontsource/anton/latin-400.css";
import { CategoryTiles } from "@/components/category-grid";
import { FestivalBand } from "@/components/home/festival-band";
import { NewArrivals, ShopByEdit } from "@/components/home-sections";
import { HeroMotion, Reveal } from "@/components/motion/motion";
import { Price, Savings } from "@/components/product-card";
import { brands, categoryLabel, collectionProducts, findProduct, productHref, productImage, products, shopCategories } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-search";
import { festivalOn } from "@/lib/festival";
import { graphicAlt, graphicSrc, pickGraphic, type GraphicId } from "@/lib/graphics";

const featuredSlug = "new-balance-9060";
const styledSlugs = ["stussy-8-ball-hoodie", "new-balance-9060", "timex-t80"];
const heroPieceSlug = "aritzia-claudette-unreal-leather-jacket";
const fashion = collectionProducts("fashion");
const aisleList = shopCategories.map(({ label }, index) => index ? label.toLowerCase() : label).join(", ").replace(/, (?=[^,]+$)/, " and ");
const editOptions: { id: string; title: string; description: string; href: string; linkLabel: string; art: GraphicId[]; product: string; count: number }[] = [
  { id: "women", title: "Women", description: "Leather, faux suede and knit layers with relaxed trousers and denim.", href: catalogHref("/collections/fashion", { gender: "women" }), linkLabel: "Shop women",
    art: ["art-edit-women", "home-edit-mobile", "art-collection-women"], product: "aritzia-claudette-unreal-leather-jacket", count: fashion.filter(({ tags }) => tags.includes("women")).length },
  { id: "men", title: "Men", description: "Workwear jackets, hoodies and track tops with cargo and carpenter pants.", href: catalogHref("/collections/fashion", { gender: "men" }), linkLabel: "Shop men",
    art: ["art-edit-men", "art-editorial-winter", "art-collection-men"], product: "carhartt-wip-jace-shirt-jacket", count: fashion.filter(({ tags }) => tags.includes("men")).length },
  { id: "accessories", title: "Accessories", description: "Sneakers from Nike, adidas and New Balance, and watches from Fossil, Casio, Swatch and Timex.", href: "/categories", linkLabel: "Shop footwear and watches",
    art: ["art-edit-accessories", "category-footwear", "art-category-footwear"], product: "new-balance-9060", count: products.filter(({ category }) => category === "sneakers" || category === "watches").length },
  { id: "figures", title: "Action Figures", description: "Collector figures from MAFEX, S.H.Figuarts, NECA and McFarlane, from Spider-Man to Godzilla.", href: "/collections/figures", linkLabel: "Shop action figures",
    art: ["art-story-figures"], product: "medicom-mafex-no-185-spider-man-classic-costume", count: products.filter(({ category }) => category === "figures").length },
];
// Why POPDROPS: a real price card for one product shows how every price reads.
const proofSlug = "new-balance-9060";
const questions = [
  ["How are POPDROPS prices set?", "Each product shows its brand’s listed US retail price beside the POPDROPS price. We price it 30% below that retail reference."],
  ["Can I place a real order?", "This storefront is a preview. Checkout runs in test mode and no order ships."],
  ["Where can I see the available sizes?", "Choose from the sizes shown on each product page. Watches and other items sold without a size choice can be added directly."],
];

/** Trending pieces, alternating aisles so the rail shows the whole store. */
function justDropped(count: number) {
  const trending = collectionProducts("trending");
  const lanes = ["fashion", "sneakers", "watches", "figures"].map((category) => trending.filter((product) => product.category === category && product.slug !== featuredSlug));
  const mixed = [];
  for (let i = 0; mixed.length < count && i < trending.length; i++) for (const lane of lanes) if (lane[i] && mixed.length < count) mixed.push(lane[i]);
  return mixed;
}

/** POP / DROPS set in Anton and stretched to one width, with an orange band cut through the letters. */
function HeroWordmark() {
  return (
    <svg className="hero-wordmark" viewBox="0 0 1060 840" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id="hero-word-shape">
          <text x="0" y="392" textLength="1060" lengthAdjust="spacingAndGlyphs">POP</text>
          <text x="0" y="834" textLength="1060" lengthAdjust="spacingAndGlyphs">DROPS</text>
        </clipPath>
      </defs>
      <g clipPath="url(#hero-word-shape)" data-hero-mark>
        <rect width="1060" height="840" fill="currentColor" />
        <path d="M10 840 1060 126V256L200 840Z" className="hero-accent" data-hero-accent />
      </g>
    </svg>
  );
}

export default function HomePage() {
  const featured = findProduct(featuredSlug);
  const proof = findProduct(proofSlug);
  const heroPiece = findProduct(heroPieceSlug);
  const styled = styledSlugs.flatMap((slug) => findProduct(slug) ?? []);
  const cutout = graphicSrc("art-hero-cutout", { versioned: true });
  const edits = editOptions.map(({ art, product, ...option }) => {
    const graphic = pickGraphic(...art);
    return { ...option, image: (graphic && graphicSrc(graphic, { versioned: true })) || productImage(product), alt: graphic ? graphicAlt(graphic) : "", cutout: Boolean(graphic?.startsWith("art-edit-") || graphic?.startsWith("art-story-")) };
  });

  return (
    <div className="home-shop">
      <HeroMotion className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div className="hero-stage">
            <HeroWordmark />
            {cutout && <Image className="hero-cutout" data-hero-photo data-parallax="7" src={cutout} alt="Two models in layered streetwear and New Balance 9060 sneakers"
              width={880} height={1100} unoptimized loading="eager" fetchPriority="high" />}
          </div>
          <div className="hero-copy">
            <p className="kicker hero-kicker" data-hero-fade>Curated finds</p>
            <h1 id="hero-title">
              <span className="hero-line" data-hero-line><span>Wear less.</span></span>
              <span className="hero-line hero-line-accent" data-hero-line><span>Mean more.</span></span>
            </h1>
            <p className="hero-sub" data-hero-fade>Fashion, sneakers, watches and action figures from brands you know, each 30% under its listed US retail price.</p>
            <ul className="hero-index" role="list" data-hero-fade>
              <li><span className="num">{products.length}</span> finds</li>
              <li><span className="num">{brands.length}</span> brands</li>
              <li>30% under US brand retail</li>
              <li>{aisleList}</li>
            </ul>
            <div className="hero-actions" data-hero-fade>
              <Link className="button button-primary" href="/shop">Shop the collection <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link className="text-link" href="/collections/new">Shop new in</Link>
            </div>
            {featured && (
              <Link className="hero-feature" href={productHref(featured.slug)} data-hero-fade>
                <span className="kicker">Featured in this look</span>
                <span className="hero-feature-name">{featured.name}</span>
                <span className="hero-feature-price"><Price product={featured} /><span aria-hidden="true">·</span> View product <Plus size={13} aria-hidden="true" /></span>
              </Link>
            )}
          </div>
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

      <ShopByEdit edits={edits} />

      <section className="editorial-story" aria-labelledby="story-title">
        <Reveal className="container">
          <div className="why-top">
            <div className="why-copy">
              <p className="kicker"><span className="num">03</span> — The standard</p>
              <h2 id="story-title" className="display-head" data-reveal>Why<br />POPDROPS</h2>
              <p className="why-statement" data-reveal>Fashion, sneakers, watches and collector figures from brands you know, with the brand&apos;s own US retail price right beside ours.</p>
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
            <div><dt>Under the brand&apos;s US retail</dt><dd className="num">30%</dd></div>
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
