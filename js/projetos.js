/* Cards e formulário de projetos */
(function(){
var db=null,owner=false,projs={},gone={},editId=null,busy=false;
var BASE=JSON.parse(JSON.stringify(PROJ)),SN={};
var SIDS={'ReguaMax':'p-reguamax','Certify':'p-certify','Estúdio':'p-estudio','Gestão de ferramental':'p-ferramental'};
[].forEach.call(document.querySelectorAll('#c1 .slide'),function(n){var h=n.querySelector('h3'),id=h&&SIDS[h.textContent];if(id){n.dataset.sid=id;SN[id]=n}});
function seedOf(node){var b=node.querySelector('.body'),t=b.querySelector('.tag'),h=b.querySelector('h3'),pp=b.querySelector(':scope > p:not(.ini)'),tag=t?t.textContent:'';
 return{n:h?h.textContent:'',tag:tag,d:pp?pp.textContent:'',chips:[].map.call(b.querySelectorAll('.chips span'),function(c){return c.textContent}),soon:tag.trim().toUpperCase()==='EM BREVE',demo:'',ini:node.dataset.ini||''}}
var icoRaw='',icoVal='';
function cleanSvg(txt){
 try{
  var doc=new DOMParser().parseFromString(String(txt||''),'image/svg+xml'),r=doc.documentElement;
  if(!r||r.nodeName.toLowerCase()!=='svg'||doc.querySelector('parsererror'))return '';
  [].slice.call(r.querySelectorAll('script,foreignObject,iframe,object,embed,audio,video')).forEach(function(n){n.remove()});
  [r].concat([].slice.call(r.querySelectorAll('*'))).forEach(function(n){
   [].slice.call(n.attributes).forEach(function(at){
    var k=at.name.toLowerCase(),v=at.value;
    if(k.indexOf('on')===0)n.removeAttribute(at.name);
    else if((k==='href'||k==='xlink:href')&&v.charAt(0)!=='#')n.removeAttribute(at.name);
   });
  });
  if(!r.hasAttribute('viewBox')){var w=parseFloat(r.getAttribute('width')),h=parseFloat(r.getAttribute('height'));r.setAttribute('viewBox','0 0 '+(w>0?w:24)+' '+(h>0?h:24))}
  r.removeAttribute('width');r.removeAttribute('height');
  if(!r.getAttribute('xmlns'))r.setAttribute('xmlns','http://www.w3.org/2000/svg');
  var out=new XMLSerializer().serializeToString(r);
  return out.length>80000?'':out;
 }catch(e){return ''}
}
function setIco(box,svg){box.textContent='';if(!svg)return;var im=new Image();im.alt='';im.draggable=false;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);box.appendChild(im)}
function refreshIco(){icoVal=icoRaw?cleanSvg(icoRaw):'';setIco(fP,icoVal);fP.classList.toggle('has',!!icoVal)}
function fmtIni(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');return m?m[3]+'/'+m[2]+'/'+m[1]:''}
function iniTag(ini){var e=document.createElement('p');e.className='ini';var a=document.createElement('span');a.textContent='Início';var b=document.createElement('span');b.textContent=fmtIni(ini)||'A definir';e.appendChild(a);e.appendChild(document.createTextNode(': '));e.appendChild(b);return e}
[].forEach.call(document.querySelectorAll('#c1 .slide[data-sid]'),function(n){var h=n.querySelector('.body h3');if(h&&!n.querySelector('.body>.ini'))h.parentNode.insertBefore(iniTag(n.dataset.ini||''),h.nextSibling)});
var restp=document.getElementById('restp'),addp=document.getElementById('addp'),pm=document.getElementById('pm'),pt=document.getElementById('pm-title'),
 fN=document.getElementById('pf-n'),fT=document.getElementById('pf-t'),fD=document.getElementById('pf-d'),fC=document.getElementById('pf-c'),
 fS=document.getElementById('pf-s'),fU=document.getElementById('pf-u'),fI=document.getElementById('pf-i'),fF=document.getElementById('pf-f'),fR=document.getElementById('pf-ir'),fP=document.getElementById('pf-ip'),fM=document.getElementById('pf-m'),ok=document.getElementById('pf-ok');
var ARROW='';
var FOLDER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>';
var THUMB='<div class="thumb"><span class="ico">'+FOLDER+'</span><span class="lock"></span></div>';
var PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
var TRASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
function ibtn(cls,svg,label,ask,fn){var b=el('button','ib '+cls),on=false,t;b.type='button';b.innerHTML=svg;b.setAttribute('aria-label',label);
 b.onclick=function(){if(!on){on=true;b.classList.add('cf');b.textContent=ask;t=setTimeout(function(){on=false;b.classList.remove('cf');b.innerHTML=svg},3000)}else{clearTimeout(t);on=false;b.classList.remove('cf');b.innerHTML=svg;fn()}};return b}
function removeP(id){if(!db)return;var r=SN[id]?db.doc('projects/'+id).set({del:true,at:Date.now()}):db.doc('projects/'+id).delete();r.catch(function(){})}
function slug(n){return n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,24)||'novo'}
function build(id,x,st){
 var a=document.createElement('article');a.className='slide';a.dataset.dyn=id;a.innerHTML=THUMB;
 if(SN[id])a.replaceChild(SN[id].querySelector('.thumb').cloneNode(true),a.querySelector('.thumb'));
 a.querySelector('.lock').textContent=x.soon?'Em breve':'Código privado';
 if(x.ico){var cs=cleanSvg(x.ico);if(cs){var ic=a.querySelector('.ico');setIco(ic,cs);ic.classList.add('cust')}}
 var b=el('div','body');
 b.appendChild(el('span','tag',(x.tag||'PROJETO').toUpperCase()));
 b.appendChild(el('h3','',x.n));
 b.appendChild(iniTag(x.ini!==undefined?x.ini:(SN[id]?(SN[id].dataset.ini||''):'')));
 if(x.d)b.appendChild(el('p','',x.d));
 if(x.chips&&x.chips.length){var c=el('div','chips');x.chips.forEach(function(t){c.appendChild(el('span','',t))});b.appendChild(c)}
 var act=el('div','acts');
 if(x.soon){act.appendChild(el('span','btn ghost','Em breve'))}
 else if(x.demo&&/^https:\/\//i.test(x.demo)){var d=el('a','btn','Demonstração');d.href=x.demo;d.target='_blank';d.rel='noopener';act.appendChild(d)}
 else act.appendChild(el('span','btn semlink','Demonstração'));
 var v=el('a','btn ghost','Ver projeto');v.href='#'+id;act.appendChild(v);
 if(owner){
  var w=el('div','iacts');w.appendChild(ibtn('ed',PEN,'Editar','Editar?',function(){openForm(id)}));w.appendChild(ibtn('del',TRASH,'Excluir','Excluir?',function(){removeP(id)}));b.appendChild(w);
  if(st){var rs=el('button','mini','Restaurar original');rs.type='button';rs.onclick=function(){db.doc('projects/'+id).delete().catch(function(){})};act.appendChild(rs)}
  
 }
 b.appendChild(act);var r2=act.querySelector('.mini');if(r2)b.appendChild(r2);a.appendChild(b);return a;
}
function sync(){
 Object.keys(projs).forEach(function(k){var p=projs[k];if(p&&/^Início:/.test(p.d||''))p.d=SN[k]?seedOf(SN[k]).d:''});
 var tr=document.getElementById('c1');
 [].slice.call(tr.querySelectorAll('[data-dyn]')).forEach(function(e){e.remove()});
 Object.keys(PROJ).forEach(function(k){delete PROJ[k]});
 Object.keys(BASE).forEach(function(k){PROJ[k]=BASE[k]});
 Object.keys(SN).forEach(function(id){SN[id].hidden=!!projs[id]||!!gone[id]});
 Object.keys(gone).forEach(function(id){delete PROJ[id]});
 var ids=Object.keys(projs).sort(function(a,b){return (projs[a].at||0)-(projs[b].at||0)});
 ids.forEach(function(id){if(!SN[id])return;var x=projs[id];PROJ[id]={n:x.n,tag:(x.tag||'PROJETO').toUpperCase(),d:x.d||'',dyn:true};tr.insertBefore(build(id,x,true),SN[id])});
 var ref=tr.querySelector('[data-dyn="p-estudio"]')||SN['p-estudio']||null;
 ids.forEach(function(id){if(SN[id])return;var x=projs[id];PROJ[id]={n:x.n,tag:(x.tag||'PROJETO').toUpperCase(),d:x.d||'',dyn:true};var s=build(id,x,false);if(x.soon||!ref)tr.appendChild(s);else tr.insertBefore(s,ref)});
 setup('c1');
 restp.hidden=!(owner&&Object.keys(gone).length);
 var cnt=document.querySelector('[data-car="c1"] > span');if(cnt)cnt.textContent=tr.querySelectorAll('.slide:not([hidden])').length+' projetos';
 tr.dispatchEvent(new Event('scroll'));
 route();
}
function openForm(id,seed){
 editId=id;var x=id?(projs[id]||seed||null):null;
 pt.textContent=id?'Editar projeto':'Novo projeto';
 fN.value=x?x.n:'';fT.value=x?(x.tag||''):'';fD.value=x?(x.d||''):'';fC.value=x&&x.chips?x.chips.join(', '):'';
 fS.value=x&&x.soon?'soon':'pub';fU.value=x?(x.demo||''):'';fI.value=x?(x.ini!==undefined?x.ini:((id&&SN[id])?(SN[id].dataset.ini||''):'')):'';fM.textContent='';ok.disabled=false;
 icoRaw=x&&x.ico?x.ico:'';fF.value='';refreshIco();
 pm.hidden=false;fN.focus();
}
/* abre a edição de um projeto de qualquer lugar do site */
window.EDIT_PROJETO=function(id){if(!owner||!id)return;openForm(id,SN[id]?seedOf(SN[id]):null)};
function closeForm(){pm.hidden=true;editId=null}
addp.onclick=function(){openForm(null)};
restp.onclick=function(){if(!db)return;Object.keys(gone).forEach(function(id){db.doc('projects/'+id).delete().catch(function(){})})};
document.getElementById('pf-x').onclick=closeForm;
pm.onclick=function(e){if(e.target===pm)closeForm()};
fF.onchange=function(){var fl=fF.files&&fF.files[0];if(!fl)return;
 if(fl.size>100000){fM.textContent='O SVG é grande demais (máx. 100 KB).';fF.value='';return}
 var rd=new FileReader();rd.onload=function(){var t=String(rd.result||'');if(!cleanSvg(t)){fM.textContent='Não consegui ler esse SVG. Use um arquivo .svg válido.';icoRaw='';refreshIco();return}fM.textContent='';icoRaw=t;refreshIco()};rd.readAsText(fl)};
fR.onclick=function(){icoRaw='';fF.value='';refreshIco()};
ok.onclick=function(){
 if(!db||busy)return;
 var n=fN.value.trim();if(!n){fM.textContent='Informe o nome do projeto.';return}
 var u=fU.value.trim();if(u&&!/^https:\/\//i.test(u)){fM.textContent='O link da demonstração precisa começar com https://';return}
 var chips=fC.value.split(',').map(function(t){return t.trim().slice(0,40)}).filter(Boolean).slice(0,8);
 var old=editId?projs[editId]:null;
 var data={n:n.slice(0,60),tag:fT.value.trim().slice(0,30),d:fD.value.trim().slice(0,300),chips:chips,soon:fS.value==='soon',demo:u.slice(0,300),ini:/^\d{4}-\d{2}-\d{2}$/.test(fI.value)?fI.value:'',ico:icoVal,at:old&&old.at?old.at:Date.now()};
 var id=editId||('p-'+slug(n)+'-'+Math.random().toString(36).slice(2,6));
 busy=true;ok.disabled=true;fM.textContent='Salvando...';
 db.doc('projects/'+id).set(data).then(function(){busy=false;closeForm()}).catch(function(){busy=false;ok.disabled=false;fM.textContent='Não foi possível salvar. Tente de novo.'});
};
if(window.claude&&claude.use){
 Promise.all([claude.use('db'),claude.use('user')]).then(function(r){
  db=r[0];var user=r[1];if(!db)return;
  return (user?user.isOwner():Promise.resolve(false)).then(function(o){
   owner=!!o;addp.hidden=!owner;
   if(owner)Object.keys(SN).forEach(function(id){var b=SN[id].querySelector('.body');if(!b||b.querySelector('[data-sedit]'))return;var w=el('div','iacts');w.setAttribute('data-sedit','1');w.appendChild(ibtn('ed',PEN,'Editar','Editar?',function(){openForm(id,seedOf(SN[id]))}));w.appendChild(ibtn('del',TRASH,'Excluir','Excluir?',function(){removeP(id)}));b.appendChild(w)});
   db.collection('projects').onSnapshot(function(snap){
    var m={},g={};snap.docs.forEach(function(d){var x=d.data();if(x&&x.del)g[d.id]=1;else if(x&&x.n)m[d.id]=x});projs=m;gone=g;sync();
   },function(){});
  });
 }).catch(function(){});
}
})();
