// Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createThrottle } from "../lib/login-throttle.ts";

const minute = 60_000;

test("five wrong tokens in 15 minutes lock that network for 15 minutes", () => {
  const throttle = createThrottle({ max: 5, windowMs: 15 * minute });
  for (let i = 0; i < 5; i++) {
    assert.equal(throttle.locked("1.2.3.4", i * minute), false, `attempt ${i + 1}`);
    throttle.fail("1.2.3.4", i * minute);
  }
  assert.equal(throttle.locked("1.2.3.4", 5 * minute), true);
  assert.equal(throttle.locked("5.6.7.8", 5 * minute), false, "other networks are unaffected");
  assert.equal(throttle.locked("1.2.3.4", 4 * minute + 15 * minute + 1), false, "the lock lifts once the window passes");
});

test("old failures fall out of the window and a good sign-in clears them", () => {
  const throttle = createThrottle({ max: 5, windowMs: 15 * minute });
  for (let i = 0; i < 4; i++) throttle.fail("1.2.3.4", 0);
  throttle.fail("1.2.3.4", 16 * minute);
  assert.equal(throttle.locked("1.2.3.4", 16 * minute), false);
  for (let i = 0; i < 4; i++) throttle.fail("9.9.9.9", 0);
  throttle.clear("9.9.9.9");
  throttle.fail("9.9.9.9", 0);
  assert.equal(throttle.locked("9.9.9.9", 0), false);
});
