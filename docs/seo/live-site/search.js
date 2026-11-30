// Site search that finds models the way people type them.
//
// The shop's own search matches the whole query as one phrase inside the
// product name, so "hp 840 g3", "dell 5300", "elitebook i5" or "hp laptop"
// found nothing although those laptops are in stock. Here every word has to
// appear somewhere in the product's name or address (in any order), "840g3"
// is read as "840 g3", "16 gb" as "16gb", and "laptop"/"phone" mean the
// category rather than a word in the name.

import { CATEGORY_OF, CATEGORIES } from "./catalog-map.js";

const STOP = new Set(["the", "a", "an", "for", "in", "of", "and", "with", "price", "prices", "kenya", "nairobi", "buy", "cheap", "best", "new", "ksh", "kes", "sale", "shop"]);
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

export function parseQuery(q) {
  const words = normalize(q).trim().split(" ").filter(Boolean);
  let category = null;
  const terms = [];
  for (const w of words) {
    if (CATEGORY_WORDS[w]) { category = CATEGORY_WORDS[w]; continue; }
    if (STOP.has(w) || w.length > 40) continue;
    terms.push(w);
  }
  return { category, terms: terms.slice(0, 8) };
}

function categoryOf(slug) {
  const c = CATEGORY_OF[slug];
  return c === undefined || !CATEGORIES[c] ? null : CATEGORIES[c][0];
}

// Products whose name or address holds every word (number words must match a
// whole word: "840" doesn't match "8400"). Best matches first: more words in
// the visible name, then the query as one phrase, then the shop's own order.
export function searchProducts(list, q, onlyCategory) {
  const { category, terms } = parseQuery(q);
  const cat = onlyCategory || category;
  if (!terms.length && !cat) return [];
  const phrase = normalize(q);
  const out = [];
  list.forEach((p, i) => {
    if (cat && categoryOf(p.slug) !== cat) return;
    const name = normalize(p.name);
    const hay = `${name}${normalize(p.slug.replace(/-[a-z0-9]{9,10}$/, ""))}`;
    let inName = 0;
    for (const t of terms) {
      const forms = SAME[t] || [t];
      const hit = (h) => forms.some((f) => h.includes(` ${f} `) || (!/^\d+$/.test(f) && f.length >= 3 && h.includes(` ${f}`)));
      if (!hit(hay)) return;
      if (hit(name)) inName++;
    }
    out.push({ p, score: inName * 10 + (phrase.trim() && name.includes(phrase.trim()) ? 5 : 0), i });
  });
  out.sort((a, b) => b.score - a.score || a.i - b.i);
  return out.map((x) => x.p);
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const thumb = (src, w) => {
  const m = String(src || "").match(/^https:\/\/www\.ecbtechkenya\.com(\/assets\/images\/[^"]+)$/);
  return m ? `/cdn-cgi/image/width=${w},quality=80,format=auto${m[1]}` : src;
};

// Cards in the shop's own markup (ecb-fp-*), so they look like the rest of
// the category page.
export function resultCards(items) {
  return items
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

export const SEARCH_LIMIT = 60;
