// Cloudflare Worker "ecb-speed" for www.ecbtechkenya.com (the GeniusCart shop).
//
// Makes shop pages load faster without touching the shop's code.
//
// A. Page cache. A visitor without a shop session (first visit, Google,
//    GTmetrix) gets a ready-made copy of the page from Cloudflare instead of
//    waiting ~0.7 s for the shop to build it. Copies are refreshed in the
//    background when older than 5 minutes. Anyone with a shop session (items
//    in cart, logged in, agents, riders) always gets the live page. A cached
//    page fetches a fresh form token on first interaction, so forms keep
//    working.
// B. One stylesheet. The theme's 13 stylesheets (one of them a broken link)
//    are merged in their original order into one file, cached for a year.
//    Built ahead of time by scripts/live-site/build-css.py.
// C. Smaller images. Product, category and banner images are resized to the
//    size they're shown at and sent as AVIF/WebP (Cloudflare Images). If
//    that ever fails, the browser falls back to the original image.
// D. Page shows straight away (the theme's "hide until every script loads"
//    rule is removed), images below the fold load lazily, the page-header
//    banner is preloaded, and carousels keep their height while they start.
// B2. On home, category and product pages only the styles those pages use
//    (about 100 KB instead of 1.2 MB, per page type, built by
//    scripts/live-site/used-css.js) are
//    put in the page; the full stylesheet loads on first interaction or once
//    the page is idle. If the theme's styles change, the full stylesheet is
//    used until used-css.js is run again.
// E. Small fixes: duplicate <title> removed, a meta description added where
//    missing, a missing jQuery plugin stubbed, brand logos and hero pictures
//    that don't exist on the server are left out (brand names show as text).
//
// F. Each product, category and info page gets its own <title> (products:
//    "<name> Price in Kenya | ECB Technologies"), categories and info pages
//    get a meta description, search/sort/filter pages get noindex, and the
//    product price intro shows above the spec table.
//
// G. SEO and conversion (seo.js): one www canonical per page (the bare
//    domain redirects to www), structured data, social cards, one H1 per page,
//    answer-first intros, category breadcrumbs, WhatsApp ordering, /llms.txt,
//    and 301s from old product addresses (catalog-map.js).
//
// Admin, agent, rider, user, cart and checkout pages pass through unchanged
// (apart from a noindex header).

import { USED_FOR, USED_CSS } from "./used-css.js";
import { BUNDLE_HASH, BUNDLE_CSS, THEME_VERSION } from "./bundle-css.js";
import { REDIRECTS, CATEGORIES, CATEGORY_OF, slugBase } from "./catalog-map.js";
import { DUPE_REDIRECTS } from "./dupes.js";
import { SLUG_RENAMES } from "./slug-renames.js";
import { conditionOf } from "./conditions.js";
import { LEGACY_PRODUCTS } from "./legacy-products.js";
import { API_CATALOG, OPENAPI, API_DOCS_HTML, AUTH_MD } from "./agent-api.js";
const RENAMED_TO = new Set(Object.values(SLUG_RENAMES));
import { SKIN_CSS, SKIN_FONTS } from "./skin.js";
import {
  isContentPath, wantsMarkdown, mdPathFor, renderPath, markdownPage, notFoundMd, productCards, htmlToMd,
  llmsTxt as llmsSpec, llmsFullTxt, aiTxt, INFO_PAGES, CORE_PAGES, LISTED_CATEGORIES,
} from "./markdown.js";
import {
  STUDIES, studyHtml, studyJsonLd, studyMarkdown, hubHtml, hubMarkdown, citeSection, RESEARCH_CSS, median as medianOf,
  lowerName,
} from "./research.js";
import { STATIC_PAGES } from "./static-pages.js";
import { TERMS, TERMS_UPDATED } from "./terms.js";
STATIC_PAGES["/terms"] = TERMS;
import { ABOUT } from "./about.js";
STATIC_PAGES["/about"] = ABOUT;
import { RESELLERS } from "./resellers.js";
STATIC_PAGES["/resellers"] = RESELLERS;
import { CATEGORY_SEO } from "./keyword-map.js";
import { specsOf, specLine, shortName, brandsComparison } from "./pseo.js";
import { POSTERS, postersHtml } from "./posters.js";
import { PLACEHOLDER_IDS } from "./placeholders.js";
import { searchProducts, resultCards, searchInfo, infoBox, pagerHtml, SEARCH_PER_PAGE } from "./search.js";
import { FAVICONS } from "./favicons.js";
import { GALLERY_CSS, GALLERY_JS } from "./gallery.js";
import { HP_IMAGE_ALTS } from "./hp-image-alts.js";
import { searchIndex, PREDICTIVE_JS, PREDICTIVE_CSS } from "./predictive.js";
import { groupOf as guideGroupOf, modelKey as pModelKey, modelName as pModelName, SERIES_FACTS as P_SERIES } from "./pseo.js";
import { brandOf as rBrandOf } from "./research.js";
import { buildPages, publicJson, pageHtml as guideHtml, pageMarkdown as guideMarkdown, hubHtml as guidesHubHtml, hubMarkdown as guidesHubMarkdown, PSEO_CSS, GUIDE_PATH } from "./pseo.js";

// Monochrome skin (skin.js) on/off, from the Worker's SKIN variable.
let SKIN = false;
let ENV = null; // set per request (KV for the catalogue's last-change date)
// Short fingerprint of the skin, part of the page-cache key, so editing the
// skin refreshes cached pages.
const SKIN_ID = (() => {
  let h = 0;
  for (let i = 0; i < SKIN_CSS.length; i++) h = (h * 31 + SKIN_CSS.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
})();
import { OG_PNG_BASE64 } from "./og-image.js";
import {
  SITE, SHARE_IMAGE, NAV_FIXES, SEO_CSS, extractSeo, jsonLdTag, escapeHtml, homeIntro, categoryIntro,
  waOrderButton, waFloat, llmsTxt, parseKsh, decode, SOCIALS, X_HANDLE, productQaHtml, setLiveDupes, socialLinks, nothingFooter,
} from "./seo.js";

const VERSION = "205";

// IndexNow (Bing, Yandex, Seznam, Naver): public ownership key, served at
// /<key>.txt. Submissions are triggered with the INDEXNOW_TOKEN secret.
const INDEXNOW_KEY = "a6a895d27584eebb2a87a7a9125acdb9";
const SKIP = /^\/(admin|agent|rider|user|vendor|cart|carts|checkout|assets|login|register|logout|addcart|addnumcart|addtonumcart|addbyone|reducebyone|removecart|wishlist|compare|currency|language|subscriber)(\/|$)/i;
const FRESH_SECONDS = 300;
const KV_FRESH_SECONDS = { "/": 600 }; // pages also kept in the global store
const KV_CATEGORY_SECONDS = 7200; // /category/<name> pages
const EAGER_IMAGES = 6;
const IMG = "/cdn-cgi/image/";

const CSS_ORDER = [
  "bootstrap.min.css", "all.css", "slick.css", "nice-select.css", "jquery-ui.css", "animate.css",
  "toastr.min.css", "datatables.min.css", "style.css", "custom.css", "ecb-theme.css", "font.php",
];

// The fonts style.css imported (moved to the page so they load in parallel).
const GOOGLE_FONTS =
  "https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&amp;family=Saira:ital,wght@0,100..900;1,100..900&amp;display=swap";

const HOME_DESCRIPTION =
  "Laptops, phones and accessories at Iconic Business Plaza, Moi Avenue, Nairobi CBD. Pay by M-Pesa or card. Store pickup or delivery across Kenya.";

const RESERVE_CSS =
  ".ecb-cats-grid:not(.slick-initialized),.ecb-promos-grid:not(.slick-initialized)," +
  ".ecb-bestsell-slider:not(.slick-initialized),.ecb-uniq-slider:not(.slick-initialized){overflow:hidden;visibility:hidden}" +
  "@media (max-width:767px){" +
  ".ecb-cats-grid:not(.slick-initialized){height:77px}" +
  ".ecb-promos-grid:not(.slick-initialized){height:176px}" +
  ".ecb-bestsell-slider:not(.slick-initialized){height:231px}" +
  ".ecb-uniq-slider:not(.slick-initialized){height:295px}}" +
  "@media (min-width:768px){" +
  ".ecb-cats-grid:not(.slick-initialized),.ecb-promos-grid:not(.slick-initialized){visibility:visible}" +
  ".ecb-bestsell-slider:not(.slick-initialized){height:384px}" +
  ".ecb-uniq-slider:not(.slick-initialized){height:316px}}";

const INTRO_CSS =
  // Headings whose tag changed keep the theme's sizes (see rewriteText).
  "div.breadcrumb-title{font-size:48px;font-weight:700;line-height:120%}@media (max-width:1199.97px){div.breadcrumb-title{font-size:32px}}" +
  ".ecb-pd-desc-header h2{margin:0;font-size:16px;font-weight:700;color:#fff;letter-spacing:.2px;line-height:130%}@media (max-width:575px){.ecb-pd-desc-header h2{font-size:14px}}" +
  ".modal-header h3.title{font-size:32px;font-weight:600;line-height:130%}@media (max-width:1199.97px){.modal-header h3.title{font-size:24px}}" +
  // "Buying in Nairobi" Q&A on product pages (only the skin styled it).
  ".ecb-pd-local-qa{padding-top:32px;padding-bottom:8px;max-width:860px}.ecb-pd-local-qa h2{font-size:22px;font-weight:700;line-height:1.3;margin:0 0 12px;color:#1a2840}.ecb-pd-local-qa h3{font-size:16px;font-weight:600;line-height:1.4;margin:16px 0 4px;color:#1a2840}.ecb-pd-local-qa p{font-size:14.5px;line-height:1.6;color:#4a5568;margin:0 0 8px}" +
  "h2.ecb-cat-widget-title{line-height:130%;letter-spacing:.3px;text-transform:uppercase}" +
  ".ecb-pd-similar{padding-top:8px;padding-bottom:8px;max-width:860px}.ecb-pd-similar h2{font-size:22px;font-weight:700;line-height:1.3;margin:16px 0 10px;color:#1a2840}.ecb-pd-similar ul{list-style:none;padding:0;margin:0 0 8px}.ecb-pd-similar li{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #e8edf5;font-size:14.5px;line-height:1.4}.ecb-pd-similar li span{white-space:nowrap;font-weight:600;color:#1a2840}.ecb-pd-similar p{font-size:14.5px;margin:8px 0}" +
  ".ecb-pd-intro{padding:18px 22px 6px}.ecb-pd-intro h2{font-size:17px;font-weight:600;margin:0 0 6px;color:#1a2840}" +
  ".ecb-pd-intro p{margin:0 0 10px;font-size:14px;line-height:1.55;color:#4a5568}";

// Runs in the visitor's browser. Only acts on a cached copy (no session cookie
// yet): on first interaction it gets a session and a fresh form token.
const TOKEN_SCRIPT =
  "<script>(function(){var d=0;function go(){if(d)return;d=1;" +
  "if(/(^|; )XSRF-TOKEN=/.test(document.cookie))return;" +
  "fetch('/user/login',{credentials:'same-origin'}).then(function(r){return r.text()}).then(function(t){" +
  "var m=t.match(/name=\"_token\" value=\"([^\"]+)\"/);if(!m)return;" +
  "document.querySelectorAll('input[name=\"_token\"]').forEach(function(e){e.value=m[1]});" +
  "document.querySelectorAll('meta[name=\"csrf-token\"]').forEach(function(e){e.setAttribute('content',m[1])});" +
  "}).catch(function(){})}" +
  "['pointerdown','keydown','touchstart','scroll','mousemove','focusin'].forEach(function(e){addEventListener(e,go,{once:true,passive:true})});" +
  "})();</script>";

const fullCssLoader = (href) =>
  "<script>(function(){var d=0;function l(){if(d)return;d=1;var k=document.createElement('link');k.rel='stylesheet';" +
  `k.href='${href}';` +
  "var s=document.getElementById('ecb-css');s.parentNode.insertBefore(k,s.nextSibling)}" +
  "['pointerdown','keydown','touchstart','scroll','mousemove','focusin'].forEach(function(e){addEventListener(e,l,{once:true,passive:true})});" +
  "addEventListener('load',function(){setTimeout(function(){(window.requestIdleCallback||setTimeout)(l)},6000)})})();</script>";

const SHIM_SCRIPT = "<script>if(window.jQuery&&!jQuery.fn.counterUp)jQuery.fn.counterUp=function(){return this};</script>";

// Image sizes: [widths for srcset], sizes attribute.
const IMAGE_RULES = [
  [/\/assets\/images\/thumbnails\//, [160, 285], "(max-width:767px) 64vw, 160px"],
  [/\/assets\/images\/categories\//, [110, 220], "(max-width:767px) 52px, 100px"],
  [/\/assets\/images\/arrival\//, [220, 440], "(max-width:767px) 168px, 215px"],
];

export default {
  async fetch(request, env, ctx) {
    const res = await handle(request, env, ctx);
    return res.status >= 500 ? await scrubError(res, request, env) : res;
  },
};

// The shop runs with Laravel's debug mode on, so any server error returns a
// full stack trace (file paths, code, sometimes settings). Until APP_DEBUG is
// set to false in the server's .env, replace those bodies with a plain error.
async function scrubError(res, request, env) {
  const type = res.headers.get("Content-Type") || "";
  if (!/json|html|text/.test(type)) return res;
  const body = await res.text();
  if (!/"exception"|"trace"|Whoops|Illuminate\\|vendor\/laravel|Symfony\\|ignition/i.test(body)) {
    return new Response(body, res);
  }
  // Keep the cause (message, file, line; never the trace) for an hour in KV
  // "last-error", readable only with the Cloudflare token, so a broken page
  // can be diagnosed without showing customers the debug page.
  try {
    if (env && env.PAGES) {
      const pick = (re) => (body.match(re) || [])[1] || "";
      const note = {
        at: new Date().toISOString(),
        method: request.method,
        path: new URL(request.url).pathname,
        status: res.status,
        title: pick(/<title>([^<]{0,300})/i).trim(),
        message: pick(/"message"\s*:\s*"((?:[^"\\]|\\.){0,600})"/),
        exception: pick(/"exception(?:_class)?"\s*:\s*"([^"]{0,200})"/),
        file: pick(/"file"\s*:\s*"([^"]{0,300})"/),
        line: pick(/"line(?:_number)?"\s*:\s*(\d+)/),
      };
      await env.PAGES.put("last-error", JSON.stringify(note), { expirationTtl: 3600 });
    }
  } catch {}
  const headers = new Headers({ "Cache-Control": "no-store", "X-Robots-Tag": "noindex" });
  if (/json/.test(type)) {
    headers.set("Content-Type", "application/json");
    return new Response(JSON.stringify({ message: "Server Error" }), { status: res.status, headers });
  }
  headers.set("Content-Type", "text/html; charset=utf-8");
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Something went wrong | ECB Technologies</title></head><body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 16px;color:#1a2840"><h1 style="font-size:24px">Something went wrong</h1><p>Please try again in a minute, or order on WhatsApp: <a href="https://wa.me/254717040531">0717 040 531</a>.</p><p><a href="${SITE}/">Back to the shop</a></p></body></html>`, { status: res.status, headers });
}

