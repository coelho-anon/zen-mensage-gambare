const visiveis=()=>s.p.slides.filter(x=>!x.off);
function irSlide(i){const r=s.run;if(!r){aviso('Comece a apresentação para navegar.');return}r.man=Math.max(0,Math.min(visiveis().length-1,i));r.desde=r.acc+(r.at?Date.now()-r.at:0);salvar();desenhar()}
acoes.passo=v=>irSlide((s.atual||0)+Number(v));
acoes.ritmo=()=>{if(s.run)delete s.run.man};
acoes.tira=v=>{if(s.p.slides.length<2)return aviso('A apresentação precisa de 1 slide.');s.p.slides.splice(v,1)};
acoes.calendario=async()=>{
  let m=new Date((s.p.date||dia)+'T12:00');
  const c=()=>{const y=m.getFullYear(),n=m.getMonth();return `<h2>Data</h2><div class="row"><button data-m="-1">‹</button><b>${m.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</b><button data-m="1">›</button></div><div class="grade" style="grid-template-columns:repeat(7,1fr)">${[...'DSTQQSS'].map(d=>`<small style="text-align:center">${d}</small>`).join('')}${'<span></span>'.repeat(new Date(y,n,1).getDay())}${Array.from({length:new Date(y,n+1,0).getDate()},(_,i)=>{const k=`${y}-${d2(n+1)}-${d2(i+1)}`;return `<button data-r="${k}" aria-pressed="${k===s.p.date}">${i+1}</button>`}).join('')}</div>`};
  const r=await dlg(c(),(b,d)=>{if(b?.dataset.m){m=new Date(m.getFullYear(),m.getMonth()+Number(b.dataset.m),1);d.innerHTML=c()}});
  if(r)s.p.date=r;
};
// olho: arrastar na vertical mostra todos os slides com efeito olho de peixe
document.addEventListener('pointerdown',ev=>{
  const o=ev.target.closest('#olho');if(!o)return;
  const sl=visiveis();let sel=s.atual||0;
  document.body.insertAdjacentHTML('beforeend',`<div id="peixe">${sl.map((x,i)=>`<div>${thumb(x,i)}<b>${nome(x,i)}</b></div>`).join('')}</div>`);
  const l=$('peixe'),itens=[...l.children],caixa=l.getBoundingClientRect();
  const lente=y=>{
    sel=Math.max(0,Math.min(sl.length-1,Math.floor((y-caixa.top-24)/(caixa.height-48)*sl.length)));
    itens.forEach((el,i)=>{const w=Math.exp(-(((i-sel)/1.8)**2));el.style.flexGrow=1+w*7;el.style.opacity=.35+w*.65;el.classList.toggle('foco',i===sel)});
  };
  lente(ev.clientY);o.setPointerCapture(ev.pointerId);
  const mover=e=>lente(e.clientY),fim=e=>{o.removeEventListener('pointermove',mover);o.onpointerup=o.onpointercancel=null;l.remove();if(e.type==='pointerup'&&s.run)irSlide(sel)};
  o.addEventListener('pointermove',mover);o.onpointerup=o.onpointercancel=fim;
});
const redesenhar=desenhar;
desenhar=()=>{redesenhar();setTimeout(()=>document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor,200)};
desenhar();
