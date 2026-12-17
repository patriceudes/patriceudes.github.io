/* Conteúdo ao vivo: lê e grava no Firestore */
function perfilShim(DATA,EDIT,SAVE){
 var subs=[];
 function clone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))}
 function snapDoc(p){var has=Object.prototype.hasOwnProperty.call(DATA,p);return{exists:has,data:function(){return clone(DATA[p])}}}
 function snapCol(c){return{docs:Object.keys(DATA).filter(function(k){return k.indexOf(c+'/')===0}).map(function(k){return{id:k.slice(c.length+1),data:function(){return clone(DATA[k])}}})}}
 function emit(s){setTimeout(function(){s.cb(s.col?snapCol(s.p):snapDoc(s.p))},0)}
 function sub(p,col,cb){var s={p:p,col:col,cb:cb};subs.push(s);emit(s);return function(){subs.splice(subs.indexOf(s),1)}}
 function changed(p){if(SAVE)SAVE(DATA);subs.forEach(function(s){if(s.col?p.indexOf(s.p+'/')===0:s.p===p)emit(s)});return Promise.resolve()}
 var db={doc:function(p){return{set:function(v){if(!EDIT)return Promise.reject();DATA[p]=clone(v);return changed(p)},delete:function(){if(!EDIT)return Promise.reject();delete DATA[p];return changed(p)},onSnapshot:function(cb){return sub(p,false,cb)}}},
  collection:function(c){return{onSnapshot:function(cb){return sub(c,true,cb)}}}};
 var user={isOwner:function(){return Promise.resolve(EDIT)},id:function(){return Promise.resolve(EDIT?'dono-local':null)},can:function(){return Promise.resolve(EDIT?true:null)},profiles:function(ids){var o={};(ids||[]).forEach(function(i){if(i==='dono-local')o[i]={name:'Você (teste)'}});return Promise.resolve(o)}};
 

 var IDBP=null;function idb(){return IDBP||(IDBP=new Promise(function(res,rej){var r=indexedDB.open('perfil_videos',1);r.onupgradeneeded=function(){r.result.createObjectStore('v')};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}}))}
 function idbTx(mode,fn){return idb().then(function(d){return new Promise(function(res,rej){var t=d.transaction('v',mode),q=fn(t.objectStore('v'));t.oncomplete=function(){res(q&&q.result)};t.onerror=t.onabort=function(){rej(t.error)}})})}
 window.__vget=function(n){return idbTx('readonly',function(s){return s.get(n)})};
 var AS={upload:function(file,o){return new Promise(function(res,rej){
  function fail(c){var e=new Error(c);e.code=c;rej(e)}
  function put(u){var id='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
   if(JSON.stringify(DATA).length+u.length>4400000)return fail('too_large');
   DATA['assetsdata/'+id]={u:u};changed('assetsdata/'+id);res({id:id})}
  if(file&&/^video\/(mp4|webm)$/.test(file.type||'')){
   if(file.size>95*1048576)return fail('too_large');
   var nm='v'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)+(file.type==='video/webm'?'.webm':'.mp4');
   return idbTx('readwrite',function(s){return s.put(file,nm)}).then(function(){res({id:'v:'+nm})},function(){fail('read')})}
  if(!file||!/^image\//.test(file.type||''))return fail('unsupported_type');
  var fr=new FileReader();fr.onerror=function(){fail('read')};
  fr.onload=function(){
   if(/gif$/.test(file.type)){if(fr.result.length>1500000)return fail('too_large');return put(fr.result)}
   var im=new Image();im.onerror=function(){fail('read')};
   im.onload=function(){var k=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
    var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    put(c.toDataURL('image/jpeg',.82))};
    im.src=fr.result};
  fr.readAsDataURL(file)})},
  delete:function(id){if(String(id).indexOf('v:')===0)return idbTx('readwrite',function(st){return st.delete(String(id).slice(2))}).catch(function(){});delete DATA['assetsdata/'+id];changed('assetsdata/'+id);return Promise.resolve()}};
 window.__blob=function(id){id=String(id);if(id.indexOf('url:')===0){var u=id.slice(4).trim();return /^(https?:\/\/|[A-Za-z0-9_.\/-]+$)/.test(u)?u:''}var d=DATA['assetsdata/'+id];return d&&d.u?d.u:'/_blob/'+id};
 window.__vid=function(id){if(String(id).indexOf('v:')===0){var nm=String(id).slice(2),vv=document.createElement('video');vv.controls=true;vv.preload='metadata';vv.setAttribute('playsinline','');vv.src='videos/'+nm;if(EDIT)window.__vget(nm).then(function(b){if(b)vv.src=URL.createObjectURL(b)}).catch(function(){});return vv}
  var u=window.__blob(id),m=/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(u);
  if(m){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+m[1];f.allow='accelerometer; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.loading='lazy';f.style.cssText='width:100%;aspect-ratio:16/9;border:0;border-radius:12px';return f}
  var v=document.createElement('video');v.controls=true;v.preload='metadata';v.setAttribute('playsinline','');v.src=u;return v};
 window.claude={use:function(n){return Promise.resolve(n==='db'?db:n==='user'?user:(n==='assets'&&EDIT)?AS:null)}};
}
perfilShim(/*DADOS*/{}/*FIM*/,false);

