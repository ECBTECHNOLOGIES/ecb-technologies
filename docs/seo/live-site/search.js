// Site search that finds models the way people type them.
//
// The shop's own search matches the whole query as one phrase inside the
// product name, so "hp 840 g3", "dell 5300", "elitebook i5" or "hp laptop"
// found nothing although those laptops are in stock. Here every word has to
// appear somewhere in the product's name or address (in any order), "840g3"
// is read as "840 g3", "16 gb" as "16gb", and "laptop"/"phone" mean the
// category rather than a word in the name.

import { CATEGORY_OF, CATEGORIES } from "./catalog-map.js";

const STOP = new Set(["the", "a", "an", "for", "in", "of", "and", "with", "price", "prices", "kenya", "nairobi", "buy", "cheap", "best", "new", "ksh", "kes", "sale", "shop", "model", "models", "series", "specs", "spec", "review", "reviews", "deal", "deals", "offer", "offers", "original", "genuine", "latest", "available", "stock", "brand"]);
const CATEGORY_WORDS = {
  laptop: "laptops", laptops: "laptops", notebook: "laptops", notebooks: "laptops",
  phone: "smartphones", phones: "smartphones", smartphone: "smartphones", smartphones: "smartphones", mobile: "smartphones",
  printer: "printers", printers: "printers",
};
// Words people use that the listings spell differently.
const SAME = { macbook: ["macbook", "mac"], iphone: ["iphone"], samsung: ["samsung", "galaxy"], galaxy: ["galaxy", "samsung"], thinkpad: ["thinkpad"], touch: ["touch", "touchscreen"], touchscreen: ["touchscreen", "touch"], ssd: ["ssd", "nvme"] };

function normalize(s) {
  return ` ${String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    // 840g3 -> 840 g3, g3i5 -> g3 i5; 16 gb -> 16gb; core i5 stays "core i5".
    .replace(/(\d)(g\d)/g, "$1 $2")
    .replace(/\b(g\d+)(i\d)\b/g, "$1 $2")
    .replace(/\b(\d+)\s+(gb|tb)\b/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim()} `;
}

