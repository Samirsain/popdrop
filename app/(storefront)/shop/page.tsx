import type { Metadata } from "next";
import { CatalogPage, type CatalogFilters } from "@/components/catalog-page";
import { products } from "@/lib/catalog";

export const metadata: Metadata = { title: "Shop all drops" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<CatalogFilters> }) {
  return <CatalogPage base="/shop" title="Shop the drops." catalog={products} filters={await searchParams} />;
}
