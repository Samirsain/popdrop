import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { aisleArt, type Category } from "@/lib/catalog";

export type EditAisle = { slug: Category; label: string; count: number; href: string; current: boolean };

/**
 * The card head of /shop and the festival edit, after the owner's previews (public/graphics/image copy 8.png for the edit,
 * image copy 9.png for /shop, 15 Dec 2026): eyebrow, title and one line on the left; one card per aisle with products
 * (counted from the page's own catalog) and an All card on the right. On the edit the cards filter in place (keeping the
 * sort), the owner's branch hangs in the corner and Explore jumps to the grid; on /shop each card opens its aisle.
 */
export function EditMast({ eyebrow, title, intro, aisles, all, festive = false, explore = false, inPlace = false }: {
  eyebrow: string;
  title: string;
  intro: string;
  aisles: EditAisle[];
  all: { count: number; href: string; current: boolean };
  festive?: boolean;
  explore?: boolean;
  inPlace?: boolean;
}) {
  const words = title.replace(/\.$/, "");
  return (
    <div className="edit-mast">
      {festive && <Image className="edit-mast-art" src="/art/festival-edit-branch.webp" alt="" width={772} height={312} sizes="(max-width: 47.99rem) 70vw, 40vw" priority />}
      <div className="edit-mast-copy">
        <p className="catalog-eyebrow">{eyebrow}</p>
        <h1>{words}<span className="edit-dot">.</span></h1>
        <p className="catalog-intro">{intro}</p>
      </div>
      <nav className="edit-aisles" aria-label={festive ? "Categories in this edit" : "Categories"}>
        {aisles.map(({ slug, label, count, href, current }) => (
          <Link key={slug} href={href} scroll={!inPlace} className="edit-aisle" aria-current={current ? "page" : undefined}>
            <span className="edit-aisle-art"><Image src={aisleArt[slug].src} alt="" width={aisleArt[slug].width} height={aisleArt[slug].height} sizes="(max-width: 47.99rem) 6rem, 9rem" /></span>
            <strong>{label}</strong>
            <span className="edit-aisle-count"><span className="num">{count}</span> {count === 1 ? "item" : "items"}</span>
          </Link>
        ))}
        <Link href={all.href} scroll={!inPlace} className="edit-aisle edit-aisle-all" aria-current={all.current ? "page" : undefined}>
          <strong>All</strong>
          <span className="edit-aisle-count"><span className="num">{all.count}</span> items</span>
          <span className="edit-all-arrow" aria-hidden="true"><ArrowRight size={20} /></span>
        </Link>
      </nav>
      {explore && <a className="button button-primary edit-cta" href="#catalog-products">Explore collection <ArrowRight size={18} aria-hidden="true" /></a>}
    </div>
  );
}
