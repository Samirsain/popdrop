// Run with `npm test`. Node 24 strips the TypeScript types from lib/markets.ts itself.
import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPrice, fromStripeAmount, localPrice, marketList, parseRates, pricing, stripeAmount } from "../lib/markets.ts";

const rates = { USD: 1, EUR: 0.92, JPY: 150, INR: 92.67, KWD: 0.31 };

test("USD prices keep their cents", () => {
  assert.equal(localPrice(11550, pricing("US", rates)), 11550);
});

test("other currencies round to whole units", () => {
  assert.equal(localPrice(9100, pricing("DE", rates)), 8400);
  assert.equal(localPrice(9100, pricing("JP", rates)), 1365000);
});

test("stripeAmount sends Stripe's minor units", () => {
  assert.equal(stripeAmount(1365000, "JPY"), 13650);
  assert.equal(stripeAmount(8400, "EUR"), 8400);
  assert.equal(stripeAmount(1500000, "UGX"), 1500000);
  assert.equal(stripeAmount(11550, "USD"), 11550);
});

test("pricing falls back to USD for unknown countries", () => {
  assert.equal(pricing("ZZ", rates).currency, "USD");
  assert.equal(pricing(undefined, rates).market, "US");
});

test("missing rate falls back to USD", () => {
  assert.equal(pricing("GB", rates).currency, "USD");
});

test("countries Stripe cannot charge in their currency fall back to USD", () => {
  assert.equal(pricing("KW", rates).currency, "USD");
});

test("formatPrice shows whole units outside USD", () => {
  const euros = formatPrice(8400, pricing("DE", rates));
  assert.match(euros, /84/);
  assert.doesNotMatch(euros, /[.,]00/);
  assert.equal(formatPrice(11550, pricing("US", rates)), "$115.50");
});

test("marketList covers chargeable countries and skips sanctioned ones", () => {
  assert.ok(marketList.some(({ code, currency }) => code === "IN" && currency === "INR"));
  assert.ok(!marketList.some(({ code }) => code === "RU"));
});

test("parseRates keeps chargeable currencies from a good response", () => {
  const parsed = parseRates({ result: "success", rates: { USD: 1, EUR: 0.92, KWD: 0.31, BTC: 0.00001, JPY: "150" } });
  assert.deepEqual(parsed, { USD: 1, EUR: 0.92 });
});

test("parseRates falls back to USD on a failed or malformed response", () => {
  assert.deepEqual(parseRates({ result: "error" }), { USD: 1 });
  assert.deepEqual(parseRates(null), { USD: 1 });
  assert.deepEqual(parseRates({ result: "success", rates: { EUR: -1 } }), { USD: 1 });
});

test("fromStripeAmount turns Stripe's minor units back into local hundredths", () => {
  assert.equal(fromStripeAmount(13650, "JPY"), 1365000);
  assert.equal(fromStripeAmount(500, "ISK"), 500);
  assert.equal(fromStripeAmount(11550, "usd"), 11550);
});
