// Click-depth audit: how many clicks from the homepage each sitemap page is.
//
//   node scripts/live-site/click-depth.mjs [--max 3] [--sitemaps guides,pages,categories]
//
// Breadth-first crawl of internal links from https://www.ecbtechkenya.com/
// (HTML pages only, query strings dropped, max 1,500 pages fetched). Pages in
// the chosen sitemaps that sit deeper than --max clicks, or that the crawl
// never reached (orphans), are listed so they can get hub or related links.
import { execFileSync } from "node:child_process";

const SITE = "https://www.ecbtechkenya.com";
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const MAX = Number(opt("--max", 3));
const MAPS = opt("--sitemaps", "guides,pages,categories").split(",");
const LIMIT = 1500;

const get = (url) => {
  try {
    return execFileSync("curl", ["-sL", "--max-time", "30", "-A", "Mozilla/5.0 (ECB click-depth audit)", url], { encoding: "utf8", maxBuffer: 32 << 20 });
  } catch { return ""; }
};
const norm = (href, base) => {
  try {
    const u = new URL(href, base);
    if (!/(^|\.)ecbtechkenya\.com$/.test(u.hostname)) return null;
    if (/\.(jpg|jpeg|png|webp|gif|svg|css|js|pdf|xml|txt|md|json|ico)$/i.test(u.pathname)) return null;
    if (/^\/(cart|checkout|user|admin|api|cdn-cgi|vendor|compare\/?$|wishlist)/.test(u.pathname)) return null;
    return SITE + (u.pathname.replace(/\/+$/, "") || "/");
  } catch { return null; }
};

const targets = new Set();
for (const m of MAPS) for (const [, loc] of get(`${SITE}/sitemap-${m}.xml`).matchAll(/<loc>([^<]+)<\/loc>/g)) targets.add(norm(loc, SITE));
targets.delete(null);

const depth = new Map([[`${SITE}/`, 0]]);
let frontier = [`${SITE}/`];
let fetched = 0;
for (let d = 0; frontier.length && fetched < LIMIT; d++) {
  const next = [];
  for (const url of frontier) {
    if (fetched >= LIMIT) break;
    // Product pages are leaves for this audit: their links are site-wide.
    if (d > 0 && /\/item\//.test(url)) continue;
    fetched++;
    for (const [, href] of get(url).matchAll(/<a\b[^>]*\bhref="([^"#]+)"/gi)) {
      const u = norm(href.replace(/&amp;/g, "&"), url);
      if (u && !depth.has(u)) { depth.set(u, d + 1); next.push(u); }
    }
  }
  frontier = next;
}

const deep = [], orphan = [];
const hist = {};
for (const t of targets) {
  const d = depth.get(t);
  if (d === undefined) orphan.push(t);
  else { hist[d] = (hist[d] || 0) + 1; if (d > MAX) deep.push([d, t]); }
}
console.log(`${targets.size} sitemap pages (${MAPS.join(", ")}); crawled ${fetched} pages, found ${depth.size} URLs`);
console.log("clicks from homepage:", Object.entries(hist).map(([d, n]) => `${d}: ${n}`).join(", "));
console.log(`\nDeeper than ${MAX} clicks (${deep.length}):`);
for (const [d, t] of deep.sort((a, b) => b[0] - a[0])) console.log(`  ${d}  ${t.replace(SITE, "")}`);
console.log(`\nNot reached by the crawl (${orphan.length}):`);
for (const t of orphan.sort()) console.log(`  ${t.replace(SITE, "")}`);
