"use client";

import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { products, type Product } from "@/lib/catalog";
import { isMarket, type Market } from "@/lib/markets";

export type BagItem = { slug: string; variant: string; colour?: string };
type Line = BagItem & { qty: number };
type Saved = { bag: Line[]; favorites: string[]; market: Market };
type Store = Saved & {
  bagRevision: number;
  add: (slug: string, variant?: string, colour?: string) => boolean;
  addMany: (items: BagItem[]) => boolean;
  setQty: (slug: string, variant: string, qty: number, colour?: string) => void;
  toggleFavorite: (slug: string) => void;
  setMarket: (market: Market) => void;
};

const storageKey = "popdrops-store-v1";
const initial: Saved = { bag: [], favorites: [], market: "US" };
const listeners = new Set<() => void>();
let current: Saved | undefined;
const Context = createContext<Store | null>(null);

export const maxBagQuantity = 10;

export function bagKey({ slug, variant, colour }: BagItem) {
  return JSON.stringify([slug, variant, colour]);
}

function resolveItem(product: Product, { variant, colour }: BagItem): BagItem | undefined {
  if (product.variants ? !product.variants.includes(variant) : variant !== "") return;
  if (colour !== undefined && !product.colourways?.some((option) => option.id === colour)) return;
  return { slug: product.slug, variant, colour: colour ?? product.colourways?.[0]?.id };
}

function readSaved(): Saved {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? "null") as Partial<Saved> | null;
    if (!data) return initial;
    const bag = new Map<string, Line>();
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
    return { bag: [...bag.values()], favorites, market: isMarket(data.market) ? data.market : "US" };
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

export function StoreProvider({ children }: { children: ReactNode }) {
  const saved = useSyncExternalStore(subscribe, snapshot, () => initial);
  const [notice, setNotice] = useState({ text: "", id: 0 });
  const [bagRevision, setBagRevision] = useState(0);
  useEffect(() => {
    if (!notice.text) return;
    const timeout = window.setTimeout(() => setNotice({ text: "", id: notice.id }), 2500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const announce = useCallback((text: string) => {
    setNotice((previous) => ({ text, id: previous.id + 1 }));
  }, []);

  const addMany = useCallback((items: BagItem[]) => {
    if (!items.length) return false;
    const latest = snapshot();
    const bag = latest.bag.map((line) => ({ ...line }));
    let name = "";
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
      name = product.name;
    }
    persist({ ...latest, bag });
    setBagRevision((previous) => previous + 1);
    announce(items.length === 1 ? `${name} added to your bag.` : `${items.length} pieces added to your bag.`);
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

  return (
    <Context.Provider value={{ ...saved, bagRevision, add, addMany, setQty, toggleFavorite, setMarket: (market) => persist({ ...snapshot(), market }) }}>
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
