
// ===== Base, dados e ações =====
const $=id=>document.getElementById(id),KEY='tempo-v9';
let novo=()=>({id:String(Date.now()),name:'',mode:'fix',min:20,end:'10:00',date:'',start:'09:30',warn:[5],slides:[]});
const s={p:novo(),list:[],lixo:[],run:null,skin:'min',theme:'dark',tour:false};
try{Object.assign(s,JSON.parse(localStorage.getItem(KEY)))}catch(_){}
s.lixo=s.lixo.filter(x=>Date.now()-x.del<15*864e5);
let tela=s.run?'palco':'agenda',mes=new Date(),dia=new Date().toLocaleDateString('sv'),convite=null;
document.body.insertAdjacentHTML('beforeend','<dialog id="dlg"></dialog><div id="toast" role="status"></div>');
const salvar=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(_){aviso('Sem espaço para salvar. Remova imagens de slides.')}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const mmss=ms=>{const t=Math.ceil(Math.max(0,ms)/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const hora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const d2=n=>String(n).padStart(2,'0');
const ico=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={dur:ico('M12 8v5l3 2M9 2h6M12 5a8 8 0 100 16 8 8 0 000-16'),fim:ico('M5 22V3M5 4h13l-3 4 3 4H5'),lixo:ico('M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14'),olho:ico('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 100 6 3 3 0 000-6'),baixar:ico('M12 3v12M7 10l5 5 5-5M5 21h14'),enviar:ico('M12 16V4M7 9l5-5 5 5M5 20h14'),volta:ico('M15 5l-7 7 7 7')};
let btn=(a,v,t,on,cls='',label='')=>`<button class="${cls}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}" ${label?`aria-label="${label}"`:''}>${t}</button>`;
const campo=(k,label,type,v,ph='')=>`<label class="campo">${label}<input data-k="${k}" type="${type}" value="${esc(v)}" placeholder="${ph}"></label>`;
const relogioBtn=(k,label)=>`<div class="row"><span>${label}</span>${btn('relogio',k,s.p[k])}</div>`;
let nome=(x,i)=>esc((i+1)+' · '+(x.t||'Slide '+(i+1)));
const thumb=(x,i,attr='')=>`<span class="thumb" ${attr} style="${x.img?`background-image:url(${x.img})`:''}">${x.img?'':i+1}</span>`;
const instalada=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
function aviso(t){const e=$('toast');e.textContent=t;e.className='ver';clearTimeout(e.t);e.t=setTimeout(()=>e.className='',3500)}
const botoes=(sim,nao='Cancelar')=>`<div class="acoes">${nao?`<button data-r="">${nao}</button>`:''}<button class="primary" data-r="1">${sim}</button></div>`;
const dizer=(t,x)=>dlg(`<h2>${t}</h2><p>${x}</p>${botoes('Entendi','')}`);
const confirmar=(t,x,sim)=>dlg(`<h2>${t}</h2><p>${x}</p>${botoes(sim)}`);
async function relogio(k){
  let[h,m]=s.p[k].split(':').map(Number);
  const corpo=()=>`<h2 style="text-align:center;font-size:40px">${d2(h)}:${d2(m)}</h2><small>Hora</small><div class="grade" style="grid-template-columns:repeat(6,1fr)">${Array.from({length:24},(_,i)=>`<button data-h="${i}" aria-pressed="${i===h}">${d2(i)}</button>`).join('')}</div><small>Minutos</small><div class="grade" style="grid-template-columns:repeat(6,1fr)">${Array.from({length:12},(_,i)=>`<button data-m="${i*5}" aria-pressed="${i*5===m}">${d2(i*5)}</button>`).join('')}</div><button data-d="-1">−1 min</button> <button data-d="1">+1 min</button>${botoes('OK')}`;
  if(await dlg(corpo(),(b,d)=>{if(!b)return;const x=b.dataset;if(x.h)h=+x.h;if(x.m)m=+x.m;if(x.d)m=(m+Number(x.d)+60)%60;d.innerHTML=corpo()}))s.p[k]=d2(h)+':'+d2(m);
}
async function meses(){
  let y=mes.getFullYear(),m=null;
  const corpo=()=>`<div class="row"><button data-y="-1">‹</button><b>${y}</b><button data-y="1">›</button></div><div class="grade" style="grid-template-columns:repeat(3,1fr)">${Array.from({length:12},(_,i)=>`<button data-r="m${i}" aria-pressed="${i===mes.getMonth()&&y===mes.getFullYear()}">${new Date(y,i).toLocaleDateString('pt-BR',{month:'short'})}</button>`).join('')}</div>${botoes('Fechar','')}`;
  const p=dlg(corpo(),(b,d)=>{if(b?.dataset.y){y+=+b.dataset.y;d.innerHTML=corpo()}});
  const r=await p;if(r[0]==='m')mes=new Date(y,+r.slice(1),1);
}
function plano(){
  const p=s.p;
  if(p.mode==='fix')return{total:p.min*60000};
  const d=new Date(),[h,m]=p.end.split(':');d.setHours(h,m,0,0);if(d<=Date.now())d.setDate(d.getDate()+1);
  return{total:d-Date.now(),end:+d};
}
const views={
  
  
  
  
  lixeira(){
    return voltar('Lixeira')+'<small>Os itens são apagados após 15 dias.</small>'+(s.lixo.map(x=>`<div class="row"><span>${esc(x.name||'Sem nome')}<br><small>${Math.max(1,Math.ceil(15-(Date.now()-x.del)/864e5))} dias restantes</small></span>${btn('restaurar',x.id,'Restaurar')}</div>`).join('')||'<p>Lixeira vazia.</p>');
  }
};
function gota(de){
  const g=$('gota'),a=document.querySelector('.cal .sel');if(!g)return;
  g.hidden=!a;if(!a)return;
  Object.assign(g.style,{left:a.offsetLeft+'px',top:a.offsetTop+'px',width:a.offsetWidth+'px',height:a.offsetHeight+'px'});
  if(!de)return;
  const x=de.x-a.offsetLeft,y=de.y-a.offsetTop,hz=Math.abs(x)>Math.abs(y),sc=(a,b)=>hz?`scale(${a},${b})`:`scale(${b},${a})`;
  g.animate([{transform:`translate(${x}px,${y}px) scale(1)`},{transform:`translate(${x/2}px,${y/2}px) ${sc(1.7,.65)}`,offset:.35},{transform:`translate(0,0) ${sc(.75,1.25)}`,offset:.65},{transform:sc(1.12,.9),offset:.82},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});
}
function pintarTela(){
  const h=document.documentElement,el=$('tela'),mesma=el.dataset.t===tela,y=el.scrollTop,a=document.querySelector('.cal .sel'),de=mesma&&a?{x:a.offsetLeft,y:a.offsetTop}:null;
  const pintar=()=>{h.dataset.skin=s.skin;h.dataset.theme=s.theme;el.className='';el.dataset.t=tela;el.innerHTML=views[tela]();el.scrollTop=mesma?y:0;atualizar();gota(de)};
  !mesma&&document.startViewTransition?document.startViewTransition(pintar).ready.catch(()=>{}):pintar();
}
let foto=0;
const acoes={
  ir:v=>{tela=v==='agenda'&&s.run?'palco':v},
  
  
  
  abrir:v=>{if(!s.run){s.p=structuredClone(s.list.find(x=>x.id===v));tela='preparar'}},
  excluir:async v=>{const x=s.list.find(i=>i.id===v);if(await confirmar('Mover para a lixeira?','Será apagada em 15 dias.','Mover')){s.list=s.list.filter(i=>i!==x);s.lixo.push({...x,del:Date.now()});aviso('Item movido para a lixeira.')}},
  restaurar:v=>{const x=s.lixo.find(i=>i.id===v);s.lixo=s.lixo.filter(i=>i!==x);delete x.del;s.list.push(x);aviso('Item restaurado.')},
  
  dia:v=>{dia=v},mes:v=>{mes=new Date(mes.getFullYear(),mes.getMonth()+Number(v),1)},meses,relogio,
  qtd:v=>ajustar(s.p.slides.length+Number(v)),
  olho:v=>{const x=s.p.slides[v];x.off=!x.off},
  
  
  
  
  avisar:v=>{const n=+v;s.p.warn=s.p.warn.includes(n)?s.p.warn.filter(x=>x!==n):[...s.p.warn,n]},
  comecar:()=>{s.run={...plano(),acc:0,at:Date.now()}},
  pausa:()=>{const r=s.run;if(r.at){r.acc+=Date.now()-r.at;r.at=null}else r.at=Date.now()},
  encerrar:async()=>{if(await confirmar('Encerrar apresentação?','O cronômetro será zerado.','Encerrar')){s.run=null;tela='agenda'}},
  instalar:async()=>{if(convite){convite.prompt();convite=null}else await dizer('Instalar o app','No iPhone: Compartilhar e depois Adicionar à Tela de Início. No Android: menu do navegador e Instalar app.')},
  skin:v=>{s.skin=v},theme:v=>{s.theme=v},
  cheia:()=>document.documentElement.requestFullscreen?.()
};
async function ligada(){try{if(!document.hidden)await navigator.wakeLock.request('screen')}catch(_){}}
document.addEventListener('click',async ev=>{
  ligada();
  const b=ev.target.closest('[data-a]');if(!b||b.closest('dialog'))return;
  await acoes[b.dataset.a](b.dataset.v);
  if(b.dataset.a!=='foto'){salvar();desenhar()}
});
document.addEventListener('change',async ev=>{
  const el=ev.target,k=el.dataset.k;
  if(el.id==='ppt'){
    try{const t=await lerPptx(el.files[0]);if(!t.length)throw 0;s.p.slides=t.map(x=>({...x,sec:0}));aviso(t.length+' slides adicionados.')}
    catch(_){await dizer('Não consegui ler o arquivo','Use um .pptx ou informe a quantidade de slides.')}
  }else if(el.id==='img'){if(el.files[0])s.p.slides[foto].img=await miniatura(el.files[0])}
  else if(k==='n')ajustar(el.value);
  else if(k==='min'){s.p.min=Math.max(1,+el.value||20)}
  else if(k)s.p[k]=el.value;
  salvar();
  if(k!=='name')setTimeout(desenhar,200);
});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();convite=e});
document.addEventListener('visibilitychange',ligada);
ligada();setInterval(()=>atualizar(),200);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});

