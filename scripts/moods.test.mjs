// Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { collectionProducts, collectionTitles, moodEdits } from "../lib/catalog.ts";
import { festivalOn, salePrice } from "../lib/festival.ts";

test("the three curated moods hold their eight picks, in order", () => {
  const curated = moodEdits.filter((mood) => mood.picks);
  assert.deepEqual(curated.map(({ slug }) => slug), ["winter-layers", "off-duty-weekend", "statement-pieces"]);
  for (const mood of curated) {
    assert.deepEqual(collectionProducts(mood.slug).map(({ slug }) => slug), [...mood.picks], mood.slug);
    assert.equal(mood.picks.length, 8, mood.slug);
  }
});

test("Gifts under $75 is every product under $75 today, mixed across aisles", () => {
  const gifts = collectionProducts("gifts-under-75");
  assert.ok(gifts.length > 10);
  for (const product of gifts) assert.ok(salePrice(product, festivalOn()) < 7500, product.slug);
  assert.ok(new Set(gifts.slice(0, 4).map(({ category }) => category)).size >= 3, "the first four show variety");
});

test("each mood has a collection title", () => {
  assert.equal(collectionTitles["winter-layers"], "Winter Layers.");
  for (const { slug, title } of moodEdits) assert.equal(collectionTitles[slug], `${title}.`);
});
