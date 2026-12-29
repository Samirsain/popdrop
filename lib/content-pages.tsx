import Link from "next/link";
import type { ReactNode } from "react";
import { brands, shopProducts } from "./catalog";
import { company, companyAddress } from "./site";

const Email = () => <a href={`mailto:${company.email}`}>{company.email}</a>;
/** Remove this note, and the preview lines in the footer, bag, checkout and product pages, when checkout takes real payments. */
const TestMode = () => <p className="copy-note">Checkout is in test mode today. A test order takes no payment and nothing ships. This page covers real orders once checkout opens.</p>;
const Updated = () => <p className="lead">Last updated December 29, 2026</p>;

/** The store's text pages, served at /<slug>. The policies are the owner's choices of 29 Dec 2026: 14-day returns, buyer pays return post, free worldwide shipping. */
export const contentPages: Record<string, { title: string; body: ReactNode }> = {
  about: { title: "Real brands, 30% under retail.", body: <>
    <p>POPDROPS stocks {shopProducts.length} real products from {brands.length} brands across fashion, bags, footwear, watches, glasses and action figures.</p>
    <p>Every price is set 30% under listed retail, and every label shows both prices so you can check the saving.</p>
  </> },

  contact: { title: "Contact", body: <>
    <p>Email us about an order, a return, a product or your data. Include your order number if you have one.</p>
    <h2>Email</h2>
    <p><Email /></p>
    <h2>Business details</h2>
    <address>{company.name}<br />{company.street}<br />{company.city}<br />{company.country}</address>
    <p>This is our business and mailing address, not a shop or a returns address. To send something back, start with the <Link href="/returns">returns page</Link>.</p>
  </> },

  shipping: { title: "Shipping", body: <>
    <Updated />
    <p>Shipping is free on every order, worldwide.</p>
    <TestMode />
    <h2>Where we ship</h2>
    <p>Choose your country in the region picker or at checkout. If no carrier can deliver to your address, we’ll email you and refund the order in full.</p>
    <h2>Delivery time</h2>
    <p>Checkout shows an estimated arrival date, 7 to 10 days after you order. It is an estimate, not a guarantee: customs checks and carrier delays can add time. Pre-orders ship once the item is released; the product page gives the expected date when there is one.</p>
    <p>If we can’t ship your order within 30 days, or by the expected date of a pre-order, we’ll email you. You can then wait or cancel for a full refund.</p>
    <h2>Import duties and taxes</h2>
    <p>Your country may charge import duty, tax or a handling fee when the parcel arrives. Our prices don’t include these charges. You pay them to the carrier or to customs.</p>
    <h2>Damaged, wrong or missing parcels</h2>
    <p>Email <Email /> with your order number, and photos if the item is damaged or wrong. We’ll replace it if we have another, or refund you in full. You pay nothing to send it back.</p>
  </> },

  returns: { title: "Returns and refunds", body: <>
    <Updated />
    <p>You can return an item within 14 days of the day it was delivered.</p>
    <TestMode />
    <h2>What you can return</h2>
    <p>Items must be unused and unworn, with their tags, and in their original packaging. Trying something on for size is fine.</p>
    <h2>How to return an item</h2>
    <ol>
      <li>Email <Email /> within 14 days of delivery. Give your order number and the item you’re returning.</li>
      <li>We’ll reply with the return address and instructions.</li>
      <li>Post the item within 14 days of our reply and keep your proof of postage.</li>
    </ol>
    <p>Please don’t post returns to our business address in Albuquerque. Parcels sent there may not reach us.</p>
    <h2>Who pays for return shipping</h2>
    <p>You pay the return postage if you change your mind. We pay it if the item is damaged, faulty or not what you ordered.</p>
    <h2>Refunds</h2>
    <p>We refund the full price of the item to your original payment method within 14 days of getting it back. Your bank may take a few more days to show it. We can’t refund import duty or tax you paid to customs, so ask your customs office about those.</p>
    <p>If an item comes back used, damaged or without its tags, we may refund less to cover the lost value.</p>
    <h2>Exchanges</h2>
    <p>We don’t swap items directly. Return the one you have and place a new order for the size or colour you want.</p>
    <h2>Cancelling an order</h2>
    <p>Email us before the order ships and we’ll cancel it and refund you in full.</p>
    <h2>Your legal rights</h2>
    <p>If you live in the EU or the UK, you can cancel an online order for any reason within 14 days of delivery. Nothing on this page limits that right, or any other right the law gives you.</p>
  </> },

  faq: { title: "Questions", body: <>
    <h2>How are prices set?</h2>
    <p>Each product is priced 30% under its listed retail price, which is shown struck through on the label. That price comes from the brand’s own store or, where the product page says so, from a retailer. A few pieces show our price only.</p>
    <h2>Can I place an order?</h2>
    <p>You can place a test order. Checkout runs in test mode, no payment is taken and nothing ships. Find your confirmation with View last order in the footer.</p>
    <h2>What does shipping cost?</h2>
    <p>Nothing. Shipping is free worldwide. Your country may charge import duty or tax. See <Link href="/shipping">Shipping</Link>.</p>
    <h2>Can I return something?</h2>
    <p>Yes, within 14 days of delivery if it’s unused and has its tags. See <Link href="/returns">Returns and refunds</Link>.</p>
    <h2>How do I reach you?</h2>
    <p>Email <Email />.</p>
  </> },

  privacy: { title: "Privacy policy", body: <>
    <Updated />
    <p>POPDROPS is run by {company.name}, {companyAddress}. We decide how your personal data is used on this site. For any question or request, email <Email />.</p>
    <h2>What we collect and why</h2>
    <ul>
      <li><strong>Orders.</strong> Your name, delivery address, phone number, email and the items you buy, so we can deliver the order, handle returns and keep the records the law requires.</li>
      <li><strong>Payments.</strong> Stripe takes card payments on its own page. We see whether you paid and how much, never your full card number.</li>
      <li><strong>Reviews.</strong> The name, stars, words, photos and video you post appear publicly on the product page. To limit spam we store a one-way code made from your network address, not the address itself.</li>
      <li><strong>Emails.</strong> What you write to us, so we can answer.</li>
      <li><strong>Technical data.</strong> Your network address and browser details reach our servers with each page, as on any website. We use them to show the page, pick your currency from your country and block abuse.</li>
    </ul>
    <p>While checkout is in test mode, the address you type is checked but not stored by us. It stays in your browser with your last test order.</p>
    <h2>Cookies and browser storage</h2>
    <p>We use no advertising or analytics cookies. The store saves these in your browser:</p>
    <ul>
      <li><strong>pd_country</strong> remembers your region and currency for one year.</li>
      <li><strong>pd_seen</strong> remembers the last 12 products you opened for 180 days, so an empty bag can suggest similar ones.</li>
      <li><strong>Browser storage</strong> keeps your bag, saved finds, last test order and small display settings until you clear it.</li>
      <li><strong>Checkout cookies</strong> let you see your own receipt for up to seven days after a Stripe payment.</li>
    </ul>
    <p>Clear this site’s data in your browser to remove all of them.</p>
    <h2>Who we share data with</h2>
    <p>We share only what each service needs to do its job: Stripe for payments, Supabase for reviews, Cloudflare and our hosting company for running the site, delivery companies and suppliers for getting your order to you, and authorities when the law requires it. We don’t sell your personal data or share it for advertising.</p>
    <p>These companies may handle data in the United States and other countries. Where the law requires safeguards for that transfer, we rely on them.</p>
    <h2>How long we keep it</h2>
    <p>We keep order records for as long as tax and accounting law requires. Reviews stay until you ask us to remove them or we take them down. We delete support emails when we no longer need them.</p>
    <h2>Our legal reasons</h2>
    <p>If you live in the EU or the UK: we use order and payment data to carry out our contract with you and meet legal duties, reviews with your consent, and technical data because we have a legitimate interest in keeping the store working and safe.</p>
    <h2>Your rights</h2>
    <p>You can ask for a copy of your data, or ask us to correct or delete it. Depending on where you live, you may also object to a use, limit it, move your data elsewhere or withdraw consent. Email <Email />; we’ll reply within the time the law sets and won’t treat you differently for asking. You can also complain to your local data protection authority.</p>
    <h2>Children</h2>
    <p>The store is not meant for children under 16, and we don’t knowingly collect their data. If you think a child has sent us data, email us and we’ll delete it.</p>
    <h2>Changes</h2>
    <p>We’ll post any change here with a new date at the top.</p>
  </> },

  terms: { title: "Terms of service", body: <>
    <Updated />
    <p>These terms are an agreement between you and {company.name}, a New Mexico limited liability company that runs POPDROPS (“we”, “us”). By using this site or placing an order, you accept them.</p>
    <TestMode />
    <h2>Who can order</h2>
    <p>You must be at least 18, or have a parent or guardian’s permission. Give accurate contact and delivery details.</p>
    <h2>Products</h2>
    <p>POPDROPS is an independent store. Brand names, logos and product images belong to their owners. Unless a product page says otherwise, we are not affiliated with, sponsored by or endorsed by those brands.</p>
    <p>Some pieces are pre-owned or single items, and their product pages say so. Colours can look slightly different on your screen.</p>
    <h2>Prices</h2>
    <p>The struck-through price is a reference price from the brand’s store or the retailer named on the product page, on the date shown there. It can change after that date. Prices in other currencies are converted from US dollars at a daily rate; you pay the amount shown at checkout. Import duties and taxes in your country are extra.</p>
    <h2>Orders</h2>
    <p>Your order is an offer to buy. We accept it when we ship the item. We may refuse or cancel an order if an item is out of stock, a price is clearly wrong, or we suspect fraud. If you’ve already paid, we’ll refund you in full.</p>
    <h2>Payment</h2>
    <p>Stripe processes payments under its own terms. You confirm that you may use the payment method you choose.</p>
    <h2>Shipping and returns</h2>
    <p>The <Link href="/shipping">shipping</Link> and <Link href="/returns">returns and refunds</Link> pages are part of these terms.</p>
    <h2>Reviews</h2>
    <p>Post only honest reviews, and only photos and video you have the right to share. You keep ownership, and you let us show them on POPDROPS for free. We may hide or remove reviews that are fake, abusive, unlawful or off topic.</p>
    <h2>Using the site</h2>
    <p>Don’t break the law, copy the site, collect its data in bulk, or interfere with how it works.</p>
    <h2>Our responsibility</h2>
    <p>As far as the law allows, the site is provided “as is”, and we are not liable for indirect losses or for more than you paid for the order in question. Nothing in these terms limits liability that can’t be limited by law, or your rights as a consumer.</p>
    <h2>Governing law</h2>
    <p>New Mexico law governs these terms, and its courts handle disputes. If you are a consumer in another country, you keep the protection of its mandatory laws and may be able to use its courts. Please email us first so we can try to fix the problem.</p>
    <h2>Changes</h2>
    <p>We may update these terms. The version on this page when you order applies to that order.</p>
    <h2>Contact</h2>
    <p>{company.name}, {companyAddress}. Email <Email />.</p>
  </> },
};
