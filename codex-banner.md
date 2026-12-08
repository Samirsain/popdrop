# POPDROPS 2.0 graphics brief (for Codex)

Graphics work taken from `D:\codex.md` (POPDROPS 2.0 redesign spec, 8 Dec 2026; sections 10 and 11). Claude builds the pages, motion and the 3D scene in code. **Codex makes the graphic files listed here.**

Save everything in:

```
C:\Users\Sai\Desktop\popdrop\public\art\
```

(Repo-relative `public/art/`. Create the folder.)

- **Don't edit** any `.ts`, `.tsx`, `.css` or other code file. Only add files to `public/art/`, including `public/art/manifest.json` (section 4).
- **Don't change or delete anything in `public/graphics/`.** Those are the live site's current graphics. Use them only as fallback sources (section 2.5).
- The 2.0 pages are not built yet, so the new art won't show on the site until Claude wires it in.

---

## 1. Checklist

| ID | File(s) in `public/art/` | Size (px) | Max size | Where it shows | Priority |
|---|---|---|---|---|---|
| G01 | `hero-campaign.webp` | 1800 × 1600 | 250 KB | Home hero, right 7 columns (desktop) | 1 |
| G01 | `hero-campaign-mobile.webp` | 960 × 1200 | 150 KB | Home hero on phones, below the headline | 1 |
| G02 | `pop-tag-poster.webp` (transparent) or `pop-tag-poster.svg` | 1024 × 1024 | 90 KB | Hero overlay, top right; poster for the 3D tag | 1 |
| G03 | `category-fashion.webp` | 1200 × 1500 | 180 KB | Home category bento, left tall tile | 1 |
| G03 | `category-fashion-wide.webp` | 1600 × 650 | 160 KB | Fashion collection page banner | 1 |
| G04 | `category-footwear.webp` | 1600 × 900 | 150 KB | Bento top right; Footwear collection banner | 1 |
| G05 | `category-watches.webp` | 1600 × 900 | 150 KB | Bento bottom right; Watches collection banner | 1 |
| G06 | `editorial-winter.webp` | 1600 × 1200 | 200 KB | Home campaign, "The winter edit." | 2 |
| G07 | `savings-tag.svg` | vector | 20 KB | Home price-proof section, behind "-30%" | 2 |
| G08 | `collection-men.webp` | 1600 × 650 | 160 KB | Men collection page only | 2 |
| G09 | `collection-women.webp` | 1600 × 650 | 160 KB | Women collection page only | 2 |
| G10 | `about-curation.webp` | 1600 × 1000 | 180 KB | About page header | 3 |
| G11 | `grain.svg`, `pop-asterisk.svg`, `orbit-grid.svg`, `empty-bag.svg`, `empty-saved.svg` | vector | 20 KB each | Texture, footer mark, hero orbit, empty states | 2 |
| — | `manifest.json` | — | — | Provenance record for every file above | 1 |

Make priority 1 first.

---

## 2. Rules for every graphic

### 2.1 Art direction (use exactly)

**Global prompt suffix** (add to every image prompt):

> premium independent fashion editorial, tactile materials, carefully controlled studio shadows, muted warm-white and charcoal palette with a restrained acid-lime #D5FA38 accent, fashion magazine art direction, realistic lighting, deliberate negative space, sophisticated composition, no embedded typography, no watermark, no fake brand marks, no extra objects, no distracting gradients.

**Negative prompt:**

> generic ecommerce banner, plastic stock photo, cartoon, cyberpunk, excessive neon, random logo, distorted lettering, malformed anatomy, warped product construction, inaccurate product colorway, overprocessed HDR, fake discount labels, heavy bokeh, illegible details.

**Mood:** bold, direct flash photography, clean product cutouts, subtle paper grain, tactile metal, restrained acid-lime highlights. Dark editorial moments next to a clean warm-white shopping surface. No SaaS look, heavy gradients, glassmorphism, neon cyberpunk, cartoon or emoji.

### 2.2 Palette

| Token | Hex | Use |
|---|---|---|
| Ink | `#101010` | Dark sections, vector strokes |
| Paper | `#F5F3EE` | Warm-white backgrounds |
| White | `#FFFFFF` | |
| Lime | `#D5FA38` | A small accent only, where a graphic says so |
| Silver | `#D9D9D9` | Chrome / metal tones |
| Muted | `#60605D` | Secondary tones |
| Line | `#DAD7D0` | Thin lines on paper |

### 2.3 Must and must not