// ===== Navegação, tempos e avisos =====
if(s.v!==11){s.v=11;[s.p,...s.list].forEach(p=>p.slides.forEach(x=>x.sec=0));if(!s.run)s.p.slides=s.p.slides.slice(0,1)}
const base=novo;novo=()=>({...base(),slides:[{t:'',sec:0}],som:false,cor:true,vib:false});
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
const voltar=t=>`<h1>${t}</h1>`;
const baixar=t=>instalada()?'':btn('instalar','',ico('M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2M12 7v8M9 12l3 3 3-3M10 19h4')+(t||' Instalar'),0,'','Instalar o app');
views.ajustes=()=>{
  const item=(a,v,ic,t,d)=>btn(a,v,`${ic}<span>${t}<small>${d}</small></span><b>›</b>`,0,'item');
  return voltar('Ajustes')+'<h2>Aparência</h2>'+[['min','Minimalista'],['abs','Abstrato'],['duo','Duolingo']].map(([v,t])=>btn('skin',v,t,s.skin===v,'t-'+v)).join('')+`<div class="seg">${btn('theme','light','☀️ Claro',s.theme==='light')}${btn('theme','dark','🌙 Escuro',s.theme==='dark')}</div><h2>Aplicativo</h2>`+
  (instalada()?'':item('instalar','',I.baixar,'Instalar o app','Abrir pela tela de início'))+item('cheia','','⛶','Tela cheia','Esconde as barras do navegador')+item('tour','','?','Como funciona','Rever o tour')+item('ir','lixeira',`<i class="lixo">${I.lixo}</i>`,'Lixeira',s.lixo.length+' item(ns), apagados em 15 dias')+barra();
};
const lixeiraBase=views.lixeira;views.lixeira=()=>lixeiraBase()+barra();
let faseAnt=null,ac;
function atualizarLinha(){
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
  const es=e-(r?.salto||0);let i=0,antes=0;while(i<sl.length-1&&es>=antes+d.ms[i])antes+=d.ms[i++];
  let ei=es-antes;if(r&&r.man!=null){i=Math.min(r.man,sl.length-1);ei=e-r.desde}s.atual=i;
  const ini=Math.max(0,Math.min(i-3,sl.length-6)),t=$('trilho'),chave=i+':'+ini;
  if(t.dataset.k!==chave){
    const m=$('marca'),de=t.dataset.k?{y:m.offsetTop,h:m.offsetHeight}:null;t.dataset.k=chave;
    t.querySelectorAll('.s').forEach(x=>x.remove());
    t.insertAdjacentHTML('beforeend',sl.slice(ini,ini+6).map((x,k)=>{const n=ini+k;return `<div data-i="${n}" class="s${n===i?' now':n<i?' done':''}">${thumb(x,n)}<b>${nome(x,n)}</b><span ${n===i?'id="resta"':''}>${n<i?'✓':mmss(d.ms[n])}</span></div>`}).join(''));
    const a=t.querySelector('.now');m.style.top=a.offsetTop+'px';m.style.height=a.offsetHeight+'px';
    if(de){const y=de.y-a.offsetTop;m.animate([{transform:`translateY(${y}px)`},{transform:`translateY(${y/2}px) scale(.85,1.5)`,offset:.35},{transform:'scale(1.06,.8)',offset:.7},{transform:'none'}],{duration:450,easing:'ease-out'})}
  }
  const q=d.ms[i]-ei,a=t.querySelector('.now');
  $('resta').textContent=(q<0?'-':'')+mmss(Math.abs(q));
  a.style.setProperty('--p',Math.min(100,Math.max(0,ei/d.ms[i]*100))+'%');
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
const dlg=(html,ligar)=>{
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
acoes.flag=k=>{s.p[k]=k==='cor'?s.p.cor===false:!s.p[k]};
const comecar=acoes.comecar;acoes.comecar=()=>{if(s.p.som){ac=ac||new AudioContext();ac.resume()}faseAnt=null;comecar()};
acoes.volta=()=>history.back();
document.addEventListener('change',e=>{
  const i=e.target.dataset.t;if(i===undefined)return;
  const[a,b]=e.target.value.split(/[:.,]/);s.p.slides[i].sec=Math.max(0,b===undefined?Math.round(+a*60||0):(+a*60+ +b)||0);
  salvar();setTimeout(desenhar,200);
});
history.replaceState({raiz:1},'');
addEventListener('popstate',async ev=>{
  const d=$('dlg');
  if(d.open){d.fechar?.();history.pushState({t:tela},'');return}
  if(!ev.state||ev.state.raiz){
    if(await confirmar('Sair do app?','Sua agenda continua salva.','Sair'))return history.back();
    history.pushState({t:tela},'');return;
  }
  tela=ev.state.t==='agenda'&&s.run?'palco':ev.state.t;pintarTela();setTimeout(rolar,120);
});
document.body.insertAdjacentHTML('beforeend','<div id="volta">‹</div>');
let gx=null,gy=0,dx=0;
addEventListener('touchstart',e=>{const t=e.touches[0];gx=!e.target.closest('#lente,#trilho,#seg')&&(t.clientX<28||(tela!=='palco'&&t.clientX>innerWidth-28))?t.clientX:null;gy=t.clientY;dx=0},{passive:true});
addEventListener('touchmove',e=>{
  if(gx===null)return;const t=e.touches[0];dx=Math.abs(t.clientX-gx);if(Math.abs(t.clientY-gy)>dx)return;
  const v=$('volta'),esq=gx<innerWidth/2,p=Math.min(dx,90);v.style.display='flex';v.style.left=esq?p-48+'px':'';v.style.right=esq?'':p-48+'px';v.style.transform=`scale(${dx>70?1.2:1})`;
  $('tela').style.transform=`translateX(${(esq?1:-1)*p/4}px)`;
},{passive:true});
addEventListener('touchend',()=>{if(gx===null)return;$('volta').style.display='none';$('tela').style.transform='';if(dx>70)history.back();gx=null});

// ===== Slides =====
const visiveis=()=>s.p.slides.filter(x=>!x.off);
acoes.passo=v=>irSlide((s.atual||0)+Number(v));
acoes.tira=v=>{if(s.p.slides.length<2)return aviso('A apresentação precisa de 1 slide.');s.p.slides.splice(v,1)};
// olho: arrastar na vertical mostra todos os slides com efeito olho de peixe

// ===== Preparar, calendário e tutorial =====
const P={casa:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',x:'M6 6l12 12M18 6L6 18',eng:'M10.3 3h3.4l.5 2.4 1.7.7 2-1.3 2.4 2.4-1.3 2 .7 1.7 2.3.5v3.4l-2.4.5-.7 1.7 1.3 2-2.4 2.4-2-1.3-1.7.7-.5 2.3h-3.4l-.5-2.4-1.7-.7-2 1.3-2.4-2.4 1.3-2-.7-1.7-2.3-.5v-3.4l2.4-.5.7-1.7-1.3-2 2.4-2.4 2 1.3 1.7-.7zM12 9a3 3 0 100 6 3 3 0 000-6',crono:'M12 8v5l3 2M9 2h6M12 5a8 8 0 100 16 8 8 0 000-16',som:'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M19 6a8 8 0 010 12',cor:'M12 3s7 7 7 11a7 7 0 01-14 0c0-4 7-11 7-11z',vib:'M9 4h6v16H9zM4 8v8M20 8v8',ve:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 100 6 3 3 0 000-6',nao:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M4 20L20 4',salvar:'M6 3h12v18l-6-4-6 4z',play:'M8 5l11 7-11 7z',ok:'M5 12l5 5 9-10',baixo:'M6 9l6 6 6-6'};
const ic=n=>ico(P[n]);
const em=h=>new Date(Date.now()+h*36e5).toTimeString().slice(0,5);
const quando=x=>new Date(x.date+'T'+x.start);
const faltam=x=>{const n=Math.round((new Date(x.date+'T00:00')-new Date().setHours(0,0,0,0))/864e5);return n<1?'Hoje':n===1?'Amanhã':'Faltam '+n+' dias'};
const br=d=>d.split('-').reverse().join('/');
// calendário único: hoje pontilhado e faixa contínua até a próxima apresentação
function cal(m,sel,attr){
  const y=m.getFullYear(),n=m.getMonth(),hoje=new Date().toLocaleDateString('sv'),alvo=proxima()?.date;
  return `<div class="cal">${attr==='a'?'<i id="gota"></i>':''}${[...'DSTQQSS'].map(d=>`<small>${d}</small>`).join('')}${'<span></span>'.repeat(new Date(y,n,1).getDay())}${Array.from({length:new Date(y,n+1,0).getDate()},(_,i)=>{
    const k=`${y}-${d2(n+1)}-${d2(i+1)}`,c=[k===hoje?'hoje':'',alvo&&alvo>hoje&&k>=hoje&&k<=alvo?'faixa':'',k===hoje?'ini':'',k===alvo?'fim':'',s.list.some(x=>x.date===k)?'has':'',k===sel?'sel':''].join(' ');
    return attr==='a'?btn('dia',k,i+1,0,c):`<button class="${c}" data-r="${k}">${i+1}</button>`}).join('')}</div>`;
}
const barra=()=>`<nav>${btn('volta','',I.volta+' Voltar')}${btn('ir','agenda',ic('casa')+' Início')}${btn('ir','ajustes',ic('eng')+' Ajustes',tela==='ajustes')}</nav>`;
let aberto=new Set(['slides']);
const marca=(a,v,icone,t,on)=>btn(a,v,`<i class="chk">${ic('ok')}</i>${icone?ic(icone):''}${t}`,on,'opc');
const grupo=(id,t,resumo,corpo)=>`<section class="sanf ${aberto.has(id)?'abre':''}"><button data-sec="${id}" aria-expanded="${aberto.has(id)}"><span>${t}<small>${resumo}</small></span>${ic('baixo')}</button><div><div>${corpo}</div></div></section>`;
views.preparar=()=>{
  const p=s.p;if(p.mode==='end'&&!p.fixado)p.end=em(2);
  const T=plano().total,d=dist(T),extra=p.warn.filter(n=>![10,5,2].includes(n));
  const slides=p.slides.map((x,i)=>`<div class="slide ${x.off?'off':''}"><div>${thumb(x,i,`data-a="ver" data-v="${i}" role="button" aria-label="Ampliar slide"`)}<span>${nome(x,i)}</span></div><div><label>${ic('crono')}<input class="tm" data-t="${i}" aria-label="Tempo do slide" inputmode="numeric" data-id="s${i}" data-n="${d.auto}" placeholder="${mmss(d.auto)}" value="${x.sec?mmss(x.sec*1000):''}"></label><button data-olho="${i}" aria-label="${x.off?'Mostrar':'Ocultar'} slide">${ic(x.off?'ve':'nao')}</button>${btn('tira',i,I.lixo,0,'','Remover')}</div></div>`).join('');
  return `<h1>Editar apresentação</h1><section class="bloco ess"><h2>Tempo</h2><div class="seg">${btn('tipo','fix',I.dur+' Duração',p.mode==='fix')}${btn('tipo','end',I.fim+' Horário',p.mode==='end')}</div>${p.mode==='fix'?`<div class="passo-min">${btn('minu',-1,'−')}<label><input data-k="min" type="number" inputmode="numeric" value="${p.min}" aria-label="Minutos"> min</label>${btn('minu',1,'+')}</div>`:relogioBtn('end','Terminar às')}<div ${p.mode==='fix'?'hidden':''} class="total" data-id="total" data-n="${T}">${mmss(T)}</div></section>`+
  grupo('slides','Adicionar slides',p.slides.length+' slide(s)',`<label class="upload">${I.enviar} Adicionar PowerPoint<input id="ppt" type="file" accept=".pptx"></label><div class="row"><span>Quantidade</span>${btn('qtd',-1,'−')}<input data-k="n" type="number" class="tm" value="${p.slides.length}" aria-label="Quantidade de slides">${btn('qtd',1,'+')}</div>${d.passa?'<small class="erro">Os tempos passam do total e serão reduzidos.</small>':''}`)+(p.slides.length?grupo('lista','Slides',`<b class="conta" data-conta="${p.slides.length}">${p.slides.length}</b> adicionado(s)`,slides+`<button class="dividir" data-dividir>Dividir o tempo igualmente</button>`):'')+
  grupo('avisos','Notificar',p.warn.length+' aviso(s)',`<small>Quando faltar (marque quantos quiser)</small><div class="opcs">${[10,5,2,...extra].map(n=>marca('avisar',n,'',n+' min',p.warn.includes(n))).join('')}${btn('outro','','+ Outro')}</div><small>Como avisar</small><div class="opcs">${marca('flag','som','som','Som',p.som)}${marca('flag','cor','cor','Cores',p.cor!==false)}${navigator.vibrate&&matchMedia('(pointer:coarse)').matches?marca('flag','vib','vib','Vibrar',p.vib):''}</div>`)+
  grupo('agenda','Agendar',p.date?br(p.date):'Sem data',`${campo('name','Nome','text',p.name,'Reunião anual de vendas')}<div class="row"><span>Data</span>${btn('calendario','',p.date?br(p.date):'Escolher')}</div>${relogioBtn('start','Começa às')}`)+
  `<div class="rodape">${btn('agendar','',ic('salvar')+' Salvar alterações',0,'salvar')}<nav>${btn('ir','agenda',ic('casa')+' Início')}${btn('cancelar','',ic('x')+' Cancelar')}${btn('ir','ajustes',ic('eng'),0,'','Ajustes')}</nav></div>`;
};
const relogioBase=acoes.relogio;acoes.relogio=async k=>{const a=s.p[k];await relogioBase(k);if(k==='end'&&s.p.end!==a)s.p.fixado=true};
acoes.tipo=v=>{s.p.mode=v};
const mais=(h,m)=>{const[a,b]=h.split(':').map(Number),t=(a*60+b+m)%1440;return d2(t/60|0)+':'+d2(t%60)};
// apresentação agendada: vale a duração; começando atrasado, o fim continua o mesmo
acoes.apresentar=v=>{
  if(!s.run){
    const x=structuredClone(s.list.find(i=>i.id===v)),ini=+quando(x),agora=Date.now();
    const atrasada=agora>ini&&agora<ini+x.min*6e4;
    s.p={...x,fixado:true,mode:atrasada?'end':'fix',end:mais(x.start,x.min)};
  }
  tela='palco';
};
acoes.agendar=async()=>{
  const p=s.p;
  if(!p.date){await acoes.calendario();if(!p.date)return}
  if(p.mode==='end'){
    const[a,b]=p.start.split(':').map(Number),[c,d]=p.end.split(':').map(Number),min=c*60+d-a*60-b;
    if(min<=0)return dizer('Confira os horários',`O término (${p.end}) precisa ser depois do início (${p.start}).`);
    p.min=min;
  }else p.end=mais(p.start,p.min);
  s.list=s.list.filter(x=>x.id!==p.id).concat(structuredClone(p));
  dia=p.date;mes=new Date(dia+'T12:00');tela='agenda';aviso('Apresentação salva na agenda.');
};
acoes.cancelar=async()=>{if(await confirmar('Cancelar a edição?','As alterações não salvas serão descartadas.','Descartar')){s.p=novo();tela='agenda'}};
acoes.calendario=async()=>{
  let m=new Date((s.p.date||dia)+'T12:00');
  const c=()=>`<h2>Data</h2><div class="row"><button data-m="-1">‹</button><b>${m.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</b><button data-m="1">›</button></div>${cal(m,s.p.date,'r')}`;
  const r=await dlg(c(),(b,d)=>{if(b?.dataset.m){m=new Date(m.getFullYear(),m.getMonth()+Number(b.dataset.m),1);d.innerHTML=c()}});
  if(r)s.p.date=r;
};
acoes.outro=async()=>{
  if(!await dlg(`<h2>Avisar quando faltar</h2><label class="campo">Minutos<input id="min-aviso" type="number" inputmode="numeric" min="1" placeholder="15"></label>${botoes('Adicionar','')}`))return;
  const n=Math.floor(+$('min-aviso').value);if(n>0&&!s.p.warn.includes(n))s.p.warn.push(n);
};
acoes.ver=async v=>{
  const x=s.p.slides[v];
  if(await dlg(`<h2>${nome(x,+v)}</h2><div class="grande" style="${x.img?`background-image:url(${x.img})`:''}">${x.img?'':'Sem imagem'}</div>${botoes(x.img?'Trocar imagem':'Adicionar imagem','')}`)){
    const f=document.createElement('input');f.type='file';f.accept='image/*';
    f.onchange=async()=>{x.img=await miniatura(f.files[0]);salvar();desenhar()};f.click();
  }
};
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-sec]'),o=e.target.closest('[data-olho]');
  if(g){const c=g.parentElement,v=c.classList.toggle('abre');g.setAttribute('aria-expanded',v);v?aberto.add(g.dataset.sec):aberto.delete(g.dataset.sec)}
  if(o){const x=s.p.slides[o.dataset.olho];x.off=!x.off;o.closest('.slide').classList.toggle('off',x.off);o.innerHTML=ic(x.off?'ve':'nao');o.setAttribute('aria-label',(x.off?'Mostrar':'Ocultar')+' slide');salvar()}
});
document.addEventListener('change',e=>{
  if(e.target.id!=='ppt'||!e.target.files[0])return;
  if(!s.p.name||s.p.name===s.p.auto)s.p.name=s.p.auto=e.target.files[0].name.replace(/\.pptx$/i,'');
});
const passos=[['crono','Defina o tempo','Escolha uma duração ou o horário de término.'],['som','Receba avisos','Marque quando e como quer ser avisado.'],['ve','Arraste o olho','Suba ou desça e solte em Apresentar, Ficar ou Cancelar.'],['salvar','Agende','Salve e apresente com um toque.']];
acoes.tour=()=>{
  let i=0,x0=0;
  document.body.insertAdjacentHTML('beforeend',`<div id="guia" role="dialog" aria-label="Como funciona"><button class="x" data-g="fim" aria-label="Fechar">${ic('x')}</button><div class="trilha">${passos.map(([a,t,f])=>`<article><i>${ic(a)}</i><h2>${t}</h2><p>${f}</p></article>`).join('')}</div><p class="pontos">${passos.map(()=>'<b></b>').join('')}</p><div class="seg"><button data-g="-1">Voltar</button><button class="primary" data-g="1"></button></div></div>`);
  const g=$('guia'),ir=n=>{
    if(n>=passos.length){g.remove();s.tour=true;salvar();return}
    i=Math.max(0,n);g.querySelector('.trilha').style.transform=`translateX(${-i*100}%)`;
    g.querySelectorAll('article').forEach((a,k)=>a.classList.toggle('on',k===i));
    g.querySelectorAll('.pontos b').forEach((a,k)=>a.classList.toggle('on',k===i));
    g.querySelector('[data-g="-1"]').style.visibility=i?'':'hidden';
    g.querySelector('[data-g="1"]').textContent=i===passos.length-1?'Começar':'Próximo';
  };
  g.onclick=e=>{const b=e.target.closest('[data-g]');if(b)ir(b.dataset.g==='fim'?99:i+Number(b.dataset.g))};
  g.ontouchstart=e=>{x0=e.touches[0].clientX;e.stopPropagation()};
  g.ontouchend=e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)ir(Math.min(passos.length-1,i+(d<0?1:-1)))};
  ir(0);
};
// o número do slide no palco é o mesmo do preparo, mesmo com slides ocultos
nome=(x,i)=>{const k=s.p.slides.indexOf(x),n=(k<0?i:k)+1;return esc(n+' · '+(x.t||'Slide '+n))};
const novoBase=novo;novo=()=>({...novoBase(),start:new Date().getHours()<23?d2(new Date().getHours()+1)+':00':'23:59'});
let contado=0;
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-dividir]');if(!b)return;
  const d=dist(plano().total);
  d.sl.forEach((x,i)=>ult['s'+s.p.slides.indexOf(x)]=d.ms[i]);
  s.p.slides.forEach(x=>x.sec=0);salvar();
  const novoTempo=dist(plano().total).auto;
  document.querySelectorAll('input[data-t]').forEach(c=>{c.value='';c.dataset.n=novoTempo;c.classList.remove('brilho');void c.offsetWidth;c.classList.add('brilho')});
  rolar();b.classList.add('feito');b.innerHTML=ic('ok')+' Tempo dividido: '+mmss(novoTempo)+' por slide';
  setTimeout(()=>{b.classList.remove('feito');b.textContent='Dividir o tempo igualmente'},2200);
});
const salva=()=>s.list.some(x=>x.id===s.p.id);
// atalho da agenda nunca reaproveita (nem sobrescreve) uma apresentação salva
const apresentarBase=acoes.apresentar;acoes.apresentar=v=>{if(s.run&&s.p.id!==v)aviso('Encerre a apresentação em andamento primeiro.');apresentarBase(v)};
const agendarBase=acoes.agendar;acoes.agendar=async()=>{
  if(s.p.date&&!salva()&&+quando(s.p)+s.p.min*6e4<Date.now()&&!await confirmar('Data no passado','Este horário já passou. Salvar mesmo assim?','Salvar'))return;
  await agendarBase();
};

