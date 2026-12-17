/* Trajetória, O que faço e Auditoria */
(function(){
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
var TRASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
function ibtn(cls,svg,label,ask,fn){var b=mk('button','ib '+cls),on=false,t;b.type='button';b.innerHTML=svg;b.setAttribute('aria-label',label);
 b.onclick=function(){if(!on){on=true;b.classList.add('cf');b.textContent=ask;t=setTimeout(function(){on=false;b.classList.remove('cf');b.innerHTML=svg},3000)}else{clearTimeout(t);on=false;b.classList.remove('cf');b.innerHTML=svg;fn()}};return b}
var CFG={c3:{un:'etapa',pl:'etapas',meta:true,newT:'Nova etapa',editT:'Editar etapa'},c2:{un:'área',pl:'áreas',meta:false,newT:'Nova área',editT:'Editar área'},au:{un:'registro',pl:'registros',meta:true,newT:'Novo registro',editT:'Editar registro'}};
var db=null,owner=false,ov={c3:{},c2:{},au:{}},gn={c3:{},c2:{},au:{}},SNT={c3:{},c2:{},au:{}},editCar=null,editId=null,busy=false;
Object.keys(CFG).forEach(function(car){var tr=document.getElementById(car);if(!tr)return;[].forEach.call(tr.children,function(n,i){var id=car+'-s'+i;n.dataset.tid=id;SNT[car][id]=n})});
var tm=document.getElementById('tm'),tt=document.getElementById('tm-title'),tfT=document.getElementById('tf-t'),tfN=document.getElementById('tf-n'),tfM=document.getElementById('tf-m'),tfD=document.getElementById('tf-d'),tfR=document.getElementById('tf-mrow'),tfMsg=document.getElementById('tf-msg'),tfOk=document.getElementById('tf-ok');
function seedOfT(n){var t=n.querySelector('.tag'),h=n.querySelector('h3'),m=n.querySelector('p.meta'),ps=n.querySelectorAll('p:not(.meta)');return{tag:t?t.textContent:'',n:h?h.textContent:'',meta:m?m.textContent:'',d:ps.length?ps[ps.length-1].textContent:''}}
function removeT(car,id){if(!db)return;var r=SNT[car][id]?db.doc('tips/'+id).set({del:true,at:Date.now()}):db.doc('tips/'+id).delete();r.catch(function(){})}
function btns(car,id,seedFn){var w=mk('div','iacts');w.appendChild(ibtn('ed',PEN,'Editar','Editar?',function(){openT(car,id,seedFn?seedFn():null)}));w.appendChild(ibtn('del',TRASH,'Excluir','Excluir?',function(){removeT(car,id)}));return w}
function buildT(car,id,x,st){var a=mk('article','slide tip');a.dataset.dyn=id;a.appendChild(mk('span','tag',(x.tag||'').toUpperCase()));a.appendChild(mk('h3','',x.n));if(x.meta)a.appendChild(mk('p','meta',x.meta));if(x.d)a.appendChild(mk('p','',x.d));
 if(owner){a.appendChild(btns(car,id,null));if(st){var rs=mk('button','mini','Restaurar original');rs.type='button';rs.onclick=function(){db.doc('tips/'+id).delete().catch(function(){})};a.appendChild(rs)}}
 return a}
function syncT(car){var tr=document.getElementById(car);if(!tr)return;var cfg=CFG[car],o=ov[car],g=gn[car],S=SNT[car];
 [].slice.call(tr.querySelectorAll('[data-dyn]')).forEach(function(e){e.remove()});
 Object.keys(S).forEach(function(id){S[id].hidden=!!o[id]||!!g[id]});
 var ids=Object.keys(o).sort(function(a,b){return (o[a].at||0)-(o[b].at||0)});
 ids.forEach(function(id){if(S[id])tr.insertBefore(buildT(car,id,o[id],true),S[id])});
 ids.forEach(function(id){if(!S[id]){var nd=buildT(car,id,o[id],false);if(car==='au')tr.insertBefore(nd,tr.firstChild);else tr.appendChild(nd)}});
 if(car!=='au')setup(car);
 var n=[].filter.call(tr.children,function(c){return !c.hidden}).length;
 var cnt=document.querySelector('[data-car="'+car+'"] > span');if(cnt)cnt.textContent=n+' '+(n===1?cfg.un:cfg.pl);
 var ab=document.getElementById('addt-'+car),rb=document.getElementById('rest-'+car);
 if(ab)ab.hidden=!owner;if(rb)rb.hidden=!(owner&&Object.keys(g).length);
 tr.dispatchEvent(new Event('scroll'))}
function openT(car,id,seed){editCar=car;editId=id;var x=id?(ov[car][id]||seed||null):null;
 tt.textContent=id?CFG[car].editT:CFG[car].newT;
 tfT.value=x?(x.tag||''):'';tfN.value=x?(x.n||''):'';tfM.value=x?(x.meta||''):'';tfD.value=x?(x.d||''):'';
 tfR.hidden=!CFG[car].meta;tfMsg.textContent='';tfOk.disabled=false;tm.hidden=false;tfN.focus()}
window.EDIT_CARD=function(car,id){if(!owner||!CFG[car])return;openT(car,id,SNT[car][id]?seedOfT(SNT[car][id]):null)};
function closeT(){tm.hidden=true;editId=null;editCar=null}
document.getElementById('tf-x').onclick=closeT;
tm.onclick=function(e){if(e.target===tm)closeT()};
tfOk.onclick=function(){if(!db||busy||!editCar)return;var car=editCar,n=tfN.value.trim();if(!n){tfMsg.textContent='Informe o título.';return}
 var old=editId?ov[car][editId]:null;
 var data={tag:tfT.value.trim().slice(0,40),n:n.slice(0,80),meta:CFG[car].meta?tfM.value.trim().slice(0,80):'',d:tfD.value.trim().slice(0,500),at:old&&old.at?old.at:Date.now()};
 var id=editId||(car+'-n'+Date.now().toString(36)+Math.random().toString(36).slice(2,5));
 busy=true;tfOk.disabled=true;tfMsg.textContent='Salvando...';
 db.doc('tips/'+id).set(data).then(function(){busy=false;closeT()}).catch(function(){busy=false;tfOk.disabled=false;tfMsg.textContent='Não foi possível salvar. Tente de novo.'})};
Object.keys(CFG).forEach(function(car){var ab=document.getElementById('addt-'+car),rb=document.getElementById('rest-'+car);
 if(ab)ab.onclick=function(){openT(car,null)};
 if(rb)rb.onclick=function(){if(!db)return;Object.keys(gn[car]).forEach(function(id){db.doc('tips/'+id).delete().catch(function(){})})}});
if(window.claude&&claude.use){
 Promise.all([claude.use('db'),claude.use('user')]).then(function(r){
  db=r[0];var user=r[1];if(!db)return;
  return (user?user.isOwner():Promise.resolve(false)).then(function(o){
   owner=!!o;
   if(owner)Object.keys(SNT).forEach(function(car){Object.keys(SNT[car]).forEach(function(id){var n=SNT[car][id];if(n.querySelector(':scope > .iacts'))return;n.appendChild(btns(car,id,function(){return seedOfT(SNT[car][id])}))})});
   Object.keys(CFG).forEach(syncT);
   db.collection('tips').onSnapshot(function(snap){
    var o2={c3:{},c2:{},au:{}},g2={c3:{},c2:{},au:{}};
    snap.docs.forEach(function(d){var x=d.data(),car=d.id.slice(0,2);if(!o2[car])return;if(x&&x.del)g2[car][d.id]=1;else if(x&&x.n)o2[car][d.id]=x});
    ov=o2;gn=g2;Object.keys(CFG).forEach(syncT);
   },function(){});
  });
 }).catch(function(){});
}
})();
