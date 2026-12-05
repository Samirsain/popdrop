import { notFound } from "next/navigation";
import { CatalogPage, type CatalogFilters } from "@/components/catalog-page";
import { ShoeAtelier } from "@/components/shoe-atelier";
import { categories, collectionProducts, collectionTitles } from "@/lib/catalog";

type Properties = { params: Promise<{ slug: string }>; searchParams: Promise<CatalogFilters> };

export function generateStaticParams() {
  return Object.keys(collectionTitles).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Properties) {
  const { slug } = await params;
  const category = categories.find((entry) => entry.slug === slug);
  return Object.hasOwn(collectionTitles, slug) ? { title: collectionTitles[slug], description: category?.description } : {};
}

export default async function CollectionPage({ params, searchParams }: Properties) {
  const [{ slug }, filters] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(collectionTitles, slug)) notFound();
  if (slug === "shoe-atelier") return <ShoeAtelier catalog={collectionProducts(slug)} standalone />;
  const category = categories.find((entry) => entry.slug === slug);
  return <CatalogPage base={`/collections/${slug}`} title={collectionTitles[slug]} catalog={collectionProducts(slug)} filters={filters} collectionCategory={category?.slug} />;
}
