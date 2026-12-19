// White-label storefront for customers who arrived through a reseller's shop or
// product link. The page HTML is shared by everyone (and cached), so the reseller's
// brand is applied in the browser from the ecb_rshop cookie set by the worker.
function resellerSkin() {
  try {
    var m = document.cookie.match(/(?:^|; )ecb_rshop=([^;]+)/);
    if (!m) return;
    var b = JSON.parse(decodeURIComponent(m[1]));
    if (!b || !b.n) return;
    var th = b.th || {};
    var hex = /^#[0-9a-f]{6}$/i;
    var c1 = hex.test(th.c1) ? th.c1 : "#1a2840";
    var c2 = hex.test(th.c2) ? th.c2 : "#1683ff";
    var F = {
      modern: "system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif",
      classic: "Georgia,'Times New Roman',serif",
      rounded: "'Trebuchet MS','Arial Rounded MT Bold',Verdana,sans-serif",
      bold: "'Arial Black',Impact,Arial,sans-serif",
    };
    var body = th.f === "classic" || th.f === "rounded" ? F[th.f] : F.modern;
    var head = F[th.f] || F.modern;
    var name = String(b.n).slice(0, 60);
    var tag = String(b.t || "").slice(0, 120);
    var p = String(b.p || "").replace(/\D/g, "");
    if (p.charAt(0) === "0") p = "254" + p.slice(1);
    var wa = p.length >= 11 && p.length <= 13 ? "https://wa.me/" + p : "";
    var onMain = /^(www\.)?ecbtechkenya\.com$/.test(location.hostname);
    var home = onMain && b.s && /^[a-z0-9-]{3,40}$/.test(b.s) ? "/s/" + b.s : "/";
    var logoOk = /^https:\/\/www\.ecbtechkenya\.com\/assets\/images\/resellers\/r\d+-\d+\.(png|jpe?g|webp)$/.test(b.l || "");

    var st = document.createElement("style");
    st.textContent =
      ":root{--sb-accent:" + c2 + ";--bs-primary:" + c2 + "}" +
      "body{font-family:" + body + "!important}" +
      "h1,h2,h3,h4,.ecb-rs-name{font-family:" + head + "!important}" +
      ".ecb-topbar,.ecb-footer,.ecb-closed,[class*='ecb-visit'],.ecb-footer-map,a[href*='/resellers']" + (wa ? "" : ",.ecb-wa-float") + "{display:none!important}" +
      ".btn-primary,.mybtn1,[class*='add-to-cart'],[class*='addcart'],[class*='cart-btn'],button[type=submit]{background:" + c2 + "!important;border-color:" + c2 + "!important;color:#fff!important}" +
      "a:not([class]){color:" + c2 + "}" +
      "#ecb-rbar{background:" + c1 + ";color:#fff;font-size:14px;padding:8px 14px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;text-align:center}" +
      "#ecb-rbar a{background:#25d366;color:#fff!important;padding:5px 12px;border-radius:14px;font-weight:600;text-decoration:none}" +
      ".ecb-rs-logo{display:flex;align-items:center;gap:10px;text-decoration:none!important}" +
      ".ecb-rs-logo img{max-height:48px;max-width:180px;object-fit:contain}" +
      ".ecb-rs-name{font-size:22px;font-weight:800;color:" + c1 + ";line-height:1.1}" +
      "#ecb-rfoot{background:" + c1 + ";color:#fff;padding:28px 16px;text-align:center;margin-top:32px}" +
      "#ecb-rfoot a{color:#fff;text-decoration:underline}" +
      ".ecb-rs-so{display:inline-flex;gap:8px;flex-wrap:wrap;justify-content:center}" +
      "#ecb-rbar .ecb-rs-so a{background:rgba(255,255,255,.15);font-weight:500}" +
      ".ecb-rs-so--foot{display:flex;margin:12px 0}" +
      "#ecb-rfoot .ecb-rs-so a{text-decoration:none;border:1px solid rgba(255,255,255,.5);padding:5px 12px;border-radius:14px}";
    document.head.appendChild(st);

    function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
    function logo(a, small) {
      a.textContent = "";
      a.href = home;
      a.setAttribute("aria-label", name + " home");
      a.classList.add("ecb-rs-logo");
      if (logoOk) { var i = el("img"); i.src = b.l; i.alt = name; if (small) i.style.maxHeight = "36px"; a.appendChild(i); }
      if (!logoOk || !small) a.appendChild(el("span", "ecb-rs-name", name));
    }
    document.querySelectorAll(".ecb-midbar__logo").forEach(function (a) { logo(a, false); });
    document.querySelectorAll(".ecb-mm-logo-link").forEach(function (a) { logo(a, true); });

    // Social links (only the networks' own sites).
    var SO = { facebook: [/^https:\/\/(www\.|m\.)?(facebook|fb)\.com\//, "Facebook"], instagram: [/^https:\/\/(www\.)?instagram\.com\//, "Instagram"], tiktok: [/^https:\/\/(www\.)?tiktok\.com\//, "TikTok"], x: [/^https:\/\/(www\.)?(x|twitter)\.com\//, "X"], youtube: [/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//, "YouTube"] };
    function socials(cls) {
      var wrap = el("span", cls), any = false, so = b.so || {};
      Object.keys(SO).forEach(function (k) {
        if (typeof so[k] === "string" && SO[k][0].test(so[k])) { var a = el("a", "", SO[k][1]); a.href = so[k]; a.target = "_blank"; a.rel = "noopener"; wrap.appendChild(a); any = true; }
      });
      return any ? wrap : null;
    }

    // Top strip: shop name, tagline and WhatsApp.
    var bar = el("div"); bar.id = "ecb-rbar";
    bar.appendChild(el("strong", "", name));
    if (tag) bar.appendChild(el("span", "", tag));
    if (wa) { var w = el("a", "", "WhatsApp us"); w.href = wa; w.target = "_blank"; w.rel = "noopener"; bar.appendChild(w); }
    var sTop = socials("ecb-rs-so"); if (sTop) bar.appendChild(sTop);
    document.body.insertBefore(bar, document.body.firstChild);

    // Footer of the reseller's own.
    var f = el("div"); f.id = "ecb-rfoot";
    f.appendChild(el("div", "ecb-rs-name", name)).style.color = "#fff";
    if (tag) f.appendChild(el("p", "", tag));
    if (wa) { var fw = el("a", "", "Order on WhatsApp"); fw.href = wa; fw.target = "_blank"; fw.rel = "noopener"; f.appendChild(fw); }
    var sFoot = socials("ecb-rs-so ecb-rs-so--foot"); if (sFoot) f.appendChild(sFoot);
    f.appendChild(el("p", "", "© " + new Date().getFullYear() + " " + name + ". Genuine products, warranty and delivery across Kenya."));
    document.body.appendChild(f);

    // Remove the shop's own name from visible text, titles and WhatsApp links.
    var RX = /ECB\s*Technologies(\s*Kenya)?|ECB\s*Tech\b|\bECB\b/g;
    var LOC = /\s*(Walk in on|Visit us on|Visit our shop on|at our shop on)\s+Moi Avenue( or order online)?\.?|\s*(Iconic Business Plaza[^.]*|Moi Avenue[^.]*Nairobi( CBD)?)\.?/gi;
    function scrub(root) {
      var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
      while ((n = tw.nextNode())) {
        if (n.parentNode && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName)) continue;
        if (RX.test(n.nodeValue)) { RX.lastIndex = 0; n.nodeValue = n.nodeValue.replace(RX, name); }
        if (LOC.test(n.nodeValue)) { LOC.lastIndex = 0; n.nodeValue = n.nodeValue.replace(LOC, " Order online."); }
        LOC.lastIndex = 0;
        RX.lastIndex = 0;
      }
      root.querySelectorAll && root.querySelectorAll("[alt],[title],[aria-label],[placeholder]").forEach(function (e) {
        ["alt", "title", "aria-label", "placeholder"].forEach(function (k) { var v = e.getAttribute(k); if (v && RX.test(v)) { RX.lastIndex = 0; e.setAttribute(k, v.replace(RX, name)); } RX.lastIndex = 0; });
      });
      var links = root.querySelectorAll ? Array.prototype.slice.call(root.querySelectorAll("a[href*='wa.me/254717040531'],a[href^='tel:']")) : [];
      if (root.matches && root.matches("a[href*='wa.me/254717040531'],a[href^='tel:']")) links.push(root);
      links.forEach(function (a) {
        if (wa) { if (a.href.indexOf(wa) !== 0) a.href = wa + "?text=" + encodeURIComponent("Hi " + name + ", I'm interested in: " + location.href); a.removeAttribute("onclick"); }
        else a.style.display = "none";
      });
    }
    scrub(document.body);
    document.title = document.title.replace(RX, name);
    var ico = document.querySelector("link[rel~='icon']");
    if (ico && logoOk) ico.href = b.l;
    var busy = false;
    new MutationObserver(function (ms) {
      if (busy) return; busy = true;
      requestAnimationFrame(function () { ms.forEach(function (mu) { mu.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.id !== "ecb-rbar" && n.id !== "ecb-rfoot") scrub(n); }); }); busy = false; });
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
}

export const RESELLER_BAR = "<script>(" + resellerSkin.toString() + ")()</script>";
