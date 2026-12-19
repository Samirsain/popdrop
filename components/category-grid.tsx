import Image from "next/image";
import Link from "next/link";

// The category cards, after the owner's reference (public/graphics/image copy 5.png, 15 Dec 2026): one real product per card,
// cut out of its catalog photo or campaign cutout (public/art/cat-*.webp), each trimmed to the product so all sit at one scale.
const categoryCards = [
  { label: "Women", href: "/collections/women", art: "women", width: 703, height: 920 },
  { label: "Men", href: "/collections/men", art: "men", width: 697, height: 920 },
  { label: "Bags", href: "/collections/bags", art: "bags", width: 844, height: 517 },
  { label: "Footwear", href: "/collections/sneakers", art: "footwear", width: 920, height: 368 },
  { label: "Watches", href: "/collections/watches", art: "watches", width: 499, height: 1149 },
  { label: "Glasses", href: "/collections/glasses", art: "glasses", width: 920, height: 424 },
  { label: "Action Figures", href: "/collections/figures", art: "figures", width: 916, height: 1084 },
  { label: "Fashion", href: "/collections/fashion", art: "fashion", width: 760, height: 920 },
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
