"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { productImage, products } from "@/lib/catalog";
import { flyToBag } from "@/lib/fly-to-bag";
import { bagKey, maxBagQuantity, resolveItem, type BagItem, type BagLine } from "@/lib/bag";
import { shippingAddress, type ShippingAddress } from "@/lib/delivery";
import { countryCookie, isMarket, pricing as pricingFor, type Market, type MarketOption, type Pricing, type Rates } from "@/lib/markets";

export type { BagItem } from "@/lib/bag";
/**
 * `currency` is absent on receipts saved before local currencies; they were priced in the market's own currency.
 * `address` and `days` are absent on receipts saved before checkout asked for a delivery address.
 */
export type DemoReceipt = {
  id: string; market: Market; currency?: string; created: number; total: number;
  items: { label: string; qty: number; total: number; retail?: number; slug?: string; variant?: string; colour?: string }[];
  address?: ShippingAddress; days?: number;
};
type Saved = { bag: BagLine[]; favorites: string[]; demoReceipt: DemoReceipt | null; lastOrder: string | null; completed: string[] };
type Store = Saved & {
  ready: boolean;
  bagRevision: number;
  bagOpen: boolean;
  added: BagLine[];
  openBag: () => void;
  closeBag: () => void;
  add: (slug: string, variant?: string, colour?: string) => boolean;
  /** `from` is the button pressed: the photo flies from it into the header bag before the drawer opens. */
  addMany: (items: BagItem[], from?: Element | null) => boolean;
  setQty: (slug: string, variant: string, qty: number, colour?: string) => void;
  toggleFavorite: (slug: string) => void;
  clearFavorites: () => void;
  /** The visitor's country, from the pd_country cookie the proxy sets or the footer selector. */
  market: Market;
  pricing: Pricing;
  /** Every country the footer offers, named on the server. */
  countries: MarketOption[];
  setMarket: (market: Market) => void;
};

const storageKey = "popdrops-store-v1";
const initial: Saved = { bag: [], favorites: [], demoReceipt: null, lastOrder: null, completed: [] };
const listeners = new Set<() => void>();
let current: Saved | undefined;
const Context = createContext<Store | null>(null);

function readSaved(): Saved {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? "null") as Partial<Saved> | null;
    if (!data) return initial;
    const bag = new Map<string, BagLine>();
    for (const line of Array.isArray(data.bag) ? data.bag : []) {
      if (!line || !Number.isInteger(line.qty) || line.qty <= 0) continue;
      const product = products.find((item) => item.slug === line.slug);
      if (!product) continue;
      const item = resolveItem(product, line);
      if (!item) continue;
      const key = bagKey(item);
      bag.set(key, { ...item, qty: Math.min(maxBagQuantity, (bag.get(key)?.qty ?? 0) + line.qty) });
    }
    const favorites = Array.isArray(data.favorites)
      ? [...new Set(data.favorites.filter((slug) => products.some((product) => product.slug === slug)))]
      : [];
    const receipt = data.demoReceipt;
    const demoReceipt = receipt && typeof receipt.id === "string" && isMarket(receipt.market)
      && (receipt.currency === undefined || (typeof receipt.currency === "string" && /^[A-Z]{3}$/.test(receipt.currency)))
      && Number.isFinite(receipt.created) && Number.isSafeInteger(receipt.total) && Array.isArray(receipt.items)
      && receipt.items.every((item) => item && typeof item.label === "string" && Number.isInteger(item.qty) && Number.isSafeInteger(item.total)
        && (item.retail === undefined || Number.isSafeInteger(item.retail))
        && [item.slug, item.variant, item.colour].every((value) => value === undefined || typeof value === "string"))
      && (receipt.address === undefined || shippingAddress.safeParse(receipt.address).success)
      && (receipt.days === undefined || (Number.isInteger(receipt.days) && receipt.days >= 7 && receipt.days <= 10))
      ? receipt : null;
    const completed = Array.isArray(data.completed) ? data.completed.filter((id) => typeof id === "string").slice(-20) : [];
    const lastOrder = typeof data.lastOrder === "string" && /^\/checkout\/success\?(demo=1|session_id=cs_test_[a-zA-Z0-9]{8,160})$/.test(data.lastOrder)
      ? data.lastOrder : null;
    return { bag: [...bag.values()], favorites, demoReceipt, lastOrder, completed };
  } catch {
    return initial;
  }
}

function snapshot() {
  current ??= readSaved();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  function sync(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) {
      current = readSaved();
      listener();
    }
  }
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", sync);
  };
}

function persist(next: Saved) {
  current = next;
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    // The storefront still works for the current tab when storage is disabled.
  }
  listeners.forEach((listener) => listener());
}

