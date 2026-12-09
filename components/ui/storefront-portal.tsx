"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

/** Dialogs mount inside .storefront, so they keep its orange theme tokens and scoped rules instead of the admin's root ones. */
export function StorefrontPortal({ children }: { children: ReactNode }) {
  const container = typeof document === "undefined" ? undefined : document.querySelector<HTMLElement>(".storefront") ?? undefined;
  return <Dialog.Portal container={container}>{children}</Dialog.Portal>;
}
