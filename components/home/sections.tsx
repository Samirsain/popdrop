import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { aisleArt, brands, products, shopCategories, type Product } from "@/lib/catalog";
import { Sketch, type SketchName } from "./sketches";

// The home sections of the owner's prototype (docs/superpowers/specs/2026-12-19-prototype-port-design.md). All of it reads
// without script; HomeMotion adds the movement through the data- attributes and class names here.

const words = (text: string) => text.split(" ").map((word, index) => <span key={index}><span data-word>{word}</span> </span>);

/** The statement: each word lights up as the page scrolls past it. */
export function Statement() {
  return (
    <section className="statement" aria-label="What POPDROPS does">
      <div className="container">
        <p className="statement-text">
          {words("We don't sell hype. We show")}<em>{words("the price.")}</em>
          {words("Every jacket, bag, sneaker, watch and figure here is a real product from a brand you know, with its listed retail price right beside ours. Then ours is 30% lower.")}
        </p>
        <p className="statement-foot mono"><span>{products.length} products</span><span>{brands.length} brands</span></p>
      </div>
    </section>
  );
}

/** The aisles: a row to swipe; on wide screens with motion it holds still while the scroll carries it sideways. */
export function Aisles() {
  return (
    <section className="aisles" aria-labelledby="aisles-title" data-aisles>
      <div className="aisles-stage">
        <div className="container section-top">
          <h2 id="aisles-title" className="display-head">Six aisles.<br /><em>Nothing filler.</em></h2>
          <Link className="button button-outline" href="/shop">Shop all</Link>
        </div>
        <ul className="aisles-track" role="list">
          {shopCategories.map(({ slug, label }, index) => {
            const count = products.filter(({ category }) => category === slug).length;
            return (
              <li key={slug}>
                <Link className="aisle-panel" href={`/collections/${slug}`} data-cursor="Open">
                  <span className="aisle-pic">
                    <span className="mono" aria-hidden="true">Aisle {index + 1} of {shopCategories.length}</span>
                    <Image src={aisleArt[slug].src} alt="" width={aisleArt[slug].width} height={aisleArt[slug].height} sizes="(max-width: 56rem) 60vw, 22rem" />
                  </span>
                  <span className="aisle-row"><strong>{label}</strong><span>{count} pieces</span></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const steps: { sketch: SketchName; title: string; text: string }[] = [
  { sketch: "bag", title: "Picked", text: "A real product from a brand you know, shown in photos of the product itself." },
  { sketch: "invoice", title: "Listed", text: "We note the retail price it is listed at: the brand's US store or, where the product page says so, a retailer." },
  { sketch: "tag", title: "Lowered", text: "Our price is 30% under that number. Both prices sit side by side on every product." },
  { sketch: "box", title: "Yours", text: "You see it in your own currency, and the bag adds up the same prices the product pages show." },
];

/** How a price is made: four steps beside a drawing that changes with the step in view. */
export function PriceSteps() {
  return (
    <section className="steps-section dark" aria-labelledby="steps-title">
      <div className="container">
        <div className="steps-intro">
          <h2 id="steps-title" className="display-head">Every price, <em>step by step.</em></h2>
          <p>No codes and no haggling. Every product on the site starts 30% under its listed retail price.</p>
        </div>
        <div className="steps-grid">
          <div className="steps-stage" aria-hidden="true">
            <p className="mono"><span data-step-label>Step 1 of {steps.length}</span><span>The POPDROPS price</span></p>
            {steps.map(({ sketch }, index) => <div key={sketch} className="steps-drawing" data-on={index === 0}><Sketch name={sketch} /></div>)}
            <span className="steps-bar"><i /></span>
          </div>
          <ol className="steps-list" role="list">
            {steps.map(({ title, text }, index) => (
              <li key={title} className="step"><span className="mono">Step {index + 1}</span><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** New arrivals: one large card and three smaller ones. */
export function Arrivals({ products: items }: { products: Product[] }) {
  return (
    <section className="arrivals" aria-labelledby="new-title">
      <div className="container">
        <div className="section-top">
          <h2 id="new-title" className="display-head">New <em>arrivals.</em></h2>
          <Link className="button button-outline" href="/collections/new">View all</Link>
        </div>
        <div className="arrivals-grid">{items.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
      </div>
    </section>
  );
}

/** The promise in outline type that fills as it scrolls by. */
export function BigPromise() {
  const line = <>30% under<br /><em>retail.</em></>;
  return (
    <section className="promise" aria-labelledby="promise-title">
      <div className="container">
        <h2 id="promise-title" className="promise-line">
          <span className="sr-only">30% under retail.</span>
          <span className="promise-outline" aria-hidden="true">{line}</span>
          <span className="promise-fill" aria-hidden="true">{line}</span>
        </h2>
        <p>On every product in the store. The listed retail price stays on the page, so you can do the math yourself.</p>
        <Link className="button button-outline" href="/about#how-it-works">How it works</Link>
      </div>
    </section>
  );
}

/** The brands with the most products, as large rows. */
export function BrandList() {
  const top = [...brands].sort((first, second) => second.count - first.count || first.name.localeCompare(second.name)).slice(0, 8);
  return (
    <section className="brand-list" aria-labelledby="brands-title">
      <div className="container">
        <div className="section-top">
          <h2 id="brands-title" className="display-head">Brands <em>we carry.</em></h2>
          <Link className="button button-outline" href="/categories">All {brands.length} brands</Link>
        </div>
        <ul role="list">
          {top.map(({ name, slug, count }) => (
            <li key={slug}><Link href={`/shop?brand=${slug}`} data-cursor="Shop">{name}<span>{count} {count === 1 ? "piece" : "pieces"} <ArrowRight size={16} aria-hidden="true" /></span></Link></li>
          ))}
        </ul>
        <p>POPDROPS is an independent store and is not affiliated with the brands it sells.</p>
      </div>
    </section>
  );
}
