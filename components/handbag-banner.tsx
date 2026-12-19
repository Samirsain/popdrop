import { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * The women's handbag banner, the owner's art edge to edge with one real link on its left. Phones get a crop that keeps
 * all three bags whole (public/art/banner-bags-mobile.webp). Home links to the Bags page; the Bags page links to its products.
 */
export function HandbagBanner({ href = "/collections/bags", preload = false }: { href?: string; preload?: boolean }) {
  const shared = { alt: "Cream, brown monogram and black quilted handbags on stone plinths", sizes: "100vw", loading: preload ? "eager" : "lazy", fetchPriority: preload ? "high" : undefined } as const;
  const { props: { srcSet: wide } } = getImageProps({ ...shared, src: "/art/banner-bags.webp", width: 1774, height: 887 });
  const { props: phone } = getImageProps({ ...shared, src: "/art/banner-bags-mobile.webp", width: 1011, height: 1157 });
  return (
    <section className="handbag-banner" aria-label="Women's handbags">
      <picture>
        <source media="(min-width: 40rem)" srcSet={wide} sizes="100vw" />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- getImageProps supplies alt and the optimized sources */}
        <img {...phone} />
      </picture>
      <div className="container">
        <Link className="button handbag-cta" href={href}>Explore collection<span className="sr-only">: women&apos;s handbags</span> <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
