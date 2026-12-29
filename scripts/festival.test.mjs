// Run with `npm test`.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { collectionProducts, discountPercent, listedBy, products, productTypes, savings } from "../lib/catalog.ts";
import { festival, festivalOn, salePrice, staleFestive } from "../lib/festival.ts";
import { pricing, pricingKey, productPrice } from "../lib/markets.ts";

const nb = products.find((p) => p.slug === "new-balance-9060");
const other = products.find((p) => p.slug === "nike-air-force-1-07");
const rates = { USD: 1, INR: 92.67, JPY: 150 };

test("every pick is a real product: 7 from the first edit, a bag, 3 sunglasses and 17 action figures", () => {
  assert.equal(festival.picks.length, 28);
  assert.equal(festival.picks.filter((slug) => products.find((p) => p.slug === slug)?.category === "figures").length, 17);
  for (const slug of festival.picks) assert.ok(products.some((p) => p.slug === slug), slug);
});

test("picks take an extra 20% only while festive", () => {
  assert.equal(nb.price, 11199);
  assert.equal(salePrice(nb, true), 8959);
  assert.equal(salePrice(nb, false), 11199);
  assert.equal(salePrice(other, true), other.price);
  assert.equal(discountPercent(nb, true), 44);
  assert.equal(discountPercent(nb, false), 30);
});

test("the sale ends at 25 Dec 23:59:59 IST", () => {
  const end = Date.parse("2026-12-25T23:59:59+05:30");
  assert.equal(festivalOn(end), true);
  assert.equal(festivalOn(end + 1000), false);
  assert.equal(productPrice(nb, pricing("US", rates, festivalOn(end + 1000))), 11199);
});

test("the festival price converts after the discount", () => {
  assert.equal(productPrice(nb, pricing("IN", rates, true)), 830200);
  assert.equal(productPrice(nb, pricing("JP", rates, true)), 1343900);
  assert.equal(pricing("US", rates).festive, false);
});

test("the edit and Under $100 follow the sale", () => {
  assert.deepEqual(collectionProducts("christmas").map((p) => p.slug), [...festival.picks]);
  assert.ok(collectionProducts("under", undefined, true).some((p) => p.slug === "new-balance-9060"));
  assert.ok(!collectionProducts("under", undefined, false).some((p) => p.slug === "new-balance-9060"));
});

test("checkout refuses prices from a page that missed the festival switch", () => {
  const end = Date.parse("2026-12-25T23:59:59+05:30");
  assert.equal(staleFestive(true, end), false);
  assert.equal(staleFestive(true, end + 1000), true);
  assert.equal(staleFestive(false, end + 1000), false);
  assert.equal(staleFestive(false, end), true);
  assert.equal(staleFestive(undefined, end), true);
});

test("the Stripe retry key changes when the prices behind it change", () => {
  assert.notEqual(pricingKey(pricing("US", rates, true)), pricingKey(pricing("US", rates, false)));
  assert.notEqual(pricingKey(pricing("IN", rates, true)), pricingKey(pricing("IN", { ...rates, INR: 93 }, true)));
  assert.equal(pricingKey(pricing("IN", rates, true)), pricingKey(pricing("IN", { ...rates }, true)));
});

test("action figures are a full aisle at 30% under retail", () => {
  const figures = products.filter((p) => p.category === "figures");
  assert.equal(figures.length, 20);
  for (const figure of figures) {
    assert.equal(figure.price, Math.round(figure.compareAt * 0.7), figure.slug);
    assert.ok(figure.images?.length, figure.slug);
  }
  assert.equal(products.find((p) => p.slug === "medicom-mafex-no-185-spider-man-classic-costume").price, 6999);
});

test("figures whose sourcing is tight stay out of the Christmas discount", () => {
  for (const slug of ["neca-terrifier-2-art-the-clown-little-pale-girl-2-pack", "neca-tmnt-worms-of-madness-shredder-2-pack", "mezco-one-12-collective-alien-xenomorph-concept-edition"]) {
    const figure = products.find((p) => p.slug === slug);
    assert.equal(salePrice(figure, true), figure.price, slug);
  }
});

test("each figure lists exactly the photos on disk, white card first", () => {
  for (const figure of products.filter((p) => p.category === "figures")) {
    const onDisk = readdirSync(`public/products/${figure.slug}/4x5`).filter((f) => f.endsWith(".webp")).length;
    assert.equal(figure.images.length, onDisk, figure.slug);
    assert.equal(figure.images[0], `/products/${figure.slug}/4x5/1.webp`, figure.slug);
  }
});