// Analytics. The shop's theme printed a Universal Analytics snippet
// (UA-137437974-1, a service Google shut down) without loading gtag.js, and
// passed the same id to the Facebook Pixel: nothing was measured. Both are
// removed; Google Analytics 4 is added when KV "site-config" holds
// {"ga4": "G-..."} (and the Pixel when it holds {"fbPixel": "<digits>"}).
// GA4 web stream "ecbtechkenya.com" (stream 5228086065).
const GA4_DEFAULT = "G-XPGD5PEKXM";
let SITE_CFG = { at: 0, v: {} };
async function loadSiteConfig(env) {
  if (Date.now() - SITE_CFG.at < 300000) return SITE_CFG.v;
  let v = {};
  try { v = (env && env.PAGES && (await env.PAGES.get("site-config", { type: "json", cacheTtl: 300 }))) || {}; } catch {}
  SITE_CFG = { at: Date.now(), v };
  return v;
}
const BROKEN_UA = "UA-137437974-1";
function stripBrokenTracking(html) {
  return html
    .replace(/<script>\s*"use strict";\s*window\.dataLayer[\s\S]*?<\/script>/g, (m) => (m.includes(BROKEN_UA) ? "" : m))
    .replace(/<script>\s*"use strict";\s*!\s*function\s*\(f,\s*b,\s*e[\s\S]*?<\/script>\s*(<noscript>[\s\S]*?<\/noscript>)?/g, (m) => (m.includes(BROKEN_UA) ? "" : m));
}
// The shop is at Iconic Business Plaza, 3rd Floor, Room T12, Moi Avenue
// (not "Techmart"): older product descriptions and the theme footer in the
// shop's database still say otherwise, so pages are corrected on the way out.
function fixAddress(text) {
  return String(text)
    .replace(/Techmart\s+(?=Iconic)/gi, "")
    .replace(/Iconic Business Centre\s*,\s*T12/gi, "Iconic Business Plaza, 3rd Floor, Room T12")
    .replace(/\bTechmart\b,?\s*/g, "")
    // Opening hours are 9am–6pm; the shop theme still prints 7PM.
    .replace(/(9(?::00)?\s*AM\s*[–-]\s*)7((?::00)?\s*PM)/gi, "$16$2");
}
function analyticsTags(url) {
  const cfg = { ga4: GA4_DEFAULT, ...(SITE_CFG.v || {}) };
  const id = /^G-[A-Z0-9]{4,15}$/.test(cfg.ga4 || "") ? cfg.ga4 : null;
  let out = "";
  if (id) {
    const path = url.pathname;
    // Shop events: product views, add to cart, checkout steps, paid orders
    // (Paystack returns to /checkout/payment/return), WhatsApp and call taps.
    const ev = `(function(){function g(){if(window.gtag)gtag.apply(null,arguments)}var p=${JSON.stringify(path)};if(/^\\/item\\//.test(p)){var n=document.querySelector('h1'),pr=document.querySelector('meta[property="product:price:amount"]');g('event','view_item',{currency:'KES',value:pr?+pr.content:undefined,items:[{item_id:p.slice(6),item_name:n?n.textContent.trim():p}]})}if(/^\\/checkout\\/?$/.test(p))g('event','begin_checkout',{currency:'KES'});if(/^\\/checkout\\/step3/.test(p))g('event','add_payment_info',{currency:'KES',payment_type:'Paystack'});if(/^\\/checkout\\/payment\\/return/.test(p))g('event','purchase',{currency:'KES',transaction_id:'web-'+Date.now()});try{var r=document.referrer,q=new URLSearchParams(location.search).get('utm_source')||'',s=(r.match(/^https?:\\/\\/([^\\/]+)/)||[])[1]||'',ai=/(^|\\.)(chatgpt\\.com|chat\\.openai\\.com|perplexity\\.ai|claude\\.ai|gemini\\.google\\.com|copilot\\.microsoft\\.com|meta\\.ai|grok\\.com|chat\\.deepseek\\.com)$/.exec(s)||/^(chatgpt\\.com|openai|perplexity|claude|gemini|copilot)/i.exec(q);if(ai&&!sessionStorage.getItem('ecb-ai')){sessionStorage.setItem('ecb-ai','1');g('event','ai_referral',{ai_source:(s||q).replace(/^www\\./,''),landing_page:p})}}catch(x){}document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.add_cart_click,[data-href*="/addcart/"]');if(a){var m=(a.getAttribute('data-href')||'').match(/addcart\\/(\\d+)/);g('event','add_to_cart',{currency:'KES',items:[{item_id:m?m[1]:''}]})}},true)})();`;
    out += `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');${ev}</script>`;
  }
  if (/^\d{10,20}$/.test(cfg.fbPixel || "")) {
    out += `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${cfg.fbPixel}');fbq('track','PageView');</script>`;
  }
  return out;
}

// Favicon (ECB logo): every size is served by this worker; pages link them.
const ICON_V = "6";
// /favicon.ico carries every size up to 256 px (the red ECB mark only, so it
// reads at 16-48 px in tabs and Google results); /favicon.svg is the same
// mark as a vector for browsers that prefer it.
const KE_META = `<meta name="geo.region" content="KE-30"><meta name="geo.placename" content="Nairobi, Kenya">`;
const ICON_LINKS = `<link rel="icon" href="/favicon.ico?v=${ICON_V}" sizes="16x16 24x24 32x32 48x48 64x64 96x96 128x128 256x256"><link rel="icon" type="image/svg+xml" href="/favicon.svg?v=${ICON_V}"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=${ICON_V}"><link rel="manifest" href="/site.webmanifest?v=${ICON_V}"><meta name="theme-color" content="#ffffff">`;
const WEBMANIFEST = JSON.stringify({ name: "ECB Technologies", short_name: "ECB", start_url: "/", display: "browser", background_color: "#ffffff", theme_color: "#ffffff", icons: [{ src: "/favicon-192.png", sizes: "192x192", type: "image/png" }, { src: "/favicon-512.png", sizes: "512x512", type: "image/png" }] });
const OLD_ICON_PATHS = new Set(["/assets/images/1789718740logopng.png", "/assets/images/1790340182logopng.png", "/assets/images/1789635341logopng.png"]);
function favicon(path) {
  if (path === "/site.webmanifest") return new Response(WEBMANIFEST, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=86400" } });
  const f = FAVICONS[path];
  if (!f) return null;
  const bin = Uint8Array.from(atob(f[1]), (c) => c.charCodeAt(0));
  return new Response(bin, { headers: { "Content-Type": f[0], "Cache-Control": "public, max-age=604800", "X-Robots-Tag": "noindex" } });
}
// Predictive search index (see predictive.js), rebuilt at most every 5
// minutes per isolate from the cached product list and live guide titles.
let SEARCH_INDEX = { at: 0, body: null };
async function searchIndexResponse(request, ctx) {
  if (!SEARCH_INDEX.body || Date.now() - SEARCH_INDEX.at > 300000) {
    const list = await productList(ctx);
    let guides = [];
    try {
      const st = ENV && ENV.PAGES ? await ENV.PAGES.get("guides-state", { type: "json", cacheTtl: 300 }) : null;
      guides = Object.entries((st && st.titles) || {}).map(([u, title]) => ({ url: u, title }));
    } catch {}
    SEARCH_INDEX = { at: Date.now(), body: JSON.stringify(searchIndex(list, guides)) };
  }
  return new Response(request.method === "HEAD" ? null : SEARCH_INDEX.body, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=600, stale-while-revalidate=3600", "X-Robots-Tag": "noindex" } });
}
const PREDICTIVE_TAG = `<style>${PREDICTIVE_CSS}</style><script>${PREDICTIVE_JS}</script>`;

// Streaming pages: drop inline scripts that carry the dead UA id.
function scriptFilter() {
  let buf = "";
  return {
    text(t) {
      buf += t.text;
      t.remove();
      if (t.lastInTextNode) {
        if (!buf.includes(BROKEN_UA)) t.after(buf, { html: true });
        buf = "";
      }
    },
  };
}
const ICON_SWAP = {
  element(e) {
    const rel = (e.getAttribute("rel") || "").toLowerCase();
    if (/(^|\s)(icon|apple-touch-icon|apple-touch-icon-precomposed|manifest)(\s|$)/.test(rel)) e.remove();
  },
};

// Announcements: each is shown in turn (6 s each). Closing hides the bar
// for the rest of the visit only, so announcements are never missed for good.
const NOTICES = [
  ["VAT:", "Prices on the website are VAT exclusive. For an eTIMS invoice we charge 16% VAT on all items.", null, null],
  ["NEW:", "iPhone 18 Pro &amp; Pro Max in stock: physical SIM and eSIM, Burgundy and Blue, from KSh 170,000.", "/category?search=iphone+18", "Shop now"],
];
const NOTICE_HTML = `<div id="ecb-notice" role="region" aria-label="Announcements" style="background:#1565d8;color:#fff;font:500 14px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;position:relative;z-index:1000"><div style="max-width:1200px;margin:0 auto;padding:10px 48px 10px 16px;display:flex;align-items:center;gap:12px;min-height:42px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="flex:none"><circle cx="12" cy="12" r="10"/><line x1="12" y1="11" x2="12" y2="16"/><circle cx="12" cy="7.5" r=".6" fill="currentColor"/></svg><div aria-live="polite">${NOTICES.map(([label, text, href, cta], i) => `<span class="ecb-notice-msg"${i ? ' hidden' : ""}><strong>${label}</strong> ${text}${href ? ` <a href="${href}" style="color:#fff;font-weight:700;text-decoration:underline;white-space:nowrap">${cta} &rsaquo;</a>` : ""}</span>`).join("")}</div><button type="button" aria-label="Close announcements" onclick="try{sessionStorage.setItem('ecb-notice','x')}catch(e){}document.getElementById('ecb-notice').remove()" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:#fff;font-size:26px;line-height:1;padding:6px 10px;cursor:pointer">&times;</button></div></div><script>(function(){var n=document.getElementById('ecb-notice');try{if(sessionStorage.getItem('ecb-notice')){n.remove();return}}catch(e){}var m=n.querySelectorAll('.ecb-notice-msg'),i=0;if(m.length<2)return;var t=setInterval(function(){if(!document.body.contains(n))return clearInterval(t);m[i].hidden=true;i=(i+1)%m.length;m[i].hidden=false},6000);n.addEventListener('mouseenter',function(){clearInterval(t)})})();</script>`;

// Pay on delivery: offered for Nairobi deliveries and shop pickup only (the
// checkout remembers the county chosen at step 1; see CHECKOUT_ADDRESS_JS).

const handler = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    SKIN = !!(env && env.SKIN === "1");
    ENV = env || null;
    await loadSiteConfig(env);
    if (request.method === "GET" || request.method === "HEAD") {
      const icon = favicon(url.pathname);
      if (icon) return icon;
      // The shop used its wide header logo as the favicon, so Google's favicon
      // service stored that 200x50 image for www. When Google's favicon fetcher
      // re-checks it, give it the square icon; people still get the logo.
      if (OLD_ICON_PATHS.has(url.pathname) && /Google Favicon/i.test(request.headers.get("User-Agent") || "")) {
        const r = favicon("/favicon.ico");
        r.headers.set("Cache-Control", "no-store");
        return r;
      }
    }
    try {
      // ---- AI-readable files (markdown.js) ----
      if (request.method === "OPTIONS" && isAgentPath(url.pathname)) return new Response(null, { status: 204, headers: corsHeaders() });
      if (url.pathname === "/llms.txt") return textFile(request, await llmsWithResearch(env, ctx), 86400);
      if (url.pathname === "/llms-full.txt") return await llmsFull(request, env, ctx);
      if (url.pathname === "/ai.txt") return textFile(request, aiTxt(), 86400);
      // Agent discovery: RFC 9727 API catalog, OpenAPI, docs, health, auth.md.
      if (url.pathname === "/.well-known/api-catalog") {
        const body = JSON.stringify(API_CATALOG, null, 2);
        return new Response(request.method === "HEAD" ? null : body, { headers: { "Content-Type": 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"', Link: `<${SITE}/.well-known/api-catalog>; rel="api-catalog"`, "Cache-Control": "public, max-age=3600", ...corsHeaders() } });
      }
      if (url.pathname === "/api/openapi.json") return textFile(request, JSON.stringify(OPENAPI, null, 2), 86400, "application/vnd.oai.openapi+json");
      if (url.pathname === "/api/docs") return new Response(request.method === "HEAD" ? null : API_DOCS_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "noindex, follow" } });
      if (url.pathname === "/auth.md") return textFile(request, AUTH_MD, 86400, "text/markdown");
      if (url.pathname === "/api/health") {
        let n = 0;
        try { n = (await productList(ctx)).length; } catch {}
        const body = JSON.stringify({ status: n >= MIN_PRODUCTS_ABSOLUTE ? "ok" : "degraded", products: n, checked: new Date().toISOString() });
        return new Response(request.method === "HEAD" ? null : body, { status: n >= MIN_PRODUCTS_ABSOLUTE ? 200 : 503, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...corsHeaders() } });
      }
      if (url.pathname === "/api/search-index.json") return await searchIndexResponse(request, ctx);
      if (url.pathname === "/api/md/_catalog") return await mdCatalog(request, env, ctx);
      if (url.pathname === "/ecb-research-state") return await researchStateResponse(env, ctx);
      if (url.pathname === "/guides/pages.json") return await guidesJson(request, env, ctx);
      if (url.pathname === "/ecb-assets/og.png") return ogImage();
      if (url.pathname === `/${INDEXNOW_KEY}.txt`) return new Response(INDEXNOW_KEY, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
      if (url.pathname === "/ecb-indexnow" && request.method === "POST") return await indexNow(Object.assign(url, { request }), env);
      if (url.pathname.startsWith("/ecb-assets/")) return serveBundle(url);
      // Short review link for WhatsApp/SMS after every sale: ecbtechkenya.com/review
      if (/^\/reviews?\/?$/.test(url.pathname)) return new Response(null, { status: 302, headers: { Location: REVIEW_URL, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
      const isRead = request.method === "GET" || request.method === "HEAD";
      // One hop to the final address: www, no trailing slash, and old or
      // merged product addresses resolved all the way (Google reports long
      // chains as "Redirect error").
      if (isRead) {
        // Old WordPress addresses, query-string copies of the homepage and
        // the broken /search route: one 301 to the real page (or 410 Gone).
        const legacy = await legacyTarget(url, ctx);
        if (legacy === 410) return new Response("Gone", { status: 410, headers: { "Content-Type": "text/plain", "X-Robots-Tag": "noindex", "Cache-Control": "public, max-age=86400" } });
        if (legacy) return Response.redirect(legacy, 301);
        if (url.pathname.startsWith("/item/")) await loadLive(ctx);
        const target = finalUrl(url);
        if (target) return Response.redirect(target, 301);
      }
      // Markdown: /page.md, /index.md, /api/md/<path>, or Accept: text/markdown.
      if (isRead) {
        let mdPath = null;
        let negotiated = false;
        if (url.pathname.startsWith("/api/md/")) mdPath = "/" + url.pathname.slice(8).replace(/\.md$/, "");
        else if (url.pathname.endsWith(".md")) mdPath = url.pathname.slice(0, -3);
        else if (isContentPath(url.pathname.replace(/\/+$/, "") || "/") && wantsMarkdown(request.headers.get("Accept"))) {
          mdPath = url.pathname;
          negotiated = true;
        }
        if (mdPath !== null) {
          mdPath = mdPath.replace(/\/+$/, "") || "/";
          if (mdPath === "/index") mdPath = "/";
          if (PAGE_REDIRECTS[mdPath]) return Response.redirect(`${SITE}${mdPathFor(PAGE_REDIRECTS[mdPath])}`, 301);
          if (mdPath === "/research" || mdPath.startsWith("/research/")) return await serveResearchMd(request, mdPath, negotiated, env, ctx);
          if (GUIDE_PATH.test(mdPath)) return await serveGuideMd(request, mdPath, negotiated, env, ctx);
          if (mdPath === "/categories") return await categoriesMd(request, ctx);
          return await serveMarkdown(request, url, mdPath, negotiated, ctx);
        }
      }
      if (isRead && /^\/research(\/[a-z0-9-]+)?\/?$/.test(url.pathname)) return agentHeaders(await researchPage(request, url, env, ctx), url);
      if (isRead && /^\/(best|compare|series|laptops|learn)\/?$/.test(url.pathname)) return Response.redirect(`${SITE}/guides`, 301);
      if (isRead && url.pathname === "/categories") return agentHeaders(await categoriesPage(request, url, env, ctx), url);
      if (isRead && url.pathname === "/site-map") return agentHeaders(await siteMapPage(request, url, env, ctx), url);
      if (isRead && STATIC_PAGES[url.pathname]) return agentHeaders(await staticPage(request, url, env, ctx), url);
      if (isRead && GUIDE_PATH.test(url.pathname.replace(/\/+$/, ""))) return agentHeaders(await guidePage(request, url, env, ctx), url);
      // Cart actions and quick-view copies: never indexed.
      if (isRead && (/^\/item\/(quick|show|compare)(\/|$)/.test(url.pathname) || /^\/(addcart|addnumcart|addtonumcart|addbyone|reducebyone|removecart|wishlists?|track-order|subscriber|currency|language)(\/|$)/.test(url.pathname))) {
        const res = await fetch(request);
        const out = new Response(res.body, res);
        out.headers.set("X-Robots-Tag", "noindex, nofollow");
        return out;
      }
      // The shop's session lasts 2 hours; a reseller cookie keeps the referral
      // for 30 days and is re-applied when the customer opens checkout.
      if (request.method === "GET" && /^\/checkout(\/|$)/i.test(url.pathname)) {
        const rc = (/(?:^|;\s*)ecb_reff=([A-Za-z0-9]+)/.exec(request.headers.get("Cookie") || "") || [])[1];
        if (rc) { await primeReferral(request, rc); }
      }
      if (request.method === "GET" && SKIP.test(url.pathname)) return privatePage(request, url);
      if (request.method === "HEAD") return agentHeaders(await fetch(request), url);
      if (request.method !== "GET") return fetch(request);
      // Logged-in visitors (cart, account) always get the live page; everyone
      // else, search results included, gets the edge copy (refreshed in the
      // background when stale), so a repeated search answers instantly.
      // Reseller links (?reff=CODE) on any page: the shop records the referral
      // from its home page, so open that first in the visitor's session.
      if (url.searchParams.get("reff") && url.pathname !== "/") return agentHeaders(await referralPage(request, url, ctx), url);
      // Reseller shop address: ecbtechkenya.com/s/{name} opens the shop under that reseller.
      const shopM = /^\/s\/([a-z0-9-]{3,40})\/?$/.exec(url.pathname);
      if (shopM) {
        const info = await resellerInfo("s", shopM[1]);
        if (!info) return Response.redirect(`${SITE}/resellers`, 302);
        const home = new URL(`${SITE}/`);
        const res = await referralPage(new Request(home, request), home, ctx, info);
        const out = new Response(res.body, res);
        out.headers.set("X-Robots-Tag", "noindex, follow");
        return out;
      }
      const res = hasSession(request) || url.searchParams.has("reff") ? await live(request, ctx) : await cached(request, url, env, ctx);
      return agentHeaders(res, url);
    } catch (error) {
      return fetch(request);
    }
  },
};

// "348 Laptops in Kenya with Prices (2026)" and a one-sentence summary
// (count, order, price range and median, newest three, date), from the same
// product rows as llms.txt and the research pages.
async function categorySummary(hints, url) {
  const c = hints.seo.category;
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length !== 2) return; // top-level categories only
  const products = await productList(NOOP_CTX);
  const rows = products.filter((p) => {
    const ci = CATEGORY_OF[p.slug];
    return ci !== undefined && CATEGORIES[ci][0].toLowerCase() === parts[1].toLowerCase() && p.price > 1000 && p.price < 2000000;
  });
  if (rows.length < 5) return;
  const prices = rows.map((r) => r.price);
  const year = new Date().getFullYear();
  const raw = c.name.replace(/&amp;/g, "&");
  // Shop category names are inconsistent ("SmartPhones", "Gaming"); use plain nouns.
  const NOUN = { smartphones: "Phones & Tablets", gaming: "Gaming Products", printers: "Printers", laptops: "Laptops" };
  // Keyword map: the category's main keyword noun ("Computer Accessories").
  const mapped = (CATEGORY_SEO[`/category/${parts[1]}`.toLowerCase()] || {}).noun;
  const name = mapped || NOUN[parts[1].toLowerCase()] || raw;
  const t = `${c.count} ${name} in Kenya with Prices (${year})`;
  if (t.length <= 60) hints.title = t.replace(/&/g, "&amp;");
  // Listing names can be cut off ("…"): drop the partial last word and keep the part before a comma.
  const shortName = (nm) => {
    let x = nm.endsWith("…") ? nm.slice(0, -1).replace(/\s+\S*$/, "") : nm;
    return x.split(/,| \| /)[0].replace(/[\s\-–(/]+$/, "").trim();
  };
  const newest = rows.slice(0, 3).map((r) => shortName(r.name));
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" });
  c.summary =
    `ECB Technologies lists ${c.count} ${lowerName(name)} in Nairobi, newest first, priced from KSh ${Math.min(...prices).toLocaleString("en-US")} to KSh ${Math.max(...prices).toLocaleString("en-US")} ` +
    `(median KSh ${medianOf(prices).toLocaleString("en-US")}). Newest: ${newest.join(", ")}. Prices as of ${today}.`;
}

// ---------- AI-readable versions (markdown.js) ----------

const isAgentPath = (p) => p.endsWith(".md") || p.startsWith("/api/md/") || ["/llms.txt", "/llms-full.txt", "/ai.txt"].includes(p);
const corsHeaders = () => ({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Accept, Content-Type",
  "Access-Control-Max-Age": "86400",
});
const DESCRIBED_BY = '</llms.txt>; rel="describedby"; type="text/plain", </llms-full.txt>; rel="describedby"; type="text/plain", </ai.txt>; rel="describedby"; type="text/plain"';

// HTML pages: advertise the markdown version and the site files.
function agentHeaders(res, url) {
  if (!(res.headers.get("Content-Type") || "").includes("text/html") || res.status !== 200) return res;
  const out = new Response(res.body, res);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const links = [DESCRIBED_BY];
  if (isContentPath(path)) {
    links.push(`<${SITE}${mdPathFor(path)}>; rel="alternate"; type="text/markdown"`);
    out.headers.append("Vary", "Accept");
  }
  out.headers.set("Link", links.join(", "));
  return out;
}

function textFile(request, body, maxAge, type = "text/plain") {
  return new Response(request.method === "HEAD" ? null : body, {
    headers: {
      "Content-Type": `${type}; charset=utf-8`,
      "Cache-Control": `public, max-age=3600, s-maxage=${maxAge}, stale-while-revalidate=604800`,
      "X-Markdown-Tokens": String(Math.ceil(body.length / 4)),
      ...corsHeaders(),
    },
  });
}

// Every product (name, URL, price) from the shop's full listing, cached 6 hours.
// The live product list. The origin sometimes returns a cut-off page (once
// 73 of 640 products), so a list is only accepted if it is at least 80% of
// the last good one; otherwise the last good list (kept in KV) is used.
const MIN_SHARE_OF_LAST_GOOD = 0.8;
const MIN_PRODUCTS_ABSOLUTE = 300; // the catalogue has had 600+ products since November 2026
async function productList(ctx) {
  const key = `${SITE}/__ecb/products/v14`;
  const hit = await caches.default.match(key);
  if (hit) return hit.json();
  let lastGood = null;
  try {
    if (ENV && ENV.PAGES) lastGood = await ENV.PAGES.get("products-last-good-v2", { type: "json", cacheTtl: 300 });
  } catch {}
  if (lastGood && lastGood.length >= MIN_PRODUCTS_ABSOLUTE && !ctx.refreshing) {
    // Serve the saved list now; refresh it in the background.
    ctx.waitUntil(productList(Object.assign(Object.create(ctx), { refreshing: true, waitUntil: (p) => ctx.waitUntil(p) })).catch(() => {}));
    return lastGood;
  }
  const floor = Math.max(MIN_PRODUCTS_ABSOLUTE, Math.floor((lastGood ? lastGood.length : 0) * MIN_SHARE_OF_LAST_GOOD));
  let list = [];
  for (let attempt = 0; attempt < 3 && list.length < floor; attempt++) {
    try {
      const html = await (await fetch(`${SITE}/category?pageby=10000&_=${attempt}`, { headers: { "User-Agent": "Mozilla/5.0 (ECB llms)" } })).text();
      const got = productCards(html);
      if (got.length > list.length) list = got;
    } catch {}
  }
  if (list.length < floor) {
    if (lastGood && lastGood.length) return lastGood;
    return list;
  }
  ctx.waitUntil(caches.default.put(key, new Response(JSON.stringify(list), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=21600" } })));
  if (ENV && ENV.PAGES && (!lastGood || lastGood.length !== list.length || JSON.stringify(lastGood) !== JSON.stringify(list))) {
    ctx.waitUntil(ENV.PAGES.put("products-last-good-v2", JSON.stringify(list)));
  }
  return list;
}

// Renders one path to markdown from the shop's own page. Returns { status, md, canonical }.
async function renderMarkdown(path, url) {
  // Pages lost in the 16 Nov restore: render the saved copy.
  if (STATIC_PAGES[path]) {
    let p = STATIC_PAGES[path];
    if (path === "/hp-vs-dell-vs-lenovo-laptops-kenya") {
      // Same live numbers as the HTML page.
      try {
        const { products, changedAt } = await researchState(ENV, NOOP_CTX);
        const live = brandsComparison(products, { changedAt });
        if (live) p = { ...p, body: live.body, meta: live.meta };
      } catch (e) {
        try { await ENV.PAGES.put("static-page-error", JSON.stringify({ at: new Date().toISOString(), where: "md", error: String(e && e.stack || e).slice(0, 1500) }), { expirationTtl: 3600 }); } catch {}
      }
    }
    return { status: 200, md: markdownPage({ title: p.title, summary: p.meta, body: htmlToMd(p.body) }, SITE + path), canonical: SITE + path };
  }
  if (!isContentPath(path)) return { status: 404, md: notFoundMd(path) };
  const q = new URL(SITE + path);
  const page = url.searchParams.get("page");
  if (page && /^\d+$/.test(page)) q.searchParams.set("page", page);
  const res = await fetch(q.toString(), { headers: { "User-Agent": "Mozilla/5.0 (ECB markdown)", Accept: "text/html" } });
  const finalPath = new URL(res.url || q.toString()).pathname.replace(/\/+$/, "") || "/";
  if (res.status !== 200 || finalPath !== path || !(res.headers.get("Content-Type") || "").includes("text/html")) {
    return { status: 404, md: notFoundMd(path) };
  }
  const fixed = fixHtml(await res.text(), q);
  const seo = extractSeo(fixed.html, q, fixed);
  if (path.startsWith("/item/") && !(seo.product && seo.product.name)) return { status: 404, md: notFoundMd(path) };
  const rendered = renderPath(path, q, fixed.html, seo);
  if (!rendered) return { status: 404, md: notFoundMd(path) };
  return { status: 200, md: markdownPage(rendered, seo.canonical), canonical: seo.canonical };
}

async function serveMarkdown(request, url, path, negotiated, ctx) {
  // Product addresses that changed or were merged.
  const slug = path.startsWith("/item/") ? path.slice(6) : "";
  if (slug) await loadLive(ctx);
  const moved = slug && liveSlugFor(slug);
  if (moved) return Response.redirect(`${SITE}/item/${moved}.md`, 301);
  const page = url.searchParams.get("page");
  const key = `${SITE}/__ecb/md/v${VERSION}${path}${page && /^\d+$/.test(page) ? `?page=${page}` : ""}`;
  let r;
  const hit = await caches.default.match(key);
  if (hit) r = { status: hit.status, md: await hit.text(), canonical: hit.headers.get("Content-Location") };
  else {
    r = await renderMarkdown(path, url);
    r.md = fixAddress(r.md);
    if (r.status === 200) {
      ctx.waitUntil(caches.default.put(key, new Response(r.md, { headers: { "Cache-Control": "public, max-age=3600", "Content-Location": r.canonical } })));
    }
  }
  const headers = {
    "Content-Type": "text/markdown; charset=utf-8",
    "X-Markdown-Tokens": String(Math.ceil(r.md.length / 4)),
    "X-Robots-Tag": "noindex, follow",
    "Cache-Control": r.status === 200 ? "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" : "public, max-age=60",
    ...corsHeaders(),
  };
  if (r.canonical) {
    headers["Content-Location"] = r.canonical;
    headers.Link = `<${r.canonical}>; rel="canonical", ${DESCRIBED_BY}`;
  }
  if (negotiated) headers.Vary = "Accept";
  return new Response(request.method === "HEAD" ? null : r.md, { status: r.status, headers });
}

// Every markdown URL, as JSON.
async function mdCatalog(request, env, ctx) {
  const products = await productList(ctx);
  const routes = [
    "/",
    ...Object.keys(INFO_PAGES),
    "/category",
    ...LISTED_CATEGORIES.map(([slug]) => `/category/${slug}`),
    "/research",
    ...Object.keys(STUDIES).map((slug) => `/research/${slug}`),
    "/guides",
    ...(await guides(env, ctx)).pages.map((d) => d.url.slice(SITE.length)),
    "/category/laptops/Gaming",
    "/category/laptops/Budget",
    ...products.map((p) => `/item/${p.slug}`),
  ].map((p) => ({ markdown: `${SITE}${mdPathFor(p)}`, html: `${SITE}${p === "/" ? "/" : p}` }));
  const body = JSON.stringify({ site: SITE, generated: new Date().toISOString(), count: routes.length, routes }, null, 1);
  return new Response(request.method === "HEAD" ? null : body, {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=21600", "X-Robots-Tag": "noindex", ...corsHeaders() },
  });
}

// Core pages, guides and legal pages rendered in full, then every product.
async function llmsFull(request, env, ctx) {
  const key = `${SITE}/__ecb/llms-full/v${VERSION}`;
  const hit = await caches.default.match(key);
  let body = hit ? await hit.text() : null;
  if (!body) {
    const paths = CORE_PAGES;
    const rendered = await Promise.all(paths.map((p) => renderMarkdown(p, new URL(SITE + p))));
    const sections = paths.map((p, i) => [`${SITE}${p === "/" ? "/" : p}`, rendered[i].md]).filter((x, i) => rendered[i].status === 200);
    const { studies: all, changedAt } = await studies(env, ctx);
    const research = [[`${SITE}/research`, hubMarkdown(all, changedAt)], ...Object.keys(all).map((slug) => [`${SITE}/research/${slug}`, studyMarkdown(slug, all[slug], changedAt)])];
    body = llmsFullTxt([...sections.slice(0, 1), ...research, ...sections.slice(1)], await productList(ctx));
    if (body.length > 500000) console.warn(`llms-full.txt is ${body.length} chars`);
    ctx.waitUntil(caches.default.put(key, new Response(body, { headers: { "Cache-Control": "public, max-age=86400" } })));
  }
  return textFile(request, body, 86400);
}

// ---------- research pages (research.js) ----------

const NOOP_CTX = { waitUntil() {} };

// The catalogue's fingerprint and when it last changed (global, in KV).
// Written only when prices or products change, so dates are honest.
async function researchState(env, ctx) {
  const products = await productList(ctx || NOOP_CTX);
  const sig = products.map((p) => `${p.slug}:${p.price}`).sort().join("|");
  let h = 0;
  for (let i = 0; i < sig.length; i++) h = (h * 31 + sig.charCodeAt(i)) | 0;
  const hash = (h >>> 0).toString(36);
  let state = null;
  if (env && env.PAGES) {
    try {
      state = await env.PAGES.get("research-state", { type: "json", cacheTtl: 300 });
    } catch {}
  }
  if (!state || state.hash !== hash) {
    state = { hash, changedAt: new Date().toISOString(), count: products.length };
    if (env && env.PAGES) (ctx || NOOP_CTX).waitUntil(env.PAGES.put("research-state", JSON.stringify(state)));
  }
  return { products, changedAt: state.changedAt };
}

async function researchStateResponse(env, ctx) {
  const { products, changedAt } = await researchState(env, ctx);
  return new Response(JSON.stringify({ changedAt, products: products.length, studies: Object.keys(STUDIES) }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=600", "X-Robots-Tag": "noindex" },
  });
}

// The full name of a product whose listing name was cut short ("…").
async function fullName(p) {
  if (!p || !/…$/.test(p.name)) return p;
  try {
    const html = await (await fetch(p.url, { headers: { "User-Agent": "Mozilla/5.0 (ECB research)" } })).text();
    const m = html.match(/<h1 class="ecb-pd-name">([^<]+)</);
    if (m) return { ...p, name: decode(m[1]) };
  } catch {}
  return p;
}

async function studies(env, ctx) {
  const { products, changedAt } = await researchState(env, ctx);
  const out = {};
  for (const [slug, meta] of Object.entries(STUDIES)) out[slug] = meta.compute(products);
  for (const s of Object.values(out)) {
    if (s.min) {
      s.min = await fullName(s.min);
      const faq = s.faq.find((f) => f.id === "cheapest-laptop-kenya");
      if (faq) faq.a = `The cheapest laptop is ${s.min.name} at KSh ${s.min.price.toLocaleString("en-US")}.`;
    }
  }
  return { studies: out, changedAt };
}

// HTML: the research content inside the shop's own page template.
async function serveResearch(request, url, env, ctx) {
  const path = url.pathname.replace(/\/+$/, "");
  const slug = path === "/research" ? null : path.slice(10);
  if (slug !== null && !STUDIES[slug]) return new Response("Not found", { status: 404 });
  const { studies: all, changedAt } = await studies(env, ctx);
  const s = slug ? all[slug] : null;
  const year = new Date(changedAt).getFullYear();
  const title = slug ? STUDIES[slug].title(s, year) : "Research: Tech Prices in Kenya";
  const description = (slug ? s.findings[0]?.text || STUDIES[slug].question : "Original statistics on laptop, phone and accessory prices in Kenya, from ECB Technologies' own catalogue.").slice(0, 160);
  const content =
    `<style>${RESEARCH_CSS}</style>` +
    (slug ? studyHtml(slug, s, changedAt) + `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": studyJsonLd(slug, s, changedAt) }).replace(/</g, "\\u003c")}</script>` : hubHtml(all, changedAt));
  return shellPage(request, url, { h1: title, description, content, crumbs: slug ? [["Research", "/research"]] : [], modified: changedAt });
}

// Our own content inside the shop's page template (header, footer, skin),
// borrowed from /delivery.
const escAttr = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
async function shellPage(request, url, { h1, title, description, content, crumbs, modified, faq }) {
  await loadLive(NOOP_CTX);
  // The template comes from /about (the admin page /delivery used before was
  // lost in the 16 Nov restore); its about-only sections are removed.
  const shellRes = await fetch(`${SITE}/about`, { headers: { "User-Agent": "Mozilla/5.0 (ECB pages)", Cookie: request.headers.get("Cookie") || "" } });
  let html = await new HTMLRewriter()
    .on(".ecb-about-split, .ecb-about-stats, .ecb-about-features, .ecb-about-lead-eyebrow, .ecb-about-lead-title, .ecb-about-values-list", {
      element(e) {
        e.remove();
      },
    })
    .transform(shellRes)
    .text();
  const trail = [...crumbs.map(([t, href]) => `<a href="${href}">${escAttr(t)}</a></li><li>`), escAttr(h1)].join("");
  html = html
    .replace(/<meta name="keywords"[^>]*>/, "")
    .replace(/(<meta name="description"\s+content=")[^"]*"/, `$1${escAttr(description)}"`)
    .replace(/(<h2 class="breadcrumb-title">)[\s\S]*?(<\/h2>)/, `$1${escAttr(h1)}$2`)
    .replace(/(<ul class="bread-menu">[\s\S]*?<li>[\s\S]*?<\/li>\s*<li>)[\s\S]*?(<\/li>\s*<\/ul>)/, `$1${trail}$2`)
    .replace(/(<div class="ecb-about-lead-body">)[\s\S]*?(<\/div>)/, `$1${content}$2`);
  html = resellerLinks(html);
  if (!/<meta name="description"/.test(html)) html = html.replace("</head>", `<meta name="description" content="${escAttr(description)}"></head>`);
  if (faq && faq.length) {
    const ld = { "@context": "https://schema.org", "@type": "FAQPage", "@id": `${SITE}${url.pathname}#faq`, mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    html = html.replace("</head>", `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script></head>`);
  }
  const res = new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "no-cache, private" } });
  return rewriteText(res, url, { modified, title });
}

// Research pages for visitors without a session are cached for an hour, keyed
// by when the catalogue last changed.
async function researchPage(request, url, env, ctx) {
  if (hasSession(request)) return serveResearch(request, url, env, ctx);
  const key = `${SITE}/__ecb/research/v${VERSION}${SKIN ? "s" + SKIN_ID : ""}${url.pathname.replace(/\/+$/, "")}`;
  const hit = await caches.default.match(key);
  if (hit) return new Response(hit.body, { headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "no-cache, private", "X-Robots-Tag": "index, follow", "X-ECB-Cache": "HIT" } });
  const res = await serveResearch(request, url, env, ctx);
  if (res.status !== 200) return res;
  const html = await res.text();
  ctx.waitUntil(caches.default.put(key, new Response(html, { headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "public, max-age=3600" } })));
  return new Response(html, { headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "no-cache, private", "X-Robots-Tag": "index, follow", "X-ECB-Cache": "MISS" } });
}

async function serveResearchMd(request, path, negotiated, env, ctx) {
  const slug = path === "/research" ? null : path.slice(10);
  if (slug !== null && !STUDIES[slug]) return serveMarkdown(request, new URL(SITE + path), path, negotiated, ctx);
  const { studies: all, changedAt } = await studies(env, ctx);
  const md = slug ? studyMarkdown(slug, all[slug], changedAt) : hubMarkdown(all, changedAt);
  const canonical = `${SITE}${path}`;
  const headers = {
    "Content-Type": "text/markdown; charset=utf-8",
    "X-Markdown-Tokens": String(Math.ceil(md.length / 4)),
    "X-Robots-Tag": "noindex, follow",
    "Content-Location": canonical,
    Link: `<${canonical}>; rel="canonical", ${DESCRIBED_BY}`,
    "Last-Modified": new Date(changedAt).toUTCString(),
    "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    ...corsHeaders(),
  };
  if (negotiated) headers.Vary = "Accept";
  return new Response(request.method === "HEAD" ? null : md, { headers });
}

// ---------- pages lost in the 16 Nov restore (static-pages.js) ----------

async function staticPage(request, url, env, ctx) {
  let p = STATIC_PAGES[url.pathname];
  let modified = "2026-11-15T10:00:00+03:00";
  let faq = null;
  if (url.pathname === "/hp-vs-dell-vs-lenovo-laptops-kenya") {
    // Live numbers and product links (the static copy went stale).
    try {
      const { products, changedAt } = await researchState(env, ctx);
      const live = brandsComparison(products, { changedAt });
      if (live) {
        p = { ...p, body: live.body, meta: live.meta };
        faq = live.faq;
        modified = changedAt || modified;
      } else if (env && env.PAGES) ctx.waitUntil(env.PAGES.put("static-page-error", JSON.stringify({ at: new Date().toISOString(), error: "brandsComparison returned nothing", products: products.length }), { expirationTtl: 3600 }));
    } catch (e) {
      if (env && env.PAGES) ctx.waitUntil(env.PAGES.put("static-page-error", JSON.stringify({ at: new Date().toISOString(), error: String(e && e.stack || e).slice(0, 1500) }), { expirationTtl: 3600 }));
    }
  }
  if (url.pathname === "/terms") modified = TERMS_UPDATED;
  return shellPage(request, url, {
    h1: p.title,
    title: p.docTitle || (`${p.title} | ECB Technologies`.length <= 60 ? `${p.title} | ECB Technologies` : p.title),
    description: p.meta,
    content: `<style>${RESEARCH_CSS}${PSEO_CSS}</style><div class="ecb-rs ecb-pg ecb-guide-page">${p.body}</div>`,
    crumbs: p.crumbs || [["Guides", `${SITE}/guides`]],
    modified,
    faq: faq || p.faq,
  });
}

// ---------- categories hub ----------

// Subcategories the shop's menu links to (path, name).
const SUBCATEGORIES = {
  laptops: [["/category/laptops/Gaming", "Gaming laptops for sale"], ["/category/laptops/Student-Deals", "Student laptop deals"], ["/category/laptops/Budget", "Budget laptops in Kenya"]],
  "Computing-Accessories": [["/category/Computing-Accessories/monitors", "Monitors price in Kenya"]],
};

// A plain list of links: every category, its subcategories and the hubs.
async function categoriesPage(request, url, env, ctx) {
  const products = await productList(ctx);
  const counts = {};
  for (const p of products) {
    const ci = CATEGORY_OF[p.slug];
    if (ci !== undefined) counts[CATEGORIES[ci][0]] = (counts[CATEGORIES[ci][0]] || 0) + 1;
  }
  const cats = LISTED_CATEGORIES.filter(([slug]) => counts[slug]);
  const total = cats.reduce((a, [slug]) => a + counts[slug], 0);
  const content =
    `<style>${RESEARCH_CSS}${PSEO_CSS}</style><div class="ecb-rs ecb-pg">` +
    `<p class="ecb-rs-lead"><strong>Every product category at ECB Technologies, Nairobi CBD: ${total.toLocaleString("en-US")} products in ${cats.length} categories.</strong></p>` +
    cats
      .map(([slug, name]) => {
        const subs = SUBCATEGORIES[slug] || [];
        const kwName = (CATEGORY_SEO[`/category/${slug}`.toLowerCase()] || {}).h1 || `All ${name.toLowerCase()}`;
        return `<h2><a href="/category/${slug}">${escapeHtml(name)}</a></h2><ul><li><a href="/category/${slug}">${escapeHtml(kwName)} (${counts[slug]})</a></li>${subs.map(([href, t]) => `<li><a href="${href}">${escapeHtml(t)}</a></li>`).join("")}</ul>`;
      })
      .join("") +
    `<h2>Guides and research</h2><ul><li><a href="/guides">Laptop buying guides</a></li><li><a href="/research">Price research</a></li><li><a href="/delivery">Delivery across Kenya</a></li></ul></div>`;
  return shellPage(request, url, {
    h1: "All categories",
    title: "All Product Categories | ECB Technologies Nairobi",
    description: `Every category at ECB Technologies: laptops, phones, PC and mobile accessories, printers, gaming and audio. ${total} products, prices in KSh, delivery across Kenya.`,
    content,
    crumbs: [],
    modified: (await researchState(env, ctx)).changedAt,
  });
}

// The all-products listing cuts names at 40 characters, sometimes without
// "…": drop the cut-off last word and any dangling separator.
const listName = (n) => {
  let x = n.replace(/…$/, "").trim();
  if (n.endsWith("…") || x.length >= 39) x = x.replace(/\s+\S*$/, "");
  return x.replace(/[\s,/|—–-]+$/, "").trim() || n;
};

// /site-map: an HTML sitemap for people. Every main page, category, guide and
// product (duplicate listings left out), grouped. Linked from the footer.
async function siteMapPage(request, url, env, ctx) {
  const products = await productList(ctx);
  const dupes = liveDupes(products);
  const built = await guides(env, ctx);
  const li = (href, text) => `<li><a href="${href}">${escapeHtml(text)}</a></li>`;
  const byCat = {};
  const seen = new Set();
  for (const p of products) {
    if (seen.has(p.slug) || dupes[p.slug]) continue;
    seen.add(p.slug);
    const ci = CATEGORY_OF[p.slug];
    const key = ci === undefined ? "other" : CATEGORIES[ci][0];
    (byCat[key] = byCat[key] || []).push(p);
  }
  const seoOf = (slug) => CATEGORY_SEO[`/category/${slug}`.toLowerCase()] || {};
  const catName = (slug) => seoOf(slug).noun || seoOf(slug).h1 || (CATEGORIES.find(([s]) => s === slug) || [slug, "Other products"])[1];
  const main = [
    ["/", "Home"], ["/category", "All products"], ["/categories", "All categories"], ["/laptop-shop-nairobi", "Our shop in Nairobi CBD"],
    ["/delivery", "Delivery across Kenya"], ["/contact", "Contact us"], ["/about", "About ECB Technologies"], ["/faq", "FAQ"], ["/privacy", "Privacy policy"], ["/terms", "Terms and conditions"],
  ];
  const groups = {};
  for (const d of built.pages) (groups[guideGroupOf(d)] = groups[guideGroupOf(d)] || []).push(d);
  const groupName = { Locations: "Visit the shop", Learn: "Buying advice", Curation: "Best laptops by budget and feature", Personas: "Best laptops for you", Comparisons: "Comparisons", Directory: "By brand and processor", Models: "Laptop models: prices by configuration", Alternatives: "Alternatives to popular models", Profiles: "Laptop series" };
  const total = [...seen].length;
  const content =
    `<style>${RESEARCH_CSS}${PSEO_CSS}.ecb-sm-cols{columns:2 300px;column-gap:40px}.ecb-sm-cols li{break-inside:avoid}</style><div class="ecb-rs ecb-pg">` +
    `<p class="ecb-rs-lead"><strong>Every page on ECB Technologies: the main pages, ${LISTED_CATEGORIES.length} categories, ${built.pages.length + 3} guides and research pages, and ${total} products.</strong> Search engines use the <a href="/sitemap.xml">XML sitemap</a>.</p>` +
    `<h2>Main pages</h2><ul class="ecb-sm-cols">${main.map(([h, t]) => li(h, t)).join("")}</ul>` +
    `<h2>Categories</h2><ul class="ecb-sm-cols">${LISTED_CATEGORIES.map(([slug]) => li(`/category/${slug}`, catName(slug)) + (SUBCATEGORIES[slug] || []).map(([h, t]) => li(h, t)).join("")).join("")}</ul>` +
    `<h2>Guides and research</h2><ul class="ecb-sm-cols">${li("/guides", "All laptop guides")}${li("/research", "Price research")}${li("/research/laptop-prices-kenya", "Laptop prices in Kenya")}${li("/research/tech-prices-kenya", "Tech prices in Kenya")}${li("/hp-vs-dell-vs-lenovo-laptops-kenya", "HP vs Dell vs Lenovo laptops")}</ul>` +
    Object.entries(groupName).filter(([g]) => groups[g]).map(([g, t]) => `<h3>${t}</h3><ul class="ecb-sm-cols">${groups[g].map((d) => li(d.url.replace(SITE, ""), d.content.h1)).join("")}</ul>`).join("") +
    `<h2>Products</h2>` +
    [...LISTED_CATEGORIES.map(([slug]) => slug), "other"].filter((k) => byCat[k]).map((k) => `<h3>${escapeHtml(k === "other" ? "Other products" : catName(k))} (${byCat[k].length})</h3><ul class="ecb-sm-cols">${byCat[k].map((p) => li(`/item/${p.slug}`, listName(p.name))).join("")}</ul>`).join("") +
    `</div>`;
  return shellPage(request, url, {
    h1: "Site map",
    title: "Site Map: All Pages & Products | ECB Technologies",
    description: `Every page on ECB Technologies, Nairobi CBD: categories, laptop guides, price research and all ${total} products, grouped by category.`,
    content,
    crumbs: [],
    modified: (await researchState(env, ctx)).changedAt,
  });
}

// Markdown copy of the categories hub (same links, same counts).
async function categoriesMd(request, ctx) {
  const products = await productList(ctx);
  const counts = {};
  for (const p of products) {
    const ci = CATEGORY_OF[p.slug];
    if (ci !== undefined) counts[CATEGORIES[ci][0]] = (counts[CATEGORIES[ci][0]] || 0) + 1;
  }
  const lines = ["# All categories", "", "> Every product category at ECB Technologies, Nairobi CBD.", "", `Canonical: ${SITE}/categories`, ""];
  for (const [slug, name] of LISTED_CATEGORIES.filter(([slug]) => counts[slug])) {
    lines.push(`## ${name}`, "", `- [${(CATEGORY_SEO[`/category/${slug}`.toLowerCase()] || {}).h1 || name} (${counts[slug]})](${SITE}/category/${slug}.md)`);
    for (const [href, t] of SUBCATEGORIES[slug] || []) lines.push(`- [${t}](${SITE}${href}.md)`);
    lines.push("");
  }
  lines.push("## Guides and research", "", `- [Laptop buying guides](${SITE}/guides.md)`, `- [Price research](${SITE}/research.md)`, `- [Delivery across Kenya](${SITE}/delivery.md)`, "");
  const md = lines.join("\n");
  return new Response(request.method === "HEAD" ? null : md, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "X-Robots-Tag": "noindex, follow", Link: `<${SITE}/categories>; rel="canonical"`, "Cache-Control": "public, max-age=3600", ...corsHeaders() },
  });
}

