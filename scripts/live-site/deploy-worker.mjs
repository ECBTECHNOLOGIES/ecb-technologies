// Upload a Cloudflare module worker with all its relative imports, keeping
// the worker's existing bindings and secrets (KV PAGES, SKIN, INDEXNOW_TOKEN).
//
//   cd docs/seo/live-site
//   node ../../../scripts/live-site/deploy-worker.mjs ecb-speed cloudflare-worker-speed.js
//   node ../../../scripts/live-site/deploy-worker.mjs ecb-sitemap cloudflare-worker-sitemap.js
//
// Bump VERSION in the worker first. Uses the environment's saved Cloudflare
// token (the proxy adds it).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
const [name, main] = process.argv.slice(2);
const ACCOUNT = "3f36c314d659d48ad634e5b5b17830c7";
const seen = new Set();
const walk = (f) => { if (seen.has(f)) return; seen.add(f); const src = fs.readFileSync(f, "utf8"); for (const m of src.matchAll(/^\s*(?:import|export)\b[^;]*?from\s+["']\.\/([^"']+)["']/gms)) walk(m[1]); };
walk(main);
const META = path.join(os.tmpdir(), `meta-${process.pid}.json`);
const meta = { main_module: main, compatibility_date: "2025-01-01", bindings: [], keep_bindings: ["secret_text", "kv_namespace", "plain_text"] };
fs.writeFileSync(META, JSON.stringify(meta));
const args = ["-s", "-X", "PUT", `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/workers/scripts/${name}`, "-F", `metadata=@${META};type=application/json`];
for (const f of seen) args.push("-F", `${f}=@${f};filename=${f};type=application/javascript+module`);
const r = JSON.parse(execFileSync("curl", args, { maxBuffer: 64 << 20 }).toString());
console.log(r.success ? `deployed ${name}: ${[...seen].length} modules` : `FAILED ${JSON.stringify(r.errors)}`);
