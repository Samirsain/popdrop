import "server-only";

import { parseRates, type Rates } from "./markets";

const source = "https://open.er-api.com/v6/latest/USD";

/** Today's USD rates, cached for a day. If the source is unreachable the store prices everything in USD. */
export async function getRates(): Promise<Rates> {
  try {
    const response = await fetch(source, { next: { revalidate: 86400 } });
    return parseRates(response.ok ? await response.json() : null);
  } catch {
    return parseRates(null);
  }
}
