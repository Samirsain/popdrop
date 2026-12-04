// Run: node --test lib/atelier.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { shuffle, wallTiles } from "./atelier.ts";

const shoe = (slug) => ({ slug, images: [0, 1, 2, 3].map((index) => `/shoes/${slug}-${index}.webp`) });

test("the wall fills 17 tiles by cycling products and their photos", () => {
  const tiles = wallTiles([shoe("a"), shoe("b"), shoe("c")], 17);
  const count = (slug) => tiles.filter((tile) => tile.product.slug === slug);
  assert.equal(tiles.length, 17);
  assert.deepEqual(["a", "b", "c"].map((slug) => count(slug).length), [6, 6, 5]);
  assert.deepEqual(count("a").map((tile) => tile.image), [0, 1, 2, 3, 0, 1]);
  assert.deepEqual(wallTiles([], 17), []);
});

test("shuffle reorders without adding or losing tiles", () => {
  const items = Array.from({ length: 17 }, (_, index) => index);
  assert.deepEqual(shuffle(items).toSorted((a, b) => a - b), items);
  assert.deepEqual(shuffle([1, 2, 3], () => 0), [2, 3, 1]);
  assert.deepEqual(items, Array.from({ length: 17 }, (_, index) => index), "input stays untouched");
});
