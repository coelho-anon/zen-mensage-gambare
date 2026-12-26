const $=id=>document.getElementById(id),KEY='tempo-v9';
const novo=()=>({id:String(Date.now()),name:'',mode:'fix',min:20,end:'10:00',date:'',start:'09:30',warn:[5],slides:[]});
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
const btn=(a,v,t,on,cls='',label='')=>`<button class="${cls}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}" ${label?`aria-label="${label}"`:''}>${t}</button>`;
const campo=(k,label,type,v,ph='')=>`<label class="campo">${label}<input data-k="${k}" type="${type}" value="${esc(v)}" placeholder="${ph}"></label>`;
const relogioBtn=(k,label)=>`<div class="row"><span>${label}</span>${btn('relogio',k,s.p[k])}</div>`;
const voltar=t=>`<div style="display:flex;gap:12px;align-items:center">${btn('ir','agenda',I.volta,0,'','Voltar')}<h1>${t}</h1></div>`;
const nome=(x,i)=>esc((i+1)+' · '+(x.t||'Slide '+(i+1)));
const thumb=(x,i,attr='')=>`<span class="thumb" ${attr} style="${x.img?`background-image:url(${x.img})`:''}">${x.img?'':i+1}</span>`;
const nav=()=>`<nav>${btn('modo','fix',I.dur+' Duração')}${btn('modo','end',I.fim+' Término')}${btn('ir','ajustes','•••',0,'','Ajustes')}</nav>`;
const instalada=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
const baixar=t=>instalada()?'':btn('instalar','',I.baixar+t,0,'','Instalar o app');
function aviso(t){const e=$('toast');e.textContent=t;e.className='ver';clearTimeout(e.t);e.t=setTimeout(()=>e.className='',3500)}
function dlg(html,ligar){
  const d=$('dlg');d.innerHTML=html;d.showModal();
  return new Promise(ok=>{
    d.onclick=e=>{const b=e.target.closest('[data-r]');if(b){d.close();ok(b.dataset.r)}else ligar?.(e.target.closest('button'),d)};
    d.oncancel=()=>ok('');
  });
}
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
async function tour(){
  const passos=[['Só um cronômetro?','Toque em Duração ou Término, escolha o tempo e vá para o palco. Slides são opcionais.'],['Slides','Envie o .pptx ou informe a quantidade. Toque na miniatura para trocar a imagem, no olho para ocultar e na lixeira para remover.'],['No palco','O ponto no trilho mostra onde você deveria estar. A cor muda quando o tempo está acabando. Não há som.'],['Agenda e lixeira','Guarde apresentações por data. Itens excluídos ficam 15 dias na lixeira.']];
  for(let i=0;i<passos.length;i++){
    const r=await dlg(`<small>${i+1} de ${passos.length}</small><h2>${passos[i][0]}</h2><p>${passos[i][1]}</p>${botoes(i===passos.length-1?'Concluir':'Próximo','Pular')}`);
    if(!r)break;
  }
  s.tour=true;salvar();
}
function plano(){
  const p=s.p;
  if(p.mode==='fix')return{total:p.min*60000};
  const d=new Date(),[h,m]=p.end.split(':');d.setHours(h,m,0,0);if(d<=Date.now())d.setDate(d.getDate()+1);
  return{total:d-Date.now(),end:+d};
}
const views={
  agenda(){
    const y=mes.getFullYear(),m=mes.getMonth(),itens=[...s.list].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
    const prox=itens.find(x=>new Date(x.date+'T'+x.start)>Date.now()-x.min*60000);
    const card=(x,del)=>`<div class="card"><button data-a="abrir" data-v="${x.id}" style="flex:1;text-align:left;padding:8px 12px">${esc(x.name||'Sem nome')}<br><small>${x.date.split('-').reverse().join('/')} · ${x.start}</small></button>${del?btn('excluir',x.id,I.lixo,0,'','Mover para a lixeira'):''}</div>`;
    let cal=[...'DSTQQSS'].map(d=>`<small>${d}</small>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay());
    for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=`${y}-${d2(m+1)}-${d2(d)}`;cal+=btn('dia',k,d,0,(itens.some(x=>x.date===k)?'has ':'')+(k===dia?'sel':''))}
    return `<div style="display:flex;justify-content:space-between;align-items:center"><h1>Agenda</h1>${baixar('')}</div><small>Próxima apresentação</small>${prox?card(prox):'<p class="mute">Nenhuma marcada.</p>'}
    <div class="row">${btn('mes',-1,'‹')}${btn('meses','',mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+' ▾')}${btn('mes',1,'›')}</div><div class="cal"><i id="gota"></i>${cal}</div>
    ${itens.filter(x=>x.date===dia).map(x=>card(x,1)).join('')}${btn('nova','','+ Nova apresentação',0,'primary')}${nav()}`;
  },
  preparar(){
    const p=s.p;
    return voltar('Preparar')+`<h2>Essencial</h2><small>Basta isto para um cronômetro.</small>
    <div class="seg">${btn('tipo','fix',I.dur+' Duração',p.mode==='fix')}${btn('tipo','end',I.fim+' Término',p.mode==='end')}</div>`+
    (p.mode==='fix'?campo('min','Minutos','number',p.min,'20'):relogioBtn('end','Terminar às'))+btn('ir','palco','Ir para o palco',0,'primary')+
    `<h2>Opcional</h2>`+campo('name','Nome da apresentação','text',p.name,'Reunião anual de vendas')+
    `<label class="upload">${I.enviar} Adicionar PowerPoint<input id="ppt" type="file" accept=".pptx"></label>
    <div class="row"><span>Slides</span>${btn('qtd',-1,'−')}<input data-k="n" type="number" style="width:72px" value="${p.slides.length||''}" placeholder="12" aria-label="Quantidade de slides">${btn('qtd',1,'+')}</div>`+
    p.slides.map((x,i)=>`<div class="row ${x.off?'off':''}" style="flex-wrap:wrap">${thumb(x,i,`data-a="foto" data-v="${i}" role="button"`)}<span>${nome(x,i)}</span>${btn('olho',i,I.olho,x.off,'','Ocultar')}${btn('tira',i,I.lixo,0,'','Remover')}<div style="margin-left:auto">${btn('sec',i+':-30','−')} <b>${mmss(x.sec*1000)}</b> ${btn('sec',i+':30','+')}</div></div>`).join('')+
    (p.slides.length?btn('dividir','','Dividir o tempo igualmente'):'')+`<input id="img" type="file" accept="image/*"><small>Avisar quando faltar</small><div class="seg">${[10,5,2,1].map(n=>btn('avisar',n,n+' min',p.warn.includes(n))).join('')}</div>`+
    campo('date','Data','date',p.date)+relogioBtn('start','Começa às')+btn('agendar','','Salvar na agenda');
  },
  palco(){
    return `<small>${esc(s.p.name)}</small><div id="tempo"></div><div class="mute" id="termina"></div><b id="aviso"></b><div id="trilho"></div>`+
    (s.run?`<nav>${btn('pausa','',s.run.at?'Pausar':'Continuar')}${btn('encerrar','','Encerrar')}</nav>`:btn('comecar','','Começar',0,'primary')+btn('ir','preparar','Voltar'));
  },
  ajustes(){
    return voltar('Ajustes')+'<small>Tema</small>'+[['min','Minimalista'],['abs','Abstrato'],['duo','Duolingo']].map(([v,t])=>btn('skin',v,t,s.skin===v)).join('')+
    `<div class="seg">${btn('theme','light','Claro',s.theme==='light')}${btn('theme','dark','Escuro',s.theme==='dark')}</div>${btn('tour','','Ver o tour')}${btn('ir','lixeira',I.lixo+' Lixeira ('+s.lixo.length+')')}${baixar(' Instalar o app')}${btn('cheia','','Tela cheia')}`;
  },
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
function desenhar(){
  const h=document.documentElement,el=$('tela'),mesma=el.dataset.t===tela,y=el.scrollTop,a=document.querySelector('.cal .sel'),de=mesma&&a?{x:a.offsetLeft,y:a.offsetTop}:null;
  const pintar=()=>{h.dataset.skin=s.skin;h.dataset.theme=s.theme;el.className='';el.dataset.t=tela;el.innerHTML=views[tela]();el.scrollTop=mesma?y:0;atualizar();gota(de)};
  !mesma&&document.startViewTransition?document.startViewTransition(pintar):pintar();
}
function atualizar(){
  if(tela!=='palco'||!$('trilho'))return;
  const r=s.run,pl=r||plano(),T=pl.total,e=r?r.acc+(r.at?Date.now()-r.at:0):0,falta=T-e;
  const sl=s.p.slides.filter(x=>!x.off),soma=sl.reduce((a,x)=>a+x.sec,0);
  const passado=s.p.warn.filter(n=>falta<=n*60000).sort((a,b)=>a-b)[0];
  $('tela').className=!r?'':falta<=60000?'fim':passado?'alerta':'';
  $('tempo').textContent=falta<0?'+'+mmss(-falta):mmss(falta);
  $('termina').textContent='Termina às '+hora(r?(r.at?Date.now()+falta:Date.now()+Math.max(0,falta)):pl.end||Date.now()+T);
  $('aviso').textContent=!r?'Pronto':!r.at?'Pausado':falta<=0?'Tempo esgotado':passado?'Faltam menos de '+passado+' min':'Siga com calma';
  if(!$('barra'))$('trilho').innerHTML='<i id="barra"></i>';
  $('barra').style.height=Math.min(100,e/T*100)+'%';
  if(!sl.length)return;
  let i=0,antes=0;while(i<sl.length-1&&e>=antes+T*sl[i].sec/soma)antes+=T*sl[i++].sec/soma;
  const ini=Math.max(0,Math.min(i-4,sl.length-7)),chave=i+':'+ini;
  if($('trilho').dataset.k!==chave){
    $('trilho').dataset.k=chave;
    $('trilho').querySelectorAll('.s').forEach(x=>x.remove());
    $('trilho').insertAdjacentHTML('beforeend',sl.slice(ini,ini+7).map((x,k)=>{const n=ini+k;return `<div class="s${n===i?' now':n<i?' done':''}">${thumb(x,n)}<b>${nome(x,n)}</b><span ${n===i?'id="resta"':''}>${n<i?'✓':mmss(T*x.sec/soma)}</span></div>`}).join('')+(sl.length>ini+7?`<div class="s">+${sl.length-ini-7}…</div>`:''));
  }
  $('resta').textContent=mmss(T*sl[i].sec/soma-(e-antes));
}
const igualar=()=>{const n=s.p.slides.length;if(n){const sec=Math.max(30,Math.round(plano().total/1000/n));s.p.slides.forEach(x=>x.sec=sec)}};
function ajustar(n){
  n=Math.max(0,Math.min(100,Math.floor(n)||0));
  s.p.slides=Array.from({length:n},(_,i)=>s.p.slides[i]||{t:'',sec:60});igualar();
}
let foto=0;
const acoes={
  ir:v=>{tela=v==='agenda'&&s.run?'palco':v},
  modo:v=>{if(s.run){tela='palco';return}s.p.mode=v;tela='preparar'},
  tipo:v=>{s.p.mode=v;igualar()},
  nova:()=>{if(s.run){tela='palco';return}s.p=novo();s.p.date=dia;tela='preparar'},
  abrir:v=>{if(!s.run){s.p=structuredClone(s.list.find(x=>x.id===v));tela='preparar'}},
  excluir:async v=>{const x=s.list.find(i=>i.id===v);if(await confirmar('Mover para a lixeira?','Será apagada em 15 dias.','Mover')){s.list=s.list.filter(i=>i!==x);s.lixo.push({...x,del:Date.now()});aviso('Item movido para a lixeira.')}},
  restaurar:v=>{const x=s.lixo.find(i=>i.id===v);s.lixo=s.lixo.filter(i=>i!==x);delete x.del;s.list.push(x);aviso('Item restaurado.')},
  agendar:async()=>{if(!s.p.date)return dizer('Falta a data','Escolha o dia para salvar na agenda.');s.list=s.list.filter(x=>x.id!==s.p.id).concat(structuredClone(s.p));dia=s.p.date;mes=new Date(dia+'T12:00');tela='agenda'},
  dia:v=>{dia=v},mes:v=>{mes=new Date(mes.getFullYear(),mes.getMonth()+Number(v),1)},meses,relogio,tour,
  qtd:v=>ajustar(s.p.slides.length+Number(v)),
  olho:v=>{const x=s.p.slides[v];x.off=!x.off},
  tira:async v=>{if(await confirmar('Remover slide?','Ele sai desta apresentação.','Remover'))s.p.slides.splice(v,1)},
  foto:v=>{foto=+v;$('img').click()},
  sec:v=>{const[i,d]=v.split(':').map(Number);s.p.slides[i].sec=Math.max(30,s.p.slides[i].sec+d)},
  dividir:igualar,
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
    try{const t=await lerPptx(el.files[0]);if(!t.length)throw 0;s.p.slides=t.map(x=>({...x,sec:60}));igualar();aviso(t.length+' slides adicionados.')}
    catch(_){await dizer('Não consegui ler o arquivo','Use um .pptx ou informe a quantidade de slides.')}
  }else if(el.id==='img'){if(el.files[0])s.p.slides[foto].img=await miniatura(el.files[0])}
  else if(k==='n')ajustar(el.value);
  else if(k==='min'){s.p.min=Math.max(1,+el.value||20);igualar()}
  else if(k)s.p[k]=el.value;
  salvar();
  if(k!=='name')setTimeout(desenhar,200);
});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();convite=e});
document.addEventListener('visibilitychange',ligada);
desenhar();ligada();setInterval(atualizar,500);
if(!s.tour&&!s.run)tour();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
