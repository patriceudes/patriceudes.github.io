/* Fundo animado (luzes e rede) e transparência dos banners */
(function(){
var PONTOS=90;  /* quantidade em uma tela de celular; em telas maiores aumenta sozinho */
var RITMO=3;    /* 1 = calmo, 5 = rápido */
var caixa=document.getElementById('fundo'),c=document.getElementById('fundo-rede'),x=c.getContext('2d');
var cl=document.getElementById('fundo-luz'),y=cl.getContext('2d'),tl=0;
var W=0,H=0,n=0,p=[],l=[],ult=0,prox=0,claro=false;
var mq=matchMedia('(prefers-reduced-motion:reduce)');
function tema(){
  var bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  claro=bg!==''&&bg!=='#080a18';
  caixa.classList.toggle('claro',claro);
  if(mq.matches&&W)desenhar(0);
}
function novo(){return{x:Math.random()*W,y:Math.random()*H,a:(Math.random()-.5)*14,b:(Math.random()-.5)*14,g:0,r:1.2+Math.random()*1.1}}
function medir(){
  var w=caixa.clientWidth,h=caixa.clientHeight;
  if(!w||!h||(w===W&&h===H))return;
  p.forEach(function(q){q.x*=w/W;q.y*=h/H});
  W=w;H=h;
  var d=Math.min(window.devicePixelRatio||1,2);
  c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
  cl.width=Math.ceil(W/6);cl.height=Math.ceil(H/6);
  n=Math.max(50,Math.min(240,Math.round(PONTOS*W*H/330000)));
  while(p.length<n)p.push(novo());
  p.length=n;
  l=l.filter(function(e){return e.i<n&&e.j<n});
  if(mq.matches)parada();
}
function ligar(pronta){
  var i=Math.floor(Math.random()*n),op=[];
  for(var j=0;j<n;j++){
    if(j===i||Math.hypot(p[i].x-p[j].x,p[i].y-p[j].y)>=95)continue;
    if(!l.some(function(e){return(e.i===i&&e.j===j)||(e.i===j&&e.j===i)}))op.push(j);
  }
  if(op.length)l.push({i:i,j:op[Math.floor(Math.random()*op.length)],f:pronta?1:0,t:0,v:1.5+Math.random()*2.5});
}
function parada(){l=[];for(var k=0;k<n*.6;k++)ligar(true);desenhar(0)}
/* as luzes são pintadas dentro da tela, nada passa da largura do celular */
function luz(cx,cy,r,cor){
  var g=y.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,'rgba('+cor+','+(claro?.28:.75)+')');g.addColorStop(1,'rgba('+cor+',0)');
  y.fillStyle=g;y.fillRect(0,0,W,H);
}
function luzes(dt){
  tl+=dt;
  var r=Math.max(420,W*.55)*.36;
  function vai(s){return(1-Math.cos(tl*Math.PI/s))/2}
  var a=vai(16),b=vai(20),d=vai(18);
  y.setTransform(cl.width/W,0,0,cl.height/H,0,0);
  y.clearRect(0,0,W,H);
  luz(W+150-r*1.39-150*a,-130+r*1.39+110*a,r*(1+.2*a),'124,92,240');
  luz(-210+r*1.39+160*b,H*.22+r*1.39-70*b,r*(1+.15*b),'15,169,140');
  luz(W+90-r*1.39-160*d,H+170-r*1.39-120*d,r*(1+.25*d),'47,116,232');
}
function desenhar(dt){
  luzes(dt);
  var s=dt*RITMO/3,linha=claro?'rgba(90,63,208,.38)':'rgba(190,180,255,.6)',ponto=claro?'rgba(90,63,208,.6)':'rgba(205,198,255,.9)';
  var aceso=claro?'#0b8a70':'#8ff0d6',brilho=claro?'11,138,112':'94,234,200';
  x.clearRect(0,0,W,H);
  p.forEach(function(q){
    q.x+=q.a*dt;q.y+=q.b*dt;
    if(q.x<0)q.a=Math.abs(q.a);if(q.x>W)q.a=-Math.abs(q.a);
    if(q.y<0)q.b=Math.abs(q.b);if(q.y>H)q.b=-Math.abs(q.b);
    q.g=Math.max(0,q.g-dt*1.4);
  });
  x.lineWidth=1;x.strokeStyle=linha;
  l=l.filter(function(e){
    var A=p[e.i],B=p[e.j],ini=0,fim=1;
    if(e.f===0){e.t+=s*1.8;if(e.t>=1){e.f=1;e.t=0;A.g=B.g=1}else fim=e.t}
    else if(e.f===1){e.t+=s;if(e.t>e.v){e.f=2;e.t=0}}
    else{e.t+=s*1.8;if(e.t>=1)return false;ini=e.t}
    x.beginPath();
    x.moveTo(A.x+(B.x-A.x)*ini,A.y+(B.y-A.y)*ini);
    x.lineTo(A.x+(B.x-A.x)*fim,A.y+(B.y-A.y)*fim);
    x.stroke();return true;
  });
  p.forEach(function(q){
    if(q.g>0){x.fillStyle='rgba('+brilho+','+(.35*q.g)+')';x.beginPath();x.arc(q.x,q.y,7-3*q.g,0,7);x.fill()}
    x.fillStyle=q.g>0?aceso:ponto;x.beginPath();x.arc(q.x,q.y,q.r+q.g*.8,0,7);x.fill();
  });
}
function laco(t){
  if(!mq.matches){
    var dt=Math.min((t-ult)/1000||0,.05);ult=t;prox-=dt*RITMO/3;
    for(var k=0;prox<=0&&k<5;k++){if(l.length<n*.75)ligar(false);prox+=5/n}
    desenhar(dt);
  }
  requestAnimationFrame(laco); /* o navegador pausa sozinho com a aba escondida */
}
tema();medir();
addEventListener('resize',medir);
new MutationObserver(tema).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: light)').addEventListener('change',tema);
mq.addEventListener('change',function(){if(mq.matches)parada()});
requestAnimationFrame(laco);
})();
