/**
 * Local pricing. Catalog prices are USD cents; every other currency is shown and charged
 * in whole units, converted with the day's rate (lib/rates.ts).
 *
 * Amounts outside USD are kept in hundredths of the local unit, so totals and
 * validation work the same for every currency; stripeAmount converts for Stripe.
 */
import type { Product } from "./catalog";
import { salePrice } from "./festival.ts";

/** ISO 3166 alpha-2 country code with a currency Stripe can charge from a US account. */
export type Market = string;
/** Units of each currency per 1 USD. */
export type Rates = Record<string, number>;
/** `festive` is decided on the server (lib/festival.ts) and travels with the pricing, so the visitor's clock never sets a price. */
export type Pricing = { market: Market; currency: string; rate: number; locale: string; festive: boolean };

export const defaultMarket = "US";
export const countryCookie = "pd_country";

// Country → currency, limited to Stripe's US-account presentment currencies (docs.stripe.com/currencies,
// checked December 9, 2026). Sanctioned countries (CU, IR, KP, SY, RU, BY) are left out, as are countries
// whose currency Stripe cannot present, such as BH, JO, KW, OM and TN: those visitors see USD.
const table = `
AD EUR AT EUR BE EUR BG EUR CY EUR DE EUR EE EUR ES EUR FI EUR FR EUR GR EUR HR EUR IE EUR IT EUR LT EUR LU EUR
LV EUR MC EUR ME EUR MT EUR NL EUR PT EUR SI EUR SK EUR SM EUR VA EUR XK EUR GF EUR GP EUR MQ EUR RE EUR YT EUR
PM EUR BL EUR MF EUR AX EUR
US USD EC USD SV USD PA USD PR USD GU USD TL USD TC USD VG USD BQ USD ZW USD
BJ XOF BF XOF CI XOF GW XOF ML XOF NE XOF SN XOF TG XOF CM XAF CF XAF TD XAF CG XAF GQ XAF GA XAF
PF XPF NC XPF WF XPF AG XCD DM XCD GD XCD KN XCD LC XCD VC XCD AI XCD MS XCD CW XCG SX XCG
AU AUD KI AUD NR AUD TV AUD NZ NZD CK NZD NU NZD PN NZD TK NZD
GB GBP IM GBP JE GBP GG GBP CH CHF LI CHF DK DKK FO DKK GL DKK NO NOK SJ NOK IL ILS PS ILS MA MAD EH MAD
AE AED AF AFN AL ALL AM AMD AO AOA AR ARS AW AWG AZ AZN BA BAM BB BBD BD BDT BI BIF BM BMD BN BND BO BOB
BR BRL BS BSD BW BWP BZ BZD CA CAD CD CDF CL CLP CN CNY CO COP CR CRC CV CVE CZ CZK DJ DJF DO DOP DZ DZD
EG EGP ET ETB FJ FJD FK FKP GE GEL GI GIP GM GMD GN GNF GT GTQ GY GYD HK HKD HN HNL HT HTG HU HUF ID IDR
IN INR IS ISK JM JMD JP JPY KE KES KG KGS KH KHR KM KMF KR KRW KY KYD KZ KZT LA LAK LB LBP LK LKR LR LRD
LS LSL MD MDL MG MGA MK MKD MM MMK MN MNT MO MOP MU MUR MV MVR MW MWK MX MXN MY MYR MZ MZN NA NAD NG NGN
NI NIO NP NPR PE PEN PG PGK PH PHP PK PKR PL PLN PY PYG QA QAR RO RON RS RSD RW RWF SA SAR SB SBD SC SCR
SE SEK SG SGD SH SHP SL SLE SO SOS SR SRD SZ SZL TH THB TJ TJS TO TOP TR TRY TT TTD TW TWD TZ TZS UA UAH
UG UGX UY UYU UZ UZS VN VND VU VUV WS WST YE YER ZA ZAR ZM ZMW
`.trim().split(/\s+/);
const countryCurrency: Record<string, string> = {};
for (let index = 0; index < table.length; index += 2) countryCurrency[table[index]] = table[index + 1];

