// Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { reviewInput, summarize } from "../lib/reviews.ts";

test("summarize averages to one decimal and counts each star from 5 down", () => {
  assert.deepEqual(summarize([5, 4, 4, 1]), { count: 4, average: 3.5, counts: [1, 2, 0, 0, 1] });
  assert.deepEqual(summarize([5, 5, 4]), { count: 3, average: 4.7, counts: [2, 1, 0, 0, 0] });
  assert.deepEqual(summarize([]), { count: 0, average: 0, counts: [0, 0, 0, 0, 0] });
});

test("reviewInput trims text and refuses links, missing stars and short reviews", () => {
  const review = { rating: 5, author: " Asha ", title: "", body: "Fits true to size and feels premium." };
  assert.equal(reviewInput.parse(review).author, "Asha");
  for (const bad of [{ rating: 0 }, { rating: 6 }, { rating: 4.5 }, { body: "Too short" }, { body: "Great deals at www.spam.example now" },
    { author: "https://spam.example" }, { author: "A" }]) {
    assert.equal(reviewInput.safeParse({ ...review, ...bad }).success, false, JSON.stringify(bad));
  }
});
