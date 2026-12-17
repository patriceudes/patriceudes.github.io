/* Editor geral: no modo de edição, o dono toca em qualquer texto do site e troca ali mesmo */
(function(){
var P='site/textos',O={},W=new WeakMap(),db=null,xm,xt,xi,xs,xr,xc,acao=null;
/* textos que não são do site: avaliações, formulários, nomes e cards têm editor próprio */
var FORA='script,style,[data-ek],.pm,#ebar,#tbar,#efab,#fundo,#detail .banner,.pbanner,.slide h3,.slide p,.slide .tag,.slide .chips,.ini,.iacts,.pacts,.legf,.mini,.form,.addp,.ctl,.links,.rsum .ravg,.rcount,.rlist,.pbar,.pdirs,figcaption,.msg,.infotip,.imodal,.avisod,.lb,input,textarea';
function base(n){return n.nodeValue.trim()}
function escopo(e){if(e.closest('.seg'))return 'aba';var s=e.closest('#hist,#proj,#faco,#audit,#contato,#detail');return s?s.id:'geral'}
function serve(n){var e=n.parentElement;return !!(e&&base(n)&&e.closest('.app')&&!e.closest(FORA))}
function aplicar(n){
 if(!serve(n))return;
 var v=n.nodeValue,r=W.get(n),o;
 if(r&&v===r.t)o=r.o;else o=v.trim();
 var k=escopo(n.parentElement)+'|'+o,novo=Object.prototype.hasOwnProperty.call(O,k)?O[k]:o;
 if(!r&&novo===o)return;
 if(r&&v===r.t&&novo===r.n)return;
 var t=v.replace(v.trim(),function(){return novo});
 W.set(n,{o:o,n:novo,t:t});if(t!==v)n.nodeValue=t}
function varrer(raiz){
 if(raiz.nodeType===3){aplicar(raiz);return}
 if(raiz.nodeType!==1)return;
 var w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT),n,l=[];while(n=w.nextNode())l.push(n);l.forEach(aplicar)}
new MutationObserver(function(rs){if(!Object.keys(O).length)return;rs.forEach(function(r){if(r.type==='characterData')aplicar(r.target);else [].forEach.call(r.addedNodes,varrer)})}).observe(document.body,{childList:true,subtree:true,characterData:true});

/* janela de texto */
xm=document.createElement('div');xm.className='pm';xm.id='xm';xm.hidden=true;
xm.innerHTML='<div class="box epanel" role="dialog" aria-modal="true" aria-labelledby="xm-t"><div class="pmt" id="xm-t"></div><textarea id="xm-i" maxlength="600" aria-labelledby="xm-t"></textarea><p class="rnote" id="xm-s"></p><div class="erow"><button type="button" class="mini" id="xm-r">Restaurar original</button><span class="grow"></span><button type="button" class="mini" id="xm-x">Cancelar</button><button type="button" class="ebtn" id="xm-ok">Salvar</button></div></div>';
document.body.appendChild(xm);
xt=document.getElementById('xm-t');xi=document.getElementById('xm-i');xs=document.getElementById('xm-s');xr=document.getElementById('xm-r');xc=document.getElementById('xm-ok');
function fechar(){xm.hidden=true;acao=null}
function gravar(v){
 if(!acao)return;xc.disabled=xr.disabled=true;xs.textContent='Salvando...';
 Promise.resolve(acao(v)).then(function(){fechar()},function(){xs.textContent='Não foi possível salvar. Tente de novo.'}).then(function(){xc.disabled=xr.disabled=false})}
xc.onclick=function(){var v=xi.value.replace(/\s*\n\s*/g,' ').trim();if(!v){xs.textContent='O texto não pode ficar vazio.';return}gravar(v)};
xr.onclick=function(){gravar(null)};
document.getElementById('xm-x').onclick=fechar;
xm.onclick=function(e){if(e.target===xm)fechar()};
xi.onkeydown=function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();xc.click()}};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!xm.hidden)fechar()});
/* PEDIR_TEXTO(título, valor, máximo, salvar(novo), original opcional) */
window.PEDIR_TEXTO=function(t,v,max,fn,orig){xt.textContent=t;xi.maxLength=max;xi.value=v;xs.textContent='';xr.hidden=orig===undefined||orig===v;acao=fn;xm.hidden=false;xi.focus();xi.select()};

