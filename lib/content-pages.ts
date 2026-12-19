import { brands, shopProducts } from "./catalog";

/** The store's text pages, served at /<slug>. The legal pages will replace their placeholder text before launch. */
export const contentPages: Record<string, { title: string; body: string[] }> = {
  about: { title: "Real brands, 30% under retail.", body: [
    `POPDROPS stocks ${shopProducts.length} real products from ${brands.length} brands across fashion, bags, footwear, watches, glasses and action figures.`,
    "Every price is set 30% under listed retail, and every label shows both prices so you can check the saving.",
  ] },
  contact: { title: "Contact", body: ["Customer support details will be published before the store opens for real orders."] },
  shipping: { title: "Shipping", body: ["Shipping destinations, rates and delivery times will be published before the store opens for real orders. Test orders do not ship."] },
  returns: { title: "Returns", body: ["The return policy will be published before the store opens for real orders."] },
  faq: { title: "Questions", body: [
    "How are prices set? Each product is priced 30% under its listed retail price, which is shown struck through on every label. That price comes from the brand's US store or, where the product page says so, from a retailer.",
    "Can I place an order? You can place a test order. Checkout runs in test mode, no payment is taken and nothing ships. Find your confirmation with View last order in the footer.",
  ] },
  privacy: { title: "Privacy", body: [
    "This preview keeps your bag, saved finds, chosen region, and your last test order with its delivery address in this browser. The address is checked when you place the order but not stored on our side.",
    "A cookie named pd_seen remembers the last 12 products you opened, so an empty bag can suggest similar ones. It holds product names only, stays on this site and expires after 180 days. Clear this site's cookies to reset it.",
    "Reviews you post show your name, stars and words publicly on the product page. To limit spam we store a one-way code made from your network address, never the address itself.",
    "The full privacy policy will be published before launch.",
  ] },
  terms: { title: "Terms", body: ["POPDROPS is a preview store. Purchase terms will be published before the store opens for real orders."] },
};
