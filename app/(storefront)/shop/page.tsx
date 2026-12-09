import type { Metadata } from "next";
import { CatalogPage, type CatalogFilters } from "@/components/catalog-page";
import { shopProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "All products" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<CatalogFilters> }) {
  return <CatalogPage base="/shop" title="All products" catalog={shopProducts} filters={await searchParams} />;
}