// Edit distance of at most 1 (one letter changed, added or removed).
function within1(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

// Words people split or join differently from the listings.
const JOIN = [["think pad", "thinkpad"], ["elite book", "elitebook"], ["pro book", "probook"], ["z book", "zbook"], ["mac book", "macbook"], ["i phone", "iphone"], ["ipad pro", "ipad pro"], ["play station", "playstation"], ["x 360", "x360"], ["2 in 1", "2in1"]];

export function parseQuery(q) {
  let norm = normalize(q);
  // "under 30k", "below 30000", "less than ksh 45 000": a price limit.
  let max = 0;
  norm = norm.replace(/ (?:under|below|less than|max|upto|up to) (?:ksh |kes )?(\d+)(k| 000)? /, (m, a, k) => {
    max = Number(a) * (k || Number(a) < 1000 ? 1000 : 1);
    return " ";
  });
  for (const [a, b] of JOIN) norm = norm.replace(` ${a} `, ` ${b} `);
  const words = norm.trim().split(" ").filter(Boolean);
  let category = null;
  const terms = [];
  for (const w of words) {
    if (CATEGORY_WORDS[w]) { category = CATEGORY_WORDS[w]; continue; }
    if (STOP.has(w) || w.length > 40) continue;
    terms.push(w);
  }
  return { category, terms: terms.slice(0, 8), max };
}

function categoryOf(slug) {
  const c = CATEGORY_OF[slug];
  return c === undefined || !CATEGORIES[c] ? null : CATEGORIES[c][0];
}

// Products whose name or address holds every word (number words must match a
// whole word: "840" doesn't match "8400"). Best matches first: more words in
// the visible name, then the query as one phrase, then the shop's own order.
export function searchProducts(list, q, onlyCategory) {
  const { category, terms, max } = parseQuery(q);
  const cat = onlyCategory || category;
  if (!terms.length && !cat && !max) return [];
  const phrase = normalize(q);
  const out = [];
  list.forEach((p, i) => {
    if (cat && categoryOf(p.slug) !== cat) return;
    if (max && !(p.price > 0 && p.price <= max)) return;
    const name = normalize(p.name);
    const hay = `${name}${normalize(p.slug.replace(/-[a-z0-9]{9,10}$/, ""))}`;
    let inName = 0;
    let fuzzy = 0;
    const words = hay.trim().split(" ");
    for (const t of terms) {
      const forms = SAME[t] || [t];
      const hit = (h) => forms.some((f) => h.includes(` ${f} `) || (!/^\d+$/.test(f) && f.length >= 3 && h.includes(` ${f}`)));
      if (hit(hay)) {
        if (hit(name)) inName++;
        continue;
      }
      // Typos: one letter wrong, missing or extra in a word of 5+ letters
      // ("thinkpd", "elitbook", "iphnoe" is too far and stays unmatched).
      if (t.length >= 5 && !/\d/.test(t) && words.some((w) => Math.abs(w.length - t.length) <= 1 && within1(w, t))) { fuzzy++; continue; }
      return;
    }
    out.push({ p, score: inName * 10 + (phrase.trim() && name.includes(phrase.trim()) ? 5 : 0) - fuzzy * 3, i });
  });
  // With a price limit, the best laptops for the money come first (highest price within budget).
  out.sort(max ? (a, b) => b.score - a.score || b.p.price - a.p.price : (a, b) => b.score - a.score || a.i - b.i);
  return out.map((x) => x.p);
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const thumb = (src, w) => {
  const m = String(src || "").match(/^https:\/\/www\.ecbtechkenya\.com(\/assets\/images\/[^"]+)$/);
  return m ? `/cdn-cgi/image/width=${w},quality=80,format=auto${m[1]}` : src;
};

// Cards in the shop's own markup (ecb-fp-*), so they look like the rest of
// the category page.
const unent = (s) => String(s).replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, "&");
export function resultCards(items) {
  return items
    .map((p) => ({ ...p, name: unent(p.name) }))
    .map((p) => {
      const href = `https://www.ecbtechkenya.com/item/${p.slug}`;
      const img = p.img
        ? `<a href="${href}"><img src="${thumb(p.img, 285)}" srcset="${thumb(p.img, 160)} 160w, ${thumb(p.img, 285)} 285w" sizes="(max-width:767px) 64vw, 160px" alt="${esc(p.name)}" loading="lazy" data-o="${esc(p.img)}" onerror="this.onerror=null;this.removeAttribute('srcset');this.src=this.dataset.o"></a>`
        : "";
      const cart = p.id
        ? `<a href="javascript:;" data-href="https://www.ecbtechkenya.com/addcart/${p.id}" data-cross-href="https://www.ecbtechkenya.com/item/show/cross/products/${p.id}" class="ecb-fp-cart-btn add_cart_click">Add to Cart</a>`
        : `<a href="${href}" class="ecb-fp-cart-btn">View</a>`;
      return `<div class="ecb-fp-item"><div class="ecb-fp-card"><div class="ecb-fp-img-wrap">${img}</div><div class="ecb-fp-body"><a href="${href}" class="ecb-fp-name">${esc(p.name)}</a><div><span class="ecb-fp-price">KSH${Number(p.price || 0).toLocaleString("en-US")}</span></div></div><div class="ecb-fp-footer">${cart}</div></div></div>`;
    })
    .join("");
}

export const SEARCH_PER_PAGE = 24;

// Guides and help pages whose title holds every word (or that answer the
// question: delivery, warranty, returns, payment, location).
const INFO_WORDS = [
  [/deliver|shipping|courier|rider|county|counties|pickup|pick up/, "/delivery", "Delivery across Kenya"],
  [/warrant|return|refund|exchange|terms|condition/, "/terms", "Terms and conditions (warranty and returns)"],
  [/pay|mpesa|m pesa|paystack|card|vat|etims|invoice/, "/faq", "Ordering and payment questions"],
  [/where|location|address|shop|visit|contact|call|whatsapp|hours|open/, "/contact", "Contact and directions (Moi Avenue, Nairobi CBD)"],
];
export function searchInfo(q, guides) {
  const norm = normalize(q);
  const { terms } = parseQuery(q);
  const out = [];
  for (const [re, path, title] of INFO_WORDS) if (re.test(norm)) out.push({ href: path, title });
  if (terms.length) {
    for (const g of guides || []) {
      const t = normalize(g.title);
      if (terms.every((w) => t.includes(` ${w} `) || (w.length >= 3 && !/^\d+$/.test(w) && t.includes(` ${w}`)))) out.push({ href: g.url, title: g.title });
      if (out.length >= 8) break;
    }
  }
  return out.slice(0, 8);
}

export function infoBox(items, q) {
  if (!items.length) return "";
  return `<div class="ecb-search-info" style="grid-column:1/-1;background:#f3f7fd;border:1.5px solid #dbe6f5;border-radius:10px;padding:12px 16px;margin:0 0 16px"><strong style="display:block;margin-bottom:6px;color:#0c1a2e">Guides and information for "${esc(q)}"</strong><ul style="margin:0;padding-left:18px">${items.map((i) => `<li style="margin:2px 0"><a href="${esc(i.href)}" style="color:#1565d8">${esc(i.title)}</a></li>`).join("")}</ul></div>`;
}

export function pagerHtml(url, page, pages) {
  if (pages <= 1) return "";
  const href = (n) => {
    const u = new URL(url.toString());
    if (n > 1) u.searchParams.set("page", String(n)); else u.searchParams.delete("page");
    return esc(u.pathname + u.search);
  };
  const a = (n, t, cur) => `<a href="${href(n)}" style="display:inline-block;min-width:38px;padding:8px 10px;margin:3px;border-radius:8px;text-align:center;text-decoration:none;border:1.5px solid ${cur ? "#1565d8" : "#dbe6f5"};background:${cur ? "#1565d8" : "#fff"};color:${cur ? "#fff" : "#0c1a2e"};font-weight:600"${cur ? ' aria-current="page"' : ""}>${t}</a>`;
  const list = [];
  if (page > 1) list.push(a(page - 1, "‹"));
  for (let n = 1; n <= pages; n++) if (n === 1 || n === pages || Math.abs(n - page) <= 2) list.push(a(n, String(n), n === page)); else if (list[list.length - 1] !== "…") list.push("…");
  if (page < pages) list.push(a(page + 1, "›"));
  return `<nav aria-label="Search result pages" style="text-align:center;margin:8px 0 28px">${list.join("")}</nav>`;
}
