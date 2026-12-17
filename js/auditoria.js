/* Ajuste de altura da aba Auditoria */
(function(){var t=document.getElementById('au'),p=document.getElementById('audit');
function fit(){document.body.classList.toggle('aud',!p.hidden);if(p.hidden)return;var r=t.getBoundingClientRect(),app=p.closest('.app');
 var rest=p.getBoundingClientRect().bottom-r.bottom+(parseFloat(getComputedStyle(app).paddingBottom)||0);
 var h=Math.max(220,Math.floor(innerHeight-(r.top+scrollY)-rest))+'px';t.style.maxHeight='none'}
addEventListener('resize',fit);document.addEventListener('click',function(){setTimeout(fit,0)});
if(window.ResizeObserver)new ResizeObserver(function(){requestAnimationFrame(fit)}).observe(document.body);fit()})();