function salvarGeral(k,o,v){var n=Object.assign({},O);if(v===null||v===o)delete n[k];else n[k]=v;return db.doc(P).set(n)}
/* acha o pedaço de texto exato onde a pessoa tocou */
function noEm(e){
 var alvo=e.target.nodeType===1?e.target:e.target.parentElement,r=null;
 if(document.caretPositionFromPoint){var c=document.caretPositionFromPoint(e.clientX,e.clientY);r=c&&c.offsetNode}
 else if(document.caretRangeFromPoint){var g=document.caretRangeFromPoint(e.clientX,e.clientY);r=g&&g.startContainer}
 if(r&&r.nodeType===3&&serve(r)&&(alvo.contains(r)||r.parentElement.contains(alvo)))return r;
 var b=alvo.closest('button,a,.btn')||alvo;
 var w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode())if(serve(n))return n;
 return null}
function editando(){return document.body.classList.contains('editing')}
document.addEventListener('click',function(e){
 if(!editando()||!window.DONO||!DONO.ok()||!e.target.closest)return;
 var t=e.target;
 if(!t.closest('.app')||t.closest('.form,.iacts,.pacts,.legf,.mini,.addp,.cnav,.nav,.dots,.dback,.bedit,input,textarea,select,video,iframe'))return;
 var aba=t.closest('.seg button');
 if(aba&&aba.getAttribute('aria-selected')!=='true')return;
 function pare(){e.preventDefault();e.stopPropagation()}
 var x;
 if(t.closest('.pbanner')){pare();EDIT_PROJETO(cur);return}
 if(t.closest('.links')){pare();document.getElementById('e-contact-open').click();return}
 if((x=t.closest('figcaption'))){pare();var lp=x.parentNode.querySelector('.lapis');if(lp)lp.click();return}
 if((x=t.closest('.pdir'))){if(t.closest('strong')){pare();x.querySelector('.lapis').click()}return}
 if(t.closest('.rlist,.rsum')){pare();DONO.aviso('Avaliações são de quem escreveu, então não dá para editar. Você pode ocultar ou excluir.');return}
 if(t.closest('.ctl')){pare();DONO.aviso('Essa contagem é automática.');return}
 if((x=t.closest('.slide'))&&!t.closest('.btn,.lock')){
  var id=x.dataset.dyn||x.dataset.sid||x.dataset.tid,tr=x.parentNode.id;
  if(id){pare();if(tr==='c1')EDIT_PROJETO(id);else EDIT_CARD(tr,id);return}}
 if((x=t.closest('[data-ek]'))){pare();PEDIR_TEXTO('Editar texto',x.textContent,600,function(v){return EDIT_EK(x.dataset.ek,v===x.dataset.ed?null:v)},x.dataset.ed);return}
 var n=noEm(e);if(!n)return;
 pare();var r=W.get(n),o=r&&n.nodeValue===r.t?r.o:base(n),k=escopo(n.parentElement)+'|'+o;
 PEDIR_TEXTO(aba?'Renomear aba':'Editar texto',base(n),aba?24:600,function(v){return salvarGeral(k,o,v)},o)
},true);
claude.use('db').then(function(d){
 db=d;d.doc(P).onSnapshot(function(s){
  var v=s.exists?s.data():{};O={};Object.keys(v||{}).forEach(function(k){if(typeof v[k]==='string'&&v[k])O[k]=v[k]});
  varrer(document.body)})});
claude.use('user').then(function(u){return u.isOwner()}).then(function(o){if(o)render()});
})();
