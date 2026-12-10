// Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { arrivalDate, deliveryDays, shippingAddress } from "../lib/delivery.ts";

test("deliveryDays stays within 7 to 10 and is stable per address", () => {
  const seen = new Set();
  for (let pin = 110001; pin < 110200; pin++) {
    const days = deliveryDays("IN", String(pin));
    assert.ok(days >= 7 && days <= 10, `${pin} gave ${days}`);
    seen.add(days);
  }
  assert.equal(seen.size, 4);
  assert.equal(deliveryDays("GB", "sw1a 1aa"), deliveryDays("GB", "SW1A1AA"));
});

test("arrivalDate counts calendar days", () => {
  assert.equal(arrivalDate(new Date(2026, 11, 28, 23, 30).getTime(), 7).getDate(), 4);
});

test("shippingAddress trims and rejects bad postal codes", () => {
  const address = { name: " Asha Rao ", phone: "+91 98765 43210", line1: "12 MG Road", line2: "", city: "Pune", region: "MH", postal: "411001" };
  assert.equal(shippingAddress.parse(address).name, "Asha Rao");
  assert.equal(shippingAddress.safeParse({ ...address, postal: "4!" }).success, false);
});
