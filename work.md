# POPDROPS graphics brief (for Codex)

This file lists **every graphic the POPDROPS store uses**. Make each one and save it in this folder:

```
C:\Users\Sai\Desktop\popdrop\public\graphics\
```

(Repo-relative path: `public/graphics/`. The folder already exists.)

**Do not edit any `.tsx`, `.ts` or `.css` file.** Only add image files and the sources file described in section 4. After you deliver, Claude connects anything not yet connected.

How each graphic reaches the site:
- **Auto**: the slot already exists in `lib/graphics.ts`. The image appears as soon as the file is in the folder; until then the page shows real product photos.
- **Setup**: Claude wires it into the page after you deliver it.

---

## 1. Checklist

| ID | File (in `public/graphics/`) | Size (px) | Where it shows | Status | Priority |
|---|---|---|---|---|---|
| G01 | `hero-campaign.webp` | 2400 × 1500 | Home, first screen (desktop) | Auto | 1 |
| G02 | `hero-campaign-mobile.webp` | 1200 × 1500 | Home, first screen (phones) | Auto | 1 |
| G03 | `category-fashion.webp` | 1200 × 1500 | Home + Categories page, Fashion tile | Auto | 1 |
| G04 | `category-footwear.webp` | 1200 × 1500 | Home + Categories page, Footwear tile | Auto | 1 |
| G05 | `category-watches.webp` | 1200 × 1500 | Home + Categories page, Watches tile | Auto | 1 |
| G06 | `confirmation-packing.webp` | 1600 × 1200 | Order confirmation page | Auto | 2 |
| G07 | `og-default.png` | 1200 × 630 | Link preview on WhatsApp, Instagram, X, Facebook | Setup | 1 |
| G08 | `icon-512.png` | 512 × 512 | App icon (Android, PWA) | Setup | 1 |
| G09 | `icon-192.png` | 192 × 192 | App icon (Android, PWA) | Setup | 1 |
| G10 | `apple-touch-icon.png` | 180 × 180 | iPhone home-screen icon | Setup | 1 |
| G11 | `banner-fashion.webp` | 2880 × 960 | Fashion collection page header | Setup | 2 |
| G12 | `banner-footwear.webp` | 2880 × 960 | Footwear collection page header | Setup | 2 |
| G13 | `banner-watches.webp` | 2880 × 960 | Watches collection page header | Setup | 2 |
| G14 | `banner-men.webp` | 2880 × 960 | Men collection page header | Setup | 2 |
| G15 | `banner-women.webp` | 2880 × 960 | Women collection page header | Setup | 2 |
| G16 | `banner-new.webp` | 2880 × 960 | New arrivals + Trending pages header | Setup | 2 |
| G17 | `banner-savings.webp` | 2880 × 960 | Biggest savings + Under $100 pages header | Setup | 2 |
| G18 | `home-edit.webp` | 2880 × 1200 | Home, wide campaign banner between sections (desktop) | Setup | 3 |
| G19 | `home-edit-mobile.webp` | 1200 × 1500 | Home, the same banner on phones | Setup | 3 |
| G20 | `about-hero.webp` | 2400 × 1350 | About page | Setup | 3 |
| G21 | `empty-bag.webp` | 1000 × 1000 | Empty bag drawer and empty Saved page | Setup | 3 |
| G22 | `not-found.webp` | 1600 × 1200 | "Page not found" page | Setup | 3 |
| G23 | `og-fashion.png` | 1200 × 630 | Link preview for the Fashion page | Setup | 3 |
| G24 | `og-footwear.png` | 1200 × 630 | Link preview for the Footwear page | Setup | 3 |
| G25 | `og-watches.png` | 1200 × 630 | Link preview for the Watches page | Setup | 3 |

Make priority 1 first. Product photos and the logo already exist, so don't make product images, brand logos or a new POPDROPS logo.

---

## 2. Rules for every graphic

### The look: clean premium
POPDROPS looks like a premium fashion store, in the spirit of SSENSE or END. Clothing: a white page, big photography, very little decoration. Every graphic should feel like one quiet, expensive campaign shoot.

