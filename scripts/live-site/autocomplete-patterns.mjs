// Keyword-pattern mining from Google autocomplete (Kenya), checked against the
// live guide pages.
//
//   node scripts/live-site/autocomplete-patterns.mjs [--az] [--out file.csv]
//
// Each seed is a pattern head ("laptops under", "best phone for", ...). The
// script collects Google's autocomplete suggestions for it (gl=ke), and with
// --az also for "<seed> a" … "<seed> z". Every suggestion is matched against
// the titles, H1s and main keywords in /guides/pages.json: a suggestion whose
// meaningful words are all in one page counts as covered. Uncovered
// suggestions are candidate pages: check them by hand (stock data must
// support a page before it is added to pseo.js; nothing is generated here).
// Autocomplete shows that people type a phrase, not how often: no volumes.
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const SITE = "https://www.ecbtechkenya.com";
const args = process.argv.slice(2);
const AZ = args.includes("--az");
const OUT = args.includes("--out") ? args[args.indexOf("--out") + 1] : null;

const SEEDS = [
  "laptops under", "laptop price in kenya", "best laptop for", "best laptops in kenya",
  "thinkpad", "hp elitebook", "dell latitude", "macbook price in kenya", "gaming laptop kenya",
  "core i5 laptop", "core i7 laptop", "refurbished laptops kenya", "ex uk laptops",
  "phones under", "best phone for", "samsung galaxy price in kenya", "iphone price in kenya",
  "google pixel kenya", "laptop shop nairobi", "laptops in nairobi cbd",
];
const STOP = new Set("in the a an for of and to with on at is are best price prices kenya ke nairobi 2025 2026 cost new".split(" "));
const words = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w && !STOP.has(w))
  .map((w) => w.replace(/^(\d+)(k|000)$/, "$1k").replace(/s$/, ""));

const curl = (url) => execFileSync("curl", ["-s", "--max-time", "20", url], { encoding: "utf8", maxBuffer: 64 << 20 });
const suggest = (q) => {
  try { return JSON.parse(curl(`https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=ke&q=${encodeURIComponent(q)}`))[1] || []; }
  catch { return []; }
};

// Page vocabulary: one word set per guide page (title + H1 + main keyword + URL).
const guides = JSON.parse(curl(`${SITE}/guides/pages.json`)).pages;
const pages = guides.map((p) => {
  const text = [p.seo?.title, p.seo?.h1, p.seo?.primary_keyword, ...(p.seo?.secondary_keywords || []), p.url.replace(SITE, "")].filter(Boolean).join(" ")
    .replace(/(\d+),000/g, "$1k");
  return { url: p.url.replace(SITE, ""), w: new Set(words(text)) };
});

const seen = new Map();
for (const seed of SEEDS) {
  const qs = [seed, ...(AZ ? "abcdefghijklmnopqrstuvwxyz".split("").map((c) => `${seed} ${c}`) : [])];
  for (const q of qs) {
    for (const s of suggest(q)) if (!seen.has(s)) seen.set(s, seed);
    execFileSync("sleep", ["0.3"]);
  }
}

const rows = [];
for (const [s, seed] of seen) {
  const w = words(s).filter((x) => !/^(jumia|kilimall|amazon|olx|jiji|price|used)$/.test(x));
  let best = null, bestHit = -1;
  for (const p of pages) {
    const hit = w.filter((x) => p.w.has(x)).length;
    if (hit > bestHit) { best = p; bestHit = hit; }
  }
  rows.push({ seed, suggestion: s, covered: w.length > 0 && bestHit === w.length, closest: best?.url || "", missing: w.filter((x) => !best?.w.has(x)).join(" ") });
}

const gaps = rows.filter((r) => !r.covered);
console.log(`${seen.size} autocomplete suggestions from ${SEEDS.length} patterns; ${rows.length - gaps.length} covered by a guide page, ${gaps.length} not.`);
const bySeed = {};
for (const r of gaps) (bySeed[r.seed] ||= []).push(r);
for (const [seed, list] of Object.entries(bySeed)) {
  console.log(`\n${seed}:`);
  for (const r of list) console.log(`  ${r.suggestion.padEnd(48)} missing: ${r.missing.padEnd(18)} closest: ${r.closest}`);
}
if (OUT) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  fs.writeFileSync(OUT, ["seed,suggestion,covered,closest_page,missing_words", ...rows.map((r) => [r.seed, r.suggestion, r.covered, r.closest, r.missing].map(esc).join(","))].join("\n") + "\n");
  console.log(`\nWrote ${OUT}`);
}
