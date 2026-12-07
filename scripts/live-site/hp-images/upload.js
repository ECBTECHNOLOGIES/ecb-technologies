// Shop side of the HP image pipeline, through the GeniusCart admin's own routes.
//   node upload.js dump data/catalogue.json        all products (id, name, slug, status, details)
//   node upload.js upload data/upload-plan.json    main image + gallery for each verified product
// Login: ECB_EMAIL and ECB_PASSWORD from the environment (never stored in the repo).
// Main image: the edit page's upload route (the admin cropper's base64 form).
// Gallery: /admin/gallery/store. Each product is uploaded once; data/upload-log.json
// records results so a rerun skips what is done.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const BASE = "https://www.ecbtechkenya.com";
const LOG = path.join(__dirname, "data", "upload-log.json");

async function login() {
  if (!process.env.ECB_EMAIL || !process.env.ECB_PASSWORD) throw new Error("Set ECB_EMAIL and ECB_PASSWORD.");
  const browser = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
  const page = await (await browser.newContext()).newPage();
  await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" });
  await page.fill('input[name="email"]', process.env.ECB_EMAIL);
  await page.fill('input[name="password"]', process.env.ECB_PASSWORD);
  await Promise.all([page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 30000 }).catch(() => {}), page.click('button[type="submit"]')]);
  if (/\/login/.test(page.url())) throw new Error("Admin login failed.");
  return { browser, page };
}

async function dump(out) {
  const { browser, page } = await login();
  let full = null;
  page.on("request", (r) => { if (/datatables\?type=all/.test(r.url()) && !full) full = r.url(); });
  await page.goto(`${BASE}/admin/products`, { waitUntil: "load" });
  await page.waitForTimeout(5000);
  if (!full) throw new Error("Product list request not seen.");
  const u = full.replace(/([?&])length=\d+/, "$1length=5000");
  const data = await page.evaluate(async (u) => (await (await fetch(u, { headers: { "X-Requested-With": "XMLHttpRequest" } })).json()), u);
  const rows = (data.data || []).map((r) => ({
    id: r.id, name: r.name, slug: r.slug, cat: r.category_id, status: r.status, details: r.details, photo: r.photo,
  }));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(rows));
  console.log(`${rows.length} products -> ${out}`);
  await browser.close();
}

async function upload(planFile) {
  const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
  const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : {};
  const { browser, page } = await login();
  const b64 = (f) => fs.readFileSync(f).toString("base64");
  for (const p of plan) {
    if (log[p.id] && log[p.id].ok) continue;
    await page.goto(`${BASE}/admin/products/edit/${p.id}`, { waitUntil: "load", timeout: 60000 });
    const res = await page.evaluate(async ({ id, main, gallery }) => {
      const token = document.querySelector("input[name=_token]").value;
      let mainRes = "skipped";
      if (main) {
        const fd = new FormData();
        fd.set("_token", token);
        fd.set("image", `data:image/jpeg;base64,${main}`);
        const r = await fetch(`/admin/products/upload/update/${id}`, { method: "POST", body: fd, headers: { "X-Requested-With": "XMLHttpRequest" } });
        mainRes = r.status + " " + (await r.text()).slice(0, 160);
      }
      let g = "none";
      if (gallery.length) {
        const gd = new FormData();
        gd.set("_token", (document.querySelector("#form-gallery input[name=_token]") || document.querySelector("input[name=_token]")).value);
        gd.set("product_id", String(id));
        gallery.forEach((b, i) => {
          const bin = Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
          gd.append("gallery[]", new Blob([bin], { type: "image/jpeg" }), `hp-official-${i + 1}.jpg`);
        });
        const r = await fetch("/admin/gallery/store", { method: "POST", body: gd, headers: { "X-Requested-With": "XMLHttpRequest" } });
        g = r.status + " " + (await r.text()).slice(0, 160);
      }
      return { mainRes, g };
    }, { id: p.id, main: p.main ? b64(p.main) : null, gallery: p.gallery.map(b64) });
    const ok = (res.mainRes === "skipped" || (/^200/.test(res.mainRes) && /"status":true/.test(res.mainRes))) && (res.g === "none" || /^200/.test(res.g));
    log[p.id] = { ok, ...res, at: new Date().toISOString() };
    fs.writeFileSync(LOG, JSON.stringify(log, null, 1));
    console.log(p.id, ok ? "ok" : "FAILED", JSON.stringify(res).slice(0, 200));
  }
  await browser.close();
}

const [cmd, file] = process.argv.slice(2);
(cmd === "dump" ? dump(file) : cmd === "upload" ? upload(file) : Promise.reject(new Error("usage: node upload.js dump|upload <file>"))).catch((e) => {
  console.error(e.message);
  process.exit(1);
});
