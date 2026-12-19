# Prototype port: implementation plan

**Goal:** the approved look and motion on the existing store. **Spec:** `docs/superpowers/specs/2026-12-19-prototype-port-design.md`
**Constraints:** hero, Christmas band and bag art unchanged; no invented claims; reduced motion is still; 44px targets; text contrast 4.5:1; no sideways page scroll from 320px.

- [x] 1. Fonts, `.storefront` tokens, `app/(storefront)/editorial.css`; hero and Christmas band pinned to their old tokens. Check: hero screenshots match the baseline.
- [x] 2. Chrome: `motion/smooth-scroll.tsx` (Lenis, header hide/show), `motion/cursor.tsx`, phone menu, bottom sheets with drag to close, dark footer.
- [x] 3. Home: `home/ticker.tsx`, `home/sections.tsx`, `home/sketches.tsx`, `home/home-motion.tsx`; remove the three old sections and their CSS.
- [x] 4. Catalog: title with count, tabs on every aisle, `catalog-motion.tsx` (`FlipGrid`, `GridDensity`).
- [x] 5. Product: photo reveal and `PriceBars`.
- [x] 6. Verify: lint, typecheck, tests, build; browser pass 320 to 1440 covering filter, sort, bag, menu, sheets, reduced motion, no script. Update CLAUDE.md.

**Review focus:** wheel over an open drawer must not move the page; tabbing through the pinned aisles must keep the focused panel in view; back/forward keeps scroll position; a filter with no results; long local prices in the bars.