- **Light:** soft natural daylight, gentle shadows; no harsh flash, no dark moody looks.
- **Backgrounds:** plain and calm. Off-white, warm light grey or pale stone (close to `#F4F5F3`), or a simple real place: a white studio wall, a concrete step, a sunlit room.
- **Palette:** neutrals; the products carry the colour. Brand colours for reference: Pop Black `#111111`, White `#FFFFFF`, Soft Grey `#F4F5F3`, Electric Lime `#C6F36B`.
- **Lime and red:** keep lime (`#C6F36B`) and red (`#E5484D`) out of photos and banners. The site uses them only for the Add to bag button and sale prices. Lime is allowed only where a graphic below says so (the logo mark and icons).
- **Composition:** one clear subject, plenty of breathing room, straight horizons and verticals.

### Text in images
- **G01 to G06 and G11 to G22: no text at all.** No words, prices, logos or watermarks; the website sets all text on the page.
- **G07 and G23 to G25 (link previews): text is allowed and expected,** following the layout in their section.

### Products and people
- **Real products only.** Every product shown must be a real POPDROPS product, taken from its own photo in `public/products/<product-folder>/`. Cut it out and composite it, or use the brand's own on-model photo from that folder.
- **Never let an image model redraw or "imagine" a branded product.** A Nike or Carhartt item that doesn't match the real one is misleading in a store.
- **People:** only the models already in the brand photos in `public/products/`. Don't generate new faces or bodies.
- No neon, glow, heavy gradients, lens flares, purple or blue tints, or 3D-render plastic look.

### Files
- Photos and banners: **WebP**, sRGB, quality 80 to 85, under 700 KB (banners under 900 KB).
- Link previews and icons: **PNG**, sRGB.
- Use the exact file name and pixel size from the checklist.

### Brand files to use (exactly; don't redraw)
| Asset | File |
|---|---|
| Logo for light backgrounds | `brand-identity/logos/popdrops-primary-light.svg` |
| Logo for dark backgrounds | `brand-identity/logos/popdrops-primary-dark.svg` |
| P mark, black on lime | `brand-identity/logos/popdrops-mark-lime.svg` |
| P mark, transparent | `brand-identity/logos/popdrops-monogram.svg` |
| App icon master (PNG) | `brand-identity/logos/popdrops-app-icon.png` |
| Fonts | Space Grotesk 500 (headings), DM Sans 400/600 (text) |

### Real product photos you can use
Any folder in `public/products/` works. Strong ones:

| Product | Source file |
|---|---|
| adidas Arsenal SPZL Track Top (on model) | `public/products/adidas-arsenal-spzl-f-c-track-top/1.webp` |
| Abercrombie Wool-Blend Barn Jacket (on model) | `public/products/abercrombie-wool-blend-barn-jacket/1.webp` |
| Carhartt WIP Jace Shirt Jacket (on model) | `public/products/carhartt-wip-jace-shirt-jacket/1.webp` |
| Carhartt WIP Brandon Pant (on model) | `public/products/carhartt-wip-brandon-pant/1.webp` |
| SKIMS Teddy Boxy Zip-Up Jacket (on model) | `public/products/skims-teddy-boxy-zip-up-jacket/1.webp` |
| SKIMS Cable Straight Leg Pant (on model) | `public/products/skims-sweater-knit-cable-straight-leg-pant/1.webp` |
| Lauren Ralph Lauren Cable-Knit Cardigan (lifestyle) | `public/products/lauren-ralph-lauren-cable-knit-cardigan/1.webp` |
| adidas Originals Zebra Faux Fur Jacket (on model) | `public/products/adidas-originals-zebra-faux-fur-jacket/1.webp` |
| I.AM.GIA Vrai Jacket (on model) | `public/products/i-am-gia-vrai-jacket/1.webp` |
| Fear of God ESSENTIALS 90s Hoodie (on model) | `public/products/fear-of-god-essentials-90s-hoodie/3.webp` |
| New Balance 9060 (on feet) | `public/products/new-balance-9060/7.webp` |
| Nike Dunk Low (on feet) | `public/products/nike-dunk-low/8.webp` |
| Air Jordan 4 Retro "Tour Yellow" | `public/products/air-jordan-4-retro-tour-yellow/1.webp` |
| adidas Samba OG | `public/products/adidas-samba-og/1.webp` |
| Swatch What If... See Thru Black? (on wrist) | `public/products/swatch-what-if-see-thru-black/4.webp` |
| Casio G-SHOCK GA2100-1A1 | `public/products/casio-g-shock-ga2100-1a1/1.webp` |
| Timex Waterbury Classic Moon Phase | `public/products/timex-waterbury-classic-moon-phase/1.webp` |
| Fossil Raquel Mini 18mm | `public/products/fossil-raquel-mini-18mm/1.webp` |

