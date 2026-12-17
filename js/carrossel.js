/* Movimento dos carrosséis */
(function(){
var IDS=['c0','c3','c1','c2'],T={},mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
IDS.forEach(function(id){
 var tr=document.getElementById(id);if(!tr)return;
 var o=T[id]={tr:tr,hover:false,last:0};
 function touch(){o.last=Date.now()}
 ['pointerdown','touchstart','wheel','keydown','focusin'].forEach(function(ev){tr.addEventListener(ev,touch,{passive:true})});
 tr.addEventListener('mouseenter',function(){o.hover=true});
 tr.addEventListener('mouseleave',function(){o.hover=false;touch()});
 var ctl=document.querySelector('[data-car="'+id+'"]');if(ctl)ctl.addEventListener('click',touch);
});
function step(o){
 var tr=o.tr;
 if(!tr.offsetWidth||o.hover||Date.now()-o.last<5000)return;
 var kids=[].filter.call(tr.children,function(c){return !c.hidden});
 if(kids.length<2)return;
 var w=kids[0].getBoundingClientRect().width+14,i=Math.round(tr.scrollLeft/w),nx=(tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-4||i+1>=kids.length)?0:i+1;
 tr.scrollTo({left:nx*w,behavior:'smooth'});
}
setInterval(function(){
 if(document.hidden||(mq&&mq.matches))return;
 if(document.body.classList.contains('editing'))return;
 var pm=document.getElementById('pm');if(pm&&!pm.hidden)return;
 var tm2=document.getElementById('tm');if(tm2&&!tm2.hidden)return;
 IDS.forEach(function(id){if(T[id])step(T[id])});
},5000);
})();

(function(){
var mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
function rowOf(e){return e.target&&e.target.closest?e.target.closest('.hrow'):null}
['pointerdown','touchstart','wheel','keydown','focusin'].forEach(function(ev){
 document.addEventListener(ev,function(e){var r=rowOf(e);if(r)r.dataset.last=String(Date.now())},{passive:true,capture:true});
});
document.addEventListener('mouseover',function(e){var r=rowOf(e);if(r)r.dataset.hover='1'});
document.addEventListener('mouseout',function(e){var r=rowOf(e);if(r&&!r.contains(e.relatedTarget)){r.dataset.hover='';r.dataset.last=String(Date.now())}});
function stepRow(r){
 if(!r.offsetWidth||r.dataset.hover)return;
 if(Date.now()-Number(r.dataset.last||0)<5000)return;
 var kids=[].filter.call(r.children,function(c){return !c.hidden});
 if(kids.length<2)return;
 if([].some.call(r.querySelectorAll('video'),function(v){return !v.paused&&!v.ended}))return;
 var w=kids[0].getBoundingClientRect().width+12,atEnd=r.scrollLeft+r.clientWidth>=r.scrollWidth-4,i=Math.round(r.scrollLeft/w),nx=atEnd?0:i+1;
 r.scrollTo({left:nx*w,behavior:'smooth'});
}
setInterval(function(){
 if(document.hidden||(mq&&mq.matches))return;
 if(document.querySelector('.lb'))return;
 [].forEach.call(document.querySelectorAll('.hrow'),stepRow);
},5000);
})();
