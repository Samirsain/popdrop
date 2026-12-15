import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { shopCategories, shopProducts, type Category } from "@/lib/catalog";
import { pickGraphic, type GraphicId } from "@/lib/graphics";
import { Graphic } from "./graphic";

// Real lifestyle photos that fill each tile until its artwork lands (work.md, G03 to G05).
const standIns: Record<Category, string> = {
  fashion: "/products/skims-teddy-boxy-zip-up-jacket/1.webp",
  sneakers: "/products/new-balance-9060/7.webp",
  watches: "/products/swatch-what-if-see-thru-black/4.webp",
  figures: "/products/medicom-mafex-no-185-spider-man-classic-costume/4x5/1.webp",
  glasses: "/products/sunski-tango/4x5/1.webp",
};
// The category cards, after the owner's reference (public/graphics/image copy 5.png, 15 Dec 2026): one real product per card,
// cut out of its catalog photo or campaign cutout (public/art/cat-*.webp), each trimmed to the product so all sit at one scale.
const categoryCards = [
  { label: "Women", href: "/collections/women", art: "women", width: 719, height: 926 },
  { label: "Men", href: "/collections/men", art: "men", width: 796, height: 880 },
  { label: "Footwear", href: "/collections/sneakers", art: "footwear", width: 920, height: 368 },
  { label: "Watches", href: "/collections/watches", art: "watches", width: 499, height: 1149 },
  { label: "Glasses", href: "/collections/glasses", art: "glasses", width: 920, height: 424 },
  { label: "Action Figures", href: "/collections/figures", art: "figures", width: 916, height: 1084 },
  { label: "Fashion", href: "/collections/fashion", art: "fashion", width: 755, height: 874 },
  { label: "New In", href: "/collections/new", art: "new", width: 752, height: 914 },
] as const;

/**
 * The category cards (home "The collection" and /categories): soft beige cards, the product centred, the name beneath.
 * The whole card is the link.
 */
export function CategoryTiles({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <ul className="category-tiles" role="list">
      {categoryCards.map(({ label, href, art, width, height }) => (
        <li key={href}>
          <Link href={href} className="category-tile">
            <span className="category-art"><Image src={`/art/cat-${art}.webp`} alt="" width={width} height={height} sizes="(max-width: 63.99rem) 40vw, 20vw" /></span>
            <Heading className="category-name">{label}</Heading>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Home bento (codex.md 5.5): Fashion tall on the left, Footwear and Watches stacked wide on the right.
const bentoArt = {
  fashion: () => pickGraphic("art-category-fashion", "category-fashion") ?? "category-fashion",
  sneakers: () => pickGraphic("art-category-footwear", "banner-footwear", "category-footwear") ?? "category-footwear",
  watches: () => pickGraphic("art-category-watches", "banner-watches", "category-watches") ?? "category-watches",
  figures: () => pickGraphic("art-story-figures", "category-figures") ?? "category-figures",
  glasses: () => pickGraphic("art-story-glasses", "category-glasses") ?? "category-glasses",
} satisfies Record<Category, () => GraphicId>;

export function CategoryBento() {
  return (
    <ul className="bento" role="list">
      {shopCategories.map((category) => {
        const count = shopProducts.filter((product) => product.category === category.slug).length;
        return (
          <li key={category.slug} className="bento-tile" data-category={category.slug}>
            <Link href={`/collections/${category.slug}`} className="bento-link">
              <Graphic id={bentoArt[category.slug]()} className="bento-art" sizes="(max-width: 47.99rem) 100vw, 50vw">
                <Image className="graphic-art" src={standIns[category.slug]} alt="" width={1000} height={1250} sizes="(max-width: 47.99rem) 100vw, 50vw" />
              </Graphic>
              <span className="bento-caption">
                <h3>{category.label}</h3>
                <span className="bento-count"><span className="num">{count}</span> products</span>
              </span>
              <span className="bento-arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