---

## 3. Each graphic

### Home

**G01 · Hero, desktop:** `hero-campaign.webp`, 2400 × 1500
- **Where:** the right two thirds of the home page's first screen, beside the headline "Real brands. 30% under retail." No text sits on the image.
- **Cropping:** wide screens show it at about 1.25:1 to 1.4:1, cropped from the centre. Keep the subject in the middle 70%.
- **Scene:** two models from the brand photos, side by side on one soft warm-grey studio backdrop, so they read as one shoot: the adidas Arsenal track top and the Abercrombie barn jacket. Optional: a real pair of sneakers at their feet (Air Jordan 4 or Samba).
- **Alt text (in code):** "POPDROPS new season: real jackets, sneakers and watches photographed in soft daylight"

**G02 · Hero, phones:** `hero-campaign-mobile.webp`, 1200 × 1500
- **Where:** full width at the top of the home page on phones, above the headline.
- **Scene:** the same shoot as G01, one model, full figure, centred.

**G18 / G19 · Campaign banner:** `home-edit.webp` 2880 × 1200 (desktop) and `home-edit-mobile.webp` 1200 × 1500 (phones)
- **Where:** a full-width banner between "Shop by category" and "Wear it together". It will carry a short headline (for example "The winter edit") and a button, set in HTML.
- **Text area:**
  - desktop: keep the **left 40%** calm and plain for the HTML text, with the subject in the right 60%;
  - phones: keep the **bottom 35%** calm.
- **Scene:** one outfit pair worn together on a model (for example the Carhartt WIP Jace jacket with the Brandon pant), or a still life of a jacket, a pair of sneakers and a watch on pale stone.

### Categories (tiles on the home and Categories pages)

**G03 · Fashion:** `category-fashion.webp`, 1200 × 1500
- **Where:** the Fashion tile; the word "Fashion" sits below the image, not on it.
- **Cropping:** phones show it at 4:3, cropped from the centre.
- **Scene:** one model in a full real outfit, top and bottom, full figure, plain backdrop. For example, the SKIMS Teddy jacket with the SKIMS Cable pant, or the Carhartt WIP Jace jacket with the Brandon pant.

**G04 · Footwear:** `category-footwear.webp`, 1200 × 1500
- **Where and cropping:** the same as G03.
- **Scene:** a calm still life of 3 real sneakers on a pale stone step, soft daylight: Air Jordan 4 Tour Yellow, adidas Samba OG, New Balance 9060. Or the New Balance 9060 on-feet photo, recomposed to a clean 4:5.

**G05 · Watches:** `category-watches.webp`, 1200 × 1500
- **Where and cropping:** the same as G03.
- **Scene:** 3 or 4 real watches laid flat on pale linen or stone, top-down: Casio G-SHOCK GA2100, Timex Waterbury, Fossil Raquel, Swatch See Thru Black. Or the Swatch on-wrist photo, recomposed to 4:5.

### Collection page headers (G11 to G17)
- **Files:** `banner-fashion.webp`, `banner-footwear.webp`, `banner-watches.webp`, `banner-men.webp`, `banner-women.webp`, `banner-new.webp`, `banner-savings.webp`, each 2880 × 960.
- **Where:** a wide, short image under each collection page's title (for example "Fashion · 39 products"), above the filters. The title stays in HTML above the image.
- **Cropping:** phones show the centre at about 3:2, so keep the subject in the **middle 50% of the width**.
- **Scenes:**
  - **G11 Fashion:** 3 or 4 real garments hanging on a slim steel rail against a white wall, evenly spaced.
  - **G12 Footwear:** a row of 5 real sneakers in profile on a long pale stone ledge.
  - **G13 Watches:** a long row of real watches on light linen, top-down.
  - **G14 Men:** a men's outfit from the brand photos (Arsenal track top and pant, or the Jace jacket with the Brandon pant), cropped wide, plus a pair of real sneakers.
  - **G15 Women:** a women's outfit from the brand photos (SKIMS Teddy set, the Zebra jacket, or the Barn jacket), cropped wide.
  - **G16 New arrivals:** a still life of the newest pieces: one jacket folded, one sneaker, one watch, on pale stone.
  - **G17 Savings:** a calm still life of real products with plain white price tags left blank (no numbers or text), on pale stone.

