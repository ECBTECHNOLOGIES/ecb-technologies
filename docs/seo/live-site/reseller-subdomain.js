// Reseller shops on their own subdomain: {shop}.ecbtechkenya.com.
// Every request is served from the main shop (same products, cart and checkout),
// with links kept on the subdomain, the reseller's referral attached to every
// request and the reseller's brand applied by the skin (reseller-skin.js).

const ROOT = "ecbtechkenya.com";
const MAIN = "https://www.ecbtechkenya.com";
const RESERVED = /^(www|app|mail|webmail|cpanel|whm|ftp|admin|api|cdn|static|shop|store|smtp|pop|pop3|imap|autodiscover|autoconfig|da|direct|ns\d*|mx|email|blog|status|dev|staging|test)$/;

// "kamau-tech" for kamau-tech.ecbtechkenya.com; null for the main site.
export function shopHost(url) {
  const h = url.hostname.toLowerCase();
  if (h === ROOT || h === `www.${ROOT}`) return null;
  const m = new RegExp(`^([a-z0-9-]{3,40})\\.${ROOT.replace(".", "\\.")}$`).exec(h);
  return m && !RESERVED.test(m[1]) ? m[1] : "";
}

export function shopCookies(info) {
  const th = info.theme || {};
  const b = { n: String(info.name || "").slice(0, 60), l: info.logo || "", p: String(info.phone || "").slice(0, 20), t: String(info.tagline || "").slice(0, 120), s: info.slug || "", th: { c1: String(th.c1 || "").slice(0, 7), c2: String(th.c2 || "").slice(0, 7), f: String(th.f || "").slice(0, 10) }, so: {} };
  const so = info.socials || {};
  for (const k of ["facebook", "instagram", "tiktok", "x", "youtube"]) if (typeof so[k] === "string" && /^https:\/\//.test(so[k])) b.so[k] = so[k].slice(0, 200);
  return [
    `ecb_rshop=${encodeURIComponent(JSON.stringify(b))}; Max-Age=2592000; Path=/; Secure; SameSite=Lax`,
    `ecb_reff=${info.code}; Max-Age=2592000; Path=/; Secure; SameSite=Lax`,
  ];
}

export async function subdomainShop(request, sub, { handle, scrubError, resellerInfo, env, ctx }) {
  const url = new URL(request.url);
  const HOST = `https://${sub}.${ROOT}`;
  if (/^\/(admin|vendor|rider|agent)(\/|$)/i.test(url.pathname)) return Response.redirect(MAIN + url.pathname + url.search, 302);
  const info = await resellerInfo("s", sub);
  // No shop by that name (existing services like app, mail and ftp are reserved above).
  if (!info) return Response.redirect(`${MAIN}/resellers`, 302);
  // Renamed shop: the old address forwards to the new one.
  if (info.slug && info.slug !== sub) {
    const u = new URL(request.url);
    return Response.redirect(`https://${info.slug}.ecbtechkenya.com${u.pathname}${u.search}`, 301);
  }

  // The reseller's referral rides on every request inside their shop.
  const headers = new Headers(request.headers);
  const jar = (headers.get("Cookie") || "").split(/;\s*/).filter((c) => c && !/^(ecb_reff|ecb_rshop)=/.test(c));
  jar.push(`ecb_reff=${info.code}`);
  headers.set("Cookie", jar.join("; "));
  if (headers.get("Referer")) headers.set("Referer", headers.get("Referer").split(HOST).join(MAIN));
  if (headers.get("Origin")) headers.set("Origin", MAIN);
  const init = { method: request.method, headers, redirect: "manual" };
  if (!["GET", "HEAD"].includes(request.method)) init.body = request.body;
  const target = new Request(MAIN + url.pathname + url.search, init);

  let res = await handle(target, env, ctx);
  if (res.status >= 500) res = await scrubError(res, target, env);

  const h = new Headers(res.headers);
  const loc = h.get("Location");
  if (loc) h.set("Location", loc.replace(/^https?:\/\/(www\.)?ecbtechkenya\.com/i, HOST));
  const set = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  if (set.length) {
    h.delete("Set-Cookie");
    for (const c of set) h.append("Set-Cookie", c.replace(/;\s*domain=[^;]*/i, ""));
  }
  const type = h.get("Content-Type") || "";
  let body = res.body;
  if (request.method !== "HEAD" && res.body && /text\/|json|javascript|xml/.test(type)) {
    const text = await res.text();
    body = text.replace(/https?:(\\?\/\\?\/)(?:www\.)?ecbtechkenya\.com(?![a-z0-9-])/gi, (m, sl) => `https:${sl}${sub}.${ROOT}`);
    h.delete("Content-Length");
    h.delete("Content-Encoding");
    h.delete("ETag");
  }
  if (/text\/html/.test(type)) {
    for (const c of shopCookies(info)) h.append("Set-Cookie", c);
    h.set("Cache-Control", "private, no-store");
  }
  h.set("X-Robots-Tag", "noindex, follow");
  return new Response(body, { status: res.status, statusText: res.statusText, headers: h });
}
