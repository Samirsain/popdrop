import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/catalog-page";
import { ShoeAtelier } from "@/components/shoe-atelier";
import { categories, collectionProducts, collectionTitles, sortProducts } from "@/lib/catalog";

type Properties = { params: Promise<{ slug: string }>; searchParams: Promise<{ sort?: string }> };

export function generateStaticParams() {
  return Object.keys(collectionTitles).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Properties) {
  const { slug } = await params;
  return Object.hasOwn(collectionTitles, slug) ? { title: collectionTitles[slug] } : {};
}

export default async function CollectionPage({ params, searchParams }: Properties) {
  const [{ slug }, { sort }] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(collectionTitles, slug)) notFound();
  if (slug === "shoe-atelier") return <ShoeAtelier catalog={collectionProducts(slug)} standalone />;
  const category = categories.find((entry) => entry.slug === slug);
  return <CatalogPage base={`/collections/${slug}`} current={category?.label ?? "Collections"} title={collectionTitles[slug]} items={sortProducts(collectionProducts(slug), sort)} sort={sort} category={category?.slug} />;
}
