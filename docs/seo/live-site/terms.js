// Terms and conditions (text supplied by ECB Technologies, 30 Nov 2026).
// Served at /terms through the same page shell as the other static pages.

const S = (t) => `<h2>${t}</h2>`;
const L = (items) => `<ol type="a">${items.map((i) => `<li>${i}</li>`).join("")}</ol>`;

export const TERMS_UPDATED = "2026-11-30T09:00:00+03:00";

export const TERMS = {
  title: "Terms and Conditions",
  meta: "Terms and conditions of sale at ECB Technologies, Nairobi: prices and payment, delivery, warranty (1 year new, 3 months ex-UK/refurbished), returns and liability.",
  crumbs: [],
  body: [
    `<p>These terms apply to every purchase from ECB Technologies, Techmart Iconic Business Plaza, 3rd Floor, Room T12, Moi Avenue, Nairobi CBD (<a href="https://www.ecbtechkenya.com">www.ecbtechkenya.com</a>). Last updated 30 November 2026.</p>`,
    S("1. Definitions"),
    `<ul>
<li><strong>"Buyer"</strong> means the company or individual purchasing the Goods from the Seller.</li>
<li><strong>"Goods"</strong> means the products or services provided by the Seller to the Buyer as described in the Sales Agreement.</li>
<li><strong>"Sales Agreement"</strong> means the written agreement between the Seller and the Buyer detailing the Goods to be provided, the price, and other related terms.</li>
<li><strong>"Orders"</strong> means requests for Goods and services by the Buyer to the Seller.</li>
<li><strong>"Seller"</strong> means the company or individual selling the Goods to the Buyer.</li>
</ul>`,
    S("2. Agreement"),
    L([`These Terms and Conditions of Sale ("Terms") apply to all sales of Goods by the Seller to the Buyer and shall prevail over any conflicting terms proposed by the Buyer, unless expressly agreed in writing by the Seller.`]),
    S("3. Price and payment"),
    L([
      "The price of the Goods shall be as stated in the Sales Agreement.",
      "Payment shall be made by the Buyer immediately upon receipt unless otherwise agreed in writing.",
      "The Seller shall have the right to refuse or cancel any order, whether or not the order has been confirmed or payment made by the Buyer. If the Seller is unable to provide the Goods or services, the Seller will inform the Buyer as soon as possible. A full refund will be given where the Buyer has already paid for the products.",
    ]),
    S("4. Delivery"),
    L([
      "Delivery dates are estimates and are not guaranteed. The Seller will make reasonable efforts to meet the specified delivery date (i.e. within 24 hours of order confirmation).",
      "Risk in the Goods shall pass to the Buyer upon delivery.",
    ]),
    S("5. Warranty policy"),
    L([
      "Warranty commences from the date of the invoice, unless specified otherwise.",
      "The warranty period is strictly 1 year for brand new laptops/desktops and 3 months for ex-UK/refurbished laptops/desktops. The warranty does not include failures or problems caused by power fluctuations or power surges.",
      "After a period of 7 days, the warranty on ex-UK/refurbished laptops/desktops covers only the motherboard and not other parts (e.g. keyboard, battery, hard disks, speakers).",
      "The battery warranty on ex-UK/refurbished laptops is limited to 7 days from the date of purchase. On average, batteries in refurbished laptops last between 1 and 3 hours or more on a full charge, depending on the laptop type and usage.",
      "The warranty is void if the seal/sticker is tampered with or if there is physical damage.",
      "Proof of purchase must be produced for all warranty claims.",
      "We strongly advise keeping the packaging and original receipt safe until the warranty period expires.",
      "If the product is defective and/or requires repair, it is the Buyer's responsibility to deliver the product, at their own cost, to our shop.",
    ]),
    S("6. Liability"),
    L([
      "The Seller's total liability for any loss or damage arising out of or in connection with the sale of Goods shall be limited to the price of the Goods.",
      "The Buyer shall be responsible for any mechanical damage to the Goods upon delivery.",
    ]),
    S("7. Data protection"),
    L([`Any personal information collected in relation to the agreement will be held and used in accordance with our <a href="https://www.ecbtechkenya.com/privacy">Privacy Policy</a>, which is available on our site (<a href="https://www.ecbtechkenya.com">www.ecbtechkenya.com</a>).`]),
    S("8. Return policy"),
    L([
      "If the Buyer is not completely satisfied with the Goods for any reason, the Buyer shall return the Goods within 24 hours in exchange for other Goods of the same price, after the device has been checked for technical issues.",
      "The Seller shall offer free returns within 7 days of purchase.",
    ]),
    S("9. Applicable law and jurisdiction"),
    L(["These Terms and Conditions shall be interpreted and governed by the laws in force in Kenya. Each party hereby agrees to submit to the jurisdiction of the Kenyan courts and to waive any objections based upon venue."]),
    `<p>Questions about these terms: WhatsApp or call <a href="https://wa.me/254717040531">0717 040 531</a>, or visit the shop on Moi Avenue, Nairobi CBD.</p>`,
  ].join("\n"),
};