/** Currencies a rate table needs; lib/rates.ts keeps only these. */
export const chargeableCurrencies = new Set(Object.values(countryCurrency));

// Stripe's zero-decimal currencies. UGX is listed there, but Stripe still expects it as a two-decimal value.
const zeroDecimal = new Set(["BIF", "CLP", "DJF", "GNF", "JPY", "KMF", "KRW", "MGA", "PYG", "RWF", "VND", "VUV", "XAF", "XOF", "XPF"]);

export function isMarket(input: unknown): input is Market {
  return typeof input === "string" && Object.hasOwn(countryCurrency, input);
}

export function currencyOf(market: Market) {
  return countryCurrency[market] ?? "USD";
}

const usd: Pricing = { market: defaultMarket, currency: "USD", rate: 1, locale: "en-US", festive: false };

/** Rates from open.er-api.com's `/latest/USD`, kept only for chargeable currencies. Anything unusable gives USD alone. */
export function parseRates(body: unknown): Rates {
  const rates: Rates = { USD: 1 };
  if (!body || typeof body !== "object" || !("result" in body) || body.result !== "success" || !("rates" in body)) return rates;
  const input = body.rates as Record<string, unknown>;
  for (const currency of chargeableCurrencies) {
    const rate = input?.[currency];
    if (typeof rate === "number" && Number.isFinite(rate) && rate > 0) rates[currency] = rate;
  }
  return rates;
}

/** The visitor's pricing: their country's currency when it has a rate, otherwise USD. */
export function pricing(market: unknown, rates: Rates, festive = false): Pricing {
  if (!isMarket(market)) return { ...usd, festive };
  const currency = currencyOf(market);
  if (currency === "USD") return { ...usd, market, locale: `en-${market}`, festive };
  const rate = rates[currency];
  return rate > 0 ? { market, currency, rate, locale: `en-${market}`, festive } : { ...usd, festive };
}

/** A USD-cent catalog price in hundredths of the local unit, rounded to a whole unit outside USD. */
export function localPrice(usdCents: number, p: Pricing) {
  return p.currency === "USD" ? usdCents : Math.round(usdCents / 100 * p.rate) * 100;
}

/** Everything besides the bag that sets the charged amounts, for keys that must change when prices do. */
export const pricingKey = (p: Pricing) => `${p.currency}-${p.rate}-${p.festive ? "festive" : "regular"}`;

/** A product's price in local units, with the festival discount when the pricing says it is on. */
export function productPrice(product: Pick<Product, "slug" | "price">, p: Pricing) {
  return localPrice(salePrice(product, p.festive), p);
}

export function formatPrice(amount: number, p: Pricing) {
  const whole = p.currency !== "USD" && { minimumFractionDigits: 0, maximumFractionDigits: 0 };
  return new Intl.NumberFormat(p.locale, { style: "currency", currency: p.currency, ...whole }).format(amount / 100);
}

/** The amount in Stripe's minor units for that currency. */
export function stripeAmount(amount: number, currency: string) {
  return zeroDecimal.has(currency.toUpperCase()) ? Math.round(amount / 100) : amount;
}

/** A Stripe amount (order totals, line items) in this module's hundredths of the local unit. */
export function fromStripeAmount(amount: number, currency: string) {
  return zeroDecimal.has(currency.toUpperCase()) ? amount * 100 : amount;
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
export const marketName = (market: Market) => regionNames.of(market) ?? market;

export type MarketOption = { code: Market; name: string; currency: string };
/** Country names come from the runtime's ICU data, which differs between Node and browsers: build this on the server and pass it down. */
export const marketList: MarketOption[] = Object.keys(countryCurrency)
  .map((code) => ({ code, name: marketName(code), currency: countryCurrency[code] }))
  .sort((a, b) => a.name.localeCompare(b.name));
