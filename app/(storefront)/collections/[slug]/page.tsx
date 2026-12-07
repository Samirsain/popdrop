import { notFound } from "next/navigation";
import { CatalogPage, type CatalogFilters } from "@/components/catalog-page";
import { categories, collectionProducts, collectionTitles } from "@/lib/catalog";
import { shareMetadata, type GraphicId } from "@/lib/graphics";

type Properties = { params: Promise<{ slug: string }>; searchParams: Promise<CatalogFilters> };

const artwork: Record<string, { banner: GraphicId; share?: GraphicId }> = {
  fashion: { banner: "banner-fashion", share: "og-fashion" },
  sneakers: { banner: "banner-footwear", share: "og-footwear" },
  watches: { banner: "banner-watches", share: "og-watches" },
  men: { banner: "banner-men" },
  women: { banner: "banner-women" },
  new: { banner: "banner-new" },
  trending: { banner: "banner-new" },
  deals: { banner: "banner-savings" },
  under: { banner: "banner-savings" },
};

export function generateStaticParams() {
  return Object.keys(collectionTitles).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Properties) {
  const { slug } = await params;
  const category = categories.find((entry) => entry.slug === slug);
  if (!Object.hasOwn(collectionTitles, slug)) return {};
  const share = artwork[slug]?.share;
  return { title: collectionTitles[slug], description: category?.description, ...(share && shareMetadata(share)) };
}

export default async function CollectionPage({ params, searchParams }: Properties) {
  const [{ slug }, filters] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(collectionTitles, slug)) notFound();
  const category = categories.find((entry) => entry.slug === slug);
  return <CatalogPage base={`/collections/${slug}`} title={collectionTitles[slug]} catalog={collectionProducts(slug)} filters={filters}
    collectionCategory={category?.slug} fixedGender={slug === "men" || slug === "women"} banner={artwork[slug]?.banner} />;
}
