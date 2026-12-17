/* Área do dono no topo */
(function(){
var tools=document.querySelector('#tbar .tools'),w=document.createElement('div'),b=document.createElement('button'),m=document.createElement('div');
w.className='langwrap';b.className='icon-btn';b.id='donob';b.type='button';b.setAttribute('aria-label','Área do dono');
b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
m.className='menu';m.id='donom';m.hidden=true;w.appendChild(b);w.appendChild(m);tools.appendChild(w);
function fechar(){m.hidden=true;b.setAttribute('aria-expanded','false')}
function item(t,fn){var i=document.createElement('button');i.type='button';i.textContent=t;i.onclick=function(e){e.stopPropagation();fechar();fn()};m.appendChild(i)}
function inicio(){var v=document.body.classList.contains('in-detail')&&document.querySelector('#detail .dback');if(v)v.click()}
function clicar(id){return function(){inicio();document.getElementById(id).click()}}
window.DONO_UI=function(){b.classList.toggle('on',DONO.ok());fechar()};
b.onclick=function(e){
 e.stopPropagation();
 var lm=document.getElementById('menu');if(lm)lm.hidden=true;
 if(!m.hidden){fechar();return}
 if(!DONO.gmail()){if(window.PRINTS_API&&PRINTS_API.hasAuth()){DONO.pedi=true;PRINTS_API.login()}else DONO.aviso('O login não carregou. Recarregue a página e tente de novo.');return}
 m.textContent='';var p=document.createElement('p');p.textContent=DONO.gmail();m.appendChild(p);
 if(DONO.ok()){item('Editar textos',function(){document.getElementById('efab').click()});item(document.body.classList.contains('in-detail')?'Editar projeto':'Editar banner',function(){if(document.body.classList.contains('in-detail'))EDIT_PROJETO(cur);else document.getElementById('bedit').click()});item('Editar contato',clicar('e-contact-open'))}
 item('Sair',function(){PRINTS_API.logout()});
 m.hidden=false;b.setAttribute('aria-expanded','true')};
document.getElementById('lang').addEventListener('click',fechar);
document.addEventListener('click',fechar);
/* edita sempre em português, para uma tradução não ser salva no lugar do texto original */
document.addEventListener('click',function(e){
 if(curLang!=='pt'&&e.target.closest&&e.target.closest('#efab,#e-contact-open,.bedit,.ib.ed,.lapis,#donom')){var pt=document.querySelector('#menu [data-l="pt"]');if(pt)pt.click()}
},true);
T['Vídeos']=T['Vídeos']||['Videos','Videos'];T['Prints']=T['Prints']||['Screenshots','Capturas'];T['Avaliações']=T['Avaliações']||['Reviews','Opiniones'];T['Voltar']=T['Voltar']||['Back','Volver'];
T['Entrar com Google']=['Sign in with Google','Entrar con Google'];
T['Entre com sua conta Google para avaliar. Seu e-mail não é publicado.']=['Sign in with your Google account to leave a review. Your email is not published.','Entra con tu cuenta de Google para opinar. Tu correo no se publica.'];
T['Sua avaliação aparece na hora. Você pode editar, mas não excluir. Seu e-mail não é publicado.']=['Your review appears right away. You can edit it, but not delete it. Your email is not published.','Tu opinión aparece al instante. Puedes editarla, pero no eliminarla. Tu correo no se publica.'];
T['Avaliação publicada. Obrigado!']=['Review published. Thank you!','Opinión publicada. ¡Gracias!'];
T['Avaliação salva.']=['Review saved.','Opinión guardada.'];
T['Não publicada']=['Not published','No publicada'];
ATTR['Área do dono']=['Owner area','Área del dueño'];
DONO_UI();
if(curLang!=='pt')applyLang();
})();
