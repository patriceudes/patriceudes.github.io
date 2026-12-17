/* Edição de textos, banner e contato */
(function(){
var DC={github:'patriceudes',linkedin:'',email:'patriceudes.mtfe@gmail.com'};
var SEL='.hero h1,.hero p,.stat small,.stat strong.big,h2,.slide .tag,.slide h3,.slide p,.chips span';
var els=[].filter.call(document.querySelectorAll(SEL),function(e){return e.children.length===0});
els.forEach(function(e,i){e.dataset.ek='e'+i;e.dataset.ed=e.textContent});
var cbtn=document.getElementById('e-contact-open'),fab=document.getElementById('efab'),ebar=document.getElementById('ebar'),epanel=document.getElementById('epanel'),emsg=document.getElementById('emsg'),
 fg=document.getElementById('ef-gh'),fl=document.getElementById('ef-li'),fe=document.getElementById('ef-em'),sv=document.getElementById('e-save');
var db=null,canEdit=false,editing=false,saved={t:{},contact:{}};
function webUrl(u){u=String(u||'').trim();if(u&&!/^[a-z][a-z0-9+.-]*:/i.test(u))u='https://'+u;return /^https:\/\/[^\s\/]+\.[^\s]+$/i.test(u)?u:''}
function ghUrl(v){var user=v.github.replace(/^@+/,'').trim();return webUrl(v.githubUrl)||(/^[A-Za-z0-9-]+$/.test(user)?'https://github.com/'+user:'')}
function eff(c){c=c||{};return{githubUrl:c.githubUrl?String(c.githubUrl):'',github:c.github!=null?String(c.github):DC.github,linkedin:c.linkedin!=null?String(c.linkedin):DC.linkedin,email:c.email!=null?String(c.email):DC.email}}
function setRow(k,href,text){var a=document.querySelector('.links [data-c="'+k+'"]');if(!a)return;a.querySelector('span').textContent=text;if(href){a.setAttribute('href',href);a.classList.remove('off')}else{a.removeAttribute('href');a.classList.add('off')}}
function applyContact(c){
 var v=eff(c);
 var href=ghUrl(v);
 setRow('github',href,v.github.trim()||href.replace(/^https:\/\/(www\.)?/i,'').replace(/\/+$/,''));
 var li=v.linkedin.trim(),lh='',lt='';
 if(/^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(li)){lh=li;lt=li.replace(/^https:\/\/(www\.)?/i,'').replace(/\/+$/,'')}
 else if(li){var u=li.replace(/[^A-Za-z0-9_%-]/g,'');if(u){lh='https://www.linkedin.com/in/'+u;lt=u}}
 setRow('linkedin',lh,lt);
 var em=v.email.trim(),ok=/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(em);
 setRow('email',ok?'mailto:'+em:'',ok?em:'');
}
function applyContent(d){
 d=d||{};var t=d.t||{};
 els.forEach(function(e){var v=t[e.dataset.ek];e.textContent=(typeof v==='string')?v:e.dataset.ed});
 applyContact(d.contact);
 saved={t:t,contact:d.contact||{}};
}
function setEditing(on){
 editing=on;document.body.classList.toggle('editing',on);
 els.forEach(function(e){
  e.removeAttribute('contenteditable');
 });
 ebar.hidden=!on;fab.hidden=on||!canEdit;cbtn.hidden=on||!canEdit;epanel.hidden=true;
 if(on){var v=eff(saved.contact);fg.value=v.github;document.getElementById('ef-gu').value=ghUrl(v);fl.value=v.linkedin;fe.value=v.email;emsg.textContent='Toque em qualquer texto para editar. Para renomear uma aba, toque nela quando já estiver aberta.'}
}
fab.onclick=function(){setEditing(true)};
document.getElementById('ed-fim').onclick=function(){setEditing(false)};
window.EDIT_EK=function(k,v){var t=Object.assign({},saved.t),c=saved.contact||{};if(v===null)delete t[k];else t[k]=v;return db.doc('site/content').set({t:t,contact:c}).then(function(){applyContent({t:t,contact:c})})};
cbtn.onclick=function(){setEditing(true);epanel.hidden=false;fg.focus()};
document.getElementById('e-contact').onclick=function(){epanel.hidden=!epanel.hidden};
document.getElementById('e-cancel').onclick=function(){applyContent({t:saved.t,contact:saved.contact});setEditing(false)};
document.addEventListener('keydown',function(e){if(editing&&e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.ek)e.preventDefault()});
sv.onclick=function(){
 if(!db)return;
 var t={};
 els.forEach(function(e){var v=e.textContent.replace(/\s*\n\s*/g,' ').trim();if(v&&v!==e.dataset.ed)t[e.dataset.ek]=v});
 var gu=document.getElementById('ef-gu').value.trim();
 if(gu&&!webUrl(gu)){epanel.hidden=false;emsg.textContent='O link do GitHub precisa ser um endereço https:// válido.';return}
 var c={githubUrl:webUrl(gu),github:fg.value.trim(),linkedin:fl.value.trim(),email:fe.value.trim()};
 sv.disabled=true;emsg.textContent='Salvando...';
 db.doc('site/content').set({t:t,contact:c}).then(function(){
  sv.disabled=false;setEditing(false);applyContent({t:t,contact:c});
 }).catch(function(){
  sv.disabled=false;emsg.textContent='Não foi possível salvar. Tente de novo.';
 });
};
if(window.claude&&claude.use){
 claude.use('db').then(function(d){
  if(!d)return;
  db=d;
  d.doc('site/content').onSnapshot(function(s){applyContent(s.exists?s.data():null)},function(){});
  return claude.use('user').then(function(u){return u?u.isOwner():false}).then(function(o){canEdit=!!o;fab.hidden=editing||!canEdit;cbtn.hidden=editing||!canEdit});
 }).catch(function(){});
}
 var $=function(i){return document.getElementById(i)},pen=$('bedit'),m=$('bm'),f=$('efab'),
  h=document.querySelector('.banner h1'),p=document.querySelector('.banner .hero p');
 function sync(){pen.hidden=f.hidden}
 new MutationObserver(sync).observe(f,{attributes:true,attributeFilter:['hidden']});sync();
 pen.onclick=function(){var t=saved.t||{};$('bf-n').value=t[h.dataset.ek]||h.dataset.ed;$('bf-s').value=t[p.dataset.ek]||p.dataset.ed;$('bf-m').textContent='';m.hidden=false;$('bf-n').focus()};
 $('bf-x').onclick=function(){m.hidden=true};
 $('bf-ok').onclick=function(){
  if(!db){$('bf-m').textContent='Não foi possível salvar agora.';return}
  var t=Object.assign({},saved.t),c=saved.contact||{};
  [[h,'bf-n'],[p,'bf-s']].forEach(function(x){var v=$(x[1]).value.trim(),k=x[0].dataset.ek;if(v&&v!==x[0].dataset.ed)t[k]=v;else delete t[k]});
  $('bf-ok').disabled=true;
  db.doc('site/content').set({t:t,contact:c}).then(function(){$('bf-ok').disabled=false;m.hidden=true;applyContent({t:t,contact:c})})
   .catch(function(){$('bf-ok').disabled=false;$('bf-m').textContent='Não foi possível salvar. Tente de novo.'});
 };
})();