// ===== Palco =====
const seta=d=>ico(d>0?'M9 5l7 7-7 7':'M15 5l-7 7 7 7');
views.palco=()=>{
  const r=s.run,n=visiveis().length;
  return `<div id="fundo"></div><header class="topo"><div><b>${esc(s.p.name||'Apresentação')}</b><small id="termina"></small></div>${r?'':btn('ir','agenda',ic('x'),0,'','Voltar à agenda')}</header>
  <div class="relogio"><div id="tempo"></div><b id="aviso"></b></div>
  <div class="ctx"><span id="pos"></span><span id="ritmo"></span></div><div id="seg">${visiveis().map((x,i)=>`<button data-ir="${i}" aria-label="Ir para o slide ${i+1}"></button>`).join('')}</div>
  <div id="trilho"><i id="barra"></i><div id="marca"></div></div><button id="lente" aria-label="Arraste para ver os slides">${ic('cima')}${I.olho}${ic('baixo')}</button>
  <div class="doca">${btn('passo',-1,seta(-1),0,'','Slide anterior')}${!r?btn('comecar','',ic('play')+' Começar',0,'primary'):r.end?'':btn('pausa','',ico(r.at?'M9 5v14M15 5v14':P.play),0,'primary',r.at?'Pausar':'Continuar')}${btn('passo',1,seta(1),0,'','Próximo slide')}</div>
  <div class="sub">${s.run?`<button data-limpa>${ic('limpa')} ${s.limpa!==false?'Mostrar tudo':'Tela limpa'}</button>`:''}${s.run?btn('encerrar','','Encerrar',0,'fimb'):''}</div>`;
};
function atualizar(){
  atualizarLinha();if(tela!=='palco'||!$('seg'))return;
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

// ===== Agenda, assistente e olho de peixe =====
Object.assign(P,{lapis:'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',mais:'M12 5v14M5 12h14',rever:'M4 12a8 8 0 108-8H7M10 1L7 4l3 3',pino:'M9 3h6l-1 7 4 4H6l4-4zM12 14v7',limpa:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',cima:'M6 15l6-6 6 6'});
const agora=()=>{const r=s.run;return r?r.acc+(r.at?Date.now()-r.at:0):0};
// agenda
const pendente=x=>!x.feita&&+quando(x)+x.min*6e4>=Date.now();
const proxima=()=>[...s.list].filter(pendente).sort((a,b)=>quando(a)-quando(b))[0];
const cartaoNovo=x=>{const d=quando(x),img=x.slides.find(i=>i.img)?.img;
  return `<article class="ap ${x.feita?'feita':''}"><div class="ap-topo"><div class="ap-data" ${img?`style="--img:url(${img})"`:''}><b>${d.getDate()}</b><small>${d.toLocaleDateString('pt-BR',{month:'short'}).replace('.','')}</small></div><div class="ap-info"><h3>${esc(x.name||'Sem nome')}</h3><span>${ic('crono')} ${x.start} · ${x.min} min</span><span>${x.slides.length} slide(s) · ${x.feita?'Concluída':faltam(x)}</span></div></div>
  <div class="ap-acoes">${btn('apresentar',x.id,ic(x.feita?'rever':'play')+(x.feita?' Apresentar de novo':' Apresentar'),0,'play')}${btn('abrir',x.id,ic('lapis'),0,'','Editar')}${btn('excluir',x.id,I.lixo,0,'','Excluir')}</div></article>`};
let verFeitas=false;
views.agenda=()=>{
  const x=proxima(),ord=[...s.list].sort((a,b)=>quando(a)-quando(b)),abertas=ord.filter(i=>!i.feita),feitas=ord.filter(i=>i.feita);
  const doDia=abertas.filter(i=>i.date===dia),itens=doDia.length?doDia:abertas;
  return (x?`<section class="hero"><small>Próxima apresentação · <b>${faltam(x)}</b></small><h2>${esc(x.name||'Sem nome')}</h2><span>${br(x.date)} às ${x.start}</span>${btn('apresentar',x.id,ic('play')+' Apresentar',0,'primary')}</section>`:'')+
  `<div class="row">${btn('mes',-1,'‹')}${btn('meses','',mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+' ▾')}${btn('mes',1,'›')}</div>${cal(mes,dia,'a')}${itens.map(cartaoNovo).join('')||'<p class="mute">Nada marcado. Toque em + para criar.</p>'}`+
  (feitas.length?`<button class="row" data-feitas aria-expanded="${verFeitas}"><span>Concluídas (${feitas.length})</span>${ic('baixo')}</button><div class="feitas" ${verFeitas?'':'hidden'}>${feitas.map(cartaoNovo).join('')}</div>`:'')+
  `<nav class="menu">${btn('ir','agenda',ic('casa')+'<small>Início</small>',1)}${btn('nova','',ic('mais'),0,'fab','Nova apresentação')}${btn('ir','ajustes',ic('eng')+'<small>Ajustes</small>')}</nav>`;
};
const encerrarBase=acoes.encerrar;acoes.encerrar=async()=>{const id=s.p.id;await encerrarBase();const x=s.list.find(i=>i.id===id);if(!s.run&&x){x.feita=Date.now();aviso('Apresentação concluída.')}};
const agendarV=acoes.agendar;acoes.agendar=async()=>{delete s.p.feita;await agendarV()};
acoes.minu=v=>{s.p.min=Math.max(1,s.p.min+Number(v))};
// assistente: uma pergunta por tela
function assistente(){
  const p=novo();let n=0;
  document.body.insertAdjacentHTML('beforeend','<div id="guia" class="assist"></div>');const g=$('guia');
  const op=(w,icone,t,d)=>`<button class="escolha" data-w="${w}">${ic(icone)}<span>${t}<small>${d||''}</small></span></button>`;
  const passos=[
    ()=>['Como será o tempo?',op('fix','crono','Duração fixa','Ex.: 20 minutos')+op('end','play','Até um horário','Ex.: terminar às 11:00')],
    ()=>p.mode==='fix'?['Quantos minutos?',`<div class="fichas">${[5,10,15,20,30,45].map(m=>`<button data-w="m${m}">${m}</button>`).join('')}</div><label class="campo">Outro valor<input id="w-min" type="number" inputmode="numeric" placeholder="25"></label><button data-w="mok">Continuar</button>`]:['Terminar que horas?',op('hora','crono',p.end,'Toque para mudar')+'<button class="primary" data-w="ok">Continuar</button>'],
    ()=>['E os slides?',op('ppt','salvar','Enviar PowerPoint','.pptx')+`<div class="fichas">${[5,8,10,12,15,20].map(m=>`<button data-w="s${m}">${m}</button>`).join('')}</div>`+op('s1','x','Sem slides','Só o cronômetro')],
    ()=>['Quando apresentar?',op('agora','play','Agora','Ir para o palco')+op('depois','salvar','Agendar','Escolher data e hora')]];
  const pintar=()=>{const[t,c]=passos[n]();g.innerHTML=`<button class="x" data-w="fechar" aria-label="Fechar">${ic('x')}</button><p class="pontos">${passos.map((_,i)=>`<b class="${i===n?'on':''}"></b>`).join('')}</p><section><h2>${t}</h2>${c}</section>${n?'<button data-w="volta">Voltar</button>':''}`};
  const vai=()=>{n++;pintar()};
  g.onclick=async e=>{
    const w=e.target.closest('[data-w]')?.dataset.w;if(!w)return;
    if(w==='fechar')return g.remove();
    if(w==='volta'){n--;return pintar()}
    if(w==='fix'||w==='end'){p.mode=w;p.fixado=w==='end';if(w==='end')p.end=em(2);return vai()}
    if(w==='hora'){s.p=p;await acoes.relogio('end');return pintar()}
    if(w==='ok')return vai();
    if(w==='ppt'){const f=document.createElement('input');f.type='file';f.accept='.pptx';f.onchange=async()=>{try{const t=await lerPptx(f.files[0]);if(!t.length)throw 0;p.slides=t.map(x=>({...x,sec:0}));p.name=f.files[0].name.replace(/\.pptx$/i,'');vai()}catch(_){aviso('Não consegui ler o arquivo.')}};return f.click()}
    if(w==='mok'){const m=+$('w-min').value;if(!(m>0))return aviso('Digite os minutos.');p.min=m;return vai()}
    if(w[0]==='m'){p.min=+w.slice(1);return vai()}
    if(w[0]==='s'){p.slides=Array.from({length:+w.slice(1)},()=>({t:'',sec:0}));return vai()}
    g.remove();s.p=p;
    if(w==='agora')tela='palco';else{p.date=dia<new Date().toLocaleDateString('sv')?'':dia;await acoes.calendario();await acoes.relogio('start');await acoes.agendar()}
    salvar();desenhar();
  };
  pintar();
}
acoes.nova=()=>{if(s.run){tela='palco';return}assistente()};
// palco
const irSlide=(i,fica)=>{
  const r=s.run;if(!r)return aviso('Comece a apresentação para navegar.');
  const d=dist(r.total),de=s.atual||0;i=Math.max(0,Math.min(d.sl.length-1,i));
  delete r.man;if(fica){r.man=i;r.desde=agora()}else r.salto=agora()-d.ms.slice(0,i).reduce((a,b)=>a+b,0)-1;
  salvar();atualizar();const x=Math.sign(i-de)*140;
  if(x)document.querySelector('#trilho .now')?.animate([{transform:`translateX(${x}px) scale(.8)`,opacity:0},{transform:`translateX(${-x*.12}px) scale(1.05)`,opacity:1,offset:.65},{transform:'none'}],{duration:480,easing:'ease-out'});
};
document.addEventListener('click',e=>{
  const l=e.target.closest('[data-limpa]'),f=e.target.closest('[data-feitas]'),d=e.target.closest('#trilho .s.done');
  if(l){s.limpa=s.limpa===false;salvar();desenhar()}
  if(f){verFeitas=!verFeitas;f.setAttribute('aria-expanded',verFeitas);f.nextElementSibling.hidden=!verFeitas}
  if(d){const i=+d.dataset.i;dlg(`<button class="rever" data-r="1">${ic('rever')}<b>Apresentar novamente</b></button>`).then(r=>r&&irSlide(i))}
});
// olho de peixe: curso curto, com encaixe slide a slide
document.addEventListener('pointerdown',ev=>{
  const o=ev.target.closest('#lente');if(!o)return;
  const sl=visiveis(),ini=s.atual||0,y0=ev.clientY,x0=ev.clientX;let sel=ini,acao='';
  document.body.insertAdjacentHTML('beforeend',`<div id="peixe"><div class="zonas"><div data-z="ir">${ic('play')}<b>Apresentar daqui</b></div><div data-z="fica">${ic('pino')}<b>Ficar neste slide</b></div></div><div class="roda"><div>${sl.map((x,i)=>`<article>${thumb(x,i)}<b>${nome(x,i)}</b></article>`).join('')}</div></div><div data-z="nao">${ic('x')}<b>Cancelar</b></div></div>`);
  const l=$('peixe'),fita=l.querySelector('.roda>div'),itens=[...fita.children],alt=l.querySelector('.roda').clientHeight;
  const pintar=()=>{itens.forEach((el,i)=>el.className=i===sel?'foco':'');fita.style.transform=`translateY(${alt/2-sel*52-75}px)`};
  const mover=e=>{
    const z=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.dataset?.z)?.dataset.z||'';
    if(!z&&e.clientX>x0-40){const n=Math.max(0,Math.min(sl.length-1,ini+Math.round((e.clientY-y0)/30)));if(n!==sel){sel=n;if(s.p.vib)navigator.vibrate?.(8);pintar()}}
    acao=z;l.querySelectorAll('[data-z]').forEach(x=>x.classList.toggle('sobre',x.dataset.z===z));
  };
  pintar();o.setPointerCapture(ev.pointerId);o.onpointermove=mover;
  o.onpointerup=o.onpointercancel=e=>{o.onpointermove=o.onpointerup=o.onpointercancel=null;l.remove();if(e.type==='pointerup'&&(acao==='ir'||acao==='fica'))irSlide(sel,acao==='fica')};
});
// retorno visual em todo botão
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button,.upload');if(!b||b.id==='lente')return;
  const r=b.getBoundingClientRect(),o=document.createElement('i');o.className='onda';o.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;--t:${Math.max(r.width,90)}px`;
  (b.closest('dialog')||document.body).appendChild(o);setTimeout(()=>o.remove(),500);
  b.animate([{filter:'brightness(1.6)',transform:'scale(.93)'},{filter:'none',transform:'none'}],{duration:260});
});

// ===== Desenho da tela =====
function contar(){
  const el=document.querySelector('[data-conta]');if(!el)return;
  const ate=+el.dataset.conta,de=contado,t0=performance.now();contado=ate;if(de===ate)return;
  const passo=t=>{const q=Math.min(1,(t-t0)/800);el.textContent=Math.max(1,Math.round(de+(ate-de)*(1-(1-q)**2)));if(q<1&&el.isConnected)requestAnimationFrame(passo)};requestAnimationFrame(passo);
}
function desenhar(){
  if(history.state?.t!==tela)history.pushState({t:tela},'');
  document.body.classList.toggle('limpa',tela==='palco'&&!!s.run&&s.limpa!==false);
  pintarTela();
  setTimeout(rolar,document.startViewTransition?120:0);
  setTimeout(()=>document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor,200);
  setTimeout(contar,30);
}
desenhar();if(!s.tour&&!s.run)acoes.tour();
