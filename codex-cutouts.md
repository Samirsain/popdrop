# POPDROPS cutout graphics brief (for Codex)

The storefront now follows the POPDROPS Framer draft (warm cream, ink and orange). Three homepage sections need **transparent cutouts** of real products the store sells:

- **Home hero**: the two models in front of the big POP / DROPS letters. The current cutout has rough edges and a light halo.
- **Shop by edit** (orange panel): one cutout each for Women, Men and Accessories, standing directly on the orange.
- **Why POPDROPS** (stone background, between the orange brackets): Footwear, Fashion and Watches.

Claude has already wired every slot. As soon as a file below exists, the site shows it, uncropped, with its own soft shadow. Until then the current photos stay.

Save everything in:

```
C:\Users\Sai\Desktop\popdrop\public\art\
```

- **Don't edit** any `.ts`, `.tsx`, `.css` or other code file.
- **Don't change or delete** anything in `public/graphics/` or `public/products/`. Read the source photos from `public/products/`; write only to `public/art/`.
- Record every file in `public/art/manifest.json` (section 4).

---

## 1. Checklist

| ID | File in `public/art/` | Canvas (px) | Max size | Where it shows | Source photo (repo path) |
|---|---|---|---|---|---|
| C01 | `hero-cutout.webp` (replaces the current file) | 1320 × 1650 | 220 KB | Home hero, in front of POP / DROPS; also the blurred silhouettes in the New drops band | `public/products/new-balance-9060/8.webp` |
| C02 | `edit-women.webp` | 1200 × 1500 | 180 KB | Shop by edit, Women | `public/products/aritzia-claudette-unreal-leather-jacket/1.webp` |
| C03 | `edit-men.webp` | 1200 × 1500 | 180 KB | Shop by edit, Men | `public/products/polo-ralph-lauren-striped-logo-rugby/1.webp` |
| C04 | `edit-accessories.webp` | 1200 × 1500 | 180 KB | Shop by edit, Accessories | `public/products/air-jordan-4-retro-tour-yellow/2.webp` and `public/products/fossil-neutra-chronograph/1.webp` |
| C05 | `story-footwear.webp` | 1000 × 1250 | 120 KB | Why POPDROPS, left tile | `public/products/nike-dunk-low-retro/3.webp` |
| C06 | `story-fashion.webp` | 1600 × 1200 | 160 KB | Why POPDROPS, wide centre tile | `public/products/skims-teddy-boxy-zip-up-jacket/1.webp` |
| C07 | `story-watches.webp` | 1000 × 1250 | 120 KB | Why POPDROPS, right tile | `public/products/fossil-carraway-30mm/1.webp` |

Make C01 first, then C02–C04, then C05–C07.

---

## 2. Rules for every cutout

### 2.1 Stay faithful to the product

These are photos of real products the store sells, so the cutout is a **background removal, not a new picture**.

- Keep the subject exactly as photographed: same pose, face, hair, garment, colour, texture, stitching, logos and text.
- Don't redraw, restyle, recolour, beautify, relight or "improve" anything. Don't add or remove items, props, accessories or people.
- Upscale only when the source is smaller than the canvas needs, with a detail-preserving upscaler. If upscaling makes a face, a logo or printed text look invented, deliver at the largest size that still looks real, keeping the canvas proportions.

### 2.2 Edges and transparency

- Fully transparent background. All four corner pixels must have alpha 0.
- Clean, natural anti-aliased edges (1–2 px). Keep fine hair strands; no blocky or jagged outlines.
- **No halo**: no white, grey or beige rim, and no colour spill from the old backdrop. Decontaminate edge colours.
- **No shadow and no floor.** Remove the backdrop, floor and contact shadow completely. The site adds its own soft shadow.

### 2.3 Files

- Work in PNG if you like, but **deliver WebP with alpha** under the exact file names above (the site reads only these names). RGB quality 88, alpha at high quality or lossless.
- Keep each file under its max size. sRGB, no metadata.

---

## 3. Each cutout

### Prompt to use for C01–C07 (image edit on the source photo)

> Remove the background from this product photograph and return the subject on a fully transparent background. Keep the subject pixel-faithful: same pose, face, hair, garments, colours, textures, stitching, logos and text exactly as photographed. Do not redraw, restyle, recolour, relight, beautify or add anything. Clean, natural anti-aliased edges with fine hair strands kept, no white or grey halo, no colour spill from the old backdrop, no cast or contact shadow, no floor. Output a transparent PNG at **[canvas]**, with the subject placed as follows: **[framing]**.

Fill in **[canvas]** and **[framing]** from each item below.

### C01 · Home hero models (replace `hero-cutout.webp`)

- **Source:** `public/products/new-balance-9060/8.webp`, the New Balance campaign photo of two models in streetwear and 9060 sneakers. The homepage line "Featured in this look: New Balance 9060" links to this product, so the people and shoes must stay exactly as photographed.
- **Canvas:** 1320 × 1650.
- **Framing:** both people together, exactly as in the photo. Their combined outline spans 11–89% of the canvas width, centred, with heads from 2% and shoe soles at 98% of the height. This matches the current file, so the hero layout doesn't move.
- **Note:** the source is only 880 × 880, so the figures are about 450 px tall. Upscale about 3.5×, carefully. Check the faces, the jacket logo and the 9060 sneakers at 100% zoom afterwards.

**C01-B, only if C01 still looks soft after upscaling.** Generate new models instead, using the prompt below. Then write `"method": "generated"` in the manifest and **tell Claude**, because the hero would no longer show a New Balance 9060 and its "Featured in this look" line has to change.

