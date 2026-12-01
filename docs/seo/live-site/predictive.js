// Predictive search: suggestions under every search box while typing.
//
// The browser loads a compact index of all products and guides once (on the
// first focus of a search box, ~30 KB gzipped, cached), then matches each
// keystroke locally: no server round trip, so results show in milliseconds.
// Matching follows search.js: every word in any order, "840g3" = "840 g3",
// "think pad" = "thinkpad", one-letter typos in longer words, "laptop" /
// "phone" narrow to the category. Enter (or "See all results") opens the full
// results page as before.

import { CATEGORY_OF, CATEGORIES } from "./catalog-map.js";

const THUMB = "https://www.ecbtechkenya.com/assets/images/thumbnails/";

// [slug, name, price, thumbnail file, category slug] per product; [path, title] per guide.
export function searchIndex(products, guides) {
  const cat = (slug) => {
    const c = CATEGORY_OF[slug];
    return c === undefined || !CATEGORIES[c] ? "" : CATEGORIES[c][0].toLowerCase();
  };
  return {
    p: products.map((p) => [p.slug, String(p.name).replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, "&"), p.price || 0, p.img && p.img.startsWith(THUMB) ? p.img.slice(THUMB.length) : "", cat(p.slug)]),
    g: guides.map((g) => [g.url.replace("https://www.ecbtechkenya.com", ""), g.title]),
  };
}

export const PREDICTIVE_CSS = `.ecb-ps{position:fixed;z-index:100050;background:#fff;border:1.5px solid #dbe6f5;border-radius:12px;box-shadow:0 14px 40px rgba(12,26,46,.18);overflow:auto;text-align:left;font:14px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#0c1a2e}.ecb-ps[hidden]{display:none}.ecb-ps a{display:flex;align-items:center;gap:10px;padding:8px 12px;color:#0c1a2e;text-decoration:none}.ecb-ps a:hover,.ecb-ps a.on{background:#eef4fd}.ecb-ps img{width:44px;height:44px;object-fit:contain;flex:none;background:#f4f7fb;border-radius:6px}.ecb-ps .n{flex:1;min-width:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ecb-ps .p{font-weight:700;color:#e8191a;white-space:nowrap}.ecb-ps .h{padding:8px 12px 4px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#6b7a99}.ecb-ps .g{padding:6px 12px}.ecb-ps .all{justify-content:center;font-weight:700;color:#1565d8;border-top:1px solid #e8eef6}.ecb-ps .none{padding:12px;color:#6b7a99}`;

