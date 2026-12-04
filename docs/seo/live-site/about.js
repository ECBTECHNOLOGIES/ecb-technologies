// /about: facts only. The shop theme's About text claimed "24/7 support",
// "no grey-market imports" and customer/order counts nobody could source;
// AI answers quote About pages, so the page now states only what is true
// (terms, delivery page, contact details). Served like the other static pages.
const SITE = "https://www.ecbtechkenya.com";
const ADDRESS = "Iconic Business Plaza, 3rd Floor, Room T12, Moi Avenue, Nairobi CBD";
const row = (k, v) => `<tr><th style="text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid #e3e8f0;width:32%">${k}</th><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">${v}</td></tr>`;

export const ABOUT_PITCH =
  "ECB Technologies is a laptop and phone shop in Nairobi CBD that sells brand-new and Ex-UK laptops, smartphones and accessories to buyers across Kenya, with prices in KSh, payment by M-Pesa or card, and delivery to all 47 counties.";

export const ABOUT = {
  title: "About ECB Technologies",
  docTitle: "About ECB Technologies | Laptop & Phone Shop in Nairobi",
  crumbs: [],
  meta: "ECB Technologies sells brand-new and Ex-UK laptops, phones and accessories from Moi Avenue, Nairobi CBD. M-Pesa or card, delivery to all 47 counties.",
  body:
    `<p><strong>${ABOUT_PITCH}</strong></p>` +
    `<h2>ECB Technologies at a glance</h2>` +
    `<table style="width:100%;border-collapse:collapse;margin:12px 0 20px"><tbody>` +
    row("Shop", `${ADDRESS}. You can see and test products before you buy.`) +
    row("Opening hours", "Monday to Saturday, 9am to 6pm. Closed on Sundays.") +
    row("Phone and WhatsApp", `<a href="tel:+254717040531">0717 040 531</a> · <a href="https://wa.me/254717040531">WhatsApp</a>`) +
    row("What we sell", `<a href="${SITE}/category/laptops">Laptops</a> (HP, Dell, Lenovo, Apple and more), <a href="${SITE}/category/smartphones">smartphones</a> (Samsung, Apple and more), PC and mobile accessories (including Oraimo and Logitech), TVs, printers, gaming and CCTV.`) +
    row("Condition", `Brand new, and Ex-UK (refurbished) laptops and desktops that are tested before sale. Every listing says which it is.`) +
    row("Warranty", `1 year on brand-new laptops and desktops; 3 months on Ex-UK/refurbished laptops and desktops. Details in our <a href="${SITE}/terms">terms</a>.`) +
    row("Returns", `Free returns within 7 days of purchase, as set out in our <a href="${SITE}/terms">terms</a>.`) +
    row("Payment", "M-Pesa or card online (Paystack); pay on delivery by M-Pesa or cash within Nairobi; or pay at the shop.") +
    row("Delivery", `Our riders deliver within Nairobi; courier to all 47 counties in 1–2 days; free pickup at the shop. See <a href="${SITE}/delivery">delivery</a>.`) +
    row("Prices and VAT", "Prices are in Kenya shillings (KSh) and exclude VAT. For an eTIMS invoice we add 16% VAT.") +
    row("Online", `<a href="${SITE}">ecbtechkenya.com</a> · <a href="https://www.instagram.com/ecb_technologies/">Instagram</a> · <a href="https://www.tiktok.com/@ecbtechnologies">TikTok</a> · <a href="https://x.com/ecbtechnologies">X</a>`) +
    `</tbody></table>` +
    `<h2>How we help you buy the right device</h2>` +
    `<p>Our guides are written from the stock we sell and the questions customers ask in the shop: <a href="${SITE}/learn/check-used-laptop-before-buying">how to check a used laptop before buying</a>, <a href="${SITE}/learn/check-if-laptop-is-genuine">how to tell if a laptop is genuine</a>, <a href="${SITE}/research/laptop-prices-kenya">laptop prices in Kenya</a> and our <a href="${SITE}/research">research on tech prices in Kenya</a>, built from our own catalogue.</p>` +
    `<h2>Visit or contact us</h2>` +
    `<p>Come to ${ADDRESS} (Monday to Saturday, 9am to 6pm), call or WhatsApp <a href="https://wa.me/254717040531">0717 040 531</a>, or see the <a href="${SITE}/contact">contact page</a>.</p>`,
};
