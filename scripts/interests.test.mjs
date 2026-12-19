// Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { brandOf, pickForYou, products } from "../lib/catalog.ts";
import { readSeen, rememberSeen, seenLimit } from "../lib/interests.ts";

test("readSeen keeps valid slugs, newest first, without repeats", () => {
  assert.deepEqual(readSeen("pd_country=IN; pd_seen=b.a.b.Bad%20slug.c"), ["b", "a", "c"]);
  assert.deepEqual(readSeen("pd_country=IN"), []);
});

test("rememberSeen moves the product to the front and caps the list", () => {
  const full = `pd_seen=${Array.from({ length: seenLimit }, (_, i) => `p${i}`).join(".")}`;
  const cookie = rememberSeen(full, "p5", true);
  const seen = readSeen(cookie.split(";")[0]);
  assert.equal(seen[0], "p5");
  assert.equal(seen.length, seenLimit);
  assert.match(cookie, /; secure$/);
  assert.equal(readSeen(rememberSeen(full, "new").split(";")[0]).at(-1), `p${seenLimit - 2}`);
});

test("without history the picks are trending products", () => {
  const { items, personal } = pickForYou([], []);
  assert.equal(personal, false);
  assert.equal(items.length, 4);
  assert.ok(items.every((item) => item.tags.includes("trending")));
});

test("picks follow what was viewed and leave out viewed and saved products", () => {
  const viewed = products.find((item) => item.category === "watches" && item.tags.includes("women"));
  const saved = products.find((item) => item.category === "fashion" && item.tags.includes("men"));
  const { items, personal } = pickForYou([viewed.slug], [saved.slug]);
  assert.equal(personal, true);
  assert.ok(!items.some((item) => item.slug === viewed.slug || item.slug === saved.slug));
  assert.equal(items[0].category, "watches");
  assert.equal(brandOf(items[0]), brandOf(viewed));
});

test("unknown slugs in the cookie are ignored", () => {
  assert.equal(pickForYou(["no-such-product"], []).personal, false);
});
