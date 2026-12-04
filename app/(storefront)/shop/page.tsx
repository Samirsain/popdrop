import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog-page";
import { categories, products, sortProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Shop all drops" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ sort?: string; category?: string }> }) {
  const { sort, category } = await searchParams;
  const selected = categories.find(({ slug }) => slug === category);
  const items = selected ? products.filter(({ category }) => category === selected.slug) : products;
  return <CatalogPage base="/shop" current="Shop" title={selected?.label ?? "Shop the drops."} items={sortProducts(items, sort)} sort={sort} category={selected?.slug} />;
}
