import { notFound } from "next/navigation";
import { CatalogPage, type CatalogFilters } from "@/components/catalog-page";
import { HandbagBanner } from "@/components/art-banner";
import { categories, collectionProducts, collectionTitles } from "@/lib/catalog";
import { festival, festivalOn } from "@/lib/festival";
import { shareMetadata, type GraphicId } from "@/lib/graphics";

type Properties = { params: Promise<{ slug: string }>; searchParams: Promise<CatalogFilters> };

// Share images for the aisles that have their own; the rest use the site default.
const shareArt: Record<string, GraphicId> = { sneakers: "og-footwear", watches: "og-watches" };

/** The festival edit exists only while the festival runs. */
const expired = (slug: string) => slug === festival.slug && !festivalOn();

export function generateStaticParams() {
  return Object.keys(collectionTitles).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Properties) {
  const { slug } = await params;
  const category = categories.find((entry) => entry.slug === slug);
  if (!Object.hasOwn(collectionTitles, slug) || expired(slug)) return {};
  const share = shareArt[slug];
  return { title: collectionTitles[slug], description: category?.description, ...(share && shareMetadata(share)) };
}

export default async function CollectionPage({ params, searchParams }: Properties) {
  const [{ slug }, filters] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(collectionTitles, slug) || expired(slug)) notFound();
  const category = categories.find((entry) => entry.slug === slug);
  const catalog = <CatalogPage base={`/collections/${slug}`} title={collectionTitles[slug]} catalog={collectionProducts(slug)} filters={filters}
    collectionCategory={category?.slug} fixedGender={slug === "men" || slug === "women"} />;
  return slug === "bags" ? <><HandbagBanner href="#catalog-products" preload />{catalog}</> : catalog;
}
