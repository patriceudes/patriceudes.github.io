/* Janela de destaques dos projetos */
(function(){
var tm=null,prevOv='',tip=null,modal=null,lastBtn=null,HOV=!!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches);
function editing(){return document.body.classList.contains('editing')}
function chipsOf(pop){var c=pop&&pop.querySelector('.chips');if(!c)return null;var k=c.cloneNode(true);[k].concat([].slice.call(k.querySelectorAll('*'))).forEach(function(n){n.removeAttribute('data-ek');n.removeAttribute('data-ed');n.removeAttribute('contenteditable')});return k}
function hideTip(){if(tip){tip.remove();tip=null}}
function showTip(btn,pop){hideTip();if(modal||editing())return;var k=chipsOf(pop);if(!k)return;
 tip=document.createElement('div');tip.className='infotip';tip.setAttribute('role','tooltip');
 var h=document.createElement('div');h.className='infoh';h.textContent='Destaques';tip.appendChild(h);tip.appendChild(k);document.body.appendChild(tip);
 var r=btn.getBoundingClientRect(),w=Math.min(380,innerWidth-24);tip.style.width=w+'px';
 var left=Math.min(Math.max(12,r.right-w),innerWidth-w-12);tip.style.left=left+'px';
 var th=tip.offsetHeight,top=r.bottom+8;if(top+th>innerHeight-12)top=Math.max(12,r.top-th-8);tip.style.top=top+'px'}
function closeModal(){if(!modal)return;modal.remove();modal=null;document.body.style.overflow=prevOv;if(lastBtn){lastBtn.setAttribute('aria-expanded','false');try{lastBtn.focus({preventScroll:true})}catch(e){}}}
function openModal(btn,pop,b){hideTip();closeModal();var k=chipsOf(pop);if(!k)return;lastBtn=btn;
 var ov=document.createElement('div');ov.className='imodal';
 var d=document.createElement('div');d.className='imodal-box';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Destaques');
 var x=document.createElement('button');x.type='button';x.className='imodal-x';x.setAttribute('aria-label','Fechar');x.textContent='\u00d7';
 var h=document.createElement('div');h.className='infoh';h.textContent='Destaques';
 var t=b.querySelector('h3'),tt=null;if(t){tt=document.createElement('div');tt.className='imodal-t';tt.textContent=t.textContent}
 d.appendChild(x);d.appendChild(h);if(tt)d.appendChild(tt);d.appendChild(k);ov.appendChild(d);document.body.appendChild(ov);modal=ov;
 prevOv=document.body.style.overflow;document.body.style.overflow='hidden';btn.setAttribute('aria-expanded','true');
 x.onclick=closeModal;ov.addEventListener('mousedown',function(e){if(e.target===ov)closeModal()});x.focus()}
function decorate(){
 document.querySelectorAll('.slide .body').forEach(function(b){
  var btn=b.querySelector(':scope > .infob'),pop=b.querySelector(':scope > .infopop');
  var ch=b.querySelector(':scope > .chips');
  if(!ch){ if(pop&&!pop.querySelector('.chips')){pop.remove();if(btn)btn.remove()} if(!pop&&btn)btn.remove(); return }
  if(!ch.children.length)return;
  if(!btn){
   btn=document.createElement('button');btn.type='button';btn.className='infob';btn.textContent='!';btn.setAttribute('aria-label','Mais informações');btn.setAttribute('aria-expanded','false');
   pop=document.createElement('div');pop.className='infopop';pop.hidden=true;pop.setAttribute('role','dialog');
   var h=document.createElement('div');h.className='infoh';h.textContent='Destaques';pop.appendChild(h);
   b.appendChild(btn);b.appendChild(pop);
   btn.onclick=function(e){e.stopPropagation();hideTip();
    if(editing()){pop.hidden=!pop.hidden;btn.setAttribute('aria-expanded',String(!pop.hidden))}
    else openModal(btn,pop,b)};
   if(HOV){btn.addEventListener('mouseenter',function(){showTip(btn,pop)});btn.addEventListener('mouseleave',hideTip)}
  }
  if(pop&&ch.parentNode===b)pop.appendChild(ch);
 });
}
function later(){clearTimeout(tm);tm=setTimeout(decorate,20)}
document.addEventListener('click',function(e){if(!editing())return;document.querySelectorAll('.infopop:not([hidden])').forEach(function(p){if(!p.contains(e.target)){p.hidden=true;var bt=p.parentNode&&p.parentNode.querySelector(':scope > .infob');if(bt)bt.setAttribute('aria-expanded','false')}})});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){hideTip();closeModal()}});
addEventListener('scroll',hideTip,true);addEventListener('resize',hideTip);
new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
decorate();
})();