- **No text in any image.** No words, numbers, prices, logos, brand marks or watermarks. The site sets all text in HTML.
- **Generated art is editorial illustration, never a product photo.** Keep garments, sneakers and watches unbranded. Don't invent a branded item, and don't change a real product's colour, logo or shape. Never show a generated sneaker as a real one (for example, as a New Balance 9060).
- Adults only, with natural proportions.
- Don't imitate a particular living artist or copy a real advertisement.
- Don't download random copyrighted product images, hotlink images, or send private repository files to an external generator.
- Use an image generator **only if you really have one and its licence allows commercial use.** Otherwise make the **fallback** listed for that graphic. Never ship a placeholder or fake file, and never claim art exists when it doesn't.
- Respect each graphic's safe zone. Page text, cards and buttons sit there.

### 2.4 Files

- **Raster:** WebP, sRGB, exact name and pixel size, under the size limit. An `.avif` copy with the same name is optional.
- **Vector:** hand-built SVG paths, strokes and gradients. No embedded raster images, no `<text>` elements, no animation. Use `currentColor` for the ink tone so the page can recolour it for dark or light sections. Don't add titles or ARIA attributes; Claude marks these files as decorative in code.
- Don't put un-optimised masters in `public/`.

### 2.5 Fallback sources already in the repo (real photos)

| For | Existing file | What it shows |
|---|---|---|
| G01 | `public/graphics/hero-campaign.webp`, `hero-campaign-mobile.webp` | New Balance 9060 campaign, two models |
| G03 | `public/graphics/category-fashion.webp`, `banner-fashion.webp` | Aritzia Claudette jacket; Free People velvet jacket |
| G04 | `public/graphics/category-footwear.webp`, `banner-footwear.webp` | New Balance 9060 on feet; five sneakers on a stone ledge |
| G05 | `public/graphics/category-watches.webp`, `banner-watches.webp` | Swatch See Thru Black on wrist; five watches on linen |
| G06 | `public/graphics/home-edit.webp`, `home-edit-mobile.webp` | Abercrombie faux suede jacket (winter edit) |
| G08 | `public/graphics/banner-men.webp` | Carhartt WIP Jace jacket |
| G09 | `public/graphics/banner-women.webp` | Aritzia Claudette styling |
| G10 | `public/graphics/about-hero.webp` | Jackets, sneakers and watches on a stone table |
| Any | `public/products/<slug>/` | The owner's real product photos |

A fallback means re-cropping and re-exporting that real image to the new file name, size and safe zone. Keep the original model, product and colours exactly as they are.

---

## 3. Each graphic

### G01 · Hero editorial campaign (primary)

- **Files:** `hero-campaign.webp` 1800 × 1600 (crop-safe margin all round) and `hero-campaign-mobile.webp` 960 × 1200.
- **Where:** a dark hero. The headline "Find what's popping." and its buttons are on the left 5 columns as HTML. The image fills the right 7-column stage. Desktop min-height 620 px, about 680 px at 1440 wide.
- **Safe zones (desktop):**
  - focal point at about x 60%, y 45%;
  - keep the **bottom-right corner** clear: a 260–320 px product card sits there, and the subjects should face away from it;
  - keep the **upper edge** clear, plus the area around x 82%, y 28% (about 22% of the width), where the G02 tag floats;
  - keep the full outfits readable.
- **Phones:** the photo comes after the headline, shown at 4:3 or 4:5 and centred. Faces and clothing must not be clipped.
- **Prompt:**
  > Two adult fashion models with distinct personal styles wearing neutral layered streetwear, relaxed trousers and chunky sneakers, on a brutalist concrete studio set. Natural expressive stance, one slightly ahead, low-angle editorial fashion photography, subtle directional flash and soft daylight, charcoal backdrop with a restrained lime accent reflected on a metal prop. Subjects clustered center-right; upper edge and lower-right corner have breathing room for UI. Full outfits readable. Use approved product references if identifying specific SKU; otherwise generic unbranded editorial styling.

  Add the global suffix.
- **Fallback:** the existing New Balance 9060 campaign photos (section 2.5). Keep the original models and the real shoe. Don't render a generated shoe as a New Balance product.

### G02 · Signature chrome POP tag (poster for the 3D scene)

- **File:** `pop-tag-poster.webp` 1024 × 1024 with a transparent background, under 90 KB. Or `pop-tag-poster.svg`.
- **Where:** hero far-right overlay at about x 82%, y 28%, about 22% of the stage width. It shows before the 3D canvas loads, and instead of it on phones, with reduced motion, or when WebGL fails. It must not cover faces, the product or the copy.
- **Match the 3D tag Claude builds** (spec section 11), so the poster and the canvas line up when they cross-fade:
  - rounded-rectangle metal tag, width to height about 1.35 : 1.8;
  - circular punched hole near the top;
  - thin, with a soft bevel;
  - a small four-point star in relief;
  - a lime `#D5FA38` enamel disc or inset;
  - one thin orbit ring around the tag, about 2.5 tag-widths across (wider than the tag);
  - three-quarter view: tilt about −10° on x, turn about 23° on y, roll about −10° on z;
  - chrome finish: neutral silver, high metalness, slightly brushed (roughness about 0.3), soft studio reflections;
  - straight-on camera with about a 40° field of view, and the tag framed with margin.
