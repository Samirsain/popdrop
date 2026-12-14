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
// Transparent real-product cutouts (manifest C-series). Fashion uses the portrait model cutout, since the landscape one
// leaves the figure small in a 4:5 card.
const cutouts = { fashion: "art-edit-women", sneakers: "art-story-footwear", watches: "art-story-watches", figures: "art-story-figures", glasses: "art-story-glasses" } as const satisfies Record<Category, GraphicId>;

/**
 * The category cards (home "The collection" and /categories): one muted tone per aisle, the product cutout large and
 * centred, its number top-left and a small diagonal arrow top-right, the name and count beneath. The whole card is the link.
 */
export function CategoryTiles({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <ul className="category-tiles" role="list">
      {shopCategories.map((category, index) => {
        const count = shopProducts.filter((product) => product.category === category.slug).length;
        return (
          <li key={category.slug}>
            <Link href={`/collections/${category.slug}`} className="category-tile" data-tone={category.slug}>
              <span className="category-num num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <ArrowUpRight className="category-arrow" size={18} strokeWidth={1.5} aria-hidden="true" />
              <Graphic id={cutouts[category.slug]} className="category-art" sizes="(max-width: 63.99rem) 45vw, 22vw">
                <Image className="graphic-art" src={standIns[category.slug]} alt="" width={1000} height={1250} sizes="(max-width: 63.99rem) 45vw, 22vw" />
              </Graphic>
              <span className="category-caption">
                <Heading className="category-name">{category.label}</Heading>
                <span className="category-count"><span className="num">{count}</span> products</span>
              </span>
            </Link>
          </li>
        );
      })}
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