test("fashion and bags hold the 19, 21 and 29 Dec packs at 30% under their listed price, photos matching the files on disk", () => {
  const drop = products.filter((p) => p.category === "fashion" || p.category === "bags");
  assert.equal(drop.filter((p) => p.category === "fashion").length, 60);
  assert.equal(drop.filter((p) => p.category === "bags").length, 20);
  for (const item of drop) {
    if (item.compareAt) assert.equal(item.price, Math.round(item.compareAt * 0.7), item.slug);
    else assert.ok(item.price >= 80000 && item.price <= 99900, `${item.slug} is capped into $800–$999`);
    assert.equal(Boolean(item.variants?.length), item.category === "fashion", `${item.slug}: clothes have sizes, bags don't`);
    if (item.slug !== "coach-brooklyn-26-shoulder-bag") assert.equal(salePrice(item, true), item.price, `${item.slug} stays out of the Christmas extra`);
    const onDisk = readdirSync(`public/products/${item.slug}/4x5`).filter((f) => f.endsWith(".webp")).length;
    assert.equal(item.images.length, onDisk, item.slug);
  }
  assert.equal(products.find((p) => p.slug === "gucci-gg-marmont-medium-shoulder-bag").price, 81700);
  // Canada Goose is priced from CAD 795 at 1.441632; Kardashian Kloset from its own US price.
  assert.equal(products.find((p) => p.slug === "canada-goose-chilliwack-fleece-bomber").price, 38602);
  assert.equal(products.find((p) => p.slug === "dennis-basso-chinchilla-fur-coat").price, 99900);
});

test("nothing costs over $1000: dearer products sit at $800–$999 by retail, with no retail shown", () => {
  for (const item of products) assert.ok(item.price <= 99900, item.slug);
  const capped = products.filter((p) => !p.compareAt && p.price >= 80000);
  assert.equal(capped.length, 23);
  // Ordered by retail: the $39,995 fur coat tops the range, the cheapest capped tote sits at its floor.
  assert.equal(Math.max(...capped.map((p) => p.price)), 99900);
  assert.equal(Math.min(...capped.map((p) => p.price)), 80000);
  for (const item of capped) assert.equal(savings(item), 0, item.slug);
});

test("glasses are a full aisle at 30% under retail, photos matching the files on disk", () => {
  const glasses = products.filter((p) => p.category === "glasses");
  assert.equal(glasses.length, 20);
  for (const pair of glasses) {
    assert.equal(pair.price, Math.round(pair.compareAt * 0.7), pair.slug);
    const onDisk = readdirSync(`public/products/${pair.slug}/4x5`).filter((f) => f.endsWith(".webp")).length;
    assert.equal(pair.images.length, onDisk, pair.slug);
  }
  assert.equal(products.find((p) => p.slug === "ray-ban-54mm-polarized-wayfarer").price, 6298);
  assert.ok(products.find((p) => p.slug === "eyebobs-in-cahoots-readers").variants?.length, "readers ask for a strength");
});

test("every fashion and footwear product carries exactly one type, so the Type filter misses nothing", () => {
  for (const [aisle, types] of Object.entries(productTypes)) {
    for (const item of products.filter((p) => p.category === aisle)) {
      assert.equal(types.filter(([tag]) => item.tags.includes(tag)).length, 1, `${item.slug}: ${item.tags}`);
      assert.ok(item.tags.includes("men") || item.tags.includes("women"), item.slug);
    }
  }
});

test("footwear holds the 29 Dec pack: 35 pairs at 30% under, with sizes and photos matching the files on disk", () => {
  const shoes = products.filter((p) => p.category === "sneakers");
  assert.equal(shoes.length, 35);
  const styles = shoes.flatMap((p) => p.details?.find(([label]) => label === "Style")?.[1] ?? []);
  assert.equal(new Set(styles).size, styles.length, "no style is listed twice");
  for (const shoe of shoes) {
    assert.equal(shoe.price, Math.round(shoe.compareAt * 0.7), shoe.slug);
    assert.ok(shoe.variants?.length, shoe.slug);
    if (shoe.colourways) continue;
    const onDisk = readdirSync(`public/products/${shoe.slug}/4x5`).filter((f) => f.endsWith(".webp")).length;
    assert.equal(shoe.images.length, onDisk, shoe.slug);
  }
  assert.equal(listedBy(shoes.find((p) => p.slug === "nike-p-6000")), "DTLR");
  assert.equal(products.find((p) => p.slug === "fashion-nova-kimora-lace-micro-mini-dress").price, 1679);
});