// ---------- laptop guides (pseo.js) ----------

// Built from the same catalogue snapshot as the research pages. The list of
// live URLs goes to KV for the sitemap Worker (written only when it changes).
let guidesMemo = null;
async function guides(env, ctx) {
  const { products, changedAt } = await researchState(env, ctx);
  // Batches advance by day (Nairobi time), so the day is part of the memo.
  const today = new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);
  // (also rebuilt every 5 minutes, so pruning or turning a template off in KV
  // takes effect without waiting for a price change)
  if (guidesMemo && guidesMemo.changedAt === changedAt && guidesMemo.today === today && Date.now() - guidesMemo.at < 300000) return guidesMemo.built;
  let firstSeen = {};
  let pruned = [];
  let disabled = [];
  let additions = {};
  if (env && env.PAGES) {
    try {
      firstSeen = (await env.PAGES.get("guides-first-seen", { type: "json", cacheTtl: 60 })) || {};
      pruned = (await env.PAGES.get("guides-pruned", { type: "json", cacheTtl: 300 })) || [];
      disabled = (await env.PAGES.get("guides-disabled", { type: "json", cacheTtl: 300 })) || [];
      additions = (await env.PAGES.get("guides-additions", { type: "json", cacheTtl: 300 })) || {};
      // First run: the guides already published went live on 15 Nov.
      if (!Object.keys(firstSeen).length) {
        const prev = await env.PAGES.get("guides-state", { type: "json" });
        for (const u of (prev && prev.urls) || []) firstSeen[u] = "2026-11-15";
      }
    } catch {}
  }
  const built = buildPages(products, { changedAt, firstSeen, pruned, today, disabled, additions });
  built.disabled = disabled;
  built.firstSeen = { ...firstSeen, ...built.newlySeen };
  built.pruned = pruned;
  guidesMemo = { changedAt, today, built, at: Date.now() };
  if (env && env.PAGES) {
    if (Object.keys(built.newlySeen).length || !Object.keys(firstSeen).length) {
      (ctx || NOOP_CTX).waitUntil(env.PAGES.put("guides-first-seen", JSON.stringify(built.firstSeen)));
      // Tell Bing/Yandex (IndexNow) about pages released today, once: only
      // when firstSeen already existed (not on the first backfill run).
      const fresh = Object.keys(built.newlySeen).filter((u) => built.pages.some((d) => d.url === u));
      if (Object.keys(firstSeen).length && fresh.length) (ctx || NOOP_CTX).waitUntil(pingIndexNow(fresh));
    }
    // The sitemap lists published, unpruned guides only.
    const urls = built.pages.filter((d) => !d._pruned).map((d) => d.url);
    try {
      const prev = await env.PAGES.get("guides-state", { type: "json", cacheTtl: 300 });
      if (!prev || prev.changedAt !== changedAt || prev.urls.join() !== urls.join() || !prev.titles) {
        // Titles for the site search's "guides and information" box.
        const titles = {};
        for (const d of built.pages) if (!d._pruned) titles[d.url] = (d.content && d.content.h1) || (d.seo && d.seo.title) || d.url;
        (ctx || NOOP_CTX).waitUntil(env.PAGES.put("guides-state", JSON.stringify({ changedAt, urls, titles })));
      }
    } catch {}
  }
  return built;
}

