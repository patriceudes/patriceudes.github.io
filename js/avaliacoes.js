/* Firebase: login, avaliações, prints e pastas */
(function(){
var NS='http://www.w3.org/2000/svg';
var FBC={apiKey:"AIzaSyATKxyNPgNsl719kigAom0Erj_-cdy_mfc",authDomain:"perfil-patric.firebaseapp.com",projectId:"perfil-patric",storageBucket:"perfil-patric.firebasestorage.app",messagingSenderId:"635297975507",appId:"1:635297975507:web:79330178e3b2a3c9c19826"};
var gnome='',ownerErr='',auth=null,fs=null,me=null,owner=false,ownerMail='',gmail='',rvA={},rvM={},rvAll={},fsPrints={},fsFolders={},draft={},busy=false,err='',note='',status='load',unM=null,unAll=null;
function safeImg(u){return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(String(u||''))}
function compressPrint(file){return new Promise(function(res,rej){
 function failC(c){var e=new Error(c);e.code=c;rej(e)}
 if(!file||!/^image\/(jpeg|png|webp)$/i.test(file.type||''))return failC('unsupported_type');
 var fr=new FileReader();fr.onerror=function(){failC('read')};
 fr.onload=function(){
  var im=new Image();im.onerror=function(){failC('read')};
  im.onload=function(){
   var tries=[[1280,.82],[1080,.74],[900,.65]],out='';
   for(var i=0;i<tries.length;i++){
    var maxD=tries[i][0],q=tries[i][1],k=Math.min(1,maxD/Math.max(im.naturalWidth||1,im.naturalHeight||1));
    var c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    out=c.toDataURL('image/jpeg',q);
    if(out.length<=720000)break;
   }
   if(!safeImg(out)||out.length>740000)return failC('too_large');
   res(out);
  };
  im.src=fr.result;
 };
 fr.readAsDataURL(file);
})}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v)}catch(e){return ''}}
function starSvg(on,size){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',size);s.setAttribute('height',size);s.setAttribute('aria-hidden','true');
 var p=document.createElementNS(NS,'polygon');p.setAttribute('points','12,2.5 14.9,8.8 21.8,9.5 16.6,14.2 18.1,21 12,17.5 5.9,21 7.4,14.2 2.2,9.5 9.1,8.8');
 p.style.fill=on?'var(--star)':'none';p.style.stroke='var(--star)';p.style.strokeWidth='1.8';p.style.strokeLinejoin='round';s.appendChild(p);return s}