> Full-body studio fashion photograph of two adult models standing close together, one half a step ahead, relaxed and confident, facing the camera. One wears a black textured zip hoodie over a mustard layer with wide black track pants; the other wears a white cropped windbreaker over a burgundy zip mock-neck with wide black nylon pants. Both wear chunky grey-and-black retro running sneakers. Plain seamless mid-grey backdrop, soft even studio light, sharp focus from head to toe, 4:5 portrait, both figures fully in frame with clear space around them. Unbranded clothing and footwear: no logos, no text, no brand marks.
>
> Negative: logos, brand marks, text, distorted hands, extra limbs, warped shoes, cropped feet, busy background, heavy shadows, cartoon, plastic skin.

Then cut the result out with the C01 framing above.

### C02 · Shop by edit, Women

- **Source:** `public/products/aritzia-claudette-unreal-leather-jacket/1.webp` (full-length model in the dark leather jacket and black trousers).
- **Canvas:** 1200 × 1500.
- **Framing:** full body, head to toe, centred. Height spans 4–98% of the canvas, shoe soles at 98%.

### C03 · Shop by edit, Men

- **Source:** `public/products/polo-ralph-lauren-striped-logo-rugby/1.webp` (full-length model in the striped rugby shirt and green trousers).
- **Canvas:** 1200 × 1500.
- **Framing:** same as C02: full body, centred, 4–98% of the height, soles at 98%. Keep his size consistent with C02, so both people look the same scale when the panel switches.

### C04 · Shop by edit, Accessories (composite of two real products)

- **Sources:** `public/products/air-jordan-4-retro-tour-yellow/2.webp` (side view) and `public/products/fossil-neutra-chronograph/1.webp` (gold bracelet, black dial).
- **Canvas:** 1200 × 1500.
- **Framing:** cut out each product separately, then arrange them on one transparent canvas. Don't redraw or merge them. The sneaker sits in the lower half, about 90% of the canvas width, toe to the left, tilted up about 10°. The watch sits upper right, dial facing the camera, about 45% of the canvas height, slightly overlapping the sneaker's collar. The bottom of the sneaker sole is at about 94% of the height. No props, no shadow between them.

### C05 · Why POPDROPS, Footwear

- **Source:** `public/products/nike-dunk-low-retro/3.webp` (the pair at a three-quarter angle, light blue suede, gum soles).
- **Canvas:** 1000 × 1250.
- **Framing:** the pair as photographed, 92% of the canvas width, centred, vertically centred at 55%. A rotation of up to 10° is fine if it fills the tall canvas better.

### C06 · Why POPDROPS, Fashion

- **Source:** `public/products/skims-teddy-boxy-zip-up-jacket/1.webp` (full-length model in the light blue teddy jacket).
- **Canvas:** 1600 × 1200, landscape. The tile is wide.
- **Framing:** full body, centred horizontally. Height spans 3–97% of the canvas, soles at 97%. Leave the sides empty.

### C07 · Why POPDROPS, Watches

- **Source:** `public/products/fossil-carraway-30mm/1.webp` (front view, gold-tone case, brown leather strap).
- **Canvas:** 1000 × 1250.
- **Framing:** the whole watch, strap included, upright and centred. It spans 92% of the canvas height.

---

## 4. `public/art/manifest.json`

Add one entry per file. For C01, **replace** the existing `hero-cutout.webp` entry instead of adding a second one. Keep the fields the manifest already uses:

```json
{
  "id": "C02",
  "file": "edit-women.webp",
  "width": 1200,
  "height": 1500,
  "bytes": 123456,
  "method": "cutout",
  "tool": "the tool and version you used",
  "prompt": "the exact edit prompt you ran, with [canvas] and [framing] filled in",
  "sources": [
    {
      "what": "Product photo, background removed",
      "source": "public/products/aritzia-claudette-unreal-leather-jacket/1.webp",
      "license": "Brand product photograph; image rights pending clearance before public launch"
    }
  ],
  "focal": { "x": 50, "y": 45 },
  "decorative": false,
  "alt": "A model in the Aritzia Claudette UnReal Leather Jacket",
  "approved": false,
  "date": "2026-12-08"
}
```

- `method`: `cutout` for C01–C03 and C05–C07, `cutout-composite` for C04, `generated` only for C01-B.
- C04 lists both source photos in `sources`.
- Alt text to use:

| ID | Alt |
|---|---|
| C01 | Two models in layered streetwear and New Balance 9060 sneakers |
| C02 | A model in the Aritzia Claudette UnReal Leather Jacket |
| C03 | A model in the Polo Ralph Lauren Striped Logo Rugby |
| C04 | The Air Jordan 4 Retro "Tour Yellow" sneaker with the Fossil Neutra Chronograph watch |
| C05 | A pair of Nike Dunk Low Retro sneakers in light blue suede |
| C06 | A model in the SKIMS Teddy Boxy Zip-Up Jacket |
| C07 | The Fossil Carraway 30mm watch with a gold-tone case and brown leather strap |

---

## 5. Check your work

1. All 7 files exist in `public/art/` with the exact names, canvas sizes and size limits above.
2. Each file's four corner pixels have alpha 0.
3. Place every cutout on these three colours and look at the edges at 100% zoom. No halo, fringe or leftover backdrop may show on any of them:
   - ink `#1C1A17`
   - orange `#F26A1F` (Shop by edit panel)
   - stone `#F5F4F0` (Why POPDROPS)
4. Compare each cutout side by side with its source photo: same face, garment, colours, logos and text, and nothing added.
5. `public/art/manifest.json` still parses as valid JSON.
6. When you're done, tell Claude. Claude will check the cutouts on the live pages, desktop and phone.
