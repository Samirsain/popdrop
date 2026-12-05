import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn("min-h-12 w-full rounded-lg border border-[var(--control-edge)] bg-[var(--paper)] px-3 text-base text-[var(--ink)] aria-invalid:border-[var(--discount)] disabled:opacity-50", className)}
      {...props}
    />
  );
}
