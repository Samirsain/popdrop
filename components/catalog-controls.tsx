"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { sheetDrag } from "./motion/sheet-drag";
import { StorefrontPortal } from "./ui/storefront-portal";

/**
 * One Filter button that opens the filters in a side drawer. The filters stay links held in the URL (rendered by the
 * server and passed in as children), so each choice updates the grid behind the drawer and the drawer stays open.
 */
export function FilterDrawer({ active, result, clearHref, children }: { active: number; result: string; clearHref?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="filter-button">
        <SlidersHorizontal size={18} strokeWidth={1.75} aria-hidden="true" />Filter
        {active > 0 && <span className="filter-button-count num">{active}<span className="sr-only"> active</span></span>}
      </Dialog.Trigger>
      <StorefrontPortal>
        <Dialog.Overlay className="panel-overlay" />
        <Dialog.Content className="panel filter-drawer" aria-describedby={undefined}>
          <div className="panel-heading" {...sheetDrag(() => setOpen(false))}>
            <Dialog.Title>Filter</Dialog.Title>
            <Dialog.Close className="icon-button" aria-label="Close"><X size={22} aria-hidden="true" /></Dialog.Close>
          </div>
          <div className="filter-drawer-body">{children}</div>
          <div className="filter-drawer-foot">
            {clearHref && <Link className="text-link" href={clearHref} scroll={false}>Clear all</Link>}
            <Dialog.Close className="button button-primary">Show {result}</Dialog.Close>
          </div>
        </Dialog.Content>
      </StorefrontPortal>
    </Dialog.Root>
  );
}

/** Sort as one native dropdown; each choice goes to its URL, like the filters. */
export function SortSelect({ value, options }: { value: string; options: { value: string; label: string; href: string }[] }) {
  const router = useRouter();
  return (
    <label className="sort-select">
      <span className="sort-label">Sort</span>
      <select key={value} defaultValue={value} onChange={(event) => {
        const next = options.find((option) => option.value === event.target.value);
        if (next) router.push(next.href, { scroll: false });
      }}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}