function starRow(n,size){var w=el('span','stars');w.setAttribute('role','img');w.setAttribute('aria-label',n+' de 5 estrelas');for(var i=1;i<=5;i++)w.appendChild(starSvg(i<=n,size||18));return w}
function redraw(){if(cur&&(sub==='aval'||sub==='prints')){var a=document.activeElement;if(!busy&&!(a&&(a.id==='rv-text'||a.id==='rv-name'||a.id==='rv-mail'||a.id==='pr-cap'||a.id==='pr-leg'||a.id==='pr-dir')))render()}}
function allRows(){var m={};[rvA,rvM,rvAll].forEach(function(o){Object.keys(o).forEach(function(k){m[k]=o[k]})});return m}
function pname(p){try{return(PROJ[p]&&PROJ[p].n)||p}catch(e){return p}}
function avisar(r){try{fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:'lorinmr_mtfe',template_id:'lorinmr_mtfe',user_id:'5MOQ4NCzstfJZHSdN',template_params:{nome:r.name,nota:String(r.s),projeto:pname(r.proj),comentario:r.t||'(sem comentário)'}})}).catch(function(){})}catch(e){}}
function fail(e){var c=e&&e.code||'';return c==='permission-denied'?'Sem permissão para essa ação.':'Não foi possível concluir. Tente de novo.'}
function act(p,okMsg){busy=true;err='';note='';return p.then(function(){if(okMsg)note=okMsg}).catch(function(e){err=fail(e)}).then(function(){busy=false;if(sub==='aval')render()})}
function subscribeUser(){
 if(unM){unM();unM=null}if(unAll){unAll();unAll=null}
 rvM={};rvAll={};
 if(me){unM=fs.collection('avaliacoes').where('uid','==',me).onSnapshot(function(sn){var m={};sn.docs.forEach(function(d){m[d.id]=d.data()});rvM=m;redraw()},function(){})}
 if(owner){unAll=fs.collection('avaliacoes').onSnapshot(function(sn){var m={};sn.docs.forEach(function(d){m[d.id]=d.data()});rvAll=m;redraw()},function(){})}
}
function init(){
 if(!window.firebase||!firebase.initializeApp){status='off';DONO.off();return}
 try{firebase.initializeApp(FBC);auth=firebase.auth();fs=firebase.firestore();DONO.fs(fs)}catch(e){status='off';DONO.off();return}
 fs.collection('avaliacoes').where('status','==','aprovada').onSnapshot(function(sn){var m={};sn.docs.forEach(function(d){m[d.id]=d.data()});rvA=m;status='ok';redraw()},function(){status='off';if(cur&&sub==='aval')render()});
 fs.collection('prints').onSnapshot(function(sn){var m={};sn.docs.forEach(function(d){var x=d.data();if(!x||typeof x.proj!=='string'||!safeImg(x.u))return;if(!m[x.proj])m[x.proj]=[];m[x.proj].push({id:d.id,t:typeof x.t==='string'?x.t:'',u:x.u,pasta:typeof x.pasta==='string'?x.pasta:'',at:x.at||0,live:true})});Object.keys(m).forEach(function(k){m[k].sort(function(a,b){return(a.at||0)-(b.at||0)})});fsPrints=m;redraw()},function(){});
 fs.collection('print_pastas').onSnapshot(function(sn){var m={};sn.docs.forEach(function(d){var x=d.data();if(!x||typeof x.proj!=='string'||typeof x.n!=='string'||!x.n.trim())return;if(!m[x.proj])m[x.proj]=[];m[x.proj].push({id:d.id,n:x.n.trim().slice(0,40),parent:typeof x.parent==='string'?x.parent:'',at:x.at||0})});Object.keys(m).forEach(function(k){m[k].sort(function(a,b){return(a.at||0)-(b.at||0)})});fsFolders=m;redraw()},function(){});
 auth.onAuthStateChanged(function(u){
  owner=false;ownerMail='';gmail='';ownerErr='';
  if(!u){me=null;DONO.user('',false);subscribeUser();redraw();return}
  if(u.isAnonymous){auth.signOut();return}
  me=u.uid;gnome=u.displayName||'';
  err='';
  gmail=(u.email||'').toLowerCase();
  fs.doc('config/dono').get().then(function(d){owner=true;ownerMail=(d.exists&&d.data().email)||gmail}).catch(function(e){owner=false;ownerErr=(e&&e.code)||String(e)}).then(function(){DONO.user(gmail,owner);subscribeUser();redraw()});
 });
}
function login(){err='';note='';
 var pr=new firebase.auth.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
 auth.signInWithPopup(pr).catch(function(e){err=(e&&e.code==='auth/popup-closed-by-user')?'':'Não foi possível entrar. Isso só funciona no site publicado (não em arquivo aberto do computador).';if(err)DONO.aviso(err+(e&&e.code?' ('+e.code+')':''));if(sub==='aval'||sub==='prints')render()})}
