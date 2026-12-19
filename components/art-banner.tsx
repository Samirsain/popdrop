import { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { festival } from "@/lib/festival";

type Art = { src: string; width: number; height: number };

/** The owner's banner art with one real link on it. Phones get their own crop that keeps every product whole. */
function ArtBanner({ kind, label, alt, wide, phone, from, sizes, href, cta, context, preload = false }: {
  kind: string; label: string; alt: string; wide: Art; phone: Art; from: string; sizes: string; href: string; cta: string; context: string; preload?: boolean;
}) {
  const shared = { alt, sizes, loading: preload ? "eager" : "lazy", fetchPriority: preload ? "high" : undefined } as const;
  const { props: { srcSet } } = getImageProps({ ...shared, ...wide });
  const { props } = getImageProps({ ...shared, ...phone });
  return (
    <section className="art-banner" data-banner={kind} aria-label={label}>
      <picture>
        <source media={`(min-width: ${from})`} srcSet={srcSet} sizes={sizes} />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- getImageProps supplies alt and the optimized sources */}
        <img {...props} />
      </picture>
      <div className="container">
        <Link className="button art-banner-cta" href={href}>{cta}<span className="sr-only">: {context}</span> <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

/** Women's handbags, full width. Home links to the Bags page; the Bags page links to its products. */
export function HandbagBanner({ href = "/collections/bags", preload }: { href?: string; preload?: boolean }) {
  return <ArtBanner kind="bags" label="Women's handbags" alt="Cream, brown monogram and black quilted handbags on stone plinths" from="40rem" sizes="100vw"
    wide={{ src: "/art/banner-bags.webp", width: 1774, height: 887 }} phone={{ src: "/art/banner-bags-mobile.webp", width: 1011, height: 1157 }}
    href={href} cta="Explore collection" context="women's handbags" preload={preload} />;
}

/** The Christmas edit, set into the /shop grid while the festival runs. */
export function ChristmasBanner() {
  return <ArtBanner kind="christmas" label={festival.title.replace(/\.$/, "")} alt="Christmas gifts on snow: white sneakers, sunglasses, a cream handbag, folded knits and two coats beside red gift boxes" from="48rem" sizes="(max-width: 47.99rem) 100vw, 92vw"
    wide={{ src: "/art/banner-christmas.webp", width: 2033, height: 773 }} phone={{ src: "/art/banner-christmas-mobile.webp", width: 1593, height: 1103 }}
    href={`/collections/${festival.slug}`} cta="Shop the edit" context={`an extra ${festival.extraOff}% off ${festival.picks.length} Christmas gift picks`} />;
}