export function completePurchase(id: string, purchased: BagLine[], lastOrder: string, demoReceipt?: DemoReceipt) {
  const latest = snapshot();
  if (latest.completed.includes(id)) return;
  const quantities = new Map(purchased.map((line) => [bagKey(line), line.qty]));
  const bag = latest.bag.flatMap((line) => {
    const qty = line.qty - (quantities.get(bagKey(line)) ?? 0);
    return qty > 0 ? [{ ...line, qty }] : [];
  });
  persist({ ...latest, bag, demoReceipt: demoReceipt ?? latest.demoReceipt, lastOrder, completed: [...latest.completed.slice(-19), id] });
}

/** `festive` comes from the server's clock (lib/festival.ts), so every price on the page agrees with checkout. */
export function StoreProvider({ children, country, rates, countries, festive, endsIn }: { children: ReactNode; country: Market; rates: Rates; countries: MarketOption[]; festive: boolean; endsIn: number }) {
  const [market, setMarketState] = useState(country);
  const router = useRouter();
  // The layout doesn't re-render on navigation, so refresh at the festival's end on whichever page is open.
  // ponytail: setTimeout caps at ~24.8 days; a longer festival relies on checkout's stale-price check until a reload.
  useEffect(() => {
    if (!festive || endsIn > 2_147_483_000) return;
    const timer = window.setTimeout(() => router.refresh(), Math.max(0, endsIn) + 1000);
    return () => window.clearTimeout(timer);
  }, [festive, endsIn, router]);
  const saved = useSyncExternalStore(subscribe, snapshot, () => initial);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [notice, setNotice] = useState({ text: "", id: 0 });
  const [bagRevision, setBagRevision] = useState(0);
  const [bagPanel, setBagPanel] = useState<{ open: boolean; added: BagLine[] }>({ open: false, added: [] });
  useEffect(() => {
    if (!notice.text) return;
    const timeout = window.setTimeout(() => setNotice({ text: "", id: notice.id }), 2500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const announce = useCallback((text: string) => {
    setNotice((previous) => ({ text, id: previous.id + 1 }));
  }, []);

  const addMany = useCallback((items: BagItem[], from?: Element | null) => {
    if (!items.length) return false;
    const latest = snapshot();
    const bag = latest.bag.map((line) => ({ ...line }));
    const added = new Map<string, BagLine>();
    for (const requested of items) {
      const product = products.find((item) => item.slug === requested.slug);
      if (!product) return false;
      const item = resolveItem(product, requested);
      if (!item) return false;
      const key = bagKey(item);
      const line = bag.find((entry) => bagKey(entry) === key);
      if (line && line.qty >= maxBagQuantity) {
        announce(`The bag allows up to ${maxBagQuantity} of each item.`);
        return false;
      }
      if (line) line.qty += 1;
      else bag.push({ ...item, qty: 1 });
      added.set(key, { ...item, qty: (added.get(key)?.qty ?? 0) + 1 });
    }
    persist({ ...latest, bag });
    void flyToBag(from, productImage(items[0].slug)).then(() => {
      setBagRevision((previous) => previous + 1);
      setBagPanel({ open: true, added: [...added.values()] });
    });
    return true;
  }, [announce]);

  function add(slug: string, variant = "", colour?: string) {
    return addMany([{ slug, variant, colour }]);
  }

  function setQty(slug: string, variant: string, qty: number, colour?: string) {
    if (!Number.isInteger(qty)) return;
    const latest = snapshot();
    const key = bagKey({ slug, variant, colour });
    const bag = latest.bag.flatMap((line) => {
      if (bagKey(line) !== key) return [line];
      return qty < 1 ? [] : [{ ...line, qty: Math.min(maxBagQuantity, qty) }];
    });
    persist({ ...latest, bag });
  }

  function toggleFavorite(slug: string) {
    const latest = snapshot();
    const selected = latest.favorites.includes(slug);
    const favorites = selected ? latest.favorites.filter((entry) => entry !== slug) : [...latest.favorites, slug];
    persist({ ...latest, favorites });
    announce(selected ? "Removed from saved finds." : "Added to saved finds.");
  }

  function clearFavorites() {
    persist({ ...snapshot(), favorites: [] });
    announce("Saved finds cleared.");
  }

  return (
    <Context.Provider value={{
      ...saved, ready, bagRevision, bagOpen: bagPanel.open, added: bagPanel.added, add, addMany, setQty, toggleFavorite, clearFavorites,
      openBag: () => setBagPanel({ open: true, added: [] }),
      closeBag: () => setBagPanel({ open: false, added: [] }),
      market, pricing: pricingFor(market, rates, festive), countries,
      setMarket: (next) => {
        if (!isMarket(next)) return;
        document.cookie = `${countryCookie}=${next}; path=/; max-age=31536000; samesite=lax`;
        setMarketState(next);
      },
    }}>
      {children}
      <div className="sr-only" role="status" aria-live="polite"><span key={notice.id}>{notice.text}</span></div>
      {notice.text && <div className="store-notice" key={notice.id} aria-hidden="true">{notice.text}</div>}
    </Context.Provider>
  );
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("StoreProvider is required.");
  return store;
}
