export const markets = {
  US: { name: "United States", currency: "USD", locale: "en-US", sampleRate: 1 },
  CA: { name: "Canada", currency: "CAD", locale: "en-CA", sampleRate: 1.38 },
  NZ: { name: "New Zealand", currency: "NZD", locale: "en-NZ", sampleRate: 1.68 },
} as const;

export type Market = keyof typeof markets;

export function isMarket(input: unknown): input is Market {
  return typeof input === "string" && Object.hasOwn(markets, input);
}

export function localPrice(cents: number, market: Market) {
  return Math.round(cents * markets[market].sampleRate);
}

export function formatPrice(cents: number, market: Market) {
  const { locale, currency } = markets[market];
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
}
