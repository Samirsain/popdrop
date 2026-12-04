import { ArrowLeft, ArrowRight, Check, Pause, Play, Plus, X } from "lucide-react";
import Link from "next/link";
import { createElement, type CSSProperties } from "react";
import { categoryLabel, productImage, products } from "../lib/catalog";
import { formatPrice, localPrice, type Market } from "../lib/markets";
import "./runway.css";

const looks = [
  {
    name: "The City Edit",
    model: "city",
    alt: "Male model in a washed black cap, bone-white tee, black straight jeans and gray sneakers",
    pieces: [
      { slug: "off-duty-cap", left: 45, top: 5 },
      { slug: "transit-tee", left: 50, top: 31 },
      { slug: "carbon-straight-jeans", left: 53, top: 69 },
      { slug: "cloud-runner", left: 57, top: 94 },
    ],
  },
  {
    name: "Studio Shift",
    model: "studio",
    alt: "Female model in charcoal headphones, a graphite hoodie, a square watch, gray jeans and black sneakers",
    pieces: [
      { slug: "signal-headphones", left: 60, top: 11 },
      { slug: "studio-hoodie", left: 49, top: 31 },
      { slug: "grid-watch", left: 65, top: 43 },
      { slug: "slate-straight-jeans", left: 49, top: 72 },
      { slug: "night-court-sneaker", left: 61, top: 95 },
    ],
  },
  {
    name: "Weekend Route",
    model: "weekend",
    alt: "Female model in a washed black cap, bone-white tee, olive cargos and chalk sneakers, carrying a sage tumbler",
    pieces: [
      { slug: "off-duty-cap", left: 50, top: 7 },
      { slug: "transit-tee", left: 50, top: 30 },
      { slug: "day-trip-tumbler", left: 69, top: 37 },
      { slug: "field-cargo-pants", left: 55, top: 68 },
      { slug: "chalk-court-sneaker", left: 55, top: 94 },
    ],
  },
  {
    name: "After Hours",
    model: "after-hours",
    alt: "Female model in an oxblood utility jacket, blue barrel jeans and chalk court sneakers",
    pieces: [
      { slug: "oxblood-utility-jacket", left: 50, top: 27 },
      { slug: "curve-barrel-jeans", left: 51, top: 65 },
      { slug: "chalk-court-sneaker", left: 58, top: 94 },
    ],
  },
  {
    name: "Club Layer",
    model: "club-layer",
    alt: "Male model in a burgundy striped rugby shirt, wide khaki chinos and gray sneakers",
    pieces: [
      { slug: "terrace-rugby", left: 49, top: 29 },
      { slug: "wide-twill-chinos", left: 46, top: 67 },
      { slug: "cloud-runner", left: 60, top: 94 },
    ],
  },
  {
    name: "Utility Run",
    model: "utility-run",
    alt: "Female model in a cinched forest-green jacket, olive cargos and black court sneakers",
    pieces: [
      { slug: "cinch-shell-jacket", left: 49, top: 29 },
      { slug: "field-cargo-pants", left: 50, top: 66 },
      { slug: "night-court-sneaker", left: 57, top: 94 },
    ],
  },
].map((look) => ({
  ...look,
  pieces: look.pieces.map(({ slug, left, top }) => {
    const product = products.find((item) => item.slug === slug);
    if (!product) throw new Error(`Missing runway product: ${slug}`);
    return { product, left, top };
  }),
}));

type Look = (typeof looks)[number];
const modelImage = (model: string, width = 432) => `/home/runway-${model}-${width}.webp`;
const productUrl = (slug: string) => `/products/${slug}`;
const variantId = (slug: string, index: number) => `${slug}:${index}`;
const lookProducts = new Set(looks.flatMap(({ pieces }) => pieces.map(({ product }) => product)));
const catalog = {
  looks: looks.map(({ name }) => ({ name })),
  items: Array.from(lookProducts, ({ slug, name, price, variants }) => ({
    slug, name, price, image: productImage(slug), url: productUrl(slug),
    variants: (variants ?? [""]).map((size, index) => ({ id: variantId(slug, index), size })),
  })),
};

const lookLabel = (index: number) => `Look ${index + 1}: ${looks[index].name}`;

