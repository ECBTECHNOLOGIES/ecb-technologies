// "Become a Reseller" page (/resellers): explains the affiliate program and
// links into the shop's own account and affiliate dashboard.
const S = "https://www.ecbtechkenya.com";
const btn = (href, text, solid) => `<a href="${href}" style="display:inline-block;margin:6px 10px 6px 0;padding:12px 22px;border-radius:8px;font-weight:600;text-decoration:none;${solid ? "background:#1a2840;color:#fff" : "border:2px solid #1a2840;color:#1a2840"}">${text}</a>`;
export const RESELLER_FAQ = [
  ["How much do I earn as a reseller?", "KSh 1,000 for every laptop, desktop or phone, and KSh 200 for every accessory priced over KSh 1,000, that a customer buys through your link. Two laptops in one order earn KSh 2,000."],
  ["Does it cost anything to join?", "No. Creating an account and getting your reseller link is free."],
  ["Do I need to hold stock or handle delivery?", "No. The customer orders and pays on our website, and we handle the stock, delivery across Kenya and the warranty."],
  ["Where do I find my reseller link?", "Log in, open your account dashboard and go to Affiliate Program. Your personal link is shown there; add it to any product page you share."],
  ["How do I get paid?", "Add your M-Pesa number, till or paybill in your dashboard. We send your earnings to your M-Pesa every Friday. No withdrawal request needed."],
];
export const RESELLERS = {
  title: "Become a Reseller: Earn KSh 1,000 per Sale",
  docTitle: "Become a Reseller | ECB Technologies Kenya",
  meta: "Earn KSh 1,000 for every laptop, desktop or phone sold through your ECB Technologies reseller link. Free to join, no stock to hold, we deliver across Kenya.",
  crumbs: [],
  faq: RESELLER_FAQ,
  body: `<p><strong>Follow these steps to start selling products and earning KSh 1,000 per sale.</strong></p>
<p>${btn(`${S}/user/register`, "Create a free account", true)}${btn(`${S}/user/affilate/program`, "Get my reseller link", false)}</p>
<h2>ECB Technologies Reseller Guide</h2>
<h3>1. Create an Account</h3>
<p>Visit the ECB Technologies website and click <strong>Sign In / Register</strong>. <a href="${S}/user/register">Create your free account</a>.</p>
<h3>2. Log In</h3>
<p><a href="${S}/user/login">Sign in to your account</a> to access your reseller dashboard.</p>
<h3>3. Get Your Reseller Link</h3>
<p>From your dashboard, click <strong>Affiliate Program</strong>. Copy your unique referral link.</p>
<h3>4. Choose Products</h3>
<p>Visit the product catalogue and select <a href="${S}/category/laptops">laptops</a>, desktops or <a href="${S}/category/SmartPhones">phones</a> you would like to promote.</p>
<h3>5. Share With Potential Customers</h3>
<p>Share your referral link through WhatsApp, Facebook, Instagram, TikTok or directly with people looking to buy electronics.</p>
<h3>6. Earn KSh 1,000</h3>
<p>When someone purchases a qualifying product through your link, you earn KSh 1,000 per laptop, desktop or phone, and KSh 200 per accessory priced over KSh 1,000.</p>
<h3>7. Get Paid Every Friday</h3>
<p>Add your M-Pesa number, till or paybill in your dashboard. We send your earnings to your M-Pesa every Friday.</p>
<h2>Your Commission</h2>
<table style="width:100%;border-collapse:collapse;margin:12px 0 20px"><thead><tr><th style="text-align:left;padding:8px 10px;background:#1a2840;color:#fff">Product</th><th style="text-align:left;padding:8px 10px;background:#1a2840;color:#fff">Earnings per sale</th></tr></thead><tbody>
<tr><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0"><a href="${S}/category/laptops">Laptops</a></td><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">KSh 1,000</td></tr>
<tr><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">Desktops</td><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">KSh 1,000</td></tr>
<tr><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0"><a href="${S}/category/SmartPhones">Smartphones</a></td><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">KSh 1,000</td></tr>
<tr><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0"><a href="${S}/category/Computing-Accessories">Accessories</a> priced over KSh 1,000</td><td style="padding:8px 10px;border-bottom:1px solid #e3e8f0">KSh 200</td></tr>
</tbody></table>
<h2>Important Information</h2>
<ul>
<li>Registration is completely free.</li>
<li>You do not need to purchase or keep stock.</li>
<li>ECB Technologies handles payments, delivery and warranties.</li>
<li>You earn commissions on qualifying sales made through your referral link.</li>
</ul>
<h2>Questions</h2>
${RESELLER_FAQ.map(([q, a]) => `<p><strong>${q}</strong></p>\n<p>${a}</p>`).join("\n")}
<p>Questions before you join? WhatsApp us on <a href="https://wa.me/254717040531">0717 040 531</a>.</p>
<p style="font-size:14px;color:#555">Existing agent with a vendor account? <a href="${S}/user/vendor-login">Agent login</a>.</p>`,
};
