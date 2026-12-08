import type { Metadata } from "next";
import { CatalogPage, type CatalogFilters } from "@/components/catalog-page";
import { shopProducts } from "@/lib/catalog";
import { pickGraphic } from "@/lib/graphics";

export const metadata: Metadata = { title: "All products" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<CatalogFilters> }) {
  const banner = pickGraphic("art-category-fashion", "category-fashion");
  return <CatalogPage base="/shop" title="All products" catalog={shopProducts} filters={await searchParams} banner={banner} />;
}