- **Prompt:**
  > A single abstract sculptural chrome retail hangtag, rounded rectangular metal plate with one circular punched hole, a bold embossed four-point star and a small acid-lime enamel inset, floating in an elegant orbital composition, polished yet lightly brushed aluminum, soft studio reflections, no text, isolated on transparent background, three-quarter perspective, luxury object render.
- **Fallback:** an original SVG with a metallic gradient, the rounded tag outline with its cut-out hole, a four-point star and the lime inset.
- **No GLB needed.** Claude builds the 3D tag from code.

### G03 · Fashion category

- **Files:** `category-fashion.webp` 1200 × 1500 (4:5) and `category-fashion-wide.webp` 1600 × 650 (landscape crop from the same master, for the Fashion collection banner).
- **Where:** the home bento's left tall tile, spanning 6 columns and two rows, about 540 px tall. The label "Fashion" and a product count sit as an overlay in the **lower-left**, with an arrow button in the **upper-right**. On phones the tile is 16:10, at least 180 px tall.
- **Safe zone:** subject centre or right. Keep the lower-left calm and dark enough for white text.
- **Prompt:**
  > Full-body editorial portrait of an adult model in an oversized textured charcoal jacket, relaxed tailored trousers and understated neutral shoes, modern concrete gallery, bold posture, warm gray lighting, strong clean architectural lines, generous space along lower-left, tactile streetwear look, unbranded garments unless approved references provided.

  Add the global suffix.
- **Fallback:** the existing fashion category or campaign art, or an approved jacket photo (section 2.5).

### G04 · Footwear category

- **File:** `category-footwear.webp` 1600 × 900.
- **Where:**
  - home bento top-right tile (6 columns, about 258 px tall, so a wide crop);
  - the Footwear collection page banner;
  - phones show it at 16:10.
- **Safe zone:** the left 35% is negative space for the label. Place the composition on the right.
- **Prompt:**
  > Sculptural editorial display of three distinct unbranded contemporary sneaker silhouettes on staggered pale stone plinths, tightly composed right of frame, realistic rubber and mesh textures, subtle raking side light, minimalist concrete studio, warm off-white and charcoal with restrained lime prop, luxury footwear still life.

  Add the global suffix.
- **Fallback:** the existing footwear banner, or accurate real catalog sneaker photos on a simple plinth drawn in SVG. Never pass an illustration off as a real sneaker for sale.

### G05 · Watches category

- **File:** `category-watches.webp` 1600 × 900.
- **Where:** home bento bottom-right tile (same size as G04) and the Watches collection page banner. Phones show it at 16:10.
- **Safe zone:** dials on the right. Keep the left clear for the label.
- **Prompt:**
  > Macro editorial still life of an unbranded brushed-steel wristwatch and a minimalist dark timepiece on a smoked graphite slab, carefully crafted watch textures, diagonal arrangement, subtle specular reflections, cinematic softbox, sophisticated black-and-silver palette, no readable dial logo, negative space on left.

  Add the global suffix.
- **Fallback:** real watch photos (section 2.5), with the dial and bracelet exactly as they are.

### G06 · Winter edit (seasonal campaign)

- **File:** `editorial-winter.webp` 1600 × 1200.
- **Where:**
  - desktop: the image fills the left 7 columns, with a dark text panel on the right 5 columns; min-height 460 px;
  - phones: the image comes first, then the text;
  - a small scroll parallax (±18 px) moves the image inside its frame.
- **Safe zone:** outerwear clearly visible in the centre. Leave about 5% crop-safe margin at the top and bottom.
- **Prompt:**
  > Adult fashion model in a layered suede-like winter jacket over a textured knit, relaxed dark trousers, cold-weather city architecture, overcast daylight, muted tan and charcoal, quiet confident streetwear editorial, no snow gimmicks, magazine-quality portrait, no brand logo unless supplied approved product reference.

  Add the global suffix.
- **Fallback:** the existing Abercrombie faux-suede winter edit photo (`public/graphics/home-edit.webp`). Keep its original crop and product.

### G07 · Savings lab tag

- **File:** `savings-tag.svg`, under 20 KB.
- **Where:** the home price-proof section, behind or beside the live HTML "-30%" headline. When it sits behind text, the page sets its opacity to 0.18 or lower, so deliver it at full opacity. The section may be dark or lime.
- **Build:** a minimal outlined retail hangtag with a punched hole, a cropped oversized chrome-like asterisk, thin geometric orbit rings and subtle hatch marks. Two-tone vector, no text, transparent background. Use paths, strokes and gradients only, no raster.

### G08 · Men collection banner