/* ===== Conteúdo ao vivo: tudo que o dono edita fica no Firestore (coleção "conteudo") ===== */
(function(){
var H='perfil_dono',K='perfil_conteudo',fs=null,C={},subs=[],res,quem=new Promise(function(r){res=r}),eu={gmail:'',dono:false},avisos=[];
function ler(k){try{return localStorage.getItem(k)||''}catch(e){return ''}}
function gravar(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){}}
var hint=ler(H)==='1';
try{C=JSON.parse(ler(K)||'{}')||{}}catch(e){C={}}
function chave(p){return p.replace('/','__')}
function val(p){try{return JSON.parse(C[chave(p)])}catch(e){return undefined}}
function snapDoc(p){var v=val(p);return{exists:v!==undefined,data:function(){return v}}}
function snapCol(c){var pre=c+'__';return{docs:Object.keys(C).filter(function(k){return k.indexOf(pre)===0}).map(function(k){var id=k.slice(pre.length),v=val(c+'/'+id);return{id:id,data:function(){return v}}})}}
function marca(s){return s.col?JSON.stringify(Object.keys(C).filter(function(k){return k.indexOf(s.p+'__')===0}).sort().map(function(k){return[k,C[k]]})):String(C[chave(s.p)])}
function emitir(s){s.m=marca(s);setTimeout(function(){if(subs.indexOf(s)>=0)s.cb(s.col?snapCol(s.p):snapDoc(s.p))},0)}
function sub(p,col,cb){var s={p:p,col:col,cb:cb};subs.push(s);emitir(s);return function(){var i=subs.indexOf(s);if(i>=0)subs.splice(i,1)}}
function negar(c){var e=new Error(c);e.code=c;return Promise.reject(e)}
function falhou(e){aviso(e&&e.code==='permission-denied'?'O Firestore recusou a gravação. Confira se as regras novas foram publicadas.':e&&e.code==='too_large'?'Conteúdo grande demais para salvar.':'Não foi possível salvar. Confira a internet e tente de novo.');throw e}
var db={doc:function(p){return{
  set:function(v){if(!fs||!eu.dono)return negar('permission-denied').catch(falhou);var j=JSON.stringify(v);if(new Blob([j]).size>900000)return negar('too_large').catch(falhou);return fs.collection('conteudo').doc(chave(p)).set({j:j,at:Date.now()}).catch(falhou)},
  delete:function(){if(!fs||!eu.dono)return negar('permission-denied').catch(falhou);return fs.collection('conteudo').doc(chave(p)).delete().catch(falhou)},
  onSnapshot:function(cb){return sub(p,false,cb)}}},
 collection:function(c){return{onSnapshot:function(cb){return sub(c,true,cb)}}}};
function souDono(){return hint?quem:Promise.resolve(false)}
var user={isOwner:souDono,id:function(){return souDono().then(function(o){return o?'dono':null})},can:function(){return souDono().then(function(o){return o?true:null})},profiles:function(){return Promise.resolve({})}};
window.claude={use:function(n){return Promise.resolve(n==='db'?db:n==='user'?user:null)}};
function aviso(t){
 var d=document.createElement('div');d.className='avisod';d.setAttribute('role','status');d.textContent=t;
 avisos.forEach(function(x){x.remove()});avisos=[d];document.body.appendChild(d);setTimeout(function(){d.remove()},7000)}
window.DONO={pedi:false,
 ok:function(){return eu.dono},gmail:function(){return eu.gmail},aviso:aviso,
 off:function(){res(false)},
 fs:function(f){fs=f;f.collection('conteudo').onSnapshot(function(sn){
   var n={};sn.docs.forEach(function(d){var x=d.data();if(x&&typeof x.j==='string')n[d.id]=x.j});
   C=n;gravar(K,JSON.stringify(n));
   subs.slice().forEach(function(s){if(marca(s)!==s.m)emitir(s)})},function(){})},
 user:function(g,d){
   var antes=eu.dono;eu={gmail:g||'',dono:!!d};
   if(d&&!hint){gravar(H,'1');if(ler(H)==='1'){location.reload();return}}
   if(!d){gravar(H,'');if(antes){location.reload();return}}
   res(!!d);
   if(window.DONO_UI)DONO_UI();
   if(g&&!d&&DONO.pedi)aviso('A conta '+g+' não é a do dono. Toque no ícone do topo para sair.')}
};
})();
