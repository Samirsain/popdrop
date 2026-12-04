import type { Product } from "./catalog";

export type Tile = { key: number; product: Product; image: number };

/** Fill the wall by cycling through the products. A repeated shoe shows its next photo. */
export function wallTiles(products: Product[], count: number): Tile[] {
  if (!products.length) return [];
  return Array.from({ length: count }, (_, key) => {
    const product = products[key % products.length];
    const photoCount = product.colourways?.length || product.images?.length || 1;
    return { key, product, image: Math.floor(key / products.length) % photoCount };
  });
}

/** Fisher–Yates: the same items in a new, uniformly random order. */
export function shuffle<T>(items: T[], random = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}
