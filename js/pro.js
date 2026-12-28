const P={casa:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',x:'M6 6l12 12M18 6L6 18',eng:'M10.3 3h3.4l.5 2.4 1.7.7 2-1.3 2.4 2.4-1.3 2 .7 1.7 2.3.5v3.4l-2.4.5-.7 1.7 1.3 2-2.4 2.4-2-1.3-1.7.7-.5 2.3h-3.4l-.5-2.4-1.7-.7-2 1.3-2.4-2.4 1.3-2-.7-1.7-2.3-.5v-3.4l2.4-.5.7-1.7-1.3-2 2.4-2.4 2 1.3 1.7-.7zM12 9a3 3 0 100 6 3 3 0 000-6',crono:'M12 8v5l3 2M9 2h6M12 5a8 8 0 100 16 8 8 0 000-16',som:'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M19 6a8 8 0 010 12',cor:'M12 3s7 7 7 11a7 7 0 01-14 0c0-4 7-11 7-11z',vib:'M9 4h6v16H9zM4 8v8M20 8v8',ve:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 100 6 3 3 0 000-6',nao:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M4 20L20 4',salvar:'M6 3h12v18l-6-4-6 4z',play:'M8 5l11 7-11 7z',ok:'M5 12l5 5 9-10',baixo:'M6 9l6 6 6-6'};
const ic=n=>ico(P[n]);
const em=h=>new Date(Date.now()+h*36e5).toTimeString().slice(0,5);
const quando=x=>new Date(x.date+'T'+x.start);
const proxima=()=>[...s.list].filter(x=>quando(x)>=Date.now()).sort((a,b)=>quando(a)-quando(b))[0];
const faltam=x=>{const n=Math.round((new Date(x.date+'T00:00')-new Date().setHours(0,0,0,0))/864e5);return n<1?'Hoje':n===1?'Amanhã':'Faltam '+n+' dias'};
const br=d=>d.split('-').reverse().join('/');
// calendário único: hoje pontilhado e faixa contínua até a próxima apresentação
function cal(m,sel,attr){
  const y=m.getFullYear(),n=m.getMonth(),hoje=new Date().toLocaleDateString('sv'),alvo=proxima()?.date;
  return `<div class="cal">${attr==='a'?'<i id="gota"></i>':''}${[...'DSTQQSS'].map(d=>`<small>${d}</small>`).join('')}${'<span></span>'.repeat(new Date(y,n,1).getDay())}${Array.from({length:new Date(y,n+1,0).getDate()},(_,i)=>{
    const k=`${y}-${d2(n+1)}-${d2(i+1)}`,c=[k===hoje?'hoje':'',alvo&&alvo>hoje&&k>=hoje&&k<=alvo?'faixa':'',k===hoje?'ini':'',k===alvo?'fim':'',s.list.some(x=>x.date===k)?'has':'',k===sel?'sel':''].join(' ');
    return attr==='a'?btn('dia',k,i+1,0,c):`<button class="${c}" data-r="${k}">${i+1}</button>`}).join('')}</div>`;
}
const cartao=(x,del)=>`<div class="card"><button data-a="abrir" data-v="${x.id}" class="info">${esc(x.name||'Sem nome')}<small>${br(x.date).slice(0,5)} · ${x.start}</small></button>${btn('apresentar',x.id,ic('play')+' Apresentar',0,'play')}${del?btn('excluir',x.id,I.lixo,0,'','Mover para a lixeira'):''}</div>`;
views.agenda=()=>{
  const x=proxima();
  return (x?`<section class="hero"><small>Próxima apresentação · <b>${faltam(x)}</b></small><h2>${esc(x.name||'Sem nome')}</h2><span>${br(x.date)} às ${x.start}</span>${btn('apresentar',x.id,ic('play')+' Apresentar',0,'primary')}</section>`:'<section class="hero"><small>Nenhuma apresentação marcada</small></section>')+
  `<h1><img src="./logo.png" alt="" width="36" height="36"> Agenda</h1><div class="row">${btn('mes',-1,'‹')}${btn('meses','',mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+' ▾')}${btn('mes',1,'›')}</div>${cal(mes,dia,'a')}${s.list.filter(i=>i.date===dia).map(i=>cartao(i,1)).join('')}${btn('nova','','+ Nova apresentação',0,'primary')}<nav>${btn('modo','fix',I.dur+' Duração')}${btn('modo','end',I.fim+' Horário')}${btn('ir','ajustes',ic('eng'),0,'','Ajustes')}</nav>`;
};
barra=()=>`<nav>${btn('volta','',I.volta+' Voltar')}${btn('ir','agenda',ic('casa')+' Início')}${btn('ir','ajustes',ic('eng')+' Ajustes',tela==='ajustes')}</nav>`;
let aberto=new Set(['slides']);
const marca=(a,v,icone,t,on)=>btn(a,v,`<i class="chk">${ic('ok')}</i>${icone?ic(icone):''}${t}`,on,'opc');
const grupo=(id,t,resumo,corpo)=>`<section class="sanf ${aberto.has(id)?'abre':''}"><button data-sec="${id}" aria-expanded="${aberto.has(id)}"><span>${t}<small>${resumo}</small></span>${ic('baixo')}</button><div><div>${corpo}</div></div></section>`;
views.preparar=()=>{
  const p=s.p;if(p.mode==='end'&&!p.fixado)p.end=em(2);
  const T=plano().total,d=dist(T),extra=p.warn.filter(n=>![10,5,2].includes(n));
  const slides=p.slides.map((x,i)=>`<div class="slide ${x.off?'off':''}"><div>${thumb(x,i,`data-a="ver" data-v="${i}" role="button" aria-label="Ampliar slide"`)}<span>${nome(x,i)}</span></div><div><label>${ic('crono')}<input class="tm" data-t="${i}" aria-label="Tempo do slide" inputmode="numeric" data-id="s${i}" data-n="${d.auto}" placeholder="${mmss(d.auto)}" value="${x.sec?mmss(x.sec*1000):''}"></label><button data-olho="${i}" aria-label="${x.off?'Mostrar':'Ocultar'} slide">${ic(x.off?'ve':'nao')}</button>${btn('tira',i,I.lixo,0,'','Remover')}</div></div>`).join('');
  return `<h1>Preparar</h1><section class="bloco ess"><h2>Apresentação rápida</h2><div class="seg">${btn('tipo','fix',I.dur+' Duração',p.mode==='fix')}${btn('tipo','end',I.fim+' Horário',p.mode==='end')}</div>${p.mode==='fix'?campo('min','Minutos','number',p.min,'20'):relogioBtn('end','Terminar às')}<div class="total" data-id="total" data-n="${T}">${mmss(T)}</div>${btn('ir','palco',ic('play')+' Ir para o palco',0,'primary')}</section><h2 class="mute">Opcional</h2>`+
  grupo('slides','Adicionar slides',p.slides.length+' slide(s)',`<label class="upload">${I.enviar} Adicionar PowerPoint<input id="ppt" type="file" accept=".pptx"></label><div class="row"><span>Quantidade</span>${btn('qtd',-1,'−')}<input data-k="n" type="number" class="tm" value="${p.slides.length}" aria-label="Quantidade de slides">${btn('qtd',1,'+')}</div>${d.passa?'<small class="erro">Os tempos passam do total e serão reduzidos.</small>':''}${slides}${btn('dividir','','Dividir o tempo igualmente')}`)+
  grupo('avisos','Notificar',p.warn.length+' aviso(s)',`<small>Quando faltar (marque quantos quiser)</small><div class="opcs">${[10,5,2,...extra].map(n=>marca('avisar',n,'',n+' min',p.warn.includes(n))).join('')}${btn('outro','','+ Outro')}</div><small>Como avisar</small><div class="opcs">${marca('flag','som','som','Som',p.som)}${marca('flag','cor','cor','Cores',p.cor!==false)}${navigator.vibrate&&matchMedia('(pointer:coarse)').matches?marca('flag','vib','vib','Vibrar',p.vib):''}</div>`)+
  grupo('agenda','Agendar',p.date?br(p.date):'Sem data',`${campo('name','Nome','text',p.name,'Reunião anual de vendas')}<div class="row"><span>Data</span>${btn('calendario','',p.date?br(p.date):'Escolher')}</div>${relogioBtn('start','Começa às')}${btn('agendar','',ic('salvar')+' Salvar na agenda',0,'salvar')}`)+
  `<nav>${btn('ir','agenda',ic('casa')+' Início')}${btn('cancelar','',ic('x')+' Cancelar')}${btn('ir','ajustes',ic('eng'),0,'','Ajustes')}</nav>`;
};
const relogioBase=acoes.relogio;acoes.relogio=async k=>{const a=s.p[k];await relogioBase(k);if(k==='end'&&s.p.end!==a)s.p.fixado=true};
acoes.tipo=v=>{s.p.mode=v};
acoes.apresentar=v=>{if(!s.run)s.p={...structuredClone(s.list.find(x=>x.id===v)),fixado:true};tela='palco'};
acoes.cancelar=async()=>{if(await confirmar('Cancelar o preparo?','O que não foi salvo será descartado.','Descartar')){s.p=novo();tela='agenda'}};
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
const passos=[['crono','Defina o tempo','Escolha uma duração ou o horário de término.'],['som','Receba avisos','Marque quando e como quer ser avisado.'],['ve','Acompanhe os slides','Arraste o olho no palco para ver todos.'],['salvar','Agende','Salve e apresente com um toque.']];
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
desenhar();if(!s.tour&&!s.run)acoes.tour();