### Pages

**G20 · About page:** `about-hero.webp`, 2400 × 1350
- **Where:** the top of the About page; text sits **below** the image.
- **Scene:** a wide calm view of real POPDROPS products arranged together on a long pale table: folded jackets, a few sneakers and a row of watches. No people.

**G21 · Empty bag:** `empty-bag.webp`, 1000 × 1000
- **Where:** shown small (about 200 px) when the bag or the Saved list is empty, above the words "Your bag is empty."
- **Scene:** a plain empty kraft shopping bag, standing open on a pale surface, soft shadow. No logo, no text.

**G22 · Page not found:** `not-found.webp`, 1600 × 1200
- **Where:** beside "This page has sold out." on missing pages.
- **Scene:** an empty slim steel clothing rail with 3 or 4 bare hangers against a white wall. Calm and a little funny.

**G06 · Order packed:** `confirmation-packing.webp`, 1600 × 1200
- **Where:** the order confirmation page, beside "Good things are on the way."
- **Scene:** a plain kraft shipping box, lid open, white tissue folded inside, on a pale surface, soft daylight.
  - One small round sticker of the P mark on the box, using `brand-identity/logos/popdrops-mark-lime.svg` exactly. This sticker is the only touch of lime.
  - **No products inside**, because it is shown for every order.

### Link previews (social share images)

**G07 · Default link preview:** `og-default.png`, 1200 × 630
- **Where:** shown when anyone shares a POPDROPS link on WhatsApp, Instagram, X, Facebook or iMessage.
- **Layout:**
  - **Left half:** white background with the POPDROPS logo (`popdrops-primary-light.svg`) at the top left, about 260 px wide. Below it the headline "Real brands. 30% under retail." in Space Grotesk 500, black, about 64 px. Under that, "Find What's Popping." in DM Sans 400, `#595959`, about 28 px.
  - **Right half:** one real on-model photo (the Arsenal track top or the Barn jacket), cropped to fill.
- **Safe area:** keep all text at least 60 px inside every edge.

**G23 / G24 / G25 · Category previews:** `og-fashion.png`, `og-footwear.png`, `og-watches.png`, each 1200 × 630
- **Layout:** the same as G07, but the headline is the category name ("Fashion", "Footwear", "Watches").
- **Second line:** "Real brands, 30% under retail."
- **Right half:** that category's G03, G04 or G05 image.

### App icons (exported from the existing icon; no redesign)

**G08 / G09 / G10:** `icon-512.png` 512 × 512, `icon-192.png` 192 × 192, `apple-touch-icon.png` 180 × 180
- **Source:** export them from `brand-identity/logos/popdrops-app-icon.png` (or `popdrops-favicon.svg`) exactly. Don't redraw the P.
- **Background:** solid, not transparent.
- **Safe area:** keep the mark inside the centre 80% so phones that round the corners don't clip it.

---

## 4. Record how each graphic was made

Write `public/graphics/graphics-sources.json` next to the images, one entry per file:

```json
[
  {
    "id": "G01",
    "file": "hero-campaign.webp",
    "method": "composite",
    "tool": "name and version of the tool or model used",
    "prompt": "the exact prompt, if an image model made any part of it",
    "productPhotos": ["public/products/adidas-arsenal-spzl-f-c-track-top/1.webp"],
    "otherSources": [{ "what": "studio backdrop", "source": "URL or 'generated'", "license": "license name" }],
    "date": "2026-12-08"
  }
]
```

Every part of every image must be listed: what made it, and the licence for anything that wasn't made from the project's own files.

---

## 5. Check your work

1. Every file you made is in `C:\Users\Sai\Desktop\popdrop\public\graphics\` with the exact name from the checklist.
2. Each file has the exact pixel size and is under its size limit.
3. Look at each one:
   - no text except in G07 and G23 to G25;
   - no new faces, no invented products, no redrawn logos;
   - no lime or red except the P-mark sticker and the icons.
4. Run `npm run dev` in `C:\Users\Sai\Desktop\popdrop`:
   - **Auto graphics (G01 to G06):** open `http://localhost:3000/` and `http://localhost:3000/categories`; for G06, place a test order and look at the confirmation. A refresh shows new files in dev; a production build needs `npm run build` again.
   - **Setup graphics (G07 to G25):** just deliver the files and `graphics-sources.json`; Claude connects them.