- **File:** `collection-men.webp` 1600 × 650.
- **Where:** the Men collection page only, as a wide banner on desktop and a centre crop on phones. The page title sits outside the image or in the left safe area.
- **Prompt:**
  > Two adult menswear models in relaxed workwear-inspired contemporary streetwear, charcoal denim and muted earthy layers, urban concrete studio, editorial composition clustered right, natural body proportions, unbranded unless approved reference, wide negative space on left.

  Add the global suffix.
- **Fallback:** the existing Carhartt WIP Jace campaign image (`public/graphics/banner-men.webp`).

### G09 · Women collection banner

- **File:** `collection-women.webp` 1600 × 650.
- **Where:** the Women collection page only. Same size and safe zone as G08.
- **Prompt:**
  > Two adult womenswear models with contemporary layered streetwear styling, structured cropped jacket and relaxed wide-leg trousers, refined urban gallery, neutral palette and direct natural light, composition clustered right, no visible brand mark unless approved reference, fashion editorial not beauty advertising.

  Add the global suffix.
- **Fallback:** the existing Aritzia Claudette styling image (`public/graphics/banner-women.webp`).

### G10 · About / curation still life

- **File:** `about-curation.webp` 1600 × 1000.
- **Where:** the About page, either as a split editorial header or as a full-width image above the pricing explanation.
- **Prompt:**
  > Carefully curated overhead flat lay of folded neutral streetwear, a pair of contemporary unbranded sneakers and a minimalist metal wristwatch on pale textured stone, editorial retail curation workspace, balanced negative space, soft natural shadows, one acid-lime paper tag without text, premium realistic still life.

  Add the global suffix.
- **Fallback:** the existing About arrangement of jackets, sneakers and watches (`public/graphics/about-hero.webp`).

### G11 · UI texture and motif set (vector, required)

The style for all five files is a minimal geometric brand system: a four-point spark made of clean tapered paths, abstract circular orbit lines, a small retail tag shape and a fine paper grain. Two-tone ink and acid-lime, no lettering.

| File | What it is | Where |
|---|---|---|
| `grain.svg` | Fine, tileable paper-grain pattern, about a 256 px tile. A static `feTurbulence` is fine; don't animate it. | Hero, campaign and footer only, at 0.025–0.05 opacity. Never on product photos or checkout. |
| `pop-asterisk.svg` | The POP four-point spark/asterisk, outlined, made of clean tapered paths, in `currentColor`. | Next to the oversized footer wordmark, once; optionally beside the hero index text. |
| `orbit-grid.svg` | A few thin circular orbit lines, abstract, in `currentColor`. | Behind the G02 tag in the dark hero. |
| `empty-bag.svg` | A shopping bag outline in Lucide style (stroke 1.6–2, round caps and joins) plus one small lime spark. | Empty bag state, shown at 96–140 px above "Your bag is empty". |
| `empty-saved.svg` | A heart outline in the same style, plus one small lime spark. | Empty Saved state, shown at 96–140 px above "Save the finds you love". |

If you trace Lucide icon paths, note the ISC licence in the manifest.

---

## 4. `public/art/manifest.json`

Record one entry for every file you deliver. Claude builds the typed asset manifest in code from this file.

```json
[
  {
    "id": "G01",
    "file": "hero-campaign.webp",
    "width": 1800,
    "height": 1600,
    "bytes": 231000,
    "method": "generated | fallback-crop | vector",
    "tool": "tool or model name and version",
    "prompt": "exact prompt including the global suffix, if a model made any part",
    "negativePrompt": "exact negative prompt, if used",
    "sources": [{ "what": "base photo", "source": "public/graphics/hero-campaign.webp", "license": "licence name" }],
    "focal": { "x": 60, "y": 45 },
    "decorative": false,
    "alt": "factual description of what the image shows (empty string if decorative)",
    "approved": false,
    "date": "2026-12-08"
  }
]
```

Every part of every file must be listed, along with what made it and the licence of anything not made from the project's own files. Leave `approved` set to `false`; only the owner can approve.

---

## 5. Check your work

1. Every file is in `public/art/`, with the exact name and pixel size from the checklist and under its size limit.
2. Look at each image at the crops it will be shown at:
   - G01 at a wide desktop crop and at 4:5 for phones;
   - G03 at 4:5 and 16:10;
   - G04 and G05 at about 2.6:1 (bento) and 16:10 (phones);
   - G08 and G09 as a centre crop on phones.
3. Check the content of every file:
   - no text, logos, brand marks or watermarks;
   - no generated item that looks like a specific real branded product;
   - safe zones are clear.
4. Every SVG opens in a browser, with no `<text>` and no embedded raster.
5. `manifest.json` is valid JSON with one entry per delivered file.
6. `git status` shows only new files under `public/art/`; nothing in `public/graphics/` or any code file has changed.
7. When you finish, tell the owner which graphics were generated and which use a fallback.
