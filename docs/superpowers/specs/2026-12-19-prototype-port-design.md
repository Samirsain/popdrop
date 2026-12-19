# Port the owner's PopDrop prototype (approved 19 Dec 2026)

**Intent.** The owner handed over an HTML prototype (`D:/README.md`, `index|shop|product|base|site|menu|mobile.txt`) and wants the store to look and move like it. He approved this design in chat.

**Stays as it is:** the hero and its graphics, the Christmas band (until 25 Dec), the handbag banner, the bag drawer's illustration and photos, and real product photos on cards. Filters, search, bag, checkout, prices and currency keep working as they do.

**Home order:** hero, orange ticker, Christmas band, statement, six aisles, how a price is made (4 steps, line drawings), new arrivals, handbag banner, shop by mood, "30% under retail.", brands, FAQ, dark footer with a giant wordmark. Why POPDROPS, Three finds and New drops go.

**Shop:** large title with count, category tabs, sticky bar, 2/4 column toggle, cards glide on filter. The Christmas edit keeps its own head.
**Product:** photo reveal, sticky buy panel, price against retail bars, sticky Add to bag on phones.
**Everywhere:** Inter Tight, Instrument Serif italic accents, JetBrains Mono labels; ink #0E0E0D, bone #ECEAE4, paper #F6F5F2, signal #FF4F1F (#C2380E for text); Lenis smooth scroll; orange cursor; full-screen phone menu; bottom sheets on phones. Reduced motion turns all motion off, and nothing is hidden waiting for script.

**Not copied:** certificate numbers, "Inspected" tags, the authentication report, the money-back guarantee, and the newsletter. The store has no data or policy behind them, and the README says they need proof before launch. Real prices, retail sources and brands take their place.

**Approaches.** (1) Restyle through the `.storefront` tokens, plus one new stylesheet and small motion components: picked, since it keeps the working store. (2) Rebuild the pages from the HTML: loses filters, currency, bag and tests. (3) Only copy the motion: not what was asked.

**Builder's calls:** the aisles use CSS sticky instead of a GSAP pin (no DOM spacer inside React). The header stays solid, because its logo is coloured and cannot use blend-mode. The footer wordmark rises once, since the owner found the last footer too animated.
