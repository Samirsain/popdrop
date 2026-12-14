import { notFound } from "next/navigation";
import { CatalogPage, type CatalogFilters } from "@/components/catalog-page";
import { categories, collectionProducts, collectionTitles } from "@/lib/catalog";
import { festival, festivalOn } from "@/lib/festival";
import { pickGraphic, shareMetadata, type GraphicId } from "@/lib/graphics";

type Properties = { params: Promise<{ slug: string }>; searchParams: Promise<CatalogFilters> };

// Collection banners: 2.0 art (codex-banner.md) first, then the current banner files.
const artwork: Record<string, { banner: () => GraphicId | undefined; share?: GraphicId }> = {
  fashion: { banner: () => pickGraphic("art-category-fashion-wide", "banner-fashion"), share: "og-fashion" },
  sneakers: { banner: () => pickGraphic("art-category-footwear", "banner-footwear"), share: "og-footwear" },
  watches: { banner: () => pickGraphic("art-category-watches", "banner-watches"), share: "og-watches" },
  men: { banner: () => pickGraphic("art-collection-men", "banner-men") },
  women: { banner: () => pickGraphic("art-collection-women", "banner-women") },
  new: { banner: () => pickGraphic("banner-new") },
  trending: { banner: () => pickGraphic("banner-new") },
  deals: { banner: () => pickGraphic("banner-savings") },
  under: { banner: () => pickGraphic("banner-savings") },
};

/** The festival edit exists only while the festival runs. */
const expired = (slug: string) => slug === festival.slug && !festivalOn();

export function generateStaticParams() {
  return Object.keys(collectionTitles).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Properties) {
  const { slug } = await params;
  const category = categories.find((entry) => entry.slug === slug);
  if (!Object.hasOwn(collectionTitles, slug) || expired(slug)) return {};
  const share = artwork[slug]?.share;
  return { title: collectionTitles[slug], description: category?.description, ...(share && shareMetadata(share)) };
}

export default async function CollectionPage({ params, searchParams }: Properties) {
  const [{ slug }, filters] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(collectionTitles, slug) || expired(slug)) notFound();
  const category = categories.find((entry) => entry.slug === slug);
  return <CatalogPage base={`/collections/${slug}`} title={collectionTitles[slug]} catalog={collectionProducts(slug)} filters={filters}
    collectionCategory={category?.slug} fixedGender={slug === "men" || slug === "women"} banner={artwork[slug]?.banner()} />;
}