// Inline script (kept dependency-free and small).
export const PREDICTIVE_JS = `(function(){
var IDX=null,loading=null,STOP=" the a an for in of and with price prices kenya nairobi buy cheap best new ksh kes sale shop model models series specs spec review reviews deal deals offer offers original genuine latest available stock brand ";
var CAT={laptop:"laptops",laptops:"laptops",notebook:"laptops",notebooks:"laptops",phone:"smartphones",phones:"smartphones",smartphone:"smartphones",smartphones:"smartphones",mobile:"smartphones",printer:"printers",printers:"printers"};
var SAME={macbook:["macbook","mac"],samsung:["samsung","galaxy"],galaxy:["galaxy","samsung"],touch:["touch","touchscreen"],touchscreen:["touchscreen","touch"],ssd:["ssd","nvme"]};
var JOIN=[["think pad","thinkpad"],["elite book","elitebook"],["pro book","probook"],["z book","zbook"],["mac book","macbook"],["i phone","iphone"],["x 360","x360"],["2 in 1","2in1"]];
function norm(s){return " "+String(s||"").toLowerCase().replace(/[^a-z0-9]+/g," ").replace(/(\\d)(g\\d)/g,"$1 $2").replace(/\\b(g\\d+)(i\\d)\\b/g,"$1 $2").replace(/\\b(\\d+)\\s+(gb|tb)\\b/g,"$1$2").replace(/\\s+/g," ").trim()+" "}
function w1(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;var i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
function parse(q){var n=norm(q),mx=0;n=n.replace(/ (?:under|below|less than|max|upto|up to) (?:ksh |kes )?(\\d+)(k| 000)? /,function(m,a,k){mx=Number(a)*(k||Number(a)<1000?1000:1);return " "});JOIN.forEach(function(x){n=n.replace(" "+x[0]+" "," "+x[1]+" ")});var c=null,t=[];n.trim().split(" ").forEach(function(w){if(!w)return;if(CAT[w]){c=CAT[w];return}if(STOP.indexOf(" "+w+" ")<0&&w.length<=40)t.push(w)});return{c:c,t:t.slice(0,8),mx:mx}}
function hit(h,t,last){var f=SAME[t]||[t];for(var k=0;k<f.length;k++){var x=f[k];if(h.indexOf(" "+x+" ")>=0)return 2;if((!/^\\d+$/.test(x)||last)&&(x.length>=2||last)&&h.indexOf(" "+x)>=0)return 1}return 0}
function prep(){IDX.p.forEach(function(r){r.n=norm(r[1]);r.h=r.n+norm(r[0].replace(/-[a-z0-9]{9,10}$/,""));r.w=r.h.trim().split(" ")});IDX.g.forEach(function(r){r.n=norm(r[1])})}
function find(q){var Q=parse(q),out=[],ph=norm(q).trim();if(!Q.t.length&&!Q.c&&!Q.mx)return{p:[],g:[],n:0};
IDX.p.forEach(function(r,i){if(Q.c&&r[4]!==Q.c)return;if(Q.mx&&!(r[2]>0&&r[2]<=Q.mx))return;var s=0;for(var k=0;k<Q.t.length;k++){var t=Q.t[k],last=k===Q.t.length-1,m=hit(r.h,t,last);if(m){s+=hit(r.n,t,last)?10:4;if(m===2)s+=2;continue}if(t.length>=5&&!/\\d/.test(t)&&r.w.some(function(w){return Math.abs(w.length-t.length)<=1&&w1(w,t)})){s+=1;continue}return}if(ph&&r.n.indexOf(ph)>=0)s+=5;out.push([s,i,r])});
out.sort(Q.mx?function(a,b){return b[0]-a[0]||b[2][2]-a[2][2]}:function(a,b){return b[0]-a[0]||a[1]-b[1]});
var g=[];if(Q.t.length)IDX.g.forEach(function(r){if(g.length<3&&Q.t.every(function(t,k){return hit(r.n,t,k===Q.t.length-1)}))g.push(r)});
return{p:out.slice(0,8).map(function(x){return x[2]}),g:g,n:out.length}}
function load(){if(IDX||loading)return loading;loading=fetch("/api/search-index.json",{credentials:"omit"}).then(function(r){return r.json()}).then(function(j){IDX=j;prep();return j}).catch(function(){loading=null});return loading}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function money(n){return "KSh "+Number(n).toLocaleString("en-US")}
function attach(inp){if(inp.__ecbps)return;inp.__ecbps=1;var host=inp.form||inp.parentNode;
var box=document.createElement("div");box.className="ecb-ps";box.hidden=true;box.setAttribute("role","listbox");document.body.appendChild(box);inp.setAttribute("aria-autocomplete","list");
function place(){var r=host.getBoundingClientRect(),vw=document.documentElement.clientWidth,w=Math.max(r.width,Math.min(420,vw-16)),l=Math.min(Math.max(8,r.left),vw-w-8);box.style.left=l+"px";box.style.top=(r.bottom+4)+"px";box.style.width=w+"px";box.style.maxHeight=Math.max(200,window.innerHeight-r.bottom-16)+"px"}
addEventListener("scroll",function(){if(!box.hidden)place()},{passive:true});addEventListener("resize",function(){if(!box.hidden)place()});
var act=-1,timer=0;
function links(){return box.querySelectorAll("a")}
function mark(i){var L=links();if(!L.length)return;act=(i+L.length)%L.length;for(var k=0;k<L.length;k++)L[k].className=L[k].className.replace(/ ?on/,"")+(k===act?" on":"");L[act].scrollIntoView({block:"nearest"})}
function all(q){return "/category?search="+encodeURIComponent(q)}
function render(){var q=inp.value.trim();act=-1;if(q.length<2||!IDX){box.hidden=true;return}var r=find(q),h="";
r.p.forEach(function(p){h+='<a role="option" href="/item/'+esc(p[0])+'">'+(p[3]?'<img src="/cdn-cgi/image/width=96,quality=75,format=auto/assets/images/thumbnails/'+esc(p[3])+'" alt="" loading="lazy">':"")+'<span class="n">'+esc(p[1])+'</span><span class="p">'+money(p[2])+"</span></a>"});
if(r.g.length){h+='<div class="h">Guides</div>';r.g.forEach(function(g){h+='<a class="g" role="option" href="'+esc(g[0])+'">'+esc(g[1])+"</a>"})}
if(!r.p.length&&!r.g.length)h+='<div class="none">No matching products yet. Press Enter to search, or ask us on <a href="https://wa.me/254717040531?text='+encodeURIComponent("Hello ECB, do you have: "+q)+'" style="display:inline;padding:0;color:#128c4a;font-weight:700">WhatsApp</a>.</div>';
else h+='<a class="all" href="'+all(q)+'">'+(r.n?"See all "+r.n+" result"+(r.n===1?"":"s")+" for ":"Search products for ")+"\\u201c"+esc(q)+"\\u201d \\u203a</a>";
box.innerHTML=h;place();box.hidden=false}
function go(){clearTimeout(timer);timer=setTimeout(function(){if(IDX)render();else{var p=load();if(p)p.then(render)}},40)}
inp.addEventListener("focus",function(){load();if(inp.value.trim().length>=2)go()});inp.addEventListener("pointerdown",load,{passive:true});inp.addEventListener("input",go);
inp.addEventListener("keydown",function(e){if(box.hidden)return;if(e.key==="ArrowDown"){e.preventDefault();mark(act+1)}else if(e.key==="ArrowUp"){e.preventDefault();mark(act-1)}else if(e.key==="Escape"){box.hidden=true}else if(e.key==="Enter"&&act>=0){e.preventDefault();location.href=links()[act].href}});
document.addEventListener("click",function(e){if(!host.contains(e.target)&&!box.contains(e.target))box.hidden=true});}
function init(){var L=document.querySelectorAll('input[name="search"]');for(var i=0;i<L.length;i++)attach(L[i])}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();})();`;
