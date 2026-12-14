// Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkMedia, mediaFromObjects, reviewInput, summarize } from "../lib/reviews.ts";

const MB = 1024 * 1024;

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

test("checkMedia accepts up to 4 photos and 1 video within their sizes", () => {
  const result = checkMedia([{ type: "image/jpeg", size: 2 * MB }, { type: "image/png", size: 8 * MB }, { type: "video/mp4", size: 50 * MB }]);
  assert.deepEqual(result.files.map(({ kind, ext }) => [kind, ext]), [["photo", "jpg"], ["photo", "png"], ["video", "mp4"]]);
  assert.deepEqual(checkMedia([]), { files: [] });
  assert.deepEqual(checkMedia(undefined), { files: [] });
});

test("checkMedia refuses too many, too large, empty and unsupported files", () => {
  const photo = { type: "image/webp", size: MB };
  for (const bad of [
    Array(5).fill(photo),
    [{ type: "video/mp4", size: MB }, { type: "video/webm", size: MB }],
    [{ type: "image/jpeg", size: 8 * MB + 1 }],
    [{ type: "video/quicktime", size: 50 * MB + 1 }],
    [{ type: "image/gif", size: MB }],
    [{ type: "image/jpeg", size: 0 }],
    [{ type: "image/jpeg" }],
    "nope",
  ]) assert.ok("error" in checkMedia(bad), JSON.stringify(bad).slice(0, 60));
});

test("mediaFromObjects keeps this review's own uploads, in order, and refuses anything else", () => {
  const id = "3f2d3f27-21d3-40cc-ba95-c7698e56a35e";
  const objects = [
    { name: "2.mp4", metadata: { mimetype: "video/mp4", size: 10 * MB } },
    { name: "1.jpg", metadata: { mimetype: "image/jpeg", size: MB } },
  ];
  assert.deepEqual(mediaFromObjects(id, objects), [
    { kind: "photo", path: `${id}/1.jpg`, type: "image/jpeg" },
    { kind: "video", path: `${id}/2.mp4`, type: "video/mp4" },
  ]);
  assert.deepEqual(mediaFromObjects(id, []), []);
  assert.equal(mediaFromObjects(id, [{ name: "1.jpg", metadata: { mimetype: "text/html", size: 10 } }]), null);
  assert.equal(mediaFromObjects(id, [{ name: "1.jpg", metadata: { mimetype: "image/jpeg", size: 9 * MB } }]), null);
  assert.equal(mediaFromObjects(id, [{ name: "1.png", metadata: { mimetype: "image/jpeg", size: MB } }]), null);
  assert.equal(mediaFromObjects(id, [{ name: "../x.jpg", metadata: { mimetype: "image/jpeg", size: MB } }]), null);
});
