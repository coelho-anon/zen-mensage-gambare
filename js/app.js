const $=id=>document.getElementById(id),KEY='tempo-v9';
const novo=()=>({id:String(Date.now()),name:'Minha apresentação',mode:'fix',min:40,end:'08:00',date:'',start:'09:30',warn:[5],slides:Array.from({length:10},()=>({t:'',sec:240}))});
const s={p:novo(),list:[],run:null,skin:'min',theme:'dark'};
try{Object.assign(s,JSON.parse(localStorage.getItem(KEY)))}catch(_){}
let tela=s.run?'palco':'agenda',mes=new Date(),dia='';
const salvar=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const mmss=ms=>{const t=Math.ceil(Math.max(0,ms)/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const hora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const iso=d=>new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const btn=(a,v,t,on,cls='')=>`<button class="${cls}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
const campo=(k,label,type,v)=>`<label class="row">${label}<input data-k="${k}" type="${type}" value="${esc(v)}"></label>`;
const voltar=t=>`<div style="display:flex;gap:16px;align-items:center">${btn('ir','agenda','‹')}<h1>${t}</h1></div>`;
const nome=(x,i)=>esc((i+1)+' · '+(x.t||'Slide '+(i+1)));
const nav=()=>`<nav>${btn('modo','fix','Tempo fixo')}${btn('modo','end','Até o horário')}${btn('ir','ajustes','•••')}</nav>`;
function plano(){
  const p=s.p;
  if(p.mode==='fix')return{total:p.min*60000};
  const d=new Date(),[h,m]=p.end.split(':');
  d.setHours(h,m,0,0);if(d<=Date.now())d.setDate(d.getDate()+1);
  return{total:d-Date.now(),end:+d};
}
const views={
  agenda(){
    const y=mes.getFullYear(),m=mes.getMonth(),itens=[...s.list].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
    const prox=itens.find(x=>new Date(x.date+'T'+x.start)>Date.now()-x.min*60000);
    const card=x=>`<button class="card" data-a="abrir" data-v="${x.id}"><span><b>${esc(x.name)}</b><br><small>${x.date.split('-').reverse().join('/')} · ${x.start} · ${x.min} min</small></span>›</button>`;
    let cal=[...'DSTQQSS'].map(d=>`<small>${d}</small>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay());
    for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=iso(new Date(y,m,d));cal+=btn('dia',k,d,0,(itens.some(x=>x.date===k)?'has ':'')+(k===dia?'sel':''))}
    return `<h1>Agenda</h1><small>Próxima apresentação</small>${prox?card(prox):'<p class="mute">Nenhuma marcada.</p>'}
    <div class="row">${btn('mes',-1,'‹')}<b>${mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</b>${btn('mes',1,'›')}</div><div class="cal">${cal}</div>
    ${itens.filter(x=>x.date===dia).map(x=>card(x)+btn('excluir',x.id,'Excluir '+esc(x.name))).join('')}${btn('nova','','+ Nova apresentação',0,'primary')}${nav()}`;
  },
  preparar(){
    const p=s.p,soma=p.slides.reduce((a,x)=>a+x.sec,0);
    return voltar('Preparar')+campo('name','Nome','text',p.name)+
    `<div class="seg">${btn('tipo','fix','Tempo fixo',p.mode==='fix')}${btn('tipo','end','Até o horário',p.mode==='end')}</div>`+
    (p.mode==='fix'?campo('min','Duração (min)','number',p.min):campo('end','Terminar às','time',p.end))+
    `<label class="row">Enviar PPT (.pptx)<input id="ppt" type="file" accept=".pptx"></label>`+campo('n','Quantidade de slides','number',p.slides.length)+
    `<small>Tempo em cada slide · soma ${mmss(soma*1000)}. No palco, é ajustado ao tempo total.</small>`+
    p.slides.map((x,i)=>`<div class="row"><span>${nome(x,i)}</span>${btn('sec',i+':-30','−')}<b>${mmss(x.sec*1000)}</b>${btn('sec',i+':30','+')}</div>`).join('')+
    btn('dividir','','Dividir igualmente')+`<small>Avisar quando faltar</small><div class="seg">${[10,5,2,1].map(n=>btn('avisar',n,n+' min',p.warn.includes(n))).join('')}</div>`+
    campo('date','Data (para a agenda)','date',p.date)+campo('start','Começa às','time',p.start)+btn('agendar','','Salvar na agenda')+btn('ir','palco','Ir para o palco',0,'primary');
  },
  palco(){
    return `<small>${esc(s.p.name)}</small><div id="tempo"></div><div class="mute" id="termina"></div><div class="row"><b id="aviso"></b></div><div id="trilho"></div>`+
    (s.run?`<nav>${btn('pausa','',s.run.at?'Pausar':'Continuar')}${btn('fim','','Encerrar')}</nav>`:btn('comecar','','Começar',0,'primary')+btn('ir','preparar','Voltar'));
  },
  ajustes(){
    return voltar('Ajustes')+'<small>Tema</small>'+[['min','Minimalista'],['abs','Abstrato'],['duo','Duolingo']].map(([v,t])=>btn('skin',v,t,s.skin===v)).join('')+
    `<small>Aparência</small><div class="seg">${btn('theme','light','Claro',s.theme==='light')}${btn('theme','dark','Escuro',s.theme==='dark')}</div>${btn('cheia','','Tela cheia')}<small>O app não emite som e pede para a tela ficar ligada.</small>`;
  }
};
function desenhar(){
  const h=document.documentElement;h.dataset.skin=s.skin;h.dataset.theme=s.theme;
  const y=$('tela').scrollTop,mesma=$('tela').dataset.t===tela;
  $('tela').className='';$('tela').dataset.t=tela;$('tela').innerHTML=views[tela]();
  $('tela').scrollTop=mesma?y:0;
  atualizar();
}
function atualizar(){
  if(tela!=='palco')return;
  const r=s.run,pl=r||plano(),T=pl.total,e=r?r.acc+(r.at?Date.now()-r.at:0):0,falta=T-e;
  const sl=s.p.slides,soma=sl.reduce((a,x)=>a+x.sec,0);
  let i=0,antes=0;while(i<sl.length-1&&e>=antes+T*sl[i].sec/soma)antes+=T*sl[i++].sec/soma;
  const dur=T*sl[i].sec/soma,maior=Math.max(0,...s.p.warn)*60000;
  const fim=r&&(falta<=60000),alerta=r&&!fim&&falta<=maior;
  $('tela').className=fim?'fim':alerta?'alerta':'';
  $('tempo').textContent=falta<0?'+'+mmss(-falta):mmss(falta);
  $('termina').textContent='Termina às '+hora(r&&r.at?Date.now()+falta:r?Date.now()+Math.max(0,falta):pl.end||Date.now()+T);
  const passado=s.p.warn.filter(n=>falta<=n*60000).sort((a,b)=>a-b)[0];
  $('aviso').textContent=!r?'Pronto':!r.at?'Pausado':falta<=0?'Tempo esgotado':passado?'Faltam menos de '+passado+' min':'Siga com calma';
  const ini=Math.max(0,Math.min(i-6,sl.length-10));
  $('trilho').innerHTML=sl.slice(ini,ini+10).map((x,k)=>{
    const n=ini+k,agora=n===i;
    const info=agora?mmss(dur-(e-antes)):n<i?'✓':mmss(T*x.sec/soma);
    const p=agora?100-Math.min(100,(e-antes)/dur*100):0;
    return `<div class="s${agora?' now':n<i?' done':''}" style="--p:${p}%"><b>${nome(x,n)}</b><span>${info}</span></div>`;
  }).join('')+(sl.length>ini+10?`<div class="s">+${sl.length-ini-10}…</div>`:'');
}
const igualar=()=>{const sec=Math.max(30,Math.round(plano().total/1000/s.p.slides.length));s.p.slides.forEach(x=>x.sec=sec)};
function ajustar(n){
  n=Math.max(1,Math.min(100,Math.floor(n)||1));
  s.p.slides=Array.from({length:n},(_,i)=>s.p.slides[i]||{t:'',sec:60});igualar();
}
const acoes={
  ir:v=>{if(v==='agenda'&&s.run)v='palco';tela=v},
  modo:v=>{if(s.run){tela='palco';return}s.p.mode=v;tela='preparar'},
  tipo:v=>{s.p.mode=v},
  nova:()=>{if(s.run){tela='palco';return}s.p=novo();s.p.date=dia;tela='preparar'},
  abrir:v=>{if(!s.run){s.p=structuredClone(s.list.find(x=>x.id===v));tela='preparar'}},
  excluir:v=>{if(confirm('Excluir esta apresentação?'))s.list=s.list.filter(x=>x.id!==v)},
  agendar:()=>{if(!s.p.date)return alert('Escolha a data.');s.list=s.list.filter(x=>x.id!==s.p.id).concat(structuredClone(s.p));dia=s.p.date;tela='agenda'},
  dia:v=>{dia=v},mes:v=>{mes=new Date(mes.getFullYear(),mes.getMonth()+Number(v),1)},
  sec:v=>{const[i,d]=v.split(':').map(Number);s.p.slides[i].sec=Math.max(30,s.p.slides[i].sec+d)},
  dividir:igualar,
  avisar:v=>{const n=+v;s.p.warn=s.p.warn.includes(n)?s.p.warn.filter(x=>x!==n):[...s.p.warn,n]},
  comecar:()=>{s.run={...plano(),acc:0,at:Date.now()}},
  pausa:()=>{const r=s.run;if(r.at){r.acc+=Date.now()-r.at;r.at=null}else r.at=Date.now()},
  fim:()=>{if(!confirm('Encerrar a apresentação?'))return;s.run=null;tela='agenda'},
  skin:v=>{s.skin=v},theme:v=>{s.theme=v},
  cheia:()=>document.documentElement.requestFullscreen?.()
};
async function ligada(){try{if(!document.hidden)await navigator.wakeLock.request('screen')}catch(_){}}
document.addEventListener('click',ev=>{
  ligada();
  const b=ev.target.closest('[data-a]');if(!b)return;
  acoes[b.dataset.a](b.dataset.v);salvar();desenhar();
});
document.addEventListener('change',async ev=>{
  const el=ev.target,k=el.dataset.k;
  if(el.id==='ppt'){
    try{const t=await lerPptx(el.files[0]);if(!t.length)throw 0;s.p.slides=t.map(x=>({t:x,sec:60}));igualar()}
    catch(_){alert('Não consegui ler o arquivo. Informe a quantidade de slides.')}
  }else if(k==='n')ajustar(el.value);
  else if(k==='min'){s.p.min=Math.max(1,+el.value||40);igualar()}
  else if(k)s.p[k]=el.value||s.p[k];
  salvar();desenhar();
});
document.addEventListener('visibilitychange',ligada);
desenhar();ligada();setInterval(atualizar,500);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
