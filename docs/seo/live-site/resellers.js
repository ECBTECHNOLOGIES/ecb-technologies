// "Become a Reseller" page (/resellers): explains the affiliate program and
// links into the shop's own account and affiliate dashboard.
const S = "https://www.ecbtechkenya.com";
const btn = (href, text, solid) => `<a href="${href}" style="display:inline-block;margin:6px 10px 6px 0;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none;${solid ? "background:#1a2840;color:#fff" : "border:2px solid #1a2840;color:#1a2840"}">${text}</a>`;
export const RESELLER_FAQ = [
  ["How much do I earn as a reseller?", "KSh 1,000 for every laptop, desktop or phone a customer buys through your link. Two laptops in one order earn KSh 2,000."],
  ["Does it cost anything to join?", "No. Creating an account and getting your reseller link is free."],
  ["Do I need to hold stock or handle delivery?", "No. The customer orders and pays on our website, and we handle the stock, delivery across Kenya and the warranty."],
  ["Where do I find my reseller link?", "Log in, open your account dashboard and go to Affiliate Program. Your personal link is shown there; add it to any product page you share."],
  ["How do I get paid?", "Your sales and earnings appear in your account dashboard. Request a withdrawal from the dashboard, or WhatsApp us on 0717 040 531."],
];
export const RESELLERS = {
  title: "Become a Reseller: Earn KSh 1,000 per Sale",
  docTitle: "Become a Reseller | ECB Technologies Kenya",
  meta: "Earn KSh 1,000 for every laptop, desktop or phone sold through your ECB Technologies reseller link. Free to join, no stock to hold, we deliver across Kenya.",
  crumbs: [],
  faq: RESELLER_FAQ,
  body: `<p><strong>Earn KSh 1,000 for every laptop, desktop or phone sold through your link.</strong> Share ECB Technologies products with your contacts on WhatsApp, TikTok, Instagram or Facebook. When someone buys through your link, you earn. We handle the stock, payment, delivery and warranty.</p>
<p>${btn(`${S}/user/register`, "Create a free reseller account", true)}${btn(`${S}/user/affilate/program`, "Get my reseller link", false)}</p>
<h2>How it works</h2>
<ol>
<li><strong>Create a free account</strong> on our website, or log in if you already have one.</li>
<li><strong>Get your reseller link.</strong> In your account dashboard, open <em>Affiliate Program</em> and copy your personal link.</li>
<li><strong>Share products.</strong> Send customers our product pages with your link: laptops, desktops and phones from HP, Dell, Lenovo, Apple, Samsung and more.</li>
<li><strong>Earn KSh 1,000 per unit.</strong> Your sales and earnings show in your dashboard, and you request a withdrawal from there.</li>
</ol>
<h2>What earns commission</h2>
<table style="width:100%;border-collapse:collapse;margin:12px 0 20px"><thead><tr><th style="text-align:left;padding:8px 10px;background:#1a2840;color:#fff">Product</th><th style="text-align:left;padding:8px 10px;background:#1a2840;color:#fff">You earn</th></tr></thead><tbody>
<tr><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0"><a href="${S}/category/laptops">Laptops</a> (new and ex-UK)</td><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">KSh 1,000 per unit</td></tr>
<tr><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">Desktops and all-in-ones</td><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">KSh 1,000 per unit</td></tr>
<tr><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0"><a href="${S}/category/SmartPhones">Phones</a></td><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">KSh 1,000 per unit</td></tr>
</tbody></table>
<h2>Why resell for ECB Technologies</h2>
<ul>
<li><strong>No stock, no capital:</strong> you only share links. Customers pay us directly.</li>
<li><strong>Delivery across Kenya:</strong> riders in Nairobi and courier to all 47 counties. See <a href="${S}/delivery">delivery</a>.</li>
<li><strong>A real shop your customers can visit:</strong> Iconic Business Plaza, 3rd Floor, Room T12, Moi Avenue, Nairobi CBD.</li>
<li><strong>Hundreds of products with clear prices</strong> and full photos, so your customers can choose online.</li>
</ul>
<h2>Questions</h2>
${RESELLER_FAQ.map(([q, a]) => `<p><strong>${q}</strong></p>\n<p>${a}</p>`).join("\n")}
<p>Questions before you join? WhatsApp us on <a href="https://wa.me/254717040531">0717 040 531</a>.</p>
<p style="font-size:14px;color:#555">Existing agent with a vendor account? <a href="${S}/user/vendor-login">Agent login</a>.</p>`,
};
