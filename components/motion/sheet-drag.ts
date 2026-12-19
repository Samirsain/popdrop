import type { PointerEvent } from "react";

/** Phones show drawers as bottom sheets: dragging the header down more than 90px closes one. Spread on the header. */
export function sheetDrag(close: () => void) {
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      const header = event.currentTarget;
      const sheet = header.closest<HTMLElement>(".panel");
      if (!sheet || !matchMedia("(max-width: 47.99rem)").matches || (event.target as Element).closest("button, a")) return;
      const start = event.clientY;
      let moved = 0;
      const drag = new AbortController();
      const { signal } = drag;
      header.setPointerCapture(event.pointerId);
      header.addEventListener("pointermove", (next: globalThis.PointerEvent) => {
        moved = Math.max(0, next.clientY - start);
        sheet.style.translate = `0 ${moved}px`;
      }, { signal });
      const end = () => {
        drag.abort();
        if (moved > 90) close();
        else sheet.style.translate = "";
      };
      header.addEventListener("pointerup", end, { signal });
      header.addEventListener("pointercancel", () => { moved = 0; end(); }, { signal });
    },
  };
}