async function serveGuide(request, url, env, ctx) {
  const path = url.pathname.replace(/\/+$/, "");
  const built = await guides(env, ctx);
  if (path === "/guides") {
    return shellPage(request, url, {
      h1: "Laptop guides",
      title: "Laptop Buying Guides for Kenya | ECB Technologies",
      description: `${built.pages.length} laptop buying guides built from our live catalogue: best laptops by budget, for business, programming, design and gaming, comparisons and series.`,
      content: `<style>${RESEARCH_CSS}${PSEO_CSS}</style>${guidesHubHtml(built)}`,
      crumbs: [],
      modified: built.changedAt,
    });
  }
  const doc = built.pages.find((d) => d.url === SITE + path);
  if (!doc) {
    // A guide that no longer has enough products goes to the hub, never a 404.
    const sk = built.skipped.find((s) => s.url === SITE + path);
    // Merged into another page (same products): that page, permanently.
    if (sk && sk.mergedInto) return Response.redirect(sk.mergedInto, 301);
    // A budget list with too few laptops (e.g. after price changes): the next
    // budget up that is live, so the searcher still gets a price list.
    const bm = path.match(/^\/best\/(.*?)under-(\d+)k-kenya$/);
    if (sk && bm) {
      const up = built.pages
        .map((d) => [d.url, d.url.replace(SITE, "").match(/^\/best\/(.*?)under-(\d+)k-kenya$/)])
        .filter(([, mm]) => mm && mm[1] === bm[1] && +mm[2] > +bm[2])
        .sort((a, b) => +a[1][2] - +b[1][2])[0];
      if (up) return Response.redirect(up[0], 302);
    }
    if (sk) return Response.redirect(`${SITE}/guides`, 302);
    return fetch(new Request(`${SITE}/ecb-not-found-${Date.now()}`, request));
  }
  const ld = `<script type="application/ld+json">${JSON.stringify(doc.schema.structured_data).replace(/</g, "\\u003c")}</script>`;
  const page = await shellPage(request, url, {
    h1: doc.content.h1,
    title: doc.seo.title,
    description: doc.seo.meta_description,
    content: `<style>${RESEARCH_CSS}${PSEO_CSS}</style>${guideHtml(doc)}${ld}`,
    crumbs: [["Guides", "/guides"]],
    modified: built.changedAt,
  });
  if (!doc._pruned) return page;
  // Pruned (no impressions after 90 days): still there for visitors, noindex.
  const out = new HTMLRewriter()
    .on('meta[name="robots"]', {
      element(e) {
        e.setAttribute("content", "noindex, follow");
      },
    })
    .transform(page);
  const res = new Response(out.body, out);
  res.headers.set("X-Robots-Tag", "noindex, follow");
  return res;
}

async function guidePage(request, url, env, ctx) {
  if (hasSession(request)) return serveGuide(request, url, env, ctx);
  // Keyed by catalogue version and release day: which guides are live (and so
  // linked) changes with both.
  await guides(env, ctx);
  const sig = guidesMemo ? `${Date.parse(guidesMemo.changedAt) || 0}-${guidesMemo.today}` : "0";
  const key = `${SITE}/__ecb/guides/v${VERSION}-${sig}${SKIN ? "s" + SKIN_ID : ""}${url.pathname.replace(/\/+$/, "")}`;
  const hit = await caches.default.match(key);
  if (hit) return new Response(hit.body, { headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "no-cache, private", "X-Robots-Tag": "index, follow", "X-ECB-Cache": "HIT" } });
  const res = await serveGuide(request, url, env, ctx);
  if (res.status !== 200) return res;
  const html = await res.text();
  ctx.waitUntil(caches.default.put(key, new Response(html, { headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "public, max-age=3600" } })));
  return new Response(html, { headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "no-cache, private", "X-Robots-Tag": "index, follow", "X-ECB-Cache": "MISS" } });
}

async function serveGuideMd(request, path, negotiated, env, ctx) {
  const built = await guides(env, ctx);
  const doc = built.pages.find((d) => d.url === SITE + path);
  if (path !== "/guides" && !doc) return new Response(notFoundMd(path), { status: 404, headers: { "Content-Type": "text/markdown; charset=utf-8", "X-Robots-Tag": "noindex" } });
  const md = doc ? guideMarkdown(doc) : guidesHubMarkdown(built);
  const canonical = `${SITE}${path}`;
  const headers = {
    "Content-Type": "text/markdown; charset=utf-8",
    "X-Markdown-Tokens": String(Math.ceil(md.length / 4)),
    "X-Robots-Tag": "noindex, follow",
    "Content-Location": canonical,
    Link: `<${canonical}>; rel="canonical", ${DESCRIBED_BY}`,
    "Last-Modified": new Date(built.changedAt).toUTCString(),
    "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    ...corsHeaders(),
  };
  if (negotiated) headers.Vary = "Accept";
  return new Response(request.method === "HEAD" ? null : md, { headers });
}

// Every guide in the pSEO JSON format, plus every candidate that was rejected.
async function guidesJson(request, env, ctx) {
  const built = await guides(env, ctx);
  const body = JSON.stringify({ site: SITE, generated: built.changedAt, count: built.pages.length, first_published: built.firstSeen, pruned: built.pruned, disabled_templates: built.disabled || [], templates: Object.fromEntries(built.pages.map((d) => [d.url, d._template])), pages: built.pages.map(publicJson), skipped: built.skipped }, null, 1);
  return new Response(request.method === "HEAD" ? null : body, {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=600, s-maxage=3600", "X-Robots-Tag": "noindex", ...corsHeaders() },
  });
}

// "Where to buy" facts for the cite section (from /laptop-shop-nairobi).
function localCite(built) {
  const d = built.pages.find((x) => x.url === `${SITE}/laptop-shop-nairobi`);
  if (!d) return [];
  return [`- [Where to buy laptops and phones in Nairobi](${d.url}.md)`, `  - ${d.content.introduction} (${d.url})`, ...d.content.faq.slice(0, 3).map((f) => `  - ${f.question} ${f.answer} (${d.url}#faq)`)];
}

async function llmsWithResearch(env, ctx) {
  const { studies: all, products } = await studies(env, ctx).then(async (r) => ({ ...r, products: await productList(ctx) }));
  const base = llmsSpec(products);
  const research = [
    "## Research (original statistics from our catalogue)",
    `- [Research hub](${SITE}/research.md): every report`,
    ...Object.entries(all).map(([slug, s]) => `- [${STUDIES[slug].title(s, new Date().getFullYear())}](${SITE}/research/${slug}.md): ${s.findings[0] ? s.findings[0].text : STUDIES[slug].question}`),
    "",
    citeSection(all),
    ...localCite(await guides(env, ctx)),
    "",
    "## Laptop guides (built from the live catalogue)",
    `- [All guides](${SITE}/guides.md)`,
    ...(await guides(env, ctx)).pages.filter((d) => !d._pruned).map((d) => `- [${d.content.h1}](${d.url}.md): ${d.seo.meta_description}`),
    "",
  ].join("\n");
  return base.replace("## Core pages", `${research}\n## Core pages`);
}

// Sends every sitemap URL to IndexNow. Needs ?token=<INDEXNOW_TOKEN>.
// Where /review sends customers. Replace with the profile's own review link:
// Google Business Profile → "Ask for reviews" → copy (g.page/r/…/review),
// which opens the review box directly. Until then: the profile itself.
const REVIEW_URL = "https://share.google/56ymLkB3i6DS0HHvJ";

// Submit URLs to IndexNow (Bing, Yandex and partners share submissions).
async function pingIndexNow(urls) {
  const body = JSON.stringify({ host: "www.ecbtechkenya.com", key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList: urls.slice(0, 10000) });
  try {
    await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body });
  } catch {}
}

async function indexNow(url, env) {
  if (!env.INDEXNOW_TOKEN || url.searchParams.get("token") !== env.INDEXNOW_TOKEN) return new Response("Not found", { status: 404 });
  // The URL list comes in the POST body (the published sitemap); a Worker's
  // own request for /sitemap.xml would reach the shop, which has none.
  let urls = [];
  try {
    urls = (await url.request.json()).filter((u) => typeof u === "string" && u.startsWith(`${SITE}/`));
  } catch {}
  if (!urls.length) return new Response(JSON.stringify({ submitted: 0, error: "POST a JSON array of URLs" }), { status: 400 });
  const body = JSON.stringify({ host: "www.ecbtechkenya.com", key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList: urls.slice(0, 10000) });
  const results = {};
  for (const endpoint of ["https://www.bing.com/indexnow", "https://yandex.com/indexnow", "https://api.indexnow.org/indexnow"]) {
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body });
      results[endpoint] = `${res.status} ${(await res.text()).slice(0, 120)}`;
    } catch (e) {
      results[endpoint] = `error ${e.message}`;
    }
  }
  return new Response(JSON.stringify({ submitted: urls.length, results }), { headers: { "Content-Type": "application/json" } });
}

function ogImage() {
  const bin = Uint8Array.from(atob(OG_PNG_BASE64), (c) => c.charCodeAt(0));
  return new Response(bin, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=604800" } });
}

// Account, cart, checkout, agent and rider pages: unchanged, but kept out of
// search results.
const PRIVATE = /^\/(user|vendor|rider|agent|cart|carts|checkout|wishlist|compare|login|register)(\/|$)/i;
// Checkout address: no postal code (hidden, never required), and the city is
// a free-text town box: the shop's city list only had Nairobi and its admin
// "Create City" form fails, so customers in all 47 counties pick their county
// (state) and type their town.
const CHECKOUT_ADDRESS_JS = `(function(){function go(){document.querySelectorAll('input[name="customer_zip"],input[name="shipping_zip"]').forEach(function(i){i.required=false;var c=i.closest('[class*="col-"]')||i.parentNode;c.style.display='none'});var s=document.querySelector('select[name="customer_city"]');if(s&&!document.getElementById('ecb-town')){var i=document.createElement('input');i.type='text';i.name='customer_city';i.id='ecb-town';i.className='ecb-input';i.placeholder='Town (e.g. Thika, Eldoret, Kisumu)';i.required=true;i.autocomplete='address-level2';var n=s.nextElementSibling;if(n&&/nice-select/.test(n.className))n.style.display='none';s.removeAttribute('name');s.removeAttribute('required');s.style.display='none';s.parentNode.insertBefore(i,s);var l=s.closest('[class*="col-"]');var lab=l&&l.querySelector('label');if(lab)lab.textContent='Town'}var st=document.querySelector('label[for="customer_state"],label[for="state"]');if(st)st.textContent='County';var ss=document.querySelector('select[name="customer_state"]');if(ss&&!ss.__dd){ss.__dd=1;new MutationObserver(function(){var seen={};[].slice.call(ss.options).forEach(function(o){var k=o.textContent.trim();if(seen[k])o.remove();seen[k]=1});if(window.jQuery&&jQuery.fn.niceSelect)jQuery(ss).niceSelect('update')}).observe(ss,{childList:true})}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();`;
const COD_GATE_JS = `(function(){function save(){try{var ship=document.querySelector('select[name="shipping"]'),pick=ship&&/pickup/i.test(ship.value);var diff=document.querySelector('input[name="is_shipping"]');var c='';if(diff&&diff.checked){var t=document.querySelector('input[name="shipping_state"],input[name="shipping_city"]');c=t?t.value:''}else{var s=document.querySelector('select[name="customer_state"]');c=s&&s.selectedIndex>=0?s.options[s.selectedIndex].text:''}sessionStorage.setItem('ecb-county',pick?'pickup':c)}catch(e){}}var f=document.querySelector('form[action*="step1/submit"]');if(f)f.addEventListener('submit',save,true);var cod=document.querySelector('[data-ecb-cod]');if(cod){var v='';try{v=sessionStorage.getItem('ecb-county')||''}catch(e){}if(/nairobi|pickup/i.test(v))cod.removeAttribute('hidden');else cod.remove()}})();`;
const PAYSTACK_FIRST_JS = `(function(){function go(){var opts=[].slice.call(document.querySelectorAll('.ecb-payment-option,[data-form]'));var ps=opts.filter(function(el){return /paystack/i.test((el.getAttribute('data-form')||'')+' '+el.textContent);})[0];if(!ps)return;var parent=ps.parentNode;if(parent&&parent.firstElementChild!==ps)parent.insertBefore(ps,parent.firstElementChild);if(!/selected|active/.test(ps.className)){ps.click();}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();`;

// Header "Agent Login" buttons point to the reseller page (account and checkout pages too).
const RESELLER_LINK = {
  element(e) {
    if (/\/rider\/login$/.test(e.getAttribute("href") || "")) { e.remove(); return; }
    if (/\/user\/vendor-login$/.test(e.getAttribute("href") || "")) {
      e.setAttribute("href", `${SITE}/resellers`);
      e.setInnerContent("Resellers");
    }
  },
};

async function privatePage(request, url) {
  const res = await privatePageInner(request, url);
  if (/^\/(admin|rider|vendor)(\/|$)/.test(url.pathname) || !(res.headers.get("Content-Type") || "").includes("text/html")) return res;
  const rw = new HTMLRewriter().on("a.ecb-topbar__login-btn, a.ecb-mm-auth-btn", RESELLER_LINK);
  if (/^\/(checkout|carts?)(\/|$)/.test(url.pathname)) rw.on("body", { element(e) { e.append(RESELLER_BAR, { html: true }); } });
  return rw.transform(res);
}

async function privatePageInner(request, url) {
  const res = await fetch(request);
  const isHtmlRes = (res.headers.get("Content-Type") || "").includes("text/html");
  if (url.pathname === "/admin/login" && isHtmlRes) {
    // The theme shows "Credentials Doesn't Match" below the fold, so a wrong
    // password looked like "nothing happens". Pin messages to the top.
    const out = new Response(res.body, res);
    out.headers.set("X-Robots-Tag", "noindex, nofollow");
    return new HTMLRewriter()
      .on("head", {
        element(e) {
          e.append('<style>.alert{position:fixed!important;top:16px!important;left:50%!important;transform:translateX(-50%)!important;z-index:99999!important;width:min(560px,92vw)!important;box-shadow:0 8px 24px rgba(0,0,0,.18)!important}</style>', { html: true });
        },
      })
      .transform(out);
  }
  if (!PRIVATE.test(url.pathname) || !isHtmlRes) return res;
  const out = new Response(res.body, res);
  out.headers.set("X-Robots-Tag", "noindex, follow");
  // Theme bug: cart and checkout call jQuery's counterUp plugin without
  // loading it, which throws on every page load. A no-op stub right after
  // jQuery keeps later scripts (and the Paystack popup) error-free.
  const COUNTER_STUB = '<script>if(window.jQuery&&!jQuery.fn.counterUp)jQuery.fn.counterUp=function(){return this};</script>';
  if (/^\/(carts?|checkout)(\/|$)/.test(url.pathname)) {
    return new HTMLRewriter()
      .on("link[rel]", ICON_SWAP)
      .on("head", {
        element(e) {
          e.append(ICON_LINKS + analyticsTags(url), { html: true });
        },
      })
      .on("script:not([src])", scriptFilter())
      .on("noscript", scriptFilter())
      .on("footer, footer *", {
        text(t) {
          if (/Techmart|Iconic Business Centre/i.test(t.text)) t.replace(fixAddress(t.text));
        },
      })
      .on('script[src*="jquery.min.js"]', {
        element(e) {
          e.after(COUNTER_STUB, { html: true });
        },
      })
      .on("body", {
        element(e) {
          e.prepend(NOTICE_HTML, { html: true });
          e.append(PREDICTIVE_TAG, { html: true });
          e.append(RESELLER_BAR, { html: true });
          if (/^\/checkout(\/|$)/.test(url.pathname)) e.append(`<script>${PAYSTACK_FIRST_JS}${CHECKOUT_ADDRESS_JS}${COD_GATE_JS}</script>`, { html: true });
        },
      })
      // Pay on delivery: Nairobi deliveries and pickup only (hidden otherwise by CHECKOUT_ADDRESS_JS).
      .on('label.ecb-payment-option[data-form*="/cod-submit"]', {
        element(e) {
          e.setAttribute("data-ecb-cod", "1");
          e.setAttribute("hidden", "");
        },
      })
      .on('label.ecb-payment-option[data-form*="/cod-submit"] .ecb-payment-info__name', {
        text(t) {
          if (/Cash On Delivery/i.test(t.text)) t.replace("Pay on delivery (Nairobi only)");
        },
      })
      .on('label.ecb-payment-option[data-form*="/cod-submit"] .ecb-payment-info__sub', {
        text(t) {
          if (/cash upon delivery/i.test(t.text)) t.replace("Pay by M-Pesa or cash when your order arrives. For deliveries within Nairobi and pickup at our shop.");
        },
      })
      .on(".ecb-payment-info__sub", {
        text(t) {
          if (/^\s*Use Paystac\s*$/.test(t.text)) t.replace("Pay securely by M-Pesa or card");
        },
      })
      // The shop's phone on the order summary was a placeholder.
      .on(".ecb-vendor-strip__item span", {
        text(t) {
          if (/^\s*0900000\s*$/.test(t.text)) t.replace("0717 040 531");
        },
      })
      .transform(out);
  }
  if (/^\/checkout(\/|$)/.test(url.pathname)) {
    // Paystack is the primary payment method: when the shop offers it (it's
    // switched on in the admin), list it first and select it by default.
    return new HTMLRewriter()
      .on("body", {
        element(e) {
          e.append(`<script>${PAYSTACK_FIRST_JS}</script>`, { html: true });
        },
      })
      .transform(out);
  }
  if (!SKIN) return out;
  // Same look on account, cart and checkout pages (styles only).
  return new HTMLRewriter()
    .on("head", {
      element(e) {
        e.append(`<link rel="stylesheet" href="${SKIN_FONTS}"><style id="ecb-skin">${SKIN_CSS}</style>`, { html: true });
      },
    })
    .transform(out);
}

// Every page of a category listing (12 products per page).
const PER_PAGE = 12;
function paginationHtml(url, seo) {
  const count = seo.type === "category" && seo.category && seo.category.count;
  if (!count) return null;
  const pages = Math.ceil(count / PER_PAGE);
  if (pages <= 1) return null;
  const cur = Math.min(Math.max(parseInt(url.searchParams.get("page") || "1", 10) || 1, 1), pages);
  const href = (n) => {
    const u = new URL(url.pathname, SITE);
    for (const [k, v] of url.searchParams) if (k !== "page") u.searchParams.set(k, v);
    if (n > 1) u.searchParams.set("page", String(n));
    return u.toString();
  };
  const name = escapeHtml((seo.category.name || "products").replace(/&amp;/g, "&"));
  const li = [];
  li.push(cur > 1 ? `<li><a href="${href(cur - 1)}" rel="prev" aria-label="Previous page of ${name}">‹</a></li>` : `<li class="disabled"><span aria-hidden="true">‹</span></li>`);
  for (let n = 1; n <= pages; n++) {
    li.push(n === cur ? `<li class="active" aria-current="page"><a href="${href(n)}">${n}</a></li>` : `<li><a href="${href(n)}" aria-label="${name}, page ${n}">${n}</a></li>`);
  }
  li.push(cur < pages ? `<li><a href="${href(cur + 1)}" rel="next" aria-label="Next page of ${name}">›</a></li>` : `<li class="disabled"><span aria-hidden="true">›</span></li>`);
  return li.join("");
}

// Product addresses: the shop has switched between two sets of slugs (new
// ones on 14 Nov, the old ones back on 16 Nov), so a redirect is only made
// when the requested slug is NOT live and a related slug (either direction,
// or a merged duplicate's kept listing) IS live. Without a live list, no
// product redirects are made at all.
let LIVE = null;
let LIVE_AT = 0;
let LAST_DUPES_SIG = null;
const REVERSE = {};
for (const [a, b] of Object.entries(REDIRECTS)) REVERSE[b] = a;
async function loadLive(ctx) {
  if (LIVE && Date.now() - LIVE_AT < 600000) return LIVE;
  const list = await productList(ctx || NOOP_CTX);
  if (list.length >= MIN_PRODUCTS_ABSOLUTE) {
    LIVE = new Set(list.map((p) => p.slug));
    LIVE_AT = Date.now();
    const dupes = liveDupes(list);
    setLiveDupes(dupes);
    // The sitemap Worker leaves these copies out (their canonical is elsewhere).
    const sig = Object.keys(dupes).sort().join(",");
    if (ENV && ENV.PAGES && sig !== LAST_DUPES_SIG) {
      LAST_DUPES_SIG = sig;
      try {
        const prev = await ENV.PAGES.get("dupes-live", { type: "json", cacheTtl: 300 });
        if (!prev || Object.keys(prev).sort().join(",") !== sig) await ENV.PAGES.put("dupes-live", JSON.stringify(dupes));
      } catch {}
    }
  }
  return LIVE;
}
// Same product listed twice: the slug without its random suffix and the
// price match. The list is newest first, so the last one is the oldest.
export function liveDupes(list) {
  const groups = {};
  for (const p of list) {
    const base = p.slug.replace(/-[a-z0-9]{9,10}$/, "");
    const g = (groups[`${base}|${p.price}`] = groups[`${base}|${p.price}`] || []);
    if (!g.includes(p.slug)) g.push(p.slug);
  }
  const map = {};
  for (const slugs of Object.values(groups)) {
    if (slugs.length < 2) continue;
    const keep = slugs[slugs.length - 1];
    for (const s of slugs.slice(0, -1)) map[s] = keep;
  }
  // Same price, and one address is the other cut short (the shop trims long
  // names), e.g. "...-fhd-at-288hz-dual-tqt676ow6" and
  // "...-fhd-at-288hz-dual-mode-gaming-kka726pdc": the same product twice.
  // At least 6 words in common so short generic names never match.
  const byPrice = {};
  for (const p of list) (byPrice[p.price] = byPrice[p.price] || []).push(p.slug);
  for (const slugs of Object.values(byPrice)) {
    if (slugs.length < 2) continue;
    const bases = slugs.map((x) => [x, x.replace(/-[a-z0-9]{9,10}$/, "")]);
    for (const [a, ba] of bases) {
      for (const [b, bb] of bases) {
        if (a === b || map[a] || map[b] || bb.length <= ba.length) continue;
        if (bb.startsWith(ba + "-") && ba.split("-").length >= 6) map[a] = b; // keep the fuller name
      }
    }
  }
  return map;
}

export function liveSlugFor(slug) {
  // Renamed in the admin: the new address is known exactly; never send a
  // renamed product's new address back to an old one.
  if (SLUG_RENAMES[slug]) {
    let to = SLUG_RENAMES[slug];
    for (let i = 0; i < 5 && SLUG_RENAMES[to]; i++) to = SLUG_RENAMES[to];
    return to;
  }
  if (RENAMED_TO.has(slug)) return null;
  if (!LIVE || LIVE.has(slug)) return null;
  const seen = new Set([slug]);
  const queue = [slug];
  while (queue.length) {
    const s = queue.shift();
    for (const n of [REDIRECTS[s], REVERSE[s], DUPE_REDIRECTS[s]]) {
      if (!n || seen.has(n)) continue;
      if (LIVE.has(n)) return n;
      seen.add(n);
      queue.push(n);
    }
  }
  // Renamed in the admin (same name part, new code at the end): redirect when
  // exactly one live product shares the name part.
  const base = slugBase(slug);
  const same = [...LIVE].filter((s) => slugBase(s) === base);
  return same.length === 1 ? same[0] : null;
}

// ---------- legacy addresses (the site was WordPress/WooCommerce before) ----------

const CAT_WORDS = [
  [/laptop|notebook|thinkpad|elitebook|probook|latitude|zbook|xps|macbook|ideapad|yoga|surface|omen|victus|chromebook|computer/, "laptops"],
  [/iphone|samsung|galaxy|pixel|phone|smartphone|tablet|ipad|tecno|infinix|oppo|redmi|xiaomi|nokia/, "smartphones"],
  [/printer|ecosys|laserjet|epson|canon|kyocera|toner|ink/, "printers"],
  [/monitor|odyssey|gaming|playstation|ps5|xbox|console|controller/, "gaming"],
  [/earbud|headphone|headset|speaker|audio|airpod|buds|jbl/, "Audio-Accessories"],
  [/charger|cable|case|cover|power-?bank|mobile-accessor|screen-protector|watch/, "Mobile-Accessories"],
  [/keyboard|mouse|accessor|bag|hdd|ssd|flash|ram|router|adapter|dock|webcam/, "Computing-Accessories"],
];
const BRAND_PAGES = { hp: "/laptops/hp-laptops-kenya", lenovo: "/laptops/lenovo-laptops-kenya", dell: "/laptops/dell-laptops-kenya" };
const tokensOf = (slug) => new Set(slug.toLowerCase().replace(/-[a-z0-9]{9,10}$/, "").split(/[^a-z0-9]+/).filter((w) => w && !["price", "in", "kenya", "the", "with", "and", "gb", "for"].includes(w)));
function bestProduct(oldSlug) {
  if (!LIVE) return null;
  const want = tokensOf(oldSlug);
  if (want.size < 2) return null;
  let best = null;
  let bestScore = 0;
  for (const slug of LIVE) {
    const have = tokensOf(slug);
    let shared = 0;
    for (const w of want) if (have.has(w)) shared++;
    const score = shared / (want.size + have.size - shared);
    if (score > bestScore) [best, bestScore] = [slug, score];
  }
  return bestScore >= 0.5 ? best : null;
}
const categoryFor = (text) => {
  const hit = CAT_WORDS.find(([re]) => re.test(text.toLowerCase()));
  return hit ? `/category/${hit[1]}` : "/category";
};
const STATIC_LEGACY = {
  "/shop": "/category", "/store": "/category", "/products": "/category", "/blog": "/guides", "/news": "/guides",
  "/about-us": "/about", "/contact-us": "/contact", "/home": "/", "/index.php": "/", "/cart": "/carts", "/my-account": "/user/login",
  "/wishlist": "/carts", "/delivery-information": "/delivery", "/shipping": "/delivery", "/privacy-policy": "/privacy", "/terms-and-conditions": "/terms",
  "/sitemap": "/site-map", "/sitemap.html": "/site-map",
};

// Returns a full URL to 301 to, 410 for dead WordPress internals, or null.
async function legacyTarget(url, ctx) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const q = url.searchParams;
  if (path === "/" && q.has("s")) return `${SITE}/category?search=${encodeURIComponent(q.get("s") || "")}`;
  if (path === "/" && (q.has("p") || q.has("page_id") || q.has("post_type") || q.has("product") || q.has("add-to-cart"))) return `${SITE}/`;
  if (path === "/search") return `${SITE}/category?search=${encodeURIComponent(q.get("q") || q.get("search") || "")}`;
  // Searches typed into old or guessed addresses keep their words.
  const sm = path.match(/^\/search\/([^/]+)$/);
  if (sm) {
    let term = sm[1];
    try { term = decodeURIComponent(term); } catch {}
    return `${SITE}/category?search=${encodeURIComponent(term.replace(/[-+]/g, " "))}`;
  }
  if (/^\/(products|shop)$/.test(path) && (q.get("search") || q.get("q") || q.get("s"))) return `${SITE}/category?search=${encodeURIComponent(q.get("search") || q.get("q") || q.get("s"))}`;
  if (STATIC_LEGACY[path]) return SITE + STATIC_LEGACY[path];
  if (/^\/(wp-admin|wp-login\.php|wp-content|wp-includes|wp-json|xmlrpc\.php|feed|comments|author|tag)(\/|$)/.test(path)) return 410;
  if (/^\/\d{4}\/\d{2}(\/|$)/.test(path) || /^\/page\/\d+$/.test(path)) return path.startsWith("/page/") ? `${SITE}/` : 410;
  let m;
  // The previous platform's product pages (/products/<slug>).
  if ((m = path.match(/^\/products\/([^/]+)$/))) {
    let slug = m[1];
    try { slug = decodeURIComponent(slug); } catch {}
    const t = LEGACY_PRODUCTS[slug] || LEGACY_PRODUCTS[m[1]];
    if (t === "GONE") return 410;
    if (t) return SITE + t;
    await loadLive(ctx);
    const hit = bestProduct(slug);
    return SITE + (hit ? `/item/${hit}` : categoryFor(slug));
  }
  if ((m = path.match(/^\/product\/([^/]+)$/))) {
    await loadLive(ctx);
    const slug = decodeURIComponent(m[1]);
    const hit = bestProduct(slug);
    return SITE + (hit ? `/item/${hit}` : categoryFor(slug));
  }
  if ((m = path.match(/^\/product-(?:category|cat)\/(.+)$/))) return SITE + categoryFor(decodeURIComponent(m[1]));
  if ((m = path.match(/^\/(?:product-tag|brand|product-brand)\/([^/]+)$/))) {
    const t = decodeURIComponent(m[1]).toLowerCase();
    return SITE + (BRAND_PAGES[t] || categoryFor(t));
  }
  return null;
}