function logout(){err='';note='';auth.signOut()}
window.PRINTS_API={
 list:function(p,dir){var a=fsPrints[p]||[];if(arguments.length<2)return a.slice();var d=String(dir||'');return a.filter(function(x){return(x.pasta||'')===d})},
 folders:function(p,par){var a=fsFolders[p]||[],d=String(par||'');return a.filter(function(f){return(f.parent||'')===d})},
 folder:function(p,id){var a=fsFolders[p]||[];for(var i=0;i<a.length;i++){if(a[i].id===id)return a[i]}return null},
 trail:function(p,id){var out=[],seen={},curId=id,guard=0;while(curId&&!seen[curId]&&guard++<20){seen[curId]=true;var f=this.folder(p,curId);if(!f)break;out.unshift(f);curId=f.parent||''}return out},
 counts:function(p,id){return{dirs:(fsFolders[p]||[]).filter(function(f){return(f.parent||'')===id}).length,prints:(fsPrints[p]||[]).filter(function(x){return(x.pasta||'')===id}).length}},
 isOwner:function(){return !!owner},
 gmail:function(){return gmail},
 err:function(){return err},
 hasAuth:function(){return !!auth},
 safeImg:safeImg,
 login:login,
 logout:logout,
 add:function(proj,file,cap,pasta){
  if(!fs||!owner)return Promise.reject({code:'permission-denied'});
  var pr=String(proj||'').trim().slice(0,60);if(!pr)return Promise.reject({code:'invalid-argument'});
  var pa=String(pasta||'').trim().slice(0,80);
  if(pa&&!this.folder(pr,pa))return Promise.reject({code:'not-found'});
  return compressPrint(file).then(function(u){
   var id='pr_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6);
   var t=(String(cap||'').trim()||String(file.name||'Print')).slice(0,100);
   return fs.collection('prints').doc(id).set({proj:pr,t:t,u:u,pasta:pa,at:Date.now()});
  });
 },
 rename:function(id,t){
  t=String(t||'').trim().slice(0,100);
  if(!fs||!owner||!id)return Promise.reject({code:'permission-denied'});
  if(!t)return Promise.reject({code:'invalid-argument'});
  return fs.collection('prints').doc(String(id)).update({t:t});
 },
 remove:function(id){
  if(!fs||!owner||!id)return Promise.reject({code:'permission-denied'});
  return fs.collection('prints').doc(String(id)).delete();
 },
 addFolder:function(proj,parent,name){
  if(!fs||!owner)return Promise.reject({code:'permission-denied'});
  var pr=String(proj||'').trim().slice(0,60),nm=String(name||'').trim().slice(0,40),par=String(parent||'').trim().slice(0,80);
  if(!pr||!nm)return Promise.reject({code:'invalid-argument'});
  if(par&&!this.folder(pr,par))return Promise.reject({code:'not-found'});
  var id='pf_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6);
  return fs.collection('print_pastas').doc(id).set({proj:pr,n:nm,parent:par,at:Date.now()});
 },
 renameFolder:function(id,n){
  n=String(n||'').trim().slice(0,40);
  if(!fs||!owner||!id)return Promise.reject({code:'permission-denied'});
  if(!n)return Promise.reject({code:'invalid-argument'});
  return fs.collection('print_pastas').doc(String(id)).update({n:n});
 },
 removeFolder:function(proj,id){
  if(!fs||!owner||!id)return Promise.reject({code:'permission-denied'});
  var c=this.counts(proj,String(id));
  if(c.dirs>0||c.prints>0)return Promise.reject({code:'not-empty'});
  return fs.collection('print_pastas').doc(String(id)).delete();
 }
};
function ownerPanel(body){
 var box=el('div','form rform');
 box.appendChild(el('label','','Painel do dono'));
 if(!gmail){body.appendChild(box);return}
 if(!owner){box.appendChild(el('p','rnote','A conta '+gmail+' não é a do dono desta página.'+(ownerErr?' (erro: '+ownerErr+')':'')));var o=el('button','mini','Sair');o.type='button';o.onclick=logout;box.appendChild(o);body.appendChild(box);return}
 var pend=Object.keys(rvAll).map(function(k){var r=rvAll[k];r.id=k;return r}).filter(function(r){return r.status!=='aprovada'}).sort(function(a,b){return(b.at||0)-(a.at||0)});
 box.appendChild(el('p','rnote','Você está como dono ('+gmail+'). Ocultas ou pendentes: '+pend.length+'.'));
 pend.forEach(function(r){
  var c=el('div','item'),top=el('div','rrow');top.appendChild(el('span','rwho',(r.name||'Visitante')+' · '+pname(r.proj)));top.appendChild(starRow(r.s,16));c.appendChild(top);
  if(r.t)c.appendChild(el('p','rtext',r.t));
  var row=el('div','rbtns');var ap=el('button','mini','Publicar');ap.type='button';ap.onclick=function(){act(fs.doc('avaliacoes/'+r.id).update({status:'aprovada'}))};row.appendChild(ap);row.appendChild(delBtn(function(){act(fs.doc('avaliacoes/'+r.id).delete())}));c.appendChild(row);box.appendChild(c)});
 box.appendChild(el('label','','E-mail do dono (Google)'));
 var inp=document.createElement('input');inp.id='rv-mail';inp.type='email';inp.value=ownerMail;inp.style.cssText='background:var(--surface2);border:1px solid var(--line);color:var(--text);border-radius:12px;padding:11px 14px;font-size:16px;font-family:inherit;width:100%';box.appendChild(inp);
 box.appendChild(el('p','rnote','Atenção: ao trocar, só a nova conta poderá aprovar e excluir.'));
 var row2=el('div','rbtns');
 var sv=el('button','mini','Salvar e-mail');sv.type='button';sv.onclick=function(){var v=inp.value.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){err='E-mail inválido.';render();return}ownerMail=v;act(fs.doc('config/dono').set({email:v}),'E-mail salvo.')};
 row2.appendChild(sv);box.appendChild(row2);
 body.appendChild(box);
}
window.AVAL=function(body,proj){
 if(status==='load'){body.appendChild(el('p','msg','Carregando avaliações...'));return}
 if(status==='off'){body.appendChild(el('p','msg','Não foi possível carregar as avaliações agora.'));return}
 var rows=allRows(),list=[],appr=[];
 Object.keys(rows).forEach(function(id){var r=rows[id];if(!r||r.proj!==proj||!(r.s>=1&&r.s<=5))return;r.id=id;if(r.status==='aprovada')appr.push(r);if(r.status==='aprovada'||r.uid===me||owner)list.push(r)});
 list.sort(function(a,b){return(b.at||0)-(a.at||0)});
 var n=appr.length,avg=n?appr.reduce(function(a,x){return a+x.s},0)/n:0;
 var sum=el('div','rsum');
 if(n)sum.appendChild(el('strong','ravg',avg.toFixed(1).replace('.',',')));
 sum.appendChild(starRow(Math.round(avg),22));
 sum.appendChild(el('span','rcount',n?(n===1?'1 avaliação':n+' avaliações'):'Sem avaliações'));
 body.appendChild(sum);
 if(err)body.appendChild(el('p','msg',err));
 if(note)body.appendChild(el('p','msg',note));
 if(me){
  var mine=rows[me+'_'+proj],d=draft[proj]||(draft[proj]={s:mine?mine.s:0,t:mine?(mine.t||''):'',n:mine?(mine.name||''):(store('aval_nome')||gnome.slice(0,40))});
  var f=el('div','form rform');
  f.appendChild(el('label','',mine?'Sua avaliação':'Avalie este projeto'));
  var pick=el('div','rpick');
  for(var i=1;i<=5;i++){(function(i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',i+(i===1?' estrela':' estrelas'));b.appendChild(starSvg(i<=d.s,30));b.onclick=function(){d.s=i;err='';render()};pick.appendChild(b)})(i)}
  f.appendChild(pick);
  var nm=document.createElement('input');nm.id='rv-name';nm.type='text';nm.maxLength=40;nm.placeholder='Seu nome';nm.value=d.n;nm.oninput=function(){d.n=nm.value};nm.style.cssText='background:var(--surface2);border:1px solid var(--line);color:var(--text);border-radius:12px;padding:11px 14px;font-size:16px;font-family:inherit;width:100%';f.appendChild(nm);
  var ta=document.createElement('textarea');ta.id='rv-text';ta.maxLength=400;ta.placeholder='Comentário (opcional)';ta.value=d.t;ta.oninput=function(){d.t=ta.value};
  f.appendChild(ta);
  f.appendChild(el('p','rnote','Sua avaliação aparece na hora. Você pode editar, mas não excluir. Seu e-mail não é publicado.'));
  var row=el('div','rbtns');
  var send=el('button','',mine?'Atualizar avaliação':'Enviar avaliação');send.type='button';send.disabled=busy;
  send.onclick=function(){
   if(d.s<1){err='Escolha de 1 a 5 estrelas.';render();return}
   var nome=(d.n||'').trim().slice(0,40)||'Visitante';store('aval_nome',nome);
   var dados={uid:me,proj:proj,s:d.s,t:d.t.trim().slice(0,400),name:nome,at:Date.now(),status:mine?mine.status:'aprovada'};act(fs.doc('avaliacoes/'+me+'_'+proj).set(dados).then(function(){avisar(dados)}),dados.status==='aprovada'?'Avaliação publicada. Obrigado!':'Avaliação salva.');
  };
  row.appendChild(send);f.appendChild(row);body.appendChild(f);
 }else if(auth){
  var gf=el('div','form rform');gf.appendChild(el('label','','Avalie este projeto'));gf.appendChild(el('p','rnote','Entre com sua conta Google para avaliar. Seu e-mail não é publicado.'));
  var gr=el('div','rbtns'),gb=el('button','','Entrar com Google');gb.type='button';gb.onclick=login;gr.appendChild(gb);gf.appendChild(gr);body.appendChild(gf);
 }else{
  body.appendChild(el('p','msg','Não foi possível abrir o envio de avaliações neste navegador.'));
 }
 if(!list.length){body.appendChild(el('p','msg','Ainda sem avaliações.'))}
 else{
  var box=el('div','rlist');
  list.forEach(function(x){
   var c=el('div','item'),top=el('div','rrow'),who=el('span','rwho',x.name||'Visitante');
   top.appendChild(who);top.appendChild(starRow(x.s,16));c.appendChild(top);
   if(x.status!=='aprovada')c.appendChild(el('div','rdate','Não publicada'));
   else if(x.at)c.appendChild(el('div','rdate',new Date(x.at).toLocaleDateString('pt-BR')));
   if(x.t)c.appendChild(el('p','rtext',x.t));
   if(owner){var r2=el('div','rbtns');if(x.status!=='aprovada'){var ap=el('button','mini','Publicar');ap.type='button';ap.onclick=function(){act(fs.doc('avaliacoes/'+x.id).update({status:'aprovada'}))};r2.appendChild(ap)}else{var oc=el('button','mini','Ocultar');oc.type='button';oc.onclick=function(){act(fs.doc('avaliacoes/'+x.id).update({status:'pendente'}),'Avaliação ocultada.')};r2.appendChild(oc)}r2.appendChild(delBtn(function(){act(fs.doc('avaliacoes/'+x.id).delete())}));c.appendChild(r2)}
   box.appendChild(c);
  });
  body.appendChild(box);
 }
 if(owner)ownerPanel(body);
};
init();
})();
