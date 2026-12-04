// Run from a working folder holding ctx.js (admin session; ops header for ecbtechkenya.com only),
// nospec.json (product ids) and batch-cards.json. Saving renames product
// addresses: add the old -> new slugs to docs/seo/live-site/slug-renames.js afterwards.
// node specfix.js [dry] [id,...]: add a spec list (from facts in the product
// name only) to products whose description has none. Format matches the
// shop's existing products: <p><strong>Key</strong>: value<br>…</p><p><strong>Description</strong>: …</p>
const open = require('./ctx.js');
const fs = require('fs');
const DRY = process.argv[2] === 'dry';
const IDS = (process.argv[DRY ? 3 : 2] ? process.argv[DRY ? 3 : 2].split(',').map(Number) : JSON.parse(fs.readFileSync('nospec.json', 'utf8')));
const BATCH = JSON.parse(fs.readFileSync('batch-cards.json', 'utf8'));
const LOG = 'spec-log.jsonl';
const done = new Set(fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((x) => x.ok).map((x) => x.id) : []);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ksh = (n) => Number(n).toLocaleString('en-US');
const m1 = (re, s) => { const m = s.match(re); return m ? m[0].trim() : null; };

function specs(name, cond, price) {
  const n = name.replace(/[“”]/g, '"').replace(/\s+/g, ' ');
  const S = [];
  const add = (k, v) => { if (v) S.push([k, v]); };
  const lower = n.toLowerCase();
  const used = cond === 'used' || /ex-?uk|refurb/i.test(n);
  const brand = (n.match(/^(HP|Lenovo|Dell|Apple|MacBook|iPhone|Samsung|Microsoft|Google|Logitech|Epson|Canon|SanDisk|North Bayou|Zeno|Xstrike|ONIKUMA|MEETION|iSmart|LW|Kaspersky|MSI)/i) || [])[1];
  const brandName = brand ? ({ macbook: 'Apple', iphone: 'Apple', lw: 'LW', msi: 'MSI', hp: 'HP', google: 'Google', samsung: 'Samsung', epson: 'Epson', canon: 'Canon' }[brand.toLowerCase()] || brand) : null;
  const isPhone = /iphone|galaxy z fold|pixel|fold \d/i.test(n);
  const isComputer = /laptop|macbook|thinkpad|elitebook|probook|omnibook|victus|omen|ideapad|thinkbook|yoga|xps|latitude|precision|surface laptop|all-in-one|aio|imac|optiplex|elitedesk|prodesk|eliteone|proone|elite mini|thinkcentre|mini desktop|\bhp (14|15|240)\b|\bv14\b|dell 14 plus|dell pro 14|dell 7450|ultra [579]|core i[3579]|core [357] /i.test(n);
  const isArm = /monitor (arm|mount)|vesa adapter|laptop tray/i.test(n);
  const isInk = /ink (cartridge|bottle)|original ink/i.test(n);
  const isStorage = /flash disk|microsd|camera card/i.test(n);
  const isMouse = /\bmouse\b/i.test(n), isKb = /keyboard|combo pack/i.test(n), isHead = /headset/i.test(n);
  if (isComputer) {
    let cpu = m1(/(Core\s+Ultra\s+[579](?:[\s-]+\d{3}[A-Z]{0,2})?|Ultra\s+[579](?:[\s-]+\d{3}[A-Z]{0,2})?|Core\s+i[3579](?:[- ]\d{4,5}[A-Z]{0,2})?|\bi[3579](?:[- ]\d{4,5}[A-Z]{0,2})?\b|Core\s+[357](?:[\s-]+\d{3}[A-Z]?)?(?=[\s,]|$)|Ryzen\s+\d(?:\s+Pro)?(?:\s*\(?\d{4}[A-Z]?\)?)?|Xeon[^,]*|Snapdragon\s+X\s+(?:Plus|Elite)(?:\s+\d+[- ]Core)?|\bM[1-5](?:\s+Pro|\s+Max)?\b|Celeron|Pentium)/i, n);
    const gen = m1(/\b\d{1,2}(st|nd|rd|th)\s+Gen(eration)?\b/i, n);
    if (cpu) {
      if (/^(core|ultra|i[3579]|xeon|celeron|pentium)/i.test(cpu)) cpu = 'Intel ' + cpu.replace(/^i(\d)/i, 'Core i$1').replace(/^Ultra/i, 'Core Ultra');
      else if (/^ryzen/i.test(cpu)) cpu = 'AMD ' + cpu; else if (/^snapdragon/i.test(cpu)) cpu = 'Qualcomm ' + cpu; else if (/^m\d/i.test(cpu)) cpu = 'Apple ' + cpu + ' chip';
      if (gen && !cpu.includes(gen)) cpu += ` (${gen})`;
      if (/vpro/i.test(n) && !/vpro/i.test(cpu)) cpu += ' vPro';
    }
    add('Processor', cpu);
    const cores = m1(/\d+-Core CPU/i, n); if (cores) add('CPU', cores);
    const slash = n.match(/(\d{1,2})\s*\/\s*(\d{3,4}|\d)\s*(GB|TB)?/i);
    let ram = m1(/\b\d{1,2}\s*GB(?=\s*(RAM|DDR\d|LPDDR\w*|,|\/|\||\s+\d))(\s*(RAM|DDR\d(?:[- ]\d{4})?|LPDDR\w*))?/i, n) || (slash ? slash[1] + 'GB' : null);
    add('Memory/RAM', ram && ram.replace(/\s*RAM/i, '').replace(/(\d)\s*GB/i, '$1GB'));
    let st = m1(/\b\d{3,4}\s*GB\s*(SSD|NVMe|HDD)?|\b\d\s*TB\s*(SSD|NVMe)?/i, n.replace(/^[^,]*?\b\d{1,2}\s*GB\s*(RAM|DDR\d\S*|LPDDR\w*)?\s*,?/i, (x) => x.replace(/\d{1,2}\s*GB/i, '')));
    if (!st && slash) st = slash[2] + (slash[3] || 'GB');
    add('Storage', st && (/(ssd|nvme|hdd)/i.test(st) ? st.replace(/\s+/g, ' ') : st.replace(/\s+/g, '') + ' SSD'));
    const size = m1(/\b\d{2}(\.\d)?(?="|-inch| inch)/i, n);
    const disp = [];
    if (size) disp.push(`${size}-inch`);
    for (const [re, t] of [[/4\.5K Retina/i, '4.5K Retina'], [/Liquid Retina/i, 'Liquid Retina'], [/2\.8K OLED/i, '2.8K OLED'], [/\bOLED\b/i, 'OLED'], [/WUXGA/i, 'WUXGA'], [/FHD\+/i, 'FHD+'], [/\b2K\b/i, '2K'], [/\bFHD\b/i, 'Full HD']]) if (re.test(n) && !disp.some((d) => d.includes(t))) { disp.push(t); if (t.includes('OLED')) break; }
    if (/x360|2-in-1|flip/i.test(n)) disp.push('2-in-1 convertible');
    if (/non-?touch/i.test(n)) disp.push('non-touch'); else if (/touch/i.test(n)) disp.push('touchscreen');
    add('Display', disp.length ? disp.join(', ').replace(/^(\d)/, '$1') : null);
    const gpu = m1(/(NVIDIA\s+)?(RTX\s*A?\d{3,4}|RTX\s+\d{4}|GTX\s*\d{3,4}|Quadro\s+\w+|P\d{3,4}|M2000M|T1200)(\s+\d+GB)?|Radeon(\s+Graphics)?(\s+\d{3}M)?|\d+-Core GPU/i, n);
    add('Graphics', gpu && (/^(rtx|gtx|quadro|p\d|m2000|t1200)/i.test(gpu) ? 'NVIDIA ' + gpu : gpu));
    add('Operating System', m1(/Windows 11 (Pro|Home)|Windows 11|FreeDOS|\bDOS\b|No OS|Ubuntu|macOS(\s+\w+)?/i, n));
    const feats = [];
    for (const [re, t] of [[/fingerprint/i, 'Fingerprint reader'], [/backlit/i, 'Backlit keyboard'], [/stylus|pen\b/i, 'Stylus pen'], [/copilot/i, 'Copilot+ PC'], [/with bag|includes bag/i, 'Laptop bag included'], [/touch id/i, 'Touch ID']]) if (re.test(n)) feats.push(t);
    add('Features', feats.join(', ') || null);
    add('Colour', m1(/\b(Space Black|Space Grey|Arctic Grey|Ice Blue|Ocean Blue|Platinum|Silver|Black|White|Grey|Blue|Graphite)\b/i, n));
    if (/all-in-one|aio|imac|eliteone|proone/i.test(n)) add('Type', 'All-in-one desktop');
    else if (/mini|tiny|m700q|m910q|optiplex (3050|7050)/i.test(n)) add('Type', 'Mini desktop PC');
    else if (/precision|p\d{2}s?v?\b|x1 extreme|workstation/i.test(n) && used) add('Type', 'Mobile workstation (laptop)');
  } else if (isPhone) {
    add('Model', m1(/Pixel\s+\d+\w*(\s+Pro(\s+XL)?)?|iPhone\s+\d+(\s+Pro(\s+Max)?)?|Galaxy\s+Z\s+Fold\s*\d+(\s+Ultra)?|Fold\s*\d+(\s+Ultra)?/i, n) || n.split(/\s+\d+GB/)[0]);
    add('Storage', m1(/\b\d{3,4}GB|\b\d\s*TB/i, n));
    const r = n.match(/\b(\d{1,2})\s*GB\s*\/\s*\d{3}/i) || n.match(/\b(\d{1,2})\/\d{3}GB/i); if (r) add('Memory/RAM', r[1] + 'GB');
    if (/esim/i.test(n)) add('SIM', 'eSIM only (no SIM tray)'); else if (/physical sim/i.test(n)) add('SIM', 'Physical nano-SIM');
    add('Colour', m1(/\b(Burgundy|Blue|Black|Silver|White|Orange|Glacier)\b/i, n));
  } else if (isArm) {
    add('Type', /laptop tray/i.test(n) ? 'Laptop tray (arm mount)' : /vesa adapter/i.test(n) ? 'VESA adapter for non-VESA monitors' : /quad/i.test(n) ? 'Quad monitor mount' : /triple/i.test(n) ? 'Triple monitor mount' : /dual/i.test(n) ? 'Dual monitor arm' : 'Single monitor arm');
    add('Screen size', (m1(/\d{2}"\s*-\s*\d{2}"/, n) || '').replace(/\s/g, '') || null);
    add('Fits laptops', m1(/\d{2}"\s*-\s*\d{2}"\s*laptops/i, n));
    add('Load capacity', m1(/(up to\s*)?\d+(-\d+)?\s*kg( per arm)?/i, n));
    if (/heavy duty/i.test(n)) add('Build', 'Heavy duty'); if (/gaming/i.test(n)) add('Use', 'Gaming setups');
    add('Model', m1(/\b(F80-XE|F80|F7 \/ G80|G45|G35|G55|G65|F160|H180|A5 \/ S7|A6 \/ S8|DYL-2|Z033|Z044|MP1|FP-2)\b/i, n));
    add('Colour', m1(/\bWhite\b/i, n));
  } else if (isInk) {
    add('Model', m1(/(HP|Epson|Canon)\s+(T?\d{3}XL|T?\d{3,4}|PG-\d{3}|CL-\d{3}|\d{2,3})/i, n));
    add('Colour', /\b(colou?rs?|tri-?colou?r)\b/i.test(n) ? 'Colour (cyan, magenta, yellow)' : 'Black');
    add('Type', /epson/i.test(n) ? 'Original Epson ink' : 'Original ink cartridge');
    if (/XL/.test(n)) add('Yield', 'High yield (XL)');
  } else if (isStorage) {
    add('Type', /micro ?sd|camera card/i.test(n) ? 'microSD memory card' : 'USB flash drive');
    add('Capacity', m1(/\d{2,3}GB/i, n)); if (/3\.0/.test(n)) add('Interface', 'USB 3.0');
    add('Model', m1(/Ultra Flair|Cruzer Glide|Ultra/i, n));
  } else if (isMouse || isKb || isHead) {
    add('Type', isHead ? 'Headset' : isMouse ? (/gaming/i.test(n) ? 'Gaming mouse' : 'Mouse') : /combo/i.test(n) ? 'Mobile gaming combo pack' : /mechanical/i.test(n) ? 'Mechanical keyboard' : /gaming/i.test(n) ? 'Gaming keyboard' : 'Keyboard');
    add('Connectivity', /bluetooth/i.test(n) ? 'Bluetooth' : /wireless|rechargeable/i.test(n) ? 'Wireless' : /wired|usb/i.test(n) ? (/usb/i.test(n) ? 'Wired USB' : 'Wired') : /lightning/i.test(n) ? 'Bluetooth (Lightning charging)' : /usb-c/i.test(n) ? 'Bluetooth (USB-C charging)' : null);
    if (/rechargeable/i.test(n)) add('Power', 'Rechargeable'); if (/silent/i.test(n)) add('Feature', 'Silent clicks'); if (/touchpad/i.test(n)) add('Feature', 'Built-in touchpad'); if (/touch id/i.test(n)) add('Feature', 'Touch ID');
    if (/folding/i.test(n)) add('Design', 'Foldable'); if (/numeric/i.test(n)) add('Layout', 'Full size with numeric keypad'); if (/short/i.test(n)) add('Layout', 'Compact (no numeric keypad)');
    add('Model', n.replace(/^(HP|Lenovo|Dell|Logitech|Apple)\s+/i, '').trim());
    add('Colour', m1(/\bWhite\b|\bBlack\b/i, n));
  } else {
    // Other products: whatever the name states.
    add('Model', n.split(/[|,]/)[0].trim());
    if (/\bUPS\b/.test(n)) add('Type', 'UPS (uninterruptible power supply)');
    add('Capacity', m1(/\d{3,5}\s*VA/i, n)); add('Screen size', m1(/\d{2}(\.\d)?\s*("|”|-inch)/i, n));
    add('Resolution', m1(/\b(4K|QHD|Full HD|FHD|WQHD|UHD)\b/i, n)); add('Refresh rate', m1(/\d{2,3}\s*Hz/i, n)); add('Panel', m1(/\b(IPS|VA|OLED)\b/, n));
    add('Licence', m1(/\d+\s*User/i, n)); add('Storage', m1(/\b\d{2,3}GB\b/i, n));
  }
  if (brandName) S.unshift(['Brand', brandName]);
  add('Condition', used ? 'Ex-UK (refurbished, tested)' : 'Brand new');
  const w = n.match(/(\d)-year warranty|(\d) years? (local |apple )?warranty/i);
  if (/without warranty/i.test(n)) add('Warranty', 'No warranty');
  else if (w) add('Warranty', `${w[1] || w[2]} year${(w[1] || w[2]) === '1' ? '' : 's'}`);
  else if (isComputer) add('Warranty', used ? '3 months (see terms)' : '1 year (see terms)');
  return S.filter(([k, v]) => v && String(v).trim());
}

(async () => {
  const { b, ctx } = await open(); const p = await ctx.newPage();
  let n = 0;
  for (const id of IDS) {
    if (done.has(id)) continue;
    await p.goto(`https://www.ecbtechkenya.com/admin/products/edit/${id}`, { waitUntil: 'load', timeout: 60000 });
    if (/admin\/login/.test(p.url())) { console.log('LOGGED OUT'); process.exit(2); }
    const cur = await p.evaluate(() => ({ name: document.querySelector('#geniusform input[name=name]').value, price: Number(document.querySelector('#geniusform input[name=price]').value), details: document.querySelector('#geniusform textarea[name=details]').value }));
    const bt = BATCH.find((x) => x.name === cur.name);
    const S = specs(cur.name, bt ? bt.cond : null, cur.price);
    // Keep the shop's own sentences (without the old heading line), else write one.
    const text = cur.details.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;/g, (x) => (x === '&amp;' ? '&' : ' ')).replace(/Techmart\s+/gi, '').replace(/\s+/g, ' ').trim();
    const intro = `${cur.name}: price in Kenya KSh ${ksh(cur.price)} at ECB Technologies, Iconic Business Plaza, 3rd Floor, Room T12, Moi Avenue, Nairobi CBD.`;
    const rest = text.replace(/^.*?Nairobi CBD\.\s*/, '').replace(/Pay online by M-Pesa.*$/i, '').trim();
    const desc = [intro, rest].filter(Boolean).join(' ');
    const html = `<p>${S.map(([k, v]) => `<strong>${esc(k)}</strong>: ${esc(v)}`).join('<br>')}</p><p><strong>Description</strong>: ${esc(desc)}</p><ul><li>Pay online by M-Pesa or card (Paystack), or buy at the shop.</li><li>Free pickup in Nairobi CBD, rider delivery in Nairobi, courier to all 47 counties.</li><li>Questions or stock check: WhatsApp 0717 040 531.</li></ul>`;
    if (DRY) { console.log('==', id, cur.name); console.log(S.map(([k, v]) => `   ${k}: ${v}`).join('\n')); if (++n >= 40) break; continue; }
    const r = await p.evaluate(async (html) => {
      const f = document.getElementById('geniusform'); const fd = new FormData(f); fd.set('details', html);
      const x = await fetch(f.action, { method: 'POST', body: fd, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
      return x.status + ' ' + (await x.text()).slice(0, 160);
    }, html);
    const ok = /^200/.test(r) && /Updated Successfully/i.test(r);
    fs.appendFileSync(LOG, JSON.stringify({ id, ok, specs: S.length, r: ok ? '' : r }) + '\n');
    console.log(id, ok ? `ok (${S.length} specs)` : 'FAIL ' + r);
  }
  await b.close();
})();