// Pages merged into another (keyword map: one page per keyword cluster).
const PAGE_REDIRECTS = {
  "/laptop-prices-in-kenya": "/research/laptop-prices-kenya",
  // Renamed on publication day (shorter URL); the first address was live briefly.
  "/learn/windows-11-home-vs-pro-and-reset-guide": "/learn/windows-11-home-vs-pro",
};

// Category addresses in their canonical spelling (the shop answers any
// capitalisation, and each copy declared itself canonical: Google's
// "Duplicate without user-selected canonical").
const CATEGORY_CASE = (() => {
  const m = {};
  for (const [slug] of CATEGORIES) m[`/category/${slug}`.toLowerCase()] = `/category/${slug}`;
  for (const list of Object.values(SUBCATEGORIES)) for (const [href] of list) m[href.toLowerCase()] = href;
  return m;
})();

export function finalUrl(url) {
  let path = url.pathname;
  // /index.php/<page> is a full copy of <page>.
  if (/^\/index\.php\//i.test(path)) path = path.slice(10) || "/";
  if (path.length > 1 && path.endsWith("/") && !path.startsWith("/admin")) path = path.replace(/\/+$/, "") || "/";
  if (/^\/category\//i.test(path) && CATEGORY_CASE[path.toLowerCase()]) path = CATEGORY_CASE[path.toLowerCase()];
  if (/^\/item\//i.test(path) && !path.startsWith("/item/")) path = "/item/" + path.slice(6);
  if (PAGE_REDIRECTS[path]) path = PAGE_REDIRECTS[path];
  if (path.startsWith("/item/")) {
    const to = liveSlugFor(path.slice(6));
    if (to) path = `/item/${to}`;
  }
  if (url.hostname === "www.ecbtechkenya.com" && path === url.pathname) return null;
  return `${SITE}${path}${url.search}`;
}

// Header "Agent Login" links now point to the reseller page.
function resellerLinks(html) {
  html = html.replace(/<a href="[^"]*\/rider\/login"[^>]*class="(?:ecb-topbar__login-btn|ecb-mm-auth-btn[^"]*)"[^>]*>[\s\S]*?<\/a>/g, "");
  return html.replace(/(<a href=")[^"]*\/user\/vendor-login("[^>]*class="(?:ecb-topbar__login-btn|ecb-mm-auth-btn[^"]*)"[^>]*>)\s*Agent Login\s*(<\/a>)/g, `$1${SITE}/resellers$2Resellers$3`);
}

function hasSession(request) {
  return /(^|;\s*)(laravel_session|XSRF-TOKEN)=/.test(request.headers.get("Cookie") || "");
}

function isHtml(res) {
  return res.status === 200 && (res.headers.get("Content-Type") || "").includes("text/html");
}

// Live page from the shop, sped up (visitors with a session).
async function live(request, ctx) {
  const res = await fetch(request);
  if (!isHtml(res)) return res;
  const url = new URL(request.url);
  const out = await rewriteText(res, url);
  // Signed-in visitors on a product page: "Copy my reseller link" box.
  if (/^\/item\/[^/]+$/.test(url.pathname) && !/^\/item\/(quick|show|compare)$/.test(url.pathname)) {
    return new HTMLRewriter().on("body", { element(e) { e.append(RESELLER_BOX, { html: true }); } }).transform(out);
  }
  return out;
}

async function primeReferral(request, code) {
  const res = await fetch(`${SITE}/?reff=${encodeURIComponent(code)}`, { headers: { Cookie: request.headers.get("Cookie") || "", "User-Agent": request.headers.get("User-Agent") || "Mozilla/5.0" }, redirect: "manual" });
  if (res.body) await res.body.cancel();
}

// Public branding for a reseller (shop name, logo, WhatsApp, tagline), from the shop.
async function resellerInfo(kind, value) {
  try {
    const res = await fetch(`${SITE}/reseller-info?${kind}=${encodeURIComponent(value)}`, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!res.ok) return null;
    const j = await res.json();
    return j && j.ok && /^[A-Za-z0-9]+$/.test(j.code) ? j : null;
  } catch (_) { return null; }
}

async function referralPage(request, url, ctx, knownInfo) {
  const code = (knownInfo && knownInfo.code) || url.searchParams.get("reff");
  const infoP = knownInfo ? Promise.resolve(knownInfo) : resellerInfo("c", code);
  const cookie = request.headers.get("Cookie") || "";
  const prime = await fetch(`${SITE}/?reff=${encodeURIComponent(code)}`, { headers: { Cookie: cookie, "User-Agent": request.headers.get("User-Agent") || "Mozilla/5.0" }, redirect: "manual" });
  const set = typeof prime.headers.getSetCookie === "function" ? prime.headers.getSetCookie() : [];
  if (prime.body) ctx.waitUntil(prime.body.cancel());
  const jar = new Map(cookie.split(/;\s*/).filter(Boolean).map((c) => [c.split("=")[0], c]));
  for (const c of set) { const kv = c.split(";")[0]; jar.set(kv.split("=")[0], kv); }
  const headers = new Headers(request.headers);
  headers.set("Cookie", [...jar.values()].join("; "));
  const res = await live(new Request(request, { headers }), ctx);
  const out = new Response(res.body, res);
  const got = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  if (!got.length) for (const c of set) out.headers.append("Set-Cookie", c);
  out.headers.set("Cache-Control", "private, no-store");
  if (/^[A-Za-z0-9]+$/.test(code)) out.headers.append("Set-Cookie", `ecb_reff=${code}; Max-Age=2592000; Path=/; Secure; SameSite=Lax`);
  const info = await infoP;
  if (info) {
    const b = { n: String(info.name || "").slice(0, 60), l: info.logo || "", p: String(info.phone || "").slice(0, 20), t: String(info.tagline || "").slice(0, 120), s: info.slug || "" };
    out.headers.append("Set-Cookie", `ecb_rshop=${encodeURIComponent(JSON.stringify(b))}; Max-Age=2592000; Path=/; Secure; SameSite=Lax`);
  } else {
    out.headers.append("Set-Cookie", "ecb_rshop=; Max-Age=0; Path=/; Secure; SameSite=Lax");
  }
  return out;
}

// Co-branding bar for customers who arrived through a reseller's link: their shop
// name, logo and WhatsApp, read from the ecb_rshop cookie (the page itself is shared by all).
const RESELLER_BAR = `<script>(function(){try{var m=document.cookie.match(/(?:^|; )ecb_rshop=([^;]+)/);if(!m)return;var b=JSON.parse(decodeURIComponent(m[1]));if(!b||!b.n)return;var d=document.createElement("div");d.id="ecb-rbar";d.style.cssText="background:#1a2840;color:#fff;font:14px/1.3 system-ui,-apple-system,Segoe UI,sans-serif;padding:8px 14px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;text-align:center";if(/^https:\\/\\/www\\.ecbtechkenya\\.com\\/assets\\/images\\/resellers\\/r\\d+-\\d+\\.(png|jpe?g|webp)$/.test(b.l)){var i=document.createElement("img");i.src=b.l;i.alt="";i.style.cssText="height:30px;max-width:110px;object-fit:contain;background:#fff;border-radius:4px;padding:2px";d.appendChild(i)}var n=document.createElement("strong");n.textContent=b.n;d.appendChild(n);var t=document.createElement("span");t.style.opacity=".85";t.textContent=b.t||"";d.appendChild(t);var p=String(b.p||"").replace(/[^0-9]/g,"");if(p.length>=9){if(p.charAt(0)==="0")p="254"+p.slice(1);var a=document.createElement("a");a.href="https://wa.me/"+p+"?text="+encodeURIComponent("Hi "+b.n+", I saw this on ECB Technologies: "+location.href);a.target="_blank";a.rel="noopener";a.textContent="WhatsApp "+b.n;a.style.cssText="background:#25d366;color:#fff;padding:5px 12px;border-radius:14px;font-weight:600;text-decoration:none";d.appendChild(a)}document.body.insertBefore(d,document.body.firstChild)}catch(e){}})()</script>`;

// Shown only when the visitor is signed in and the shop gives them a referral code.
const RESELLER_BOX = `<div id="ecb-rsl" hidden style="max-width:1200px;margin:16px auto;padding:16px 18px;border:2px solid #1a2840;border-radius:10px;background:#f7f9fc;font-size:15px"><strong>Reseller link for this product</strong> <span style="color:#555">(earn KSh 1,000 per laptop, desktop or phone sold)</span><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input id="ecb-rsl-u" readonly style="flex:1;min-width:220px;padding:10px;border:1px solid #c8d0dc;border-radius:6px;font-size:14px"><button type="button" id="ecb-rsl-c" style="padding:10px 16px;border:0;border-radius:6px;background:#1a2840;color:#fff;font-weight:600">Copy link</button><a id="ecb-rsl-w" target="_blank" rel="noopener" style="padding:10px 16px;border-radius:6px;background:#25d366;color:#fff;font-weight:600;text-decoration:none">Share on WhatsApp</a></div></div><script>(async()=>{try{const r=await fetch("/user/affilate/program",{credentials:"same-origin",redirect:"manual"});if(!r.ok)return;const m=(await r.text()).match(/[?&]reff=([A-Za-z0-9]+)/);if(!m)return;const u=location.origin+location.pathname+"?reff="+m[1],b=document.getElementById("ecb-rsl"),i=document.getElementById("ecb-rsl-u");i.value=u;document.getElementById("ecb-rsl-w").href="https://wa.me/?text="+encodeURIComponent(document.title.split("|")[0].trim()+" "+u);document.getElementById("ecb-rsl-c").onclick=async e=>{try{await navigator.clipboard.writeText(u)}catch(_){i.select();document.execCommand("copy")}e.target.textContent="Copied"};const t=document.querySelector(".ecb-pd, .product-details-page, main")||document.body.lastElementChild;t.parentNode.insertBefore(b,t.nextSibling);b.hidden=false}catch(_){}})()</script>`;

// ---------- A. page cache ----------

function cacheKey(url) {
  const k = new URL(url);
  for (const p of [...k.searchParams.keys()]) if (/^(utm_|fbclid|gclid|msclkid|_ga)/i.test(p)) k.searchParams.delete(p);
  k.searchParams.sort();
  return `https://www.ecbtechkenya.com/__ecb/page/v${VERSION}${SKIN ? "s" + SKIN_ID : ""}/${k.host}${k.pathname}${k.search}`;
}

function kvSeconds(url) {
  if (url.search) return 0;
  if (KV_FRESH_SECONDS[url.pathname]) return KV_FRESH_SECONDS[url.pathname];
  if (/^\/category\/[a-z0-9-]+$/i.test(url.pathname)) return KV_CATEGORY_SECONDS;
  return 0;
}

function toVisitor(body, at, how, robots) {
  return new Response(body, {
    status: 200,
    headers: {
      "X-Robots-Tag": robots || "index, follow",
      "Content-Type": "text/html; charset=UTF-8",
      "Cache-Control": "no-cache, private",
      "X-ECB-Speed": VERSION,
      "X-ECB-Cache": `${how}; age=${Math.max(0, Math.round((Date.now() - at) / 1000))}`,
    },
  });
}

async function cached(request, url, env, ctx) {
  const key = cacheKey(url);
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) {
    const at = Number(hit.headers.get("X-ECB-At")) || 0;
    if (Date.now() - at > FRESH_SECONDS * 1000) ctx.waitUntil(refresh(url, key, env, ctx));
    return toVisitor(hit.body, at, "HIT", hit.headers.get("X-ECB-Robots"));
  }

  const kvTtl = kvSeconds(url);
  if (kvTtl && env.PAGES) {
    const { value, metadata } = await env.PAGES.getWithMetadata(key, { type: "text", cacheTtl: 60 });
    if (value) {
      const at = (metadata && metadata.at) || 0;
      ctx.waitUntil(store(cache, key, value, at));
      if (Date.now() - at > FRESH_SECONDS * 1000) ctx.waitUntil(refresh(url, key, env, ctx));
      return toVisitor(value, at, "GLOBAL", /<meta name="robots" content="noindex/.test(value) ? "noindex, follow" : "index, follow");
    }
  }

  // Not cached here yet: the visitor gets the live page (with their new
  // session), and an anonymous copy is saved for the next visitor.
  // The shop's server sometimes answers 500/502/503 under load; these clear
  // within a second, so retry twice before passing an error on (Google
  // slows crawling and drops pages that keep returning 5xx).
  let res = await fetch(request.clone());
  for (let i = 0; i < 2 && res.status >= 500 && res.status <= 504; i++) {
    await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    res = await fetch(request.clone());
  }
  if (!isHtml(res)) return res;
  const out = await rewriteText(res, url);
  const [a, b] = out.body.tee();
  ctx.waitUntil(
    new Response(b).text().then((html) => save(env, cache, key, html, url, kvTtl))
  );
  const visitor = new Response(a, out);
  visitor.headers.set("X-ECB-Cache", "MISS");
  return visitor;
}

async function refresh(url, key, env, ctx) {
  const res = await fetch(url.toString(), { headers: { "User-Agent": "Mozilla/5.0 (ECB page cache)", Accept: "text/html" } });
  if (!isHtml(res)) return;
  const html = await (await rewriteText(res, url)).text();
  await save(env, caches.default, key, html, url, kvSeconds(url));
}

async function save(env, cache, key, html, url, kvTtl) {
  // Never keep a page that looks personal or broken.
  if (html.length < 20000 || !/<\/html>\s*$/i.test(html) || /logout/i.test(html.slice(0, 60000))) return;
  const at = Date.now();
  await store(cache, key, html, at);
  if (kvTtl && env.PAGES) {
    const old = await env.PAGES.getWithMetadata(key, { type: "stream" });
    if (old.value) await old.value.cancel();
    const oldAt = (old.metadata && old.metadata.at) || 0;
    if (at - oldAt > kvTtl * 1000) await env.PAGES.put(key, html, { metadata: { at }, expirationTtl: 7 * 86400 });
  }
}

function store(cache, key, html, at) {
  return cache.put(
    key,
    new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=UTF-8",
        "Cache-Control": "public, max-age=604800",
        "X-ECB-At": String(at),
        "X-ECB-Robots": /<meta name="robots" content="noindex/.test(html) ? "noindex, follow" : "index, follow",
      },
    })
  );
}

// ---------- B. one stylesheet ----------
// Built ahead of time by scripts/live-site/build-css.py (bundle-css.js), so
// visitors never wait for it. If the theme's ecb-theme.css version on the page
// differs from the one it was built from, the page keeps its original
// stylesheets until build-css.py is run again.

const BUNDLE_PATH = `/ecb-assets/bundle-${BUNDLE_HASH}.css`;

function serveBundle(url) {
  if (url.pathname !== BUNDLE_PATH) return new Response("Not found", { status: 404 });
  return new Response(BUNDLE_CSS, {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

// ---------- C. images ----------

function imagePath(src) {
  try {
    const u = new URL(src, "https://www.ecbtechkenya.com/");
    if (!/(^|\.)ecbtechkenya\.com$/.test(u.hostname) || !u.pathname.startsWith("/assets/images/")) return null;
    return u.pathname;
  } catch {
    return null;
  }
}

const resized = (path, w) => `${IMG}width=${w},quality=80,format=auto${path}`;
const srcset = (path) => [400, 600, 900, 1200].map((w) => `${resized(path, w)} ${w}w`).join(", ");

async function exists(u) {
  const key = "https://www.ecbtechkenya.com/__ecb/exists?u=" + encodeURIComponent(u);
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return (await hit.text()) === "1";
  let ok = true;
  try {
    const r = await fetch(u, { method: "HEAD" });
    ok = r.ok && !(r.headers.get("Content-Type") || "").includes("text/html");
    if (r.status >= 500) ok = true;
  } catch {}
  await cache.put(key, new Response(ok ? "1" : "0", { headers: { "Cache-Control": "public, max-age=86400" } }));
  return ok;
}

// ---------- D/E. page rewrite ----------

// Finds the page-header banner and the main product photo, so they can be
// announced in <head> before the browser reaches them.
function scan(html) {
  const banner = html.match(/class="gs-breadcrumb-section[^"]*"\s+data-background="([^"]+)"/);
  const main = html.match(/<img\s+id="ecbMainImg"\s+src="([^"]+)"/);
  const theme = html.match(/ecb-theme\.css\?v=([\w.-]+)/);
  const font = html.match(/\/cf-fonts\/s\/roboto\/([\d.]+)\//);
  const heroBgs = [...html.matchAll(/class="ecb-hero-img-bg"\s+style="background-image:url\('([^']+)'\)/g)].map((m) => imagePath(m[1]));
  return {
    themeVersion: theme ? theme[1] : null,
    fontVersion: font ? font[1] : "5.2.10",
    heroBgs: heroBgs.every(Boolean) ? heroBgs : [],
    banner: banner ? imagePath(banner[1]) : null,
    mainImg: main ? imagePath(main[1]) : null,
  };
}

// ---------- F. titles, descriptions, product intro ----------

// Keyword map: the homepage targets the brand; "laptop shop in Nairobi" is
// /laptop-shop-nairobi and "laptops in Kenya" is /category/laptops.
const HOME_TITLE = "ECB Technologies | Genuine Laptops &amp; Phones, Honest Prices";

const PAGE_TITLES = {
  "/faq": "Frequently Asked Questions | ECB Technologies",
  "/privacy": "Privacy Policy | ECB Technologies",
  "/terms": "Terms and Conditions | ECB Technologies",
  "/contact": "Contact Us &amp; Shop Location, Nairobi CBD | ECB Technologies",
  "/about": "About ECB Technologies | Laptops &amp; Phones Shop in Nairobi",
};

const PAGE_DESCRIPTIONS = {
  "/faq":
    "Common questions about buying from ECB Technologies: ordering, payment by M-Pesa or card, delivery across Kenya and visiting our shop in Nairobi CBD.",
  "/privacy": "How ECB Technologies collects, uses and protects your personal information when you shop with us.",
  "/terms": "The terms and conditions for buying laptops, phones and accessories from ECB Technologies in Nairobi, Kenya.",
  "/about":
    "ECB Technologies sells genuine laptops, phones and accessories from our shop on Moi Avenue, Nairobi CBD, with delivery across Kenya.",
  "/contact":
    "Visit ECB Technologies at Iconic Business Plaza, 3rd Floor, Room T12, Moi Avenue, Nairobi CBD. Call 0717 040 531. Open Mon-Sat 9am-6pm.",
};
const NOINDEX_PARAMS = /^(search|sort|min|max|min_price|max_price|pageby|view_check|type|minprice|maxprice)$/i;

// "<name><suffix> | ECB Technologies" if it fits in 60 characters,
// otherwise without the brand, otherwise just the name.
function fitTitle(name, suffix) {
  const len = (t) => t.replace(/&[a-z#0-9]+;/gi, "x").length;
  for (const t of [`${name}${suffix} | ECB Technologies`, `${name}${suffix}`]) if (len(t) <= 60) return t;
  return name;
}

// Six products from the same category, closest in price: links every
// product from its neighbours (many were reachable only from one list page).
async function similarProducts(url) {
  const slug = (url.pathname.match(/^\/item\/([^/]+)/) || [])[1];
  if (!slug) return null;
  const list = await productList(NOOP_CTX);
  const self = list.find((p) => p.slug === slug);
  if (!self || !self.price) return null;
  const dupes = liveDupes(list);
  const cat = CATEGORY_OF[slug];
  const pool = list.filter((p) => p.slug !== slug && !dupes[p.slug] && p.price > 0 && (cat === undefined || CATEGORY_OF[p.slug] === cat));
  pool.sort((a, b) => Math.abs(a.price - self.price) - Math.abs(b.price - self.price) || (a.slug < b.slug ? -1 : 1));
  const picks = pool.slice(0, 6).sort((a, b) => a.price - b.price);
  return picks.length >= 3 ? { items: picks, cat: cat === undefined ? null : CATEGORIES[cat] } : null;
}

// "Compare before you buy": links each laptop product page to the money
// pages that help decide on it (model prices, alternatives, series, brand,
// budget, explainer). Only guide pages that are live are linked.
// Live guide URLs without building the guides: a product page must not pay
// for buildPages (~200 ms CPU) on a fresh isolate, which hit Cloudflare's CPU
// limit (error 1102). Uses this isolate's memo when present, else the list
// guides() saves to KV for the sitemap.
async function liveGuideUrls() {
  if (guidesMemo) return new Set(guidesMemo.built.pages.map((d) => d.url));
  try {
    const st = ENV && ENV.PAGES ? await ENV.PAGES.get("guides-state", { type: "json", cacheTtl: 300 }) : null;
    return new Set((st && st.urls) || []);
  } catch { return new Set(); }
}

async function decisionLinks(url) {
  const slug = (url.pathname.match(/^\/item\/([^/]+)/) || [])[1];
  if (!slug) return null;
  const cat = CATEGORY_OF[slug];
  // Laptops, plus gaming laptops the shop files under "Gaming".
  const gamingLaptop = cat !== undefined && CATEGORIES[cat][0] === "gaming" && /-(victus|omen|legion|loq|rog|tuf|nitro|predator|katana|alienware|thin-gf)-/.test(`-${slug}-`);
  if (cat === undefined || (CATEGORIES[cat][0] !== "laptops" && !gamingLaptop) || /all-in-one|desktop/.test(slug)) return null;
  const list = await productList(NOOP_CTX);
  const self = list.find((p) => p.slug === slug);
  const live = await liveGuideUrls();
  const out = [];
  const add = (path, text) => {
    if (live.has(SITE + path) && !out.some((o) => o.path === path)) out.push({ path, text });
  };
  const key = pModelKey(slug);
  if (key) {
    const name = pModelName(key);
    const k = key.replace(/ /g, "-");
    add(`/laptops/${k}-price-kenya`, `All ${name} configurations and prices`);
    add(`/laptops/${k}-alternatives-kenya`, `Alternatives to the ${name}`);
  }
  for (const [k, f] of Object.entries(P_SERIES)) if (f.match.test(`-${slug}-`)) add(`/series/${k}-kenya`, `${f.name} laptops in Kenya`);
  const brand = rBrandOf(slug);
  if (["HP", "Dell", "Lenovo"].includes(brand)) add(`/laptops/${brand.toLowerCase()}-laptops-kenya`, `All ${brand} laptops in Kenya`);
  if (self && self.price) {
    if (self.price <= 40000) add("/student-laptops-kenya", "Best laptops for students under KSh 40,000");
    const b = [25, 30, 50, 60, 70, 80, 150].find((n) => self.price <= n * 1000);
    if (b) add(`/best/best-laptops-under-${b}k-kenya`, `Best laptops under KSh ${b},000`);
  }
  const explain = /-thinkpad-/.test(`-${slug}-`) ? ["/learn/thinkpad-models-explained", "ThinkPad models explained"] : /-elitebook-/.test(`-${slug}-`) ? ["/learn/hp-elitebook-models-explained", "HP EliteBook models explained"] : /-latitude-/.test(`-${slug}-`) ? ["/learn/dell-latitude-models-explained", "Dell Latitude models explained"] : /macbook/.test(slug) ? ["/learn/macbook-buying-guide-kenya", "Which MacBook to buy"] : null;
  if (explain) add(explain[0], explain[1]);
  if (gamingLaptop || /-(rtx|gtx)-?\d/.test(`-${slug}`)) {
    add("/best/gaming-laptops-kenya", "Best gaming laptops in Kenya");
    add("/learn/gaming-laptop-guide-kenya", "Gaming laptop buying guide");
  }
  add("/learn/check-used-laptop-before-buying", "How to check a laptop before buying");
  return out.length >= 2 ? out.slice(0, 7) : null;
}

function decisionHtml(links) {
  if (!links) return "";
  return `<section class="container ecb-pd-similar ecb-pd-decide"><h2>Compare before you buy</h2><ul>${links.map((l) => `<li><a href="${SITE}${l.path}">${escapeHtml(l.text)}</a></li>`).join("")}</ul></section>`;
}

function similarHtml(sim) {
  if (!sim) return "";
  const heading = sim.cat ? `${sim.cat[1]} at a similar price` : "At a similar price";
  const more = sim.cat ? `<p><a href="${SITE}/category/${sim.cat[0]}">All ${escapeHtml(sim.cat[1])}</a></p>` : "";
  return `<section class="container ecb-pd-similar"><h2>${escapeHtml(heading)}</h2><ul>${sim.items.map((p) => `<li><a href="${SITE}/item/${p.slug}">${escapeHtml(listName(p.name))}</a> <span>KSh ${Number(p.price).toLocaleString("en-US")}</span></li>`).join("")}</ul>${more}</section>`;
}

// Titles under 50 characters get the brand when it fits in 60.
function padTitle(t) {
  const len = t.replace(/&[a-z#0-9]+;/gi, "x").length;
  if (len >= 50 || /ECB Technologies/.test(t)) return t;
  const padded = `${t} | ECB Technologies`;
  return padded.replace(/&[a-z#0-9]+;/gi, "x").length <= 60 ? padded : t;
}

// Product <title>: "<name> Price in Kenya | ECB Technologies" when it fits in
// 60 characters; otherwise the name (minus any "Price in Kenya – …" the shop
// typed into it), shortened at a word boundary.
function productTitle(name, price) {
  const len = (t) => t.replace(/&[a-z#0-9]+;/gi, "x").length;
  const n = name.replace(/\s*Price in Kenya\b[\s\S]*$/i, "").replace(/\s+/g, " ").trim() || name;
  // Prefer 50-60 characters (long enough to say what the page is, short
  // enough not to be cut off); the price helps short names reach it.
  const kshP = price ? `KSh ${price.toLocaleString("en-US")}` : "";
  const options = [
    `${n} Price in Kenya | ECB Technologies`,
    kshP && `${n} Price in Kenya: ${kshP} | ECB Technologies`,
    `${n} Price in Kenya, Nairobi | ECB Technologies`,
    kshP && `${n} Price in Kenya (${kshP})`,
    `${n} Price in Kenya`,
  ].filter(Boolean);
  const fits = options.filter((t) => len(t) <= 60);
  if (fits.length) return fits.find((t) => len(t) >= 50) || fits[0];
  // Long names: shorten, and add the price so variants (touch / non-touch,
  // 8GB / 16GB…) that share the start of their name still differ.
  const suffix = price ? ` – KSh ${price.toLocaleString("en-US")}` : "";
  if (len(n + suffix) <= 60) return n + suffix;
  let short = n;
  while (len(short + suffix) > 60) short = short.replace(/\s+\S*$/, "");
  return short.replace(/[\s|,–—-]+$/, "") + suffix;
}

function fixHtml(html, url) {
  let title = null;
  let description = null;
  let noindex = false;
  // The theme prints product titles before <!DOCTYPE>, which leaves a second,
  // generic <title> in <head> and puts the page in quirks mode.
  const pre = html.match(/^\uFEFF?\s*<title>([\s\S]*?)<\/title>\s*(?=<!DOCTYPE)/i);
  if (pre) html = html.slice(pre[0].length);
  let crumb = ((html.match(/<h2 class="breadcrumb-title">\s*([^<]*?)\s*<\/h2>/) || [])[1] || "").replace(/\s+/g, " ");
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/item/")) {
    // The theme's title is "<name> | ECB Technologies Kenya"; names can contain "|".
    const raw = pre ? pre[1].trim() : "";
    const cut = raw.lastIndexOf(" | ");
    // Since the 16 Nov restore the theme no longer prints the product title
    // before <!DOCTYPE>; fall back to the product heading.
    const name = (cut > 0 ? raw.slice(0, cut) : raw).trim() || decode((html.match(/<h1 class="ecb-pd-name">([^<]*)</) || [])[1] || "").replace(/\s+/g, " ").trim();
    // Keep the price in the meta description and the intro equal to the
    // current price (descriptions were written with the price of the day).
    const pm = html.match(/id="sizeprice">\s*([^<]+)</i);
    const live = pm ? parseKsh(pm[1]) || 0 : 0;
    if (live > 0 && live < 2000000) {
      const ksh = `KSh ${live.toLocaleString("en-US")}`;
      html = html.replace(/(<meta name="description"\s+content="[^"]*?)KSh [\d,]+/, `$1${ksh}`);
      html = html.replace(/(<h2 class="ecb-price-intro">[\s\S]{0,900}?<strong>)KSh [\d,]+(<\/strong>)/, `$1${ksh}$2`);
    }
    if (name) title = productTitle(name, live > 0 && live < 2000000 ? live : 0);
    // Product descriptions written in the admin were lost in the 16 Nov
    // restore: write one from the page itself when the shop's is empty.
    if (name && !/<meta name="description"\s+content="[^"]+"/.test(html)) {
      const pslug = url.pathname.slice(6);
      // Phones and tablets have storage, not an SSD.
      const phoneLike = /iphone|pixel|galaxy|honor|oneplus|nothing-phone|xiaomi-no|vivo-|ipad|kindle|fire-hd|idea-tab|tab-s|^samsung-(s2|ea|tab|without|tablet)|^s2\d-/.test(pslug);
      const sp = specLine(specsOf(pslug)).replace(/ SSD\b/, phoneLike ? " storage" : " SSD");
      const price = live > 0 && live < 2000000 ? ` for KSh ${live.toLocaleString("en-US")}` : "";
      const clean = decode(name).replace(/\s+/g, " ").trim();
      let d = `${clean}${price} at ECB Technologies, Moi Avenue, Nairobi CBD.${sp ? ` ${sp}.` : ""} Delivery to all 47 counties; free pickup.`;
      if (d.length > 158) {
        // Shorten the name at a comma or "|" if possible, else at a word, and
        // never end on a dangling word ("NON", "WITH", "AND").
        let short = clean.slice(0, 72);
        const sep = Math.max(short.lastIndexOf(","), short.lastIndexOf(" | "));
        short = sep > 30 ? short.slice(0, sep) : clean.length > 72 ? short.replace(/\s+\S*$/, "") : short;
        while (/\s(non|no|with|and|for|of|&|-|\/)$/i.test(short)) short = short.replace(/\s+\S*$/, "");
        short = short.replace(/[\s,|–-]+$/, "");
        const parts = [`${short}${price} at ECB Technologies, Nairobi CBD.`, sp ? ` ${sp}.` : "", " Delivery across Kenya."];
        d = parts.join("");
        if (d.length > 160) d = parts[0] + parts[1];
        if (d.length > 160) d = parts[0] + parts[2];
      }
      description = d.slice(0, 160);
    } else if (name && live > 0 && live < 2000000) {
      // A description written in the admin may quote an older price: keep it
      // in line with the live price.
      const m = html.match(/<meta name="description"\s+content="([^"]+)"/);
      if (m && /\bK(?:Sh|sh|SH|ES)\.?\s?[\d,]{4,}/.test(m[1])) {
        const fixed = decode(m[1]).replace(/\bK(?:Sh|sh|SH|ES)\.?\s?[\d,]{4,}/g, `KSh ${live.toLocaleString("en-US")}`);
        if (fixed !== decode(m[1])) description = fixed;
      }
    }
    // The theme turns <strong>Label</strong> pairs in the description into a
    // spec table and hides the rest, which garbled the price intro. Show the
    // intro above the table instead.
    html = html.replace(
      /(<div class="ecb-pd-description-body">)\s*(<h2 class="ecb-price-intro">[\s\S]*?<\/h2>\s*<p>[\s\S]*?<\/p>)/,
      '<div class="ecb-pd-intro">$2</div>$1'
    );
  } else if (path === "/") {
    title = HOME_TITLE;
    description = HOME_DESCRIPTION;
  } else if (path === "/category" && !url.search) {
    title = "Shop All Laptops, Phones &amp; Accessories | ECB Technologies";
    description = "All laptops, smartphones, printers, gaming gear and accessories at ECB Technologies, Moi Avenue, Nairobi CBD. Prices in KSh, delivery across Kenya.";
  } else if (/^\/category\/[^/]+(\/[^/]+)?$/.test(path) && crumb) {
    // Subcategories show their parent's name in the banner: "Gaming" under
    // "Laptops" becomes "Gaming Laptops".
    const sub = path.split("/")[3];
    if (sub) {
      crumb = `${decodeURIComponent(sub).replace(/-/g, " ")} ${crumb}`;
      html = html.replace(/(<h2 class="breadcrumb-title">)\s*[^<]*?\s*(<\/h2>)/, `$1${crumb}$2`);
    }
    title = fitTitle(crumb, " Prices in Kenya");
    // Keyword map: the H1 carries the page's main keyword ("Laptops in
    // Kenya", not just "Laptops"); subcategories also get a mapped title.
    const kw = CATEGORY_SEO[path.toLowerCase()];
    if (kw) {
      html = html.replace(/(<h2 class="breadcrumb-title">)\s*[^<]*?\s*(<\/h2>)/, `$1${kw.h1}$2`);
      if (kw.title) title = kw.title.replace(/&/g, "&amp;");
    }
    description = `Shop ${kw ? (kw.noun || kw.h1.replace(/ (Prices )?in Kenya$/, "")).toLowerCase().replace(/^(\w)/, (m) => m.toUpperCase()) + " in Kenya" : crumb} at ECB Technologies, Moi Avenue, Nairobi CBD. Prices in KSh, delivery across Kenya and free pickup in Nairobi CBD.`;
  } else if (path !== "/" && !path.startsWith("/category") && crumb) {
    title = PAGE_TITLES[path] || fitTitle(crumb, "");
    description = PAGE_DESCRIPTIONS[path] || null;
  }
  // Info pages share the About template, whose fixed "Who We Are / Your
  // One-Stop Shop" heading became every page's H1. Keep it on /about only.
  if (path !== "/about" && /<main class="ecb-about-page"/.test(html)) {
    html = html
      .replace('<main class="ecb-about-page"', '<main class="ecb-about-page ecb-guide-page"')
      .replace(/<span class="ecb-about-lead-eyebrow">[\s\S]*?<\/span>\s*<h1 class="ecb-about-lead-title">[\s\S]*?<\/h1>/, "");
  }
  // One spelling of the address everywhere (name, address and phone must
  // match across the site, Google Business Profile and directories).
  html = html.replace(/Iconic Business Centre,\s*T12/g, "Iconic Business Plaza, 3rd Floor, Room T12, Moi Avenue, Nairobi CBD");
  // The header search button is an icon only: give it a name (agents and screen readers).
  html = html.replace(/<button class="btn btn-primary search-icn" type="submit"(?![^>]*aria-label)/g, '<button class="btn btn-primary search-icn" type="submit" aria-label="Search"');
  // Tracking pixels inside <noscript> (not parsed as elements): empty alt.
  html = html.replace(/<img height="1" width="1" style="display:none"(?![^>]*\balt=)/g, '<img alt="" height="1" width="1" style="display:none"');
  // The shop is closed on Sundays.
  html = html.replace(/(<span class="ecb-visit-detail-sub">)\s*Sunday:[^<]*/, "$1Sunday: Closed");
  if (path.startsWith("/category") && [...url.searchParams.keys()].some((k) => NOINDEX_PARAMS.test(k))) noindex = true;
  // Terms and privacy are the shop software's stock text ("Genius Shop",
  // shared by every store on it): kept for visitors, not indexed, until the
  // owner replaces them with ECB's own.
  if (/^\/(terms|privacy)$/.test(path)) noindex = true;
  html = fixAddress(stripBrokenTracking(html));
  return { html, title, description, noindex, crumb: crumb ? crumb.replace(/&amp;/g, "&") : "" };
}

// When prices or products last changed (written by researchState, read-only here).
async function catalogueChangedAt() {
  if (!ENV || !ENV.PAGES) return null;
  try {
    const st = await ENV.PAGES.get("research-state", { type: "json", cacheTtl: 300 });
    return st && st.changedAt ? st.changedAt : null;
  } catch {
    return null;
  }
}

async function rewriteText(res, url, extra) {
  const raw = await res.text();
  // Listing pages past the last one (e.g. ?page=99) are empty: a real 404,
  // not an indexable empty page (Google's "Soft 404").
  const pg = parseInt(url.searchParams.get("page") || "1", 10);
  if (pg > 1 && /^\/category(\/|$)/.test(url.pathname) && !url.searchParams.get("search") && !raw.includes('class="ecb-fp-card"') && !raw.includes("ecb-cat-list-view-btn")) {
    return new Response(raw.replace("<head>", '<head><meta name="robots" content="noindex, follow">'), { status: 404, headers: { "Content-Type": "text/html; charset=UTF-8", "X-Robots-Tag": "noindex, follow", "Cache-Control": "no-cache, private" } });
  }
  res = new Response(raw, res);
  const fixed = fixHtml(await res.text(), url);
  const html = fixed.html;
  const hints = scan(html);
  hints.title = fixed.title;
  hints.description = fixed.description;
  hints.noindex = fixed.noindex;
  hints.seo = extractSeo(html, url, fixed);
  if (extra && extra.title) hints.title = escAttr(extra.title);
  // Home, categories and products change when the catalogue does.
  if (!(extra && extra.modified) && /^\/($|category|item\/)/.test(url.pathname)) {
    const changedAt = await catalogueChangedAt();
    if (changedAt && new Date(changedAt) > new Date(hints.seo.published)) extra = { ...(extra || {}), modified: changedAt };
  }
  if (extra && extra.modified) {
    hints.seo.modified = extra.modified;
    for (const g of hints.seo.graph) if (g.dateModified) g.dateModified = extra.modified;
  }
  // Category pages: count + year in the title and a quotable first sentence.
  if (hints.seo.type === "category" && hints.seo.category && hints.seo.category.count && !url.search) await categorySummary(hints, url);
  if (hints.seo.type === "category" && hints.seo.category && hints.seo.category.count === 0) hints.noindex = true;
  if (url.pathname === "/") {
    try {
      const homeList = await productList(NOOP_CTX);
      hints.newArrivals = newArrivals(homeList);
      hints.posters = postersHtml(homeList);
      hints.brandRow = brandRow(homeList);
    } catch {}
  }
  if (hints.seo.type === "product") {
    try {
      hints.similar = await similarProducts(url);
    } catch {}
    try {
      hints.money = await decisionLinks(url);
    } catch {}
  }
  // Site search: word-by-word matches when the shop's phrase search finds
  // fewer (see search.js). Page 1 of a plain search only.
  const sq = (url.searchParams.get("search") || "").trim();
  if (sq && /^\/category(\/|$)/.test(url.pathname) && !url.searchParams.get("min") && !url.searchParams.get("max")) {
    try {
      const seg = (url.pathname.split("/")[2] || "").toLowerCase();
      const only = seg ? (CATEGORIES.find(([c]) => c.toLowerCase() === seg) || [null])[0] : null;
      const sort = url.searchParams.get("sort") || "";
      let found = searchProducts(await productList(NOOP_CTX), sq, only);
      if (/price_asc|low/.test(sort)) found = [...found].sort((a, b) => a.price - b.price);
      if (/price_desc|high/.test(sort)) found = [...found].sort((a, b) => b.price - a.price);
      if (/date_asc/.test(sort)) found = [...found].reverse();
      const pages = Math.max(1, Math.ceil(found.length / SEARCH_PER_PAGE));
      const page = Math.min(Math.max(parseInt(url.searchParams.get("page") || "1", 10) || 1, 1), pages);
      let guides = [];
      try {
        const st = ENV && ENV.PAGES ? await ENV.PAGES.get("guides-state", { type: "json", cacheTtl: 300 }) : null;
        guides = Object.entries((st && st.titles) || {}).map(([u, title]) => ({ url: u, title }));
      } catch {}
      const info = page === 1 ? searchInfo(sq, guides) : [];
      hints.search = { q: sq, total: found.length, items: found.slice((page - 1) * SEARCH_PER_PAGE, page * SEARCH_PER_PAGE), info: infoBox(info, sq), pager: pagerHtml(url, page, pages), page };
    } catch {}
  }
  const bundle = hints.themeVersion === THEME_VERSION ? BUNDLE_PATH : null;
  if (hints.banner && /["'()<>\s]/.test(hints.banner)) hints.banner = null;
  if (hints.mainImg && /["'()<>\s]/.test(hints.mainImg)) hints.mainImg = null;
  return rewrite(new Response(html, res), url, bundle, hints);
}

// Home hero: slide 1 stays as the shop set it; the next slides carry the
// season's offers (no discount figures: none were supplied) and new arrivals.
const HERO_OFFERS = [
  null,
  { eyebrow: "Black Friday", title: "Black Friday Deals", sub: "Laptops, phones and accessories at our best prices of the season. Walk in on Moi Avenue or order online.", btn: "Shop Black Friday deals", href: "/category/laptops/Budget" },
  { eyebrow: "Christmas", title: "Christmas Offers", sub: "Gifts they will love: phones, smartwatches, headsets and accessories, delivered across Kenya.", btn: "Shop Christmas gifts", href: "/category/Mobile-Accessories" },
  { eyebrow: "Holidays", title: "Holiday Offers", sub: "Get set for the new year: student laptops, printers and back-to-school essentials.", btn: "Shop holiday offers", href: "/student-laptops-kenya" },
  { eyebrow: "Just arrived", title: "New in the Market", sub: "iPhone 18 Pro and Pro Max, MacBook Pro M5, Galaxy Watch 9 and the latest HP, Lenovo and Dell laptops.", btn: "See new arrivals", href: "/#new-arrivals" },
];
const HERO_SLIDE_MS = 4000;
const WHY_LINKS = [
  ["/learn/check-if-laptop-is-genuine", "How to check a laptop is genuine"],
  ["/terms", "Warranty terms"],
  ["/delivery", "Delivery across Kenya"],
  ["/delivery", "Delivery times and payment: M-Pesa, card, pay on delivery in Nairobi"],
  ["/contact", "Contact us: call, WhatsApp or visit"],
  ["/laptop-shop-nairobi", "Our shop at Iconic Business Plaza, Moi Avenue, Nairobi CBD"],
];

// "Shop by Brand": the brands the shop actually stocks (owner's order first,
// then by number of products), each linking to its search results.
const BRANDS = [
  ["HP", "#0096d6", /(^|-)hp(-|$)|omen|victus|elitebook|probook|zbook|omnibook|pavilion|envy|spectre/],
  ["Lenovo", "#e8120f", /lenovo|thinkpad|ideapad|thinkbook|thinkcentre|yoga|legion|ideacentre/],
  ["Samsung", "#1428a0", /samsung|galaxy/],
  ["Apple", "#1d1d1f", /apple|iphone|ipad|macbook|imac|airpods|magic-(keyboard|mouse)|watch-ultra-3/],
  ["Dell", "#007db8", /(^|-)dell(-|$)|latitude|optiplex|precision|xps|inspiron|alienware/],
  ["TCL", "#e4002b", /(^|-)tcl(-|$)/],
  ["Microsoft", "#737373", /microsoft|surface/],
  ["Google", "#4285f4", /google|pixel/],
  ["Logitech", "#00a0dc", /logitech/],
  ["Canon", "#cc0000", /canon/],
  ["Epson", "#003399", /epson/],
  ["Huawei", "#cf0a2c", /huawei/],
  ["Xiaomi", "#ff6900", /xiaomi|redmi/],
  ["LG", "#a50034", /(^|-)lg(-|$)/],
  ["Hisense", "#00a3a0", /hisense/],
  ["Sony", "#000000", /(^|-)sony(-|$)|playstation|ps5/],
  ["JBL", "#ff5a00", /(^|-)jbl(-|$)/],
  ["Oraimo", "#6aa630", /oraimo/],
  ["ASUS", "#00539b", /(^|-)asus(-|$)|zenbook|vivobook|(^|-)rog(-|$)|(^|-)tuf(-|$)/],
  ["Acer", "#83b81a", /(^|-)acer(-|$)|aspire|nitro|predator/],
  ["MSI", "#d40000", /(^|-)msi(-|$)/],
  ["SanDisk", "#e1251b", /sandisk/],
  ["DJI", "#222222", /(^|-)dji(-|$)|osmo/],
  ["North Bayou", "#333333", /north-bayou/],
];
function brandRow(list) {
  const rows = BRANDS.map(([name, color, re], i) => ({ name, color, i, n: list.filter((p) => re.test(p.slug)).length })).filter((b) => b.n > 0);
  rows.sort((a, b) => (a.i < 6 || b.i < 6 ? a.i - b.i : b.n - a.n));
  return rows.map((b) => `<a href="${SITE}/category?search=${encodeURIComponent(b.name.toLowerCase())}" class="ecb-brand-logo" title="${b.name} (${b.n} product${b.n === 1 ? "" : "s"})"><span class="ecb-brand-text" style="display:flex;color:${b.color};">${b.name}</span></a>`).join("");
}

// "New in the market" row on the home page: current-generation models only
// (no ex-UK), newest listings first, mixed across phones, laptops, watches
// and Apple so the row shows variety.
const NEW_MODEL = /iphone-18|fold-8|watch-9|watch-ultra|macbook-(neo|pro-m5|air-m5|m5)|imac-m4|omnibook|-g1i-|thinkpad-t14-g6|x1-carbon-gen-12|yoga-pro-9|yoga-7|xps-13-dx|dell-14-plus|dell-pro-14|surface-laptop-13|rtx-50[67]0|hyperx|galaxy-s2[56]|pixel-1[01]/;
function newArrivals(list) {
  const pool = list.filter((p) => NEW_MODEL.test(p.slug) && !/ex-uk/.test(p.slug) && p.price > 0 && !PLACEHOLDER_IDS.has(p.id)).sort((a, b) => (b.id || 0) - (a.id || 0));
  const group = (p) => (/iphone|fold|galaxy-s|pixel/.test(p.slug) ? "phone" : /watch/.test(p.slug) ? "watch" : /macbook|imac/.test(p.slug) ? "apple" : "laptop");
  const buckets = {};
  const seen = new Set();
  for (const p of pool) {
    const base = p.slug.replace(/-[a-z0-9]{9,10}$/, "").split("-").slice(0, 5).join("-");
    if (seen.has(base)) continue;
    seen.add(base);
    (buckets[group(p)] ||= []).push(p);
  }
  const out = [];
  for (let i = 0; out.length < 12 && i < 12; i++) for (const g of ["phone", "laptop", "apple", "watch"]) if (buckets[g] && buckets[g][i] && out.length < 12) out.push(buckets[g][i]);
  return out;
}

const HERO_HEADLINES = [
  "Genuine laptops.<br>Honest prices.",
  "The latest phones.<br>Honest prices.",
];

function rewrite(response, url, bundle, hints) {
  let images = 0;
  let titles = 0;
  let hasDescription = false;
  let bundleAdded = false;
  let brandMissing = false;
  let h1Seen = 0;
  let searchShopCount = "";
  let useSearch = false;
  let heroLabels = 0;
  let heroSlide = -1;
  let galleryN = 0;
  let whyN = 0;
  const seen = new Set();
  const seo = hints.seo || { graph: [], type: "page" };
  const product = seo.product && seo.product.name ? seo.product : null;
  let heroHref = "";
  let footerLists = 0;
  let heroEyebrowState = 0; // 0 before, 1 inside, 2 after the first hero label
  let heroEyebrowText = "";
  let viewAllText = "All products";
  const shareImage = (product && product.image) || SHARE_IMAGE;
  const social = {
    "og:type": seo.type === "product" ? "product" : "website",
    "og:site_name": "ECB Technologies",
    "og:locale": "en_KE",
    "og:url": seo.canonical,
    "og:title": escapeHtml(seo.title || ""),
    "og:description": escapeHtml(seo.description || ""),
    "og:image": shareImage,
    "twitter:card": "summary_large_image",
    "twitter:site": X_HANDLE,
    "twitter:creator": X_HANDLE,
    "twitter:title": escapeHtml(seo.title || ""),
    "twitter:description": escapeHtml(seo.description || ""),
    "twitter:image": shareImage,
  };
  if (!product) Object.assign(social, { "og:image:width": "1200", "og:image:height": "630" });
  if (product && product.price) Object.assign(social, { "product:price:amount": String(product.price), "product:price:currency": "KES" });
  const isHome = url.pathname === "/";
  const pageType = isHome ? "home" : /^\/item\//.test(url.pathname) ? "item" : /^\/category(\/|$)/.test(url.pathname) ? "category" : null;
  const useSubset = !!(bundle && pageType && USED_FOR && USED_CSS[pageType] && bundle.includes(`bundle-${USED_FOR}.css`));

  const rw = new HTMLRewriter()
    .on("style", {
      text(t) {
        if (t.text.includes("body{visibility:hidden;}")) t.replace(t.text.replace("body{visibility:hidden;}", ""));
      },
    })
    .on("head > title", {
      element(e) {
        titles++;
        if (titles > 1) return e.remove();
        if (hints.title) e.setInnerContent(padTitle(hints.title), { html: true });
      },
    })
    .on('meta[name="description"]', {
      element(e) {
        hasDescription = true;
        // Fill an empty description (never replace the shop's own text).
        // (placeholder "Lorem Ipsum" text counts as empty)
        if ((!(e.getAttribute("content") || "").trim() || /lorem ipsum/i.test(e.getAttribute("content"))) && hints.description) e.setAttribute("content", hints.description);
        // Over 160 characters (the shop pastes whole policies in): cut at a
        // sentence or word so the snippet isn't truncated mid-word.
        const c = (e.getAttribute("content") || "").replace(/\s+/g, " ").trim();
        if (c.length > 160) {
          const cut = c.slice(0, 158);
          const sentence = cut.match(/^(.{70,}[.!?])\s/);
          e.setAttribute("content", sentence ? sentence[1] : cut.replace(/\s+\S*$/, "").replace(/[,;:–-]+$/, "") + "…");
        }
      },
    })
    .on('meta[name="keywords"]', {
      element(e) {
        if (!(e.getAttribute("content") || "").trim()) e.remove();
      },
    })
    .on('meta[property^="og:"], meta[name^="twitter:"], meta[property^="product:"]', {
      element(e) {
        const key = e.getAttribute("property") || e.getAttribute("name");
        if (seen.has(key)) return e.remove();
        seen.add(key);
        if (social[key]) e.setAttribute("content", social[key]);
      },
    })
    .on('link[rel="canonical"]', {
      element(e) {
        e.remove();
      },
    })
    .on("h1", {
      element(e) {
        h1Seen++;
        // Home: the slider headings become h2; the real H1 is in the intro.
        if (isHome || h1Seen > 1) e.tagName = "h2";
      },
    })
    .on("h2.breadcrumb-title", {
      element(e) {
        if (!isHome && seo.h1Count === 0) e.tagName = "h1";
        // Otherwise it is a generic banner label ("Product Details") above
        // the real H1: not a heading. Same look (HEADING_CSS).
        else e.tagName = "div";
      },
    })
    // Product page sections under the H1: h4 -> h2 (the outline skipped h2
    // and h3). The contact modal title: h4 -> h3 (it follows an h2).
    .on(".ecb-pd-desc-header h4", {
      element(e) {
        e.tagName = "h2";
      },
    })
    .on("h6.ecb-cat-widget-title", {
      element(e) {
        e.tagName = "h2";
      },
    })
    .on(".modal-header h4.title", {
      element(e) {
        e.tagName = "h3";
      },
    })
    .on("div.ecb-hero-outer", {
      element(e) {
        // With the skin, the home goes straight from the hero to the categories;
        // the H1 moves into the first slide's label instead.
        // The owner wants the original homepage: no extra intro block. The
        // H1 is the first hero slide's own heading (see .ecb-hero-title).
      },
    })
    // Home: categories and brands stay right under the hero; the poster
    // carousel and the new-arrivals row follow the brands.
    .on("section.ecb-brands-section", {
      element(e) {
        if (isHome && hints.newArrivals && hints.newArrivals.length >= 4) e.after(`<section id="new-arrivals" class="container" style="margin:28px auto 8px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:14px"><h2 style="font-size:22px;font-weight:800;margin:0">New in the market</h2><a href="${SITE}/category?sort=date_desc" style="font-weight:700;color:#1565d8;white-space:nowrap">All new products &rsaquo;</a></div><div class="ecb-cat-grid ecb-new-grid">${resultCards(hints.newArrivals)}</div></section><style>.ecb-new-grid{grid-template-columns:repeat(6,1fr)}@media(max-width:1199px){.ecb-new-grid{grid-template-columns:repeat(4,1fr)}}@media(max-width:767px){.ecb-new-grid{grid-template-columns:repeat(2,1fr)}}</style>`, { html: true });
        // e.after() puts each insert right after the hero: posters last = first after the brands.
        if (isHome && hints.posters) e.after(hints.posters, { html: true });
      },
    })
    .on("#brandsRow", {
      element(e) {
        if (isHome && hints.brandRow) e.setInnerContent(hints.brandRow, { html: true });
      },
    })
    .on("section.gs-breadcrumb-section", {
      element(e) {
        if (seo.type === "category" && !url.search) e.after(categoryIntro(seo.category), { html: true });
      },
    })
    .on("ul.bread-menu > li:first-child", {
      element(e) {
        if (product && product.category) {
          e.after(`<li><a href="${SITE}/category/${product.category[0]}">${escapeHtml(product.category[1])}</a></li>`, { html: true });
        }
      },
    })
    .on("section.ecb-pd-related-section, div.ecb-pd-related-section", {
      element(e) {
        if (product) e.before(productQaHtml(product) + decisionHtml(hints.money) + similarHtml(hints.similar), { html: true });
      },
    })
    .on("div.ecb-pd-cta-row", {
      element(e) {
        if (product) e.after(waOrderButton(product, seo.canonical), { html: true });
      },
    })
    // Internal links go straight to the final address (no 301 per click):
    // bare domain, http, trailing slashes, old and merged product addresses.
    .on('a[href*="ecbtechkenya.com"], a[href^="/"]', {
      element(e) {
        const href = e.getAttribute("href") || "";
        if (href.startsWith("//") && !href.startsWith("//ecbtechkenya.com") && !href.startsWith("//www.ecbtechkenya.com")) return;
        let u;
        try {
          u = new URL(href, SITE);
        } catch {
          return;
        }
        if (!/^(www\.)?ecbtechkenya\.com$/.test(u.hostname) || /^\/(admin|assets|cdn-cgi)/.test(u.pathname)) return;
        if (u.protocol === "http:") u.protocol = "https:";
        const target = finalUrl(u) || (href.startsWith("http://") ? u.toString() : null);
        if (target && target !== href) e.setAttribute("href", target);
      },
    })
    // Descriptive anchor text instead of "Shop Now" / "View All".
    .on("a.ecb-hero-btn", {
      text(t) {
        if (!/Shop Now/i.test(t.text)) return;
        const href = heroHref;
        t.replace(t.text.replace(/Shop Now/i, /smartphones/.test(href) ? "Shop phones" : /laptops/.test(href) ? "Shop laptops" : "Shop all products"));
      },
      element(e) {
        heroHref = e.getAttribute("href") || "";
      },
    })
    // Content pages: the call to action sends people (and link weight) to
    // the money page, not back to the homepage.
    .on("a.ecb-about-cta-btn--primary", {
      element(e) {
        if (/^https?:\/\/(www\.)?ecbtechkenya\.com\/?$/.test(e.getAttribute("href") || "")) e.setAttribute("href", `${SITE}/category/laptops`);
      },
      text(t) {
        if (/Shop Now/i.test(t.text)) t.replace(t.text.replace(/Shop Now/i, "Shop laptops"));
      },
    })
    .on("a.ecb-brands-viewall, a.ecb-bestsell-viewall, a.ecb-featured-viewall", {
      element(e) {
        // Product pages: "more like this" goes to the product's own category.
        if (product && product.category) {
          e.setAttribute("href", `${SITE}/category/${product.category[0]}`);
          viewAllText = `More ${product.category[1]}`;
        } else viewAllText = "All products";
      },
      text(t) {
        if (/View All/i.test(t.text)) t.replace(t.text.replace(/View All/i, escapeHtml(viewAllText)));
      },
    })
    // Pagination: link every page (not just 1-10), so no product is more
    // than three clicks from the homepage; label the arrows.
    .on("ul.gs-pagination", {
      element(e) {
        const html = paginationHtml(url, seo);
        if (html) e.setInnerContent(html, { html: true });
      },
    })
    .on('a[href^="tel:"]', {
      element(e) {
        if ((e.getAttribute("href") || "").replace(/\D/g, "").endsWith("717040531")) e.setAttribute("href", "tel:+254717040531");
      },
    })
    // Home hero: offer slides (HERO_OFFERS) and working buttons.
    .on(".ecb-hero-slide", {
      element() {
        heroSlide++;
      },
    })
    .on(".ecb-hero-slide p.ecb-hero-eyebrow", {
      element(e) {
        const o = isHome && HERO_OFFERS[heroSlide];
        if (o) e.setInnerContent(o.eyebrow);
      },
    })
    .on(".ecb-hero-slide .ecb-hero-title", {
      element(e) {
        const o = isHome && HERO_OFFERS[heroSlide];
        if (!o) return;
        e.setInnerContent(escapeHtml(o.title));
        e.after(`<p class="ecb-hero-sub">${escapeHtml(o.sub)}</p>`, { html: true });
      },
    })
    .on(".ecb-hero-slide p.ecb-hero-sub", {
      element(e) {
        if (isHome && HERO_OFFERS[heroSlide]) e.remove();
      },
    })
    .on(".ecb-hero-slide a.ecb-hero-btn", {
      element(e) {
        if (!isHome) return;
        const o = HERO_OFFERS[heroSlide];
        if (o) {
          e.setAttribute("href", SITE + o.href);
          e.setInnerContent(`${escapeHtml(o.btn)} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`, { html: true });
        } else if (!/^https:\/\/www\.ecbtechkenya\.com\//.test(e.getAttribute("href") || "")) e.setAttribute("href", `${SITE}/category`);
      },
    })
    .on("script:not([src])", {
      text(t) {
        if (isHome && t.text.includes("heroTrack") && t.text.includes("}, 5000)")) t.replace(t.text.replace("}, 5000)", `}, ${HERO_SLIDE_MS})`), { html: true });
      },
    })
    // Home hero: one headline per slide instead of a small label and a
    // one-word title. The first slide's headline is the page's h1.
    .on("p.ecb-hero-eyebrow", {
      element(e) {
        if (isHome && SKIN) return e.remove();
        // Original theme: the first slide's label moves into its H1 (same look).
        if (isHome && heroEyebrowState === 0) {
          heroEyebrowState = 1;
          e.removeAndKeepContent();
          e.onEndTag(() => {
            heroEyebrowState = 2;
          });
        }
      },
      text(t) {
        if (heroEyebrowState !== 1) return;
        heroEyebrowText += t.text;
        t.remove();
      },
    })
    .on(".ecb-hero-title", {
      element(e) {
        if (isHome && !SKIN && heroLabels++ === 0) {
          e.tagName = "h1";
          const label = heroEyebrowText.replace(/\s+/g, " ").trim().replace(/Accesories/i, "Accessories").replace(/,(?=\S)/g, ", ");
          if (label) e.prepend(`<span class="ecb-hero-eyebrow" style="display:block;margin-bottom:10px">${label}</span>`, { html: true });
          return;
        }
        if (!isHome || !SKIN) return;
        const i = heroLabels++;
        const line = HERO_HEADLINES[i];
        if (!line) return;
        if (i === 0) e.tagName = "h1";
        e.setInnerContent(line, { html: true });
      },
    })
    // "Why Shop With ECB Technologies?": each promise links to the page that backs it.
    .on("div.ecb-why-item", {
      element(e) {
        const to = WHY_LINKS[whyN++];
        if (!to) return;
        e.tagName = "a";
        e.setAttribute("href", SITE + to[0]);
        e.setAttribute("title", to[1]);
        e.setAttribute("class", (e.getAttribute("class") || "") + " ecb-why-link");
      },
    })
    .on("section.ecb-why-section", {
      element(e) {
        e.before('<style>a.ecb-why-link{display:block;color:inherit;text-decoration:none;border-radius:14px;transition:transform .18s,box-shadow .18s,background .18s}a.ecb-why-link:hover,a.ecb-why-link:focus-visible{transform:translateY(-3px);box-shadow:0 10px 24px rgba(12,26,46,.12);background:rgba(21,101,216,.05)}a.ecb-why-link .ecb-why-label{color:inherit}</style>', { html: true });
      },
    })
    .on("div.ecb-cats-grid", {
      element(e) {
        if (isHome && SKIN) e.before('<h2 class="ecb-cats-title">Shop by category</h2>', { html: true });
        if (isHome && SKIN) e.after('<p class="ecb-cats-all"><a href="/categories">All categories and subcategories</a></p>', { html: true });
      },
    })
    .on("div.ecb-footer-main", {
      element(e) {
        if (SKIN) e.setInnerContent(nothingFooter(), { html: true });
      },
    })
    .on("div.ecb-footer-bottom", {
      element(e) {
        if (SKIN) e.remove();
      },
    })
    .on("div.ecb-footer-socials", {
      element(e) {
        e.setInnerContent(socialLinks("ecb-footer-social"), { html: true });
      },
    })
    .on("a.ecb-topbar__social-link, a.ecb-trust-social", {
      element(e) {
        const name = (e.getAttribute("aria-label") || e.getAttribute("class") || "").toLowerCase();
        const href = /insta/.test(name) ? SOCIALS.instagram : /tiktok/.test(name) ? SOCIALS.tiktok : /\bx\b|twitter/.test(name) ? SOCIALS.x : null;
        if (!href) return e.remove(); // Facebook / YouTube: no profile yet
        e.setAttribute("href", href);
        e.setAttribute("target", "_blank");
        e.setAttribute("rel", "noopener me");
      },
    })
    // Theme footer: add the hubs and the site map to "Customer Care" (the
    // second link list), in the theme's own markup.
    .on("ul.ecb-footer-links", {
      element(e) {
        if (SKIN || footerLists++ !== 1) return;
        const chevron = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
        const items = [["/categories", "All Categories"], ["/guides", "Laptop Guides"], ["/research", "Price Research"], ["/laptop-shop-nairobi", "Visit Our Shop"], ["/delivery", "Delivery Across Kenya"], ["/site-map", "Site Map"]];
        e.append(items.map(([h, t]) => `<li><a href="${SITE}${h}">${chevron} ${t}</a></li>`).join(""), { html: true });
      },
    })
    .on("div.ecb-footer-bottom-links", {
      element(e) {
        if (!SKIN) e.append(`<a href="${SITE}/site-map">Sitemap</a>`, { html: true });
        // The top bar is hidden in the skin; staff logins move here.
        if (SKIN) e.append('<a href="/resellers">Resellers</a>', { html: true });
      },
    })
    .on("a.ecb-topbar__login-btn, a.ecb-mm-auth-btn", {
      element(e) {
        if (/\/rider\/login$/.test(e.getAttribute("href") || "")) { e.remove(); return; }
        if (/\/user\/vendor-login$/.test(e.getAttribute("href") || "")) {
          e.setAttribute("href", `${SITE}/resellers`);
          e.setInnerContent("Resellers");
        }
      },
    })
    .on("a.ecb-navbar__link", {
      element(e) {
        // "Laptops" in the menu pointed to all products.
        if (e.getAttribute("href") === `${SITE}/category`) e.setAttribute("href", `${SITE}/category/laptops`);
      },
    })
    .on("a[href]", {
      element(e) {
        const to = NAV_FIXES[e.getAttribute("href")];
        if (to) e.setAttribute("href", to);
      },
    })
    .on("link[rel=stylesheet]", {
      element(e) {
        const href = e.getAttribute("href") || "";
        const m = href.match(/\/assets\/front\/css\/([\w.-]+\.(?:css|php))/);
        if (!m) return;
        if (m[1] === "styles.php") return e.remove(); // broken link (404)
        if (!bundle) {
          if (/^(animate|datatables\.min|toastr\.min|jquery-ui)\.css$/.test(m[1]) && !e.getAttribute("media")) {
            e.setAttribute("media", "print");
            e.setAttribute("onload", "this.media='all'");
          }
          return;
        }
        if (!CSS_ORDER.includes(m[1])) return;
        if (bundleAdded) return e.remove();
        bundleAdded = true;
        const main = useSubset
          ? `<style id="ecb-css">${USED_CSS[pageType]}</style><noscript><link rel="stylesheet" href="${bundle}"></noscript>`
          : `<link rel="stylesheet" href="${bundle}">`;
        e.replace(main + `<link rel="stylesheet" href="${GOOGLE_FONTS}">`, { html: true });
      },
    })
    .on("link[rel]", ICON_SWAP)
    // Kenya targeting (the site stays open worldwide): page language en-KE
    // and the shop's region (Nairobi, ISO 3166-2 KE-30).
    .on("html", { element(e) { e.setAttribute("lang", "en-KE"); } })
    // Footer credit line, as the owner asked: copyright plus a "Powered by Veira" link.
    .on("p.ecb-footer-copy", { element(e) { e.setInnerContent('\u00a9 2026 ECB Technologies. All Rights Reserved. | Powered by <a href="https://veirahq.com/" style="color:inherit;text-decoration:underline;white-space:nowrap"><img src="data:image/webp;base64,UklGRnQJAABXRUJQVlA4WAoAAAAQAAAANQAAPwAAQUxQSOICAAABoHRrkyEJl/9GRH+2bdu2bSxte2WbK9u2bdu2bXRGxLvo7pqu7IiYALRrwGzHPP6nv3nshBBUa5jstB/Y9/FJRWrpYOm3SQ8yuzwXVolhg99Zkr0Zv0wNqUKx8v90DkyuCqtBZY7v6BwcuTk6Ku0Z7qGzYXINAaDWkmFLFjZM/jQBJpx5AkDaELNxX09v9uXxT3z+82e3rw0djmjHAGAVBoe7J2wI2kHv5IsvfXX6GLJ4ZHT527SQsZgC4y170KWvfNNNDju4BqyZCbDkae+wfw4pM1dsJgZsdD9JlhKRyaH9ODWkgQKrPkiyRLLVwotgGGwY54xkONtO/2c+0UGGeZ5iOttP7g3DwA5W/oqFFYYfDcNAwyp/0llj/rcSOgMU831PZx38ayVYH9Gp3qKz0uB380N7DBeysFrne9OIAIY16FkPC+9RA2S8N+isuXB3GLAZg1Vn/DqLKG5Jr4uF58Bm+5NZWeYfs2NfBmt3HoOr06uLfGvcFxjVMXO1/ziCzuM5isF7cjTe5Wj+9/do8DXmSNxKH4U8iFFf8uMF/2FWF3xIHk6vzvMs7Mr6khvIpJ9nVBb8bJIODqBX5rwIohO8Tq8rfSlAsTw9ayq8DgoojmGpKOOf+WGAGG5lqafLg2EAIDLB8yy1FF4Pkx4opn6WpY4uX5hQBP0Vk91Jjwq6fHEaKAYrOmeQ3lYEH54GiqYKbPslW07yzPGgaC4dTHbcD5ktZDyzOkwxRgMmXOlZRht58WLjAtpMMeMxn7L9lw+cBNpEsd03ZGZLnuTba0AGKXYiS7D9KPxvWWg/gb7jhXV2805YP4jcx//ryP95dgOV+T4lS7SV4eRTk4oMgGDmK/4ns3jkkDK8kPzlhEkgaKjAomd/yF7vzcg+GeHuHiTpbx85CyBorAqMv8ZhD35VONy/P7jl0MXGAUwwVu0AwKSLbLjvaVc/8uG7vzKZ/OW9d+695uQ915lbAcAU/QFWUDggbAYAALAeAJ0BKjYAQAA+MRSIQqIhIRYKrmQgAwS2AE6ZQjx70z8XvyV+TGqPz77c/u3/hsuk4+/zH27+/v+7ew/8q+wB+m3+W6lHmA/lP9V/Xf3qPQd6AH9J/x/WAegB+zvpbfs/8F37P/tl8CP60f9bIAPJ3koPYvKrfmOFnaf3mblH9V/1XHB2zHGbxu/8j1DPo/z6fS3/b9wb+Sf0L/SdLN7KH65o5J2DJTOcaSqbxqdP+JQQX2lm1nlHF+bKqgiD/Bes5ykwM/cdF55QAWeBd17KH7WMny83e9PFr4zRROUy/JwFG+isuXek4TrUmxwP577pNJdRcF/2kgFsqD1gAP7/6Dek/63QRYsw+i4BHVovzH2cKUkOLPT97ag9G2lcd03GvzllJ8LoxA6DT1VHPNx+cbAzDAu6h5fV2geM2zxpmE3/8ca03VmxzaiieXeB0iNqoxQU/tIYvRsY8yWxLM8YwgyFprE9yZ4SIS95Lco17A5nu/+0sprFz5uE/lXJ62NN3bVRDxl53i+OLl0MNQNNfuNOlVd4OszLqPdhzQrKE33bDOhZwtpFx35/X9f/d37FlHAhnMs8GNQ2e3ItuR3mq4NRd4mmU05ipTlWLNDn58b8+3nq8sfMxWLowYXoOb3Nf0K9ySxTeazw8ZprAr+QZIXvuUC8YFgSSTQA6m8hv3jaYILfVPi6OwodGhX3hqPik1v2jn94jXnas3dwzVup5IDoo2tb2GgXq+jEH2kdos9nCBg5HupRfNEvF5pW33OMkec+INmElbxz2Jxu5RLWzt8bHT9C5dR2/1LpMEYsMd5Oc87I7WLzZYDsN2p6kuN4OuAz/B8Qp2JHIHcewJWmatKrPwX1XX37GcaH3NED+ztWxxD4JBleddLJ/nJPMUmflZ++1sn+8G9vYr85NvzRfbzIyfdZvAJV9/sc5Ik7GaRLr1agOZSWh+few6+aL9/fu6EoOlKNvvlaioZ7XgNVZc9uAovAACuCtt45vwRYLBF7HryqYGlwRdMmrUnHh4Ao832qPXryEqqISDRnDW3CJ7yc39SjwnbP2GkF//aiOo08c6n4AK3PfqUNFLrkJK/iAhgNw+lznkT2AAZ3rxmdessH1EZJH10K6tndVB8KQ/BXmnWh650SNvN+UdcRsP//DE1qr6eMJlZFoPYX1goO6BQQyJg5Z+uZtl32HxLi9Xyzfbux5fpzzcaJMnV3WXPQW3qXi98IDehHc+w1xEzZvLDNTEiMgGEUZDJ4xrewIE+Ok3mg2wZIZXWY1r0SB85DOswn9USJgMJhP6aZPXDO0pAmH26uAhSN6k0Nju9gTi7XEuPWLyvOc/xuDX8HmuhOBdubZ8CEnFQOH17s26UeX6Dkk+sgsZ/cz/S9ktAxjma7lg4LnDbU//8kEFqOA7+eNLj9DEACET/I99mo59QSDGBjFxfPy8cHoxq3jpEG6rdWPypL/AUhsK5czvkPPPtKDB5EP2ZRJkk4q18IqdJXsVhyYNjt9IEi8tf534MKMQ6WApPOL/JNlrsxqDZqc4c1u6/3Qt2TJLtg6O9WMrxbB7ft4hWukBri7jq5HcvSv6E22eGqrncCmUZ3EsQxnFvByiC6JkdDjUXW3zny4ykaOrBk9K9RmD7DxGVAzrCbx2KEOj+PSYJsjgJLf8EC41be2vu1msie1BnEreBBWtiYapLD/iYpg9hb3rWzViALS0GEupf760n5vR59IUk5h6Ec+azBB/s980j9uSZt+FMIchjgXjgNdPlQvO/fKdmsy2Yy1C22NGWwudeaCc/T7ch/+QKkTKLqUSrvXJAAvYpwFREEUYMa62IPoXvivq5UtVtRZzq7O1DyP3Pwvqbc2ekNOYzwxDbFHj1oNqnUHZusHjlfzcs9rut9yyZu+PW0NrucEXHjsaX6P88NbKFa+ZhLGXN1xiiFRirFGBxQf7vKn096ntk4d2qEZbWr9gVm8fUJhp71XVMqTgTwsmphMk8MK9CgC8dGL2nDsljPjOrcwmn1Ungsupfvc2z9+QvI6bcoeaFisAz993W6IfAuXdqz6B//kEU8N9OftygV2vVV58MgqoR9oNMWc4hwQSJs+KZ/ttfF5+MyPOf0CeDISea/sVvdKHYvWbv44sQoy0u88jO88J2Pryub/Wkh3HZ8RJ47B3Va9t9xhPpkVbRDc6KVsbAQm/CMpgAAAA==" alt="" width="14" height="17" style="height:1.2em;width:auto;vertical-align:-0.25em;margin-right:3px;display:inline-block">Veira</a>', { html: true }); } })
    .on("head", {
      element(e) {
        e.append(`<style>${RESERVE_CSS}${INTRO_CSS}${SEO_CSS}</style>${ICON_LINKS}${KE_META}${analyticsTags(url)}`, { html: true });
        if (hints.banner && !SKIN) {
          const pri = hints.mainImg ? "auto" : "high";
          e.prepend(
            `<link rel="preload" as="image" href="${resized(hints.banner, 750)}" media="(max-width:767px)" fetchpriority="${pri}">` +
              `<link rel="preload" as="image" href="${resized(hints.banner, 1600)}" media="(min-width:768px)" fetchpriority="${pri}">`,
            { html: true }
          );
          e.append(
            `<style>.gs-breadcrumb-section{background-image:url(${resized(hints.banner, 750)})}` +
              `@media (min-width:768px){.gs-breadcrumb-section{background-image:url(${resized(hints.banner, 1600)})}}</style>`,
            { html: true }
          );
        }
        if (hints.mainImg) {
          e.prepend(`<link rel="preload" as="image" href="${resized(hints.mainImg, 600)}" imagesrcset="${srcset(hints.mainImg)}" imagesizes="(max-width: 991px) 92vw, 480px" fetchpriority="high">`, { html: true });
          if (product) e.append(`<style>${GALLERY_CSS}</style>`, { html: true });
        }
        if (hints.heroBgs && hints.heroBgs.length) {
          const rules = hints.heroBgs
            .map((p, i) => `.ecb-hero-slide:nth-child(${i + 1}) .ecb-hero-img-bg{background-image:url('${resized(p, 1920)}')!important}`)
            .join("");
          e.append(`<style>@media (min-width:992px){${rules}}</style>`, { html: true });
          // The hero rotates every 5 s; a later, slightly larger slide became the
          // page's LCP at ~6.5 s on phones. Start the rotation at the visitor's
          // first scroll/tap/key (LCP stops counting at first input).
          // Hero autoplay runs from the start (owner's request: offers rotate every 4 s).
          // The first slide's photo is the largest thing on screen: fetch it early.
          e.prepend(
            `<link rel="preload" as="image" href="${resized(hints.heroBgs[0], 1000)}" media="(max-width:991px)" fetchpriority="high">` +
              `<link rel="preload" as="image" href="${resized(hints.heroBgs[0], 1920)}" media="(min-width:992px)" fetchpriority="high">`,
            { html: true }
          );
        }
        // Load the Roboto weights used above the fold before first paint, so
        // text doesn't re-flow (layout shift) when the font arrives.
        e.prepend(
          ["400", "700", "900"]
            .map((w) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/cf-fonts/s/roboto/${hints.fontVersion}/latin/${w}/normal.woff2">`)
            .join(""),
          { html: true }
        );
        e.onEndTag((end) => {
          // No description tag in the page: use ours, else the shop's own text
          // (the theme prints it only as og:/twitter: tags on newer products).
          const desc = isHome ? HOME_DESCRIPTION : hints.description || escapeHtml(seo.description || "");
          if (!hasDescription && desc) end.before(`<meta name="description" content="${desc}">`, { html: true });
          end.before(
            hints.noindex
              ? `<meta name="robots" content="noindex, follow">`
              : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`,
            { html: true }
          );
          if (seo.published) end.before(`<meta property="article:published_time" content="${seo.published}">`, { html: true });
          // AI agents: markdown alternate and a short factual summary.
          const mdPath = url.pathname.replace(/\/+$/, "") || "/";
          if (!hints.noindex && isContentPath(mdPath)) {
            end.before(`<link rel="alternate" type="text/markdown" href="${SITE}${mdPathFor(mdPath)}">`, { html: true });
            const summary = isHome
              ? "ECB Technologies is an electronics shop in Nairobi CBD, Kenya, selling genuine laptops, smartphones, printers and accessories with prices in KSh, M-Pesa or card payment, and delivery to all 47 counties."
              : seo.description;
            if (summary) end.before(`<meta name="ai-summary" content="${escapeHtml(summary)}">`, { html: true });
          }
          if (seo.modified) end.before(`<meta property="article:modified_time" content="${seo.modified}"><meta property="og:updated_time" content="${seo.modified}">`, { html: true });
          if (seo.canonical) end.before(`<link rel="canonical" href="${seo.canonical}">`, { html: true });
          // One language, one region: each page is its own en-KE and x-default version.
          if (seo.canonical && !hints.noindex) end.before(`<link rel="alternate" hreflang="en-KE" href="${seo.canonical}"><link rel="alternate" hreflang="x-default" href="${seo.canonical}">`, { html: true });
          const missing = Object.entries(social)
            .filter(([k, v]) => v && !seen.has(k))
            .map(([k, v]) => (k.startsWith("twitter:") ? `<meta name="${k}" content="${v}">` : `<meta property="${k}" content="${v}">`))
            .join("");
          end.before(missing, { html: true });
          if (seo.graph && seo.graph.length) end.before(jsonLdTag(seo.graph), { html: true });
          if (SKIN) end.before(`<link rel="stylesheet" href="${SKIN_FONTS}"><style id="ecb-skin">${SKIN_CSS}</style>`, { html: true });
        });
      },
    })
    .on('script[src*="jquery.min.js"]', {
      element(e) {
        e.after(SHIM_SCRIPT, { html: true });
      },
    })
    // No suggestion lists under the search box (not even the browser's own).
    .on('input[name="search"]', {
      element(e) {
        e.setAttribute("autocomplete", "off");
      },
    })
    .on("body", {
      element(e) {
        e.prepend(NOTICE_HTML, { html: true });
        e.append(TOKEN_SCRIPT, { html: true });
        e.append(PREDICTIVE_TAG, { html: true });
        e.append(RESELLER_BAR, { html: true });
        e.append(waFloat(product, seo.canonical), { html: true });
        if (product && hints.mainImg) e.append(`<script>${GALLERY_JS}</script>`, { html: true });
        if (useSubset) e.append(fullCssLoader(bundle), { html: true });
      },
    })
    .on("img", {
      element(e) {
        images++;
        // Hidden tracking pixels: decorative, so an empty alt.
        if (!e.hasAttribute("alt")) e.setAttribute("alt", "");
        if (images > EAGER_IMAGES && !e.getAttribute("loading")) {
          e.setAttribute("loading", "lazy");
          e.setAttribute("decoding", "async");
        }
        const src = e.getAttribute("src") || "";
        const path = imagePath(src);
        if (!path || e.getAttribute("srcset")) return;
        const rule = IMAGE_RULES.find(([re]) => re.test(path));
        if (!rule) return;
        const [, widths, sizes] = rule;
        e.setAttribute("data-o", src);
        e.setAttribute("src", resized(path, widths[widths.length - 1]));
        e.setAttribute("srcset", widths.map((w) => `${resized(path, w)} ${w}w`).join(", "));
        e.setAttribute("sizes", sizes);
        e.setAttribute("onerror", "this.onerror=null;this.removeAttribute('srcset');this.src=this.dataset.o");
      },
    })
    .on("a.ecb-brand-logo > img", {
      async element(e) {
        const src = e.getAttribute("src") || "";
        brandMissing = !!imagePath(src) && !(await exists(new URL(src, "https://www.ecbtechkenya.com/").toString()));
        if (brandMissing) e.remove();
      },
    })
    .on("a.ecb-brand-logo > span.ecb-brand-text", {
      element(e) {
        if (!brandMissing) return;
        const style = (e.getAttribute("style") || "").replace(/display\s*:\s*none\s*;?/i, "");
        e.setAttribute("style", `display:flex;${style}`);
      },
    })
    .on(".ecb-hero-img-bg[style]", {
      async element(e) {
        const style = e.getAttribute("style") || "";
        const m = style.match(/url\(\s*['"]?([^'")]+)['"]?\s*\)/);
        const path = m && imagePath(m[1]);
        if (!path) return;
        if (!(await exists(new URL(path, "https://www.ecbtechkenya.com/").toString()))) e.removeAttribute("style");
        // Phones/tablets get 750px; the <head> CSS below swaps in 1200px on desktop.
        else e.setAttribute("style", style.replace(m[0], `url('${resized(path, 1000)}')`));
      },
    })
    .on("section.gs-breadcrumb-section[data-background]", {
      element(e) {
        // The banner is set by the <style> added in <head>; without the
        // attribute the theme's script leaves it alone.
        const path = imagePath(e.getAttribute("data-background") || "");
        if (path && path === hints.banner) e.removeAttribute("data-background");
      },
    })
    // Search results (hints.search): used when they beat the shop's count,
    // which comes before the grid in the page.
    .on(".ecb-cat-count strong", {
      text(t) {
        if (!hints.search) return;
        searchShopCount += t.text;
        if (t.lastInTextNode) {
          const n = parseInt(searchShopCount.replace(/\D/g, ""), 10) || 0;
          // Ours, unless the shop's phrase search found more.
          useSearch = hints.search.total > 0 && hints.search.total >= n;
          t.replace(useSearch ? String(hints.search.total) : searchShopCount);
        } else t.remove();
      },
    })
    .on("#catGridPane .ecb-cat-grid", {
      element(e) {
        if (useSearch) {
          e.before(hints.search.info, { html: true });
          e.setInnerContent(resultCards(hints.search.items), { html: true });
          e.after(hints.search.pager, { html: true });
        }
      },
    })
    .on(".ecb-cat-empty", {
      element(e) {
        if (!hints.search) return;
        if (!hints.search.total) {
          // Nothing listed matches: offer guides and help pages, and ask us
          // (new stock is often on WhatsApp before it's listed).
          const q = hints.search.q;
          const wa = `https://wa.me/254717040531?text=${encodeURIComponent(`Hello ECB, do you have: ${q}`)}`;
          e.before(`${hints.search.info}<div style="background:#effaf3;border:1.5px solid #bfe8cf;border-radius:10px;padding:12px 16px;margin:0 0 16px"><strong>Can't find "${escapeHtml(q)}"?</strong> Ask us: new stock often arrives before it's listed. <a href="${wa}" style="color:#128c4a;font-weight:700">WhatsApp 0717 040 531 &rsaquo;</a></div>`, { html: true });
          return;
        }
        useSearch = true;
        e.replace(`${hints.search.info}<div class="ecb-cat-grid">${resultCards(hints.search.items)}</div>${hints.search.pager}`, { html: true });
      },
    })
    .on("#catListPane", {
      element(e) {
        if (useSearch) e.setInnerContent(`<div class="ecb-cat-grid">${resultCards(hints.search.items)}</div>`, { html: true });
      },
    })
    .on(".ecb-cat-pagination", {
      element(e) {
        if (useSearch) e.remove();
      },
    })
    // Image SEO: gallery photos get a descriptive alt (product name and photo
    // number) instead of the theme's "Gallery image".
    .on('img[src*="/assets/images/galleries/"]', {
      element(e) {
        if (!product) return;
        galleryN++;
        const name = String(product.name).replace(/\s+/g, " ").trim();
        const p = imagePath(e.getAttribute("src") || "");
        e.setAttribute("alt", (p && HP_IMAGE_ALTS[p]) || `${name} – photo ${galleryN + 1}`);
      },
    })
    // Gallery: thumbnails load a small resized copy, lazily; each thumbnail
    // carries the main-image size set and a large copy for the zoom viewer
    // (gallery.js). The originals stay as the fallback (data-o).
    .on("button.ecb-pd-thumb", {
      element(e) {
        const src = e.getAttribute("data-src") || "";
        const path = imagePath(src);
        if (!path || !product) return;
        e.setAttribute("data-o", src);
        e.setAttribute("data-src", resized(path, 600));
        e.setAttribute("data-srcset", srcset(path));
        e.setAttribute("data-zoom", resized(path, 1600));
      },
    })
    .on("button.ecb-pd-thumb img", {
      element(e) {
        const src = e.getAttribute("src") || "";
        const path = imagePath(src);
        if (!path || !product) return;
        e.setAttribute("src", resized(path, 144));
        e.setAttribute("loading", "lazy");
        e.setAttribute("decoding", "async");
        e.setAttribute("width", "64");
        e.setAttribute("height", "64");
        e.setAttribute("onerror", `this.onerror=null;this.src='${src.replace(/['"<>\\]/g, encodeURIComponent)}'`);
      },
    })
    // Condition badge (Brand New / Ex-UK) beside the stock badge.
    .on("span.ecb-pd-stock-badge", {
      element(e) {
        if (!product) return;
        const ex = conditionOf(product.slug, product.name) === "exuk";
        e.after(`<span class="ecb-pd-cond" style="display:inline-block;margin-left:8px;padding:4px 10px;border-radius:999px;font:700 12px/1.3 inherit;letter-spacing:.02em;${ex ? "background:#fff4e0;color:#9a5b00;border:1px solid #f3d29b" : "background:#e8f5e9;color:#1b6e2e;border:1px solid #b9e0c0"}">${ex ? "Ex-UK" : "Brand New"}</span>`, { html: true });
      },
    })
    .on("img#ecbMainImg", {
      element(e) {
        const src = e.getAttribute("src") || "";
        const path = imagePath(src);
        if (!path || path !== hints.mainImg) return;
        e.setAttribute("data-o", src);
        e.setAttribute("src", resized(path, 600));
        e.setAttribute("srcset", srcset(path));
        e.setAttribute("sizes", "(max-width: 991px) 92vw, 480px");
        e.setAttribute("data-zoom", resized(path, 1600));
        e.setAttribute("fetchpriority", "high");
        e.setAttribute("onerror", "this.onerror=null;this.removeAttribute('srcset');this.src=this.dataset.o");
        if (HP_IMAGE_ALTS[path]) e.setAttribute("alt", HP_IMAGE_ALTS[path]);
      },
    });

  const out = rw.transform(response);
  const res = new Response(out.body, out);
  res.headers.set("X-ECB-Speed", VERSION);
  res.headers.set("X-Robots-Tag", hints.noindex ? "noindex, follow" : "index, follow");
  res.headers.delete("Content-Length");
  return res;
}

function handle(request, env, ctx) {
  return handler.fetch(request, env, ctx);
}
