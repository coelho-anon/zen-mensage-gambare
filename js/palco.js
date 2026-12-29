const seta=d=>ico(d>0?'M9 5l7 7-7 7':'M15 5l-7 7 7 7');
views.palco=()=>{
  const r=s.run,n=visiveis().length;
  return `<div id="fundo"></div><header class="topo"><div><b>${esc(s.p.name||'Apresentação')}</b><small id="termina"></small></div>${r?'':btn('ir','preparar',ic('x'),0,'','Voltar ao preparo')}</header>
  <div class="relogio"><div id="tempo"></div><b id="aviso"></b></div>
  <div class="ctx"><span id="pos"></span><span id="ritmo"></span></div><div id="seg">${visiveis().map((x,i)=>`<button data-ir="${i}" aria-label="Ir para o slide ${i+1}"></button>`).join('')}</div>
  <div id="trilho"><i id="barra"></i><div id="marca"></div></div><button id="lente" aria-label="Arraste para ver os slides">${I.olho}</button>
  <div class="doca">${btn('passo',-1,seta(-1),0,'','Slide anterior')}${!r?btn('comecar','',ic('play')+' Começar',0,'primary'):r.end?'':btn('pausa','',ico(r.at?'M9 5v14M15 5v14':P.play),0,'primary',r.at?'Pausar':'Continuar')}${btn('passo',1,seta(1),0,'','Próximo slide')}</div>
  <div class="sub">${r?(r.man!=null?btn('ritmo','','Voltar ao ritmo'):'<small>Avanço automático</small>')+btn('encerrar','','Encerrar',0,'fimb'):'<small>Deslize os slides para os lados</small>'}</div>`;
};
const atualizarBase=atualizar;
atualizar=function(){
  atualizarBase();if(tela!=='palco'||!$('seg'))return;
  const r=s.run,T=(r||plano()).total,d=dist(T),i=s.atual||0,n=d.sl.length;if(!n)return;
  const e=r?r.acc+(r.at?Date.now()-r.at:0):0;let a=0;for(let k=0;k<i;k++)a+=d.ms[k];const b=a+d.ms[i];
  $('pos').textContent=`Slide ${i+1} de ${n}`;
  const rt=!r?['','']:e>b+999?['atraso','Atrasado '+mmss(e-b)]:e<a-999?['adiante','Adiantado '+mmss(a-e)]:['ok','No ritmo'];
  $('ritmo').className=rt[0];$('ritmo').textContent=rt[1];
  [...$('seg').children].forEach((el,k)=>{el.style.flexGrow=Math.max(1,d.ms[k]);el.className=k<i?'feito':k===i?'agora':''});
};
let tx=null,ty=0;
document.addEventListener('touchstart',e=>{tx=e.target.closest('#trilho')?e.touches[0].clientX:null;ty=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-ty))irSlide((s.atual||0)+(dx<0?1:-1));tx=null});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(b)irSlide(+b.dataset.ir)});
// olho de peixe: ampliação contínua que segue o dedo; soltar à esquerda da tela cancela
document.addEventListener('pointerdown',ev=>{
  const o=ev.target.closest('#lente');if(!o)return;
  const sl=visiveis(),ms=dist((s.run||plano()).total).ms;let sel=s.atual||0,cancela=false;
  document.body.insertAdjacentHTML('beforeend',`<div id="peixe"><header><b></b><small>Solte para ir · arraste à esquerda para cancelar</small></header><div>${sl.map((x,i)=>`<article>${thumb(x,i)}<b>${nome(x,i)}</b><span>${mmss(ms[i])}</span></article>`).join('')}</div></div>`);
  const l=$('peixe'),cx=l.lastElementChild,itens=[...cx.children],q=cx.getBoundingClientRect(),t=l.querySelector('header b');
  const lente=(x,y)=>{
    const pos=Math.max(0,Math.min(sl.length-.01,(y-q.top)/q.height*sl.length)),novo=Math.floor(pos);
    if(novo!==sel&&s.p.vib)navigator.vibrate?.(8);sel=novo;cancela=x<innerWidth*.25;l.classList.toggle('cancela',cancela);
    t.textContent=cancela?'Cancelar':`${sel+1} de ${sl.length}`;
    itens.forEach((el,i)=>{const w=Math.exp(-(((i+.5-pos)/1.7)**2));el.style.flexGrow=1+w*6;el.style.opacity=.4+w*.6;el.classList.toggle('foco',i===sel)});
  };
  lente(ev.clientX,ev.clientY);o.setPointerCapture(ev.pointerId);
  o.onpointermove=e=>lente(e.clientX,e.clientY);
  o.onpointerup=o.onpointercancel=e=>{o.onpointermove=o.onpointerup=o.onpointercancel=null;l.remove();if(e.type==='pointerup'&&!cancela&&s.run)irSlide(sel)};
});
desenhar();
