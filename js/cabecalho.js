/* Barra fixa do topo */
(function(){
var bar=document.getElementById('tbar'),nm=document.getElementById('tbname'),ban=document.querySelector('.app .banner'),root=document.documentElement;
function barH(){return bar.getBoundingClientRect().height}
function sizeBanner(){if(!ban)return;var h=ban.offsetHeight;if(h)root.style.setProperty('--bh',Math.round(h/2)+'px')}
function titleEl(){var d=document.body.classList.contains('in-detail');return document.querySelector(d?'.banner .pbanner h1':'.banner .hero h1')}
function upd(){
 var y=window.pageYOffset||0,h=titleEl();
 bar.classList.toggle('solid',y>8);
 var past=false;if(h){var r=h.getBoundingClientRect();past=r.bottom<=barH()+2&&r.height>0}
 if(past&&h){var t=h.textContent.trim();if(nm.textContent!==t)nm.textContent=t}
 bar.classList.toggle('named',past);
}
function themeColor(){
 var c=getComputedStyle(root).getPropertyValue('--hero-from').trim()||'#080a18',m=document.querySelector('meta[name="theme-color"]');
 if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}
 m.content=c;
}
function all(){sizeBanner();upd();themeColor()}
window.addEventListener('scroll',upd,{passive:true});
window.addEventListener('resize',all);
if(window.ResizeObserver&&ban)new ResizeObserver(function(){sizeBanner();upd()}).observe(ban);
new MutationObserver(function(){setTimeout(all,0)}).observe(root,{attributes:true,attributeFilter:['data-theme']});
new MutationObserver(function(){upd()}).observe(document.body,{attributes:true,attributeFilter:['class']});
if(window.matchMedia)try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',themeColor)}catch(e){}
document.fonts&&document.fonts.ready&&document.fonts.ready.then(all);
all();
})();
