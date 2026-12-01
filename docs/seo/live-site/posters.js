// Home "poster" carousel (in the style the owner liked on saruk.co.ke): tall
// dark cards with a big product photo, name, one spec line, live price and
// "Shop now", the next card peeking in, auto-sliding with dots. Only
// products with real photos; price and address come live from the catalogue
// by product id, so they never go stale.

export const POSTERS = [
  { id: 1119, title: "iPhone 18 Pro Max", spec: "256GB · Physical SIM · Burgundy", photo: "1796106865BzUramTN.png", bg: "#1a0a10", accent: "#e8a0b4" },
  { id: 1122, title: "iPhone 18 Pro", spec: "256GB · Physical SIM · Glacier blue", photo: "1796106884noXdEI7D.png", bg: "#0a1420", accent: "#a8c8e8" },
  { id: 545, title: "Galaxy Z Fold 8 Ultra", spec: "12GB RAM · 512GB", photo: "1789842901j9gC540Q.png", bg: "#0b0f1e", accent: "#9fb4ff" },
  { id: 841, title: "MacBook Pro M5 Pro", spec: "24GB RAM · 1TB SSD · 14.2″ · Space Black", photo: "1790088675PBndRWFr.png", bg: "#101010", accent: "#d0d0d0" },
  { id: 639, title: "Galaxy Watch Ultra 2", spec: "Samsung smartwatch", photo: "179000219824GI2sw8.png", bg: "#14110a", accent: "#ffb547" },
  { id: 839, title: "MacBook Air M5", spec: "16GB RAM · 512GB SSD · 13.6″", photo: "1790088341OoAmVirh.png", bg: "#0d1218", accent: "#b9d3ee" },
  { id: 821, title: "ThinkPad X1 Carbon Gen 13", spec: "Aura Edition · Ultra 7 · 32GB · 1TB", photo: "1790085427ldHq3IAC.png", bg: "#120808", accent: "#ff6b6b" },
  { id: 831, title: "Surface Laptop 13", spec: "Snapdragon X Plus · 16GB · 512GB", photo: "1790087024r547IeOg.png", bg: "#08121a", accent: "#7fd1ff" },
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ksh = (n) => Number(n).toLocaleString("en-US");

export function postersHtml(list) {
  const byId = new Map(list.filter((p) => p.id).map((p) => [p.id, p]));
  const cards = POSTERS.map((c) => ({ ...c, p: byId.get(c.id) })).filter((c) => c.p && c.p.price > 0);
  if (cards.length < 3) return "";
  const img = (f, w) => `/cdn-cgi/image/width=${w},quality=82,format=auto/assets/images/products/${f}`;
  const slides = cards
    .map((c, i) => `<a class="ecb-pst" href="https://www.ecbtechkenya.com/item/${esc(c.p.slug)}" style="--bg:${c.bg};--ac:${c.accent}" aria-label="${esc(c.title)}, KSh ${ksh(c.p.price)}"><span class="ecb-pst-t">${esc(c.title)}</span><img src="${img(c.photo, 520)}" srcset="${img(c.photo, 360)} 360w, ${img(c.photo, 520)} 520w, ${img(c.photo, 720)} 720w" sizes="(max-width:767px) 72vw, 300px" alt="${esc(c.title)}" ${i < 2 ? 'fetchpriority="low"' : 'loading="lazy"'}><span class="ecb-pst-s">${esc(c.spec)}</span><span class="ecb-pst-b"><span class="ecb-pst-p">KES <b>${ksh(c.p.price)}</b></span><span class="ecb-pst-go">SHOP NOW</span></span></a>`)
    .join("");
  const dots = cards.map((_, i) => `<button type="button" aria-label="Show offer ${i + 1}"${i ? "" : ' class="on"'}></button>`).join("");
  return `<section class="ecb-psts container" aria-label="Featured offers"><button class="ecb-pst-arrow l" type="button" aria-label="Previous">&#8249;</button><div class="ecb-pst-track">${slides}</div><button class="ecb-pst-arrow r" type="button" aria-label="Next">&#8250;</button><div class="ecb-pst-dots">${dots}</div></section>
<style>.ecb-psts{position:relative;margin:22px auto 6px}.ecb-pst-track{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 2px 6px}.ecb-pst-track::-webkit-scrollbar{display:none}.ecb-pst{flex:0 0 min(72vw,300px);scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;padding:22px 16px 16px;border-radius:18px;color:#0c1a2e;text-decoration:none;background:#fff;border:1.5px solid #e3eaf3;box-shadow:0 10px 28px rgba(12,26,46,.10);min-height:440px;border-top:5px solid var(--bg)}.ecb-pst-t{font:800 26px/1.1 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:center;letter-spacing:-.3px}.ecb-pst img{width:100%;height:260px;object-fit:contain;}.ecb-pst-s{font-size:13px;color:#5b6b86;text-align:center}.ecb-pst-b{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;border:1.5px solid #d5deea;border-radius:999px;padding:6px 6px 6px 14px}.ecb-pst-p{font-size:12px;white-space:nowrap}.ecb-pst-p b{font-size:20px;color:#e8191a}.ecb-pst-go{background:#1565d8;color:#fff;font-weight:800;font-size:12px;border-radius:999px;padding:8px 12px;white-space:nowrap}.ecb-pst-dots{display:flex;justify-content:center;gap:8px;margin-top:10px}.ecb-pst-dots button{width:8px;height:8px;border-radius:50%;border:0;padding:0;background:#c5cfdd;cursor:pointer}.ecb-pst-dots button.on{width:22px;border-radius:6px;background:#f97316}.ecb-pst-arrow{position:absolute;top:45%;z-index:2;width:38px;height:56px;border:0;border-radius:10px;background:rgba(255,255,255,.92);box-shadow:0 4px 14px rgba(0,0,0,.15);font-size:28px;line-height:1;cursor:pointer}.ecb-pst-arrow.l{left:4px}.ecb-pst-arrow.r{right:4px}@media(min-width:768px){.ecb-pst{flex-basis:300px}}</style>
<script>(function(){var s=document.currentScript.previousElementSibling.previousElementSibling,t=s.querySelector('.ecb-pst-track'),c=t.children,d=s.querySelectorAll('.ecb-pst-dots button'),i=0,timer;function go(n){i=(n+c.length)%c.length;t.scrollTo({left:c[i].offsetLeft-(t.clientWidth-c[i].clientWidth)/2,behavior:'smooth'})}function mark(){var m=0,b=1e9;for(var k=0;k<c.length;k++){var x=Math.abs(c[k].offsetLeft+c[k].clientWidth/2-t.scrollLeft-t.clientWidth/2);if(x<b){b=x;m=k}}i=m;for(var k=0;k<d.length;k++)d[k].className=k===m?'on':''}function start(){clearInterval(timer);timer=setInterval(function(){go(i+1)},4000)}t.addEventListener('scroll',function(){clearTimeout(t.__m);t.__m=setTimeout(mark,80)},{passive:true});s.querySelector('.l').onclick=function(){go(i-1);start()};s.querySelector('.r').onclick=function(){go(i+1);start()};for(var k=0;k<d.length;k++)(function(k){d[k].onclick=function(){go(k);start()}})(k);t.addEventListener('pointerdown',function(){clearInterval(timer)},{passive:true});start()})();</script>`;
}
