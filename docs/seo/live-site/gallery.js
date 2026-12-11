// Product gallery upgrades, added by the speed worker without changing the
// theme's layout (main image + thumbnail strip stay as they are):
// - thumbnails load small resized copies, lazily;
// - the main image gets a responsive srcset (Cloudflare serves AVIF/WebP via
//   format=auto) that follows the thumbnail clicks;
// - hover zoom on desktop; click/tap opens a full-screen viewer with
//   previous/next, arrow keys, Esc and swipe.
export const GALLERY_CSS =
  // Bigger photos: the main image fills its frame (square, letterboxed with
  // object-fit) instead of the theme's 360 px / 200 px (phone) cap, and the
  // thumbnails are larger.
  "#ecbMainImgWrap{padding:12px;min-height:0}" +
  "#ecbMainImg{width:100%;height:auto;aspect-ratio:1/1;max-height:560px;max-width:100%;object-fit:contain}" +
  ".ecb-pd-thumbs .ecb-pd-thumb{width:88px;height:88px;padding:3px}" +
  "@media (max-width:767px){#ecbMainImgWrap{padding:8px}#ecbMainImg{max-height:none}.ecb-pd-thumbs .ecb-pd-thumb{width:72px;height:72px}}" +
  ".ecb-pd-main-img{cursor:zoom-in;transform-origin:50% 50%}" +
  "@media (hover:hover) and (pointer:fine){.ecb-pd-main-img-wrap.ecb-zoom .ecb-pd-main-img{transform:scale(2);transition:none}}" +
  ".ecb-lb{position:fixed;inset:0;z-index:2147483600;background:rgba(10,16,28,.92);display:none;align-items:center;justify-content:center;touch-action:pan-y}" +
  ".ecb-lb.open{display:flex}" +
  ".ecb-lb img{max-width:94vw;max-height:84vh;object-fit:contain;background:#fff;border-radius:10px}" +
  ".ecb-lb button{position:absolute;background:rgba(255,255,255,.14);color:#fff;border:0;width:46px;height:46px;border-radius:50%;font-size:26px;line-height:46px;cursor:pointer;padding:0}" +
  ".ecb-lb button:hover{background:rgba(255,255,255,.28)}" +
  ".ecb-lb .ecb-lb-x{top:16px;right:16px}.ecb-lb .ecb-lb-p{left:12px;top:calc(50% - 23px)}.ecb-lb .ecb-lb-n{right:12px;top:calc(50% - 23px)}" +
  ".ecb-lb .ecb-lb-c{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:#e3e8f0;font:600 13px/1.4 system-ui,sans-serif;padding:0 16px}";

export const GALLERY_JS = `(function(){
var w=document.getElementById('ecbMainImgWrap'),m=document.getElementById('ecbMainImg');if(!w||!m)return;
var th=[].slice.call(document.querySelectorAll('.ecb-pd-thumb'));
var cur=0;th.forEach(function(b,i){if(b.classList.contains('active'))cur=i});
function big(i){var b=th[i];return b?(b.getAttribute('data-zoom')||b.getAttribute('data-src')):(m.getAttribute('data-zoom')||m.src)}
function alt(i){var b=th[i],im=b&&b.querySelector('img');return im?im.alt:m.alt}
th.forEach(function(b,i){b.addEventListener('click',function(){cur=i;var s=b.getAttribute('data-srcset');if(s)m.setAttribute('srcset',s);else m.removeAttribute('srcset');var a=alt(i);if(a)m.alt=a})});
var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
if(fine){w.addEventListener('mousemove',function(e){var r=m.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){w.classList.remove('ecb-zoom');return}
m.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%';w.classList.add('ecb-zoom')});
w.addEventListener('mouseleave',function(){w.classList.remove('ecb-zoom')})}
var lb,li,lc;
function show(i){var n=th.length||1;cur=(i+n)%n;li.src=big(cur);li.alt=alt(cur);lc.textContent=(th.length>1?(cur+1)+' / '+th.length+' · ':'')+(alt(cur)||'')}
function open(){if(!lb){lb=document.createElement('div');lb.className='ecb-lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Product photos');
lb.innerHTML='<img alt=""><button class="ecb-lb-x" aria-label="Close">&times;</button>'+(th.length>1?'<button class="ecb-lb-p" aria-label="Previous photo">&#8249;</button><button class="ecb-lb-n" aria-label="Next photo">&#8250;</button>':'')+'<div class="ecb-lb-c"></div>';
document.body.appendChild(lb);li=lb.querySelector('img');lc=lb.querySelector('.ecb-lb-c');
lb.addEventListener('click',function(e){var c=e.target.className;if(e.target===lb||c==='ecb-lb-x')close();else if(c==='ecb-lb-p')show(cur-1);else if(c==='ecb-lb-n')show(cur+1)});
var x0=null;lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)show(cur+(d<0?1:-1));x0=null},{passive:true})}
show(cur);lb.classList.add('open');document.addEventListener('keydown',key);var b=lb.querySelector('.ecb-lb-x');if(b)b.focus()}
function close(){lb.classList.remove('open');document.removeEventListener('keydown',key);if(th[cur])th[cur].click();m.focus&&m.focus()}
function key(e){if(e.key==='Escape')close();else if(e.key==='ArrowRight')show(cur+1);else if(e.key==='ArrowLeft')show(cur-1)}
m.setAttribute('tabindex','0');m.setAttribute('role','button');
m.addEventListener('click',function(){w.classList.remove('ecb-zoom');open()});
m.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
})();`;
