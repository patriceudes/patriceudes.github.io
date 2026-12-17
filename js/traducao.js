/* Tradução automática para EN/ES */
/* Tradução automática (Tradutor embutido do Chrome): traduz textos novos ao editar e guarda no conteúdo */
(function(){
var P='site/i18n',db=null,owner=false,busy=false,stored=[],E={},AUTO={},tmr=null,hide=null,lastFail='';
var st=null,bt=null;
var ROOTS='.seg,.banner,#hist,#proj,#faco,#audit,#contato',SKIPSEL='script,style,.iacts,.addp,.bedit,.ctl .nav';
var PROTECT={'3AM IT Services · Itaú · TJMG · MPRJ':1,'Certify':1,'ReguaMax':1,'GitHub':1,'LinkedIn':1,'SaaS':1};
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function say(m,keep){st=st||document.getElementById('pe-tr-st');if(!st)return;st.textContent=m||'';st.hidden=!m;clearTimeout(hide);if(m&&!keep)hide=setTimeout(function(){st.hidden=true},14000)}
function skip(k){
 if(!k||has(T,k)||PROTECT[k])return true;
 if(!/[A-Za-zÀ-ÿ]{3,}/.test(k)||/@|:\/\//.test(k))return true;
 if(!/\s/.test(k)&&(/[a-z][A-Z]/.test(k)||/\d/.test(k)||/^[a-z0-9._-]+$/.test(k)))return true;
 return PAT.some(function(p){return p[0].test(k)});
}
function pending(){
 var seen={},out=[];
 document.querySelectorAll(ROOTS).forEach(function(r){
  var w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),n;
  while(n=w.nextNode()){
   var p=n.parentNode;if(!p||(p.closest&&p.closest(SKIPSEL)))continue;
   var o=(typeof orig!=='undefined'&&orig.get(n))?orig.get(n).o:n.nodeValue,k=(o||'').trim();
   if(!seen[k]&&!skip(k)){seen[k]=1;out.push(k)}
  }
 });
 return out;
}
function merge(list){
 (list||[]).forEach(function(x){
  if(!x||!x[0])return;
  if(!has(T,x[0])||AUTO[x[0]]){T[x[0]]=[x[1]||x[0],x[2]||x[0]];AUTO[x[0]]=1}
 });
 if(typeof curLang!=='undefined'&&curLang!=='pt'&&typeof applyLang==='function')applyLang();
}
function engine(l,dl){
 if(E[l])return E[l];
 var p=(async function(){
  if(!('Translator' in self))throw new Error('nosupport');
  var o={sourceLanguage:'pt',targetLanguage:l},a=await Translator.availability(o);
  if(a==='unavailable')throw new Error('nosupport');
  if(a!=='available'&&!dl)throw new Error('needclick');
  o.monitor=function(m){m.addEventListener('downloadprogress',function(e){say('Baixando o tradutor PT→'+l.toUpperCase()+': '+Math.round((e.loaded||0)*100)+'%',true)})};
  return Translator.create(o);
 })();
 E[l]=p;p.catch(function(){E[l]=null});
 return p;
}
function clean(r,k){r=String(r==null?'':r).trim();return(!r||r.length>k.length*4+20)?k:r}
async function run(dl){
 if(busy||!owner||!db)return;
 var list=pending();
 if(!list.length){if(dl)say('Tudo já está traduzido ✓');return}
 if(!dl&&list.join('|')===lastFail)return;
 busy=true;
 try{
  say('Traduzindo '+list.length+' texto(s)…',true);
  var en=await engine('en',dl),es=await engine('es',dl),add=[];
  for(var i=0;i<list.length;i++){
   try{
    var a=clean(await en.translate(list[i]),list[i]),b=clean(await es.translate(list[i]),list[i]);
    add.push([list[i],a,b]);
   }catch(e){}
   say('Traduzindo '+(i+1)+'/'+list.length+'…',true);
  }
  if(add.length){
   var seen={};stored=add.concat(stored).filter(function(x){if(seen[x[0]])return false;seen[x[0]]=1;return true});
   merge(add);
   await db.doc(P).set({list:stored});
  }
  lastFail='';
  say('Pronto: '+add.length+' texto(s) traduzido(s) para EN/ES ✓ Confira o resultado nos idiomas.');
 }catch(e){
  lastFail=list.join('|');
  var m=String(e&&e.message||e);
  if(m==='needclick')say('Clique em “Traduzir EN/ES” para baixar o tradutor do Chrome (só na 1ª vez).',true);
  else if(m==='nosupport')say('Tradução automática indisponível aqui. Use o Chrome no computador, fora do canvas.',true);
  else say('Falha ao traduzir: '+m,true);
 }finally{busy=false}
}
function inBar(n){var e=n&&(n.nodeType===1?n:n.parentNode);return !!(e&&e.closest&&e.closest('#pe-bar'))}
function init(){
Promise.all([claude.use('db'),claude.use('user')]).then(function(r){
 db=r[0];if(!db)return false;
 db.doc(P).onSnapshot(function(s){var d=s.exists?s.data():null;stored=(d&&d.list)||[];merge(stored)},function(){});
 var u=r[1];return u&&u.isOwner?u.isOwner():false;
}).then(function(o){
 owner=!!o;if(!owner)return;
 bt=document.getElementById('pe-tr');if(bt){bt.hidden=false;bt.onclick=function(){run(true)}}
 var sv=document.getElementById('e-save');
 [sv,document.getElementById('ed-fim')].forEach(function(b){if(b)b.addEventListener('click',function(){engine('en',true).catch(function(){});engine('es',true).catch(function(){});setTimeout(function(){run(true)},700)})});
 setTimeout(function(){run(false)},1800);
 new MutationObserver(function(recs){
  if(busy||document.body.classList.contains('editing'))return;
  if(recs.every(function(x){return inBar(x.target)}))return;
  clearTimeout(tmr);tmr=setTimeout(function(){run(false)},3500);
 }).observe(document.body,{childList:true,subtree:true,characterData:true});
}).catch(function(){});
}
if(!window.claude||!claude.use)return;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