// The runway measures and clones its responsive cutouts directly.
/* eslint-disable @next/next/no-img-element */
function LookPanel({ look, index, market }: { look: Look; index: number; market: Market }) {
  const total = look.pieces.reduce((sum, { product }) => sum + localPrice(product.price, market), 0);
  return (
    <div className={`rw__look-panel${index === 0 ? " is-in" : ""}`} data-look-panel={index} data-piece-count={look.pieces.length} hidden={index !== 0}>
      <div className="rw__mobile-head">
        <h2>{look.name}</h2>
        <span className="rw__label">{look.pieces.length} pieces</span>
      </div>
      <ul className="rw__items" role="list">
        {look.pieces.map(({ product }, row) => {
          const picker = `runway-size-${index}-${row}`;
          const { slug, name, variants } = product;
          const href = productUrl(slug);
          const image = productImage(slug);
          const price = formatPrice(localPrice(product.price, market), market);
          return (
            <li
              className="rw__item"
              key={slug}
              data-piece={row}
              data-name={name}
              data-single-variant={variants ? undefined : variantId(slug, 0)}
              style={{ "--row": row + 1 } as CSSProperties}
            >
              <Link className="rw__media" href={href} tabIndex={-1} aria-hidden="true">
                <img src={image} width="512" height="512" alt="" loading="lazy" decoding="async" />
                <span className="rw__num">{row + 1}</span>
              </Link>
              <div className="rw__info">
                <span className="rw__label rw__vendor">{categoryLabel(product.category)}</span>
                <Link href={href}>{name}</Link>
                <span className="rw__price">{price}</span>
              </div>
              <button
                type="button"
                className="rw__icon rw__add"
                data-picker-toggle
                aria-label={variants ? `Choose size for ${name}` : `Add ${name} to bag`}
                data-added-label={`Added to bag: ${name}`}
                aria-expanded={variants ? false : undefined}
                aria-controls={variants ? picker : undefined}
              >
                <Plus size={20} strokeWidth={1.3} className="rw__add-plus" aria-hidden="true" />
                <Check size={20} strokeWidth={1.5} className="rw__add-check" aria-hidden="true" />
              </button>
              {variants && <dialog id={picker} className="rw__picker" aria-label={`Choose ${name} size`}>
                <div className="rw__picker-head">
                  <img src={image} width="160" height="160" alt="" loading="lazy" decoding="async" />
                  <div>
                    <strong>{name}</strong>
                    <p className="rw__price">{price}</p>
                  </div>
                  <button type="button" className="rw__icon" data-picker-close aria-label="Close size picker">
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
                <fieldset>
                  <legend>{product.category === "sneakers" ? "Shoe size" : "Size"}</legend>
                  <div className="rw__sizes">
                    {variants.map((size, option) => (
                      <label className="rw__size" key={size}>
                        <input type="radio" name={picker} value={variantId(slug, option)} />
                        <span>{size}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <button type="button" className="rw__cta rw__confirm" data-confirm disabled>Add to bag</button>
              </dialog>}
            </li>
          );
        })}
      </ul>
      <div className="rw__bundle">
        <p className="rw__message" data-message role="status" aria-live="polite" />
        <div className="rw__bundle-row">
          <span>Full look total</span>
          <span className="rw__total"><strong>{formatPrice(total, market)}</strong></span>
        </div>
        <button type="button" className="rw__cta" data-add-look>
          <span className="rw__cta-desktop">Add full look to bag</span>
          <span className="rw__cta-mobile">Add full look · {formatPrice(total, market)}</span>
          <span className="rw__cta-done">Full look in your bag</span>
          <ArrowRight size={22} strokeWidth={1.4} className="rw__cta-arrow" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function RunwaySection({
  standalone = false,
  market = "US",
  sectionRef,
}: {
  standalone?: boolean;
  market?: Market;
  sectionRef?: (node: HTMLElement | null) => void | (() => void);
}) {
  const Heading = standalone ? "h2" : "h1";
  return (
      createElement(
        "runway-section",
        {
          id: "popdrops-runway",
          ref: sectionRef,
          className: "rw rw--add-icon rw--popup rw--list has-dividers has-border",
          "aria-labelledby": "runway-title",
          "data-storefront": standalone ? undefined : "",
          "data-autoplay": "true",
          "data-speed": "5000",
          "data-msg-error": "Couldn’t add to bag. Please try again.",
        },
        <div className="rw__grid">
          <div className="rw__left">
            <div className="rw__head">
              <div className="rw__intro">
                <Heading id="runway-title">Try the Look.</Heading>
                <p>Pick one of six looks and shop it head to toe.</p>
              </div>
              <span className="rw__sr" data-live aria-live="polite" aria-atomic="true" />
            </div>
            <div
              className="rw__stage"
              data-stage
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Try the Look. — use arrow keys or swipe to change look"
            >
              <div className="rw__actors" data-actors>
                {looks.map(({ model, name, alt, pieces }, index) => {
                  return (
                    <div
                      className="rw__actor rw__model"
                      key={model}
                      data-model={index}
                      data-index={index}
                      data-name={name}
                      data-probe={modelImage(model)}
                      aria-hidden="true"
                    >
                      <span className="rw__shadow" aria-hidden="true" />
                      <div className="rw__art">
                        <img
                          src={modelImage(model)}
                          srcSet={`${modelImage(model)} 432w, ${modelImage(model, 720)} 720w`}
                          sizes="(min-width: 1800px) 520px, (min-width: 750px) 420px, 220px"
                          alt={alt}
                          width={432}
                          height={768}
                          loading={index === 0 ? "eager" : "lazy"}
                          fetchPriority={!standalone && index === 0 ? "high" : undefined}
                          decoding="async"
                          draggable={false}
                          data-model-image
                        />
                        <button
                          type="button"
                          tabIndex={-1}
                          data-figure={index}
                          aria-label={lookLabel(index)}
                        />
                        <div className="rw__pins" aria-hidden="true">
                          {pieces.map(({ product, left, top }, pinIndex) => (
                              <button
                                key={product.slug}
                                type="button"
                                className="rw__pin"
                                data-pin={pinIndex}
                                data-tip={product.name}
                                aria-label={`${pinIndex + 1}: ${product.name}`}
                                tabIndex={-1}
                                style={
                                  {
                                    left: `${left}%`,
                                    top: `${top}%`,
                                    "--pi": pinIndex + 1,
                                  } as CSSProperties
                                }
                              >
                                <span>{pinIndex + 1}</span>
                              </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button type="button" className="rw__fallback" data-open-look hidden>
                View look
              </button>
              <span className="rw__sweep" aria-hidden="true" />
              <span className="rw__cursor" data-cursor aria-hidden="true">
                <span className="rw__cursor-drag">Drag</span>
                <span className="rw__cursor-view">View</span>
              </span>
            </div>
            <div className="rw__controls">
              <button type="button" className="rw__icon" data-prev aria-label="Previous look">
                <ArrowLeft size={26} strokeWidth={1.3} aria-hidden="true" />
              </button>
              <div className="rw__ticks" role="group" aria-label="Choose a look">
                {looks.map(({ model, name }, index) => (
                  <button
                    type="button"
                    className="rw__tick"
                    key={model}
                    data-tick={index}
                    aria-current={index === 0 ? "true" : "false"}
                    aria-label={lookLabel(index)}
                  >
                    <span className="rw__tick-photo">
                      <img src={modelImage(model, 96)} width={96} height={171} alt="" decoding="async" />
                      <span className="rw__tick-bar" />
                    </span>
                    <span className="rw__tick-label">{name}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="rw__icon rw__auto" data-auto aria-pressed="false" aria-label="Autoplay">
                <Play size={14} fill="currentColor" aria-hidden="true" />
                <Pause size={14} fill="currentColor" aria-hidden="true" />
              </button>
              <button type="button" className="rw__icon" data-next aria-label="Next look">
                <ArrowRight size={26} strokeWidth={1.3} aria-hidden="true" />
              </button>
            </div>
            <div className="rw__popup" data-popup role="region" aria-label="View look" aria-hidden="true" hidden>
              <div className="rw__popup-stage" data-popup-stage />
              <div className="rw__popup-head">
                <div>
                  <p className="rw__label" data-popup-number />
                  <h2 data-popup-name />
                </div>
                <button type="button" className="rw__icon" data-popup-close aria-label="Close">
                  <X size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
              <p className="rw__popup-hint rw__label">Tap a dot to shop the piece</p>
            </div>
          </div>
          <aside className="rw__panel" aria-label="In this look">
            <div className="rw__panel-head">
              <h2 data-look-title>{looks[0].name}</h2>
              <span className="rw__label rw__pieces">{looks[0].pieces.length} pieces</span>
            </div>
            {looks.map((look, index) => (
              <LookPanel key={look.model} look={look} index={index} market={market} />
            ))}
          </aside>
          <script
            type="application/json"
            data-catalog
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(catalog).replace(/</g, "\\u003c"),
            }}
          />
        </div>,
      )
  );
}

export function RunwayBag() {
  return <>
          <dialog id="bag-dialog" className="rw__bag" data-bag aria-labelledby="runway-bag-title">
            <div className="rw__bag-head">
              <h2 id="runway-bag-title">Your styling bag</h2>
              <button id="close-bag" type="button" className="rw__icon" data-bag-close aria-label="Close styling bag">
                <X size={21} aria-hidden="true" />
              </button>
            </div>
            <p className="rw__bag-note">
              Save your look as a shortlist or open any piece in the POPDROPS shop.
            </p>
            <div id="bag-items" data-bag-items />
            <p id="bag-total" className="rw__bag-total" data-bag-total />
            <button id="export-bag" type="button" className="rw__cta" data-bag-export disabled>
              Download outfit shortlist
            </button>
          </dialog>
          <div id="bag-status" className="rw__toast" data-toast role="status" aria-live="polite" />
  </>;
}

