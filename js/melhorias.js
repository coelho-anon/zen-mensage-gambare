if(s.v!==11){s.v=11;[s.p,...s.list].forEach(p=>p.slides.forEach(x=>x.sec=0));if(!s.run)s.p.slides=s.p.slides.slice(0,1)}
const base=novo;novo=()=>({...base(),slides:[{t:'',sec:0}],som:false,cor:true,vib:false});
igualar=()=>{};
function ajustar(n){n=Math.max(1,Math.min(100,Math.floor(n)||1));s.p.slides=Array.from({length:n},(_,i)=>s.p.slides[i]||{t:'',sec:0})}
// tempos dos slides: os digitados valem; o resto do total é dividido entre os demais
function dist(T){
  const sl=s.p.slides.filter(x=>!x.off),man=sl.reduce((a,x)=>a+x.sec*1000,0),n=sl.filter(x=>!x.sec).length;
  const auto=n?Math.max(0,T-man)/n:0,k=man&&(!n||man>T)?T/man:1;
  return{sl,auto,passa:man>T,ms:sl.map(x=>x.sec?x.sec*1000*k:auto)};
}
const ult={};
function rolar(){
  document.querySelectorAll('[data-n]').forEach(el=>{
    const k=el.dataset.id,v=+el.dataset.n,de=ult[k]??v,t0=performance.now();ult[k]=v;
    const por=x=>el.tagName==='INPUT'?el.placeholder=mmss(x):el.textContent=mmss(x);
    if(Math.abs(v-de)<1500)return por(v);
    const passo=t=>{const q=Math.min(1,(t-t0)/700);por(de+(v-de)*(1-(1-q)**3));if(q<1&&el.isConnected)requestAnimationFrame(passo)};requestAnimationFrame(passo);
  });
}
voltar=t=>`<h1>${t}</h1>`;
const barra=()=>`<nav>${btn('volta','',I.volta+' Voltar')}${btn('ir','agenda','Agenda')}${btn('ir','ajustes','Ajustes',tela==='ajustes')}</nav>`;
baixar=t=>instalada()?'':btn('instalar','',ico('M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2M12 7v8M9 12l3 3 3-3M10 19h4')+(t||' Instalar'),0,'','Instalar o app');
const agendaBase=views.agenda;views.agenda=()=>agendaBase().replace('<h1>Agenda</h1>','<h1><img src="./logo.png" alt="" width="40" height="40" style="vertical-align:-10px;border-radius:10px"> Agenda</h1>');
views.preparar=()=>{
  const p=s.p,T=plano().total,d=dist(T);
  return voltar('Preparar')+`<section class="bloco ess"><h2>Essencial</h2><div class="seg">${btn('tipo','fix',I.dur+' Duração',p.mode==='fix')}${btn('tipo','end',I.fim+' Horário',p.mode==='end')}</div>${p.mode==='fix'?campo('min','Minutos','number',p.min,'20'):relogioBtn('end','Terminar às')}<small>Tempo total</small><div class="total" data-id="total" data-n="${T}">${mmss(T)}</div>${btn('ir','palco','Ir para o palco',0,'primary')}</section>
  <section class="bloco"><h2 class="mute">Opcional</h2>${campo('name','Nome','text',p.name,'Reunião anual de vendas')}<label class="upload">${I.enviar} Adicionar PowerPoint<input id="ppt" type="file" accept=".pptx"></label>
  <div class="row"><span>Slides</span>${btn('qtd',-1,'−')}<input data-k="n" type="number" class="tm" value="${p.slides.length}" aria-label="Quantidade de slides">${btn('qtd',1,'+')}</div>
  ${d.passa?'<small style="color:#ef4444">Os tempos digitados passam do total e serão reduzidos na proporção.</small>':''}
  ${p.slides.map((x,i)=>`<div class="row ${x.off?'off':''}" style="flex-wrap:wrap">${thumb(x,i,`data-a="foto" data-v="${i}" role="button"`)}<span>${nome(x,i)}</span>${btn('olho',i,I.olho,x.off,'','Ocultar ou mostrar')}${btn('tira',i,I.lixo,0,'','Remover')}${x.off?'<span class="tag">Oculto</span>':`<label style="margin-left:auto">Tempo <input class="tm" data-t="${i}" inputmode="numeric" data-id="s${i}" data-n="${d.auto}" placeholder="${mmss(d.auto)}" value="${x.sec?mmss(x.sec*1000):''}"></label>`}</div>`).join('')}
  ${btn('dividir','','Dividir o tempo igualmente')}<input id="img" type="file" accept="image/*">
  <small>Avisar quando faltar</small><div class="seg">${[10,5,2].map(n=>btn('avisar',n,n+' min',p.warn.includes(n))).join('')}${btn('outro','',p.warn.find(n=>![10,5,2,1].includes(n))?p.warn.find(n=>![10,5,2,1].includes(n))+' min':'Outro')}</div>
  <div class="seg">${btn('flag','som','🔊 Som',p.som)}${btn('flag','cor','🎨 Cores',p.cor!==false)}${navigator.vibrate&&matchMedia('(pointer:coarse)').matches?btn('flag','vib','📳 Vibrar',p.vib):''}</div>
  ${`<div class="row"><span>Data</span>${btn('calendario','',p.date?p.date.split('-').reverse().join('/'):'Escolher')}</div>`}${relogioBtn('start','Começa às')}${btn('agendar','','Salvar na agenda')}</section>`+barra();
};
views.palco=()=>`<div id="fundo"></div><small>${esc(s.p.name)}</small><div id="tempo"></div><div class="mute" id="termina"></div><b id="aviso"></b><div id="trilho"><i id="barra"></i><div id="marca"></div></div>`+`<button id="olho" aria-label="Arraste para ver os slides">${I.olho}</button><div class="seg">${btn('passo',-1,'‹ Anterior')}${btn('ritmo','','No ritmo',s.run?.man==null)}${btn('passo',1,'Próximo ›')}</div>`+(s.run?`<nav>${s.run.end?'':btn('pausa','',s.run.at?'Pausar':'Continuar')}${btn('encerrar','','Encerrar')}</nav>`:btn('comecar','','Começar',0,'primary')+barra());
views.ajustes=()=>{
  const item=(a,v,ic,t,d)=>btn(a,v,`${ic}<span>${t}<small>${d}</small></span><b>›</b>`,0,'item');
  return voltar('Ajustes')+'<h2>Aparência</h2>'+[['min','Minimalista'],['abs','Abstrato'],['duo','Duolingo']].map(([v,t])=>btn('skin',v,t,s.skin===v,'t-'+v)).join('')+`<div class="seg">${btn('theme','light','☀️ Claro',s.theme==='light')}${btn('theme','dark','🌙 Escuro',s.theme==='dark')}</div><h2>Aplicativo</h2>`+
  (instalada()?'':item('instalar','',I.baixar,'Instalar o app','Abrir pela tela de início'))+item('cheia','','⛶','Tela cheia','Esconde as barras do navegador')+item('tour','','?','Como funciona','Rever o tour')+item('ir','lixeira',`<i class="lixo">${I.lixo}</i>`,'Lixeira',s.lixo.length+' item(ns), apagados em 15 dias')+barra();
};
const lixeiraBase=views.lixeira;views.lixeira=()=>lixeiraBase()+barra();
let faseAnt=null,ac;
atualizar=function(){
  if(tela==='preparar'){const el=document.querySelector('[data-id=total]'),T=plano().total;if(el&&Math.abs(el.dataset.n-T)>900){el.dataset.n=T;document.querySelectorAll('input[data-n]').forEach(x=>x.dataset.n=dist(T).auto);rolar()}return}
  if(tela!=='palco'||!$('trilho'))return;
  const r=s.run,pl=r||plano(),T=pl.total,e=r?r.acc+(r.at?Date.now()-r.at:0):0,falta=T-e;
  const marcas=[...new Set([...s.p.warn,1])].filter(m=>m*60000<T),passou=r?marcas.filter(m=>falta<=m*60000):[];
  const cor=falta<=Math.min(60000,T*.2)?'#dc2626':passou.length?'#eab308':'#16a34a';
  $('fundo').style.background=cor;$('fundo').style.height=(r?Math.min(100,e/T*100):0)+'%';
  $('tempo').textContent=(falta<=-1000?'-':'')+mmss(falta<0?-falta-999:falta);
  $('termina').textContent='Termina às '+hora(r?Date.now()+Math.max(0,falta):pl.end||Date.now()+T);
  $('aviso').textContent=!r?'Pronto':!r.at?'Pausado':falta<=0?'Tempo estourado':passou.length?'Faltam menos de '+Math.min(...passou)+' min':'Siga com calma';
  if(r&&faseAnt!==null&&passou.length>faseAnt)alertar(falta,cor,Math.min(...passou)<=1);
  faseAnt=r?passou.length:null;
  const d=dist(T),sl=d.sl;if(!sl.length)return;
  let i=0,antes=0;while(i<sl.length-1&&e>=antes+d.ms[i])antes+=d.ms[i++];
  let ei=e-antes;if(r&&r.man!=null){i=Math.min(r.man,sl.length-1);ei=e-r.desde}s.atual=i;
  const ini=Math.max(0,Math.min(i-3,sl.length-6)),t=$('trilho'),chave=i+':'+ini;
  if(t.dataset.k!==chave){
    const m=$('marca'),de=t.dataset.k?{y:m.offsetTop,h:m.offsetHeight}:null;t.dataset.k=chave;
    t.querySelectorAll('.s').forEach(x=>x.remove());
    t.insertAdjacentHTML('beforeend',sl.slice(ini,ini+6).map((x,k)=>{const n=ini+k;return `<div class="s${n===i?' now':n<i?' done':''}">${thumb(x,n)}<b>${nome(x,n)}</b><span ${n===i?'id="resta"':''}>${n<i?'✓':mmss(d.ms[n])}</span></div>`}).join(''));
    const a=t.querySelector('.now');m.style.top=a.offsetTop+'px';m.style.height=a.offsetHeight+'px';
    if(de){const y=de.y-a.offsetTop;m.animate([{transform:`translateY(${y}px)`},{transform:`translateY(${y/2}px) scale(.85,1.5)`,offset:.35},{transform:'scale(1.06,.8)',offset:.7},{transform:'none'}],{duration:450,easing:'ease-out'})}
  }
  const q=d.ms[i]-ei,a=t.querySelector('.now');
  $('resta').textContent=(q<0?'-':'')+mmss(Math.abs(q));
  $('barra').style.height=Math.max(0,t.clientHeight-a.offsetTop-a.offsetHeight*(1-Math.min(1,Math.max(0,ei/d.ms[i]))))+'px';
};
function alertar(falta,cor,forte){
  if(s.p.som&&ac)[0,.25,.5].slice(0,forte?3:1).forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();g.gain.value=.12;o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.15)});
  if(s.p.vib)navigator.vibrate?.(forte?[200,200,200,200,200]:200);
  if(s.p.cor===false)return;
  $('pelicula')?.remove();
  document.body.insertAdjacentHTML('beforeend',`<div id="pelicula" style="--c:${cor}"><button class="x" aria-label="Fechar">×</button><span>Faltam</span><b>${mmss(falta)}</b><i></i></div>`);
  const p=$('pelicula'),fim=setTimeout(()=>p.remove(),5000);p.onclick=()=>{clearTimeout(fim);p.remove()};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  // tremor curto que perde força, como um toque no ombro
  const q=[0,-7,6,-4,3,-1,0].map(x=>({transform:`translateX(${x}px)`}));
  for(let n=0;n<(forte?3:1);n++)$('tela').animate(q,{duration:380,delay:n*600,easing:'ease-out'});
  p.animate([{boxShadow:'inset 0 0 0 0 '+cor},{boxShadow:'inset 0 0 90px 12px '+cor},{boxShadow:'inset 0 0 40px 2px '+cor}],{duration:600,iterations:forte?3:1,fill:'forwards'});
}
dlg=(html,ligar)=>{
  const d=$('dlg'),x='<button class="x" data-r="" aria-label="Fechar">×</button>';d.innerHTML=x+html;d.showModal();
  return new Promise(ok=>{
    const sair=r=>{d.close();ok(r)};
    d.onclick=e=>{
      const q=d.getBoundingClientRect();
      if(e.target===d&&(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom))return sair('');
      const b=e.target.closest('[data-r]');if(b)return sair(b.dataset.r);
      ligar?.(e.target.closest('button'),d);if(!d.querySelector('.x'))d.insertAdjacentHTML('afterbegin',x);
    };
    d.oncancel=()=>ok('');d.fechar=()=>sair('');
  });
};
acoes.tour=async()=>{
  const p=[['Escolha o tempo','<b>⏱ Duração ou 🏁 Horário</b><i></i>'],['Prepare os slides','<i></i><i></i><i></i>'],['No palco','<b>‹ Anterior · Próximo ›</b><span>Arraste o olho para ver todos</span>'],['Volte com um gesto','<b style="font-size:40px">👉</b><span>Arraste da borda</span>']];
  for(let i=0;i<p.length;){
    const r=await dlg(`<h2>${p[i][0]}</h2><div class="cena">${p[i][1]}</div><p class="pontos">${p.map((_,j)=>j===i?'●':'○').join('')}</p><div class="acoes">${i?'<button data-r="v">Voltar</button>':''}<button class="primary" data-r="n">${i===p.length-1?'Concluir':'Próximo'}</button></div>`);
    if(!r)break;i+=r==='v'?-1:1;
  }
  s.tour=true;salvar();
};
acoes.outro=async()=>{
  let n=3;const c=()=>`<h2>Avisar quando faltar</h2><div class="row"><button data-d="-1">−</button><b class="total">${n} min</b><button data-d="1">+</button></div>${botoes('Adicionar','')}`;
  if(await dlg(c(),(b,d)=>{if(b?.dataset.d){n=Math.max(1,Math.min(90,n+Number(b.dataset.d)));d.innerHTML=c()}}))s.p.warn=[...s.p.warn.filter(x=>[10,5,2].includes(x)&&x!==n),n];
};
acoes.flag=k=>{s.p[k]=k==='cor'?s.p.cor===false:!s.p[k]};
acoes.dividir=()=>s.p.slides.forEach(x=>x.sec=0);
const comecar=acoes.comecar;acoes.comecar=()=>{if(s.p.som){ac=ac||new AudioContext();ac.resume()}faseAnt=null;comecar()};
acoes.volta=()=>history.back();
document.addEventListener('change',e=>{
  const i=e.target.dataset.t;if(i===undefined)return;
  const[a,b]=e.target.value.split(/[:.,]/);s.p.slides[i].sec=Math.max(0,b===undefined?Math.round(+a*60||0):(+a*60+ +b)||0);
  salvar();setTimeout(desenhar,200);
});
const pintar=desenhar;
desenhar=()=>{if(history.state?.t!==tela)history.pushState({t:tela},'');pintar();setTimeout(rolar,document.startViewTransition?120:0)};
history.replaceState({raiz:1},'');
addEventListener('popstate',async ev=>{
  const d=$('dlg');
  if(d.open){d.fechar?.();history.pushState({t:tela},'');return}
  if(!ev.state||ev.state.raiz){
    if(await confirmar('Sair do app?','Sua agenda continua salva.','Sair'))return history.back();
    history.pushState({t:tela},'');return;
  }
  tela=ev.state.t==='agenda'&&s.run?'palco':ev.state.t;pintar();setTimeout(rolar,120);
});
document.body.insertAdjacentHTML('beforeend','<div id="volta">‹</div>');
let gx=null,gy=0,dx=0;
addEventListener('touchstart',e=>{const t=e.touches[0];gx=!e.target.closest('#olho')&&(t.clientX<28||(tela!=='palco'&&t.clientX>innerWidth-28))?t.clientX:null;gy=t.clientY;dx=0},{passive:true});
addEventListener('touchmove',e=>{
  if(gx===null)return;const t=e.touches[0];dx=Math.abs(t.clientX-gx);if(Math.abs(t.clientY-gy)>dx)return;
  const v=$('volta'),esq=gx<innerWidth/2,p=Math.min(dx,90);v.style.display='flex';v.style.left=esq?p-48+'px':'';v.style.right=esq?'':p-48+'px';v.style.transform=`scale(${dx>70?1.2:1})`;
  $('tela').style.transform=`translateX(${(esq?1:-1)*p/4}px)`;
},{passive:true});
addEventListener('touchend',()=>{if(gx===null)return;$('volta').style.display='none';$('tela').style.transform='';if(dx>70)history.back();gx=null});
desenhar();if(!s.tour&&!s.run)acoes.tour();
