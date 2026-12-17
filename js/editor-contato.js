/* Janela de editar contato */
(function(){var ep=document.getElementById('epanel');
document.getElementById('ep-close').onclick=function(){ep.hidden=true};
document.getElementById('ep-save').onclick=function(){var er=document.getElementById('ep-err');er.hidden=true;document.getElementById('e-save').click();if(!ep.hidden){er.textContent=document.getElementById('emsg').textContent;er.hidden=false}};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ep.hidden)ep.hidden=true});
})();
