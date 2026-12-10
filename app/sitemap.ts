import type { MetadataRoute } from "next";
import { collectionTitles, products } from "@/lib/catalog";
import { contentPages } from "@/lib/content-pages";
import { siteOrigin } from "@/lib/site";

/** Every public page: home, shop, categories, collections, products and the text pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const paths = [
    "", "/shop", "/categories",
    ...Object.keys(collectionTitles).map((slug) => `/collections/${slug}`),
    ...products.map(({ slug }) => `/products/${slug}`),
    ...Object.keys(contentPages).map((slug) => `/${slug}`),
  ];
  return paths.map((path) => ({ url: `${origin}${path}` }));
}
