const $=s=>document.querySelector(s);let DATA=null,filter='all',deferred=null,editing=false;
const LS='jayu-assets-v1';
const fmt=(n,d=2)=>n==null?'—':Number(n).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const dec=a=>a.price==null?2:(Math.abs(a.price)>=1000?0:Math.abs(a.price)>=10?2:4);
const eventWhen=value=>{const d=new Date(value);if(Number.isNaN(d.getTime()))return 'Fecha no disponible';
 const parts={};new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(p=>{if(p.type!=='literal')parts[p.type]=p.value});
 return `${parts.weekday.replace('.','')} ${parts.day} ${parts.month.replace('.','')} · ${parts.hour}:${parts.minute}`};
function selected(){
  try{const s=JSON.parse(localStorage.getItem(LS));if(Array.isArray(s)&&s.length)return s}catch(e){}
  return (DATA.catalog||DATA.assets).filter(a=>a.default).map(a=>a.symbol);
}
function saveSelected(list){try{localStorage.setItem(LS,JSON.stringify(list))}catch(e){}}
function bySymbol(){const m={};(DATA.assets||[]).forEach(a=>m[a.symbol]=a);return m}
function spark(a){const v=a.spark||[];if(v.length<2)return'';const mn=Math.min(...v),mx=Math.max(...v),r=mx-mn||1;
 const p=v.map((x,i)=>`${i/(v.length-1)*100},${38-(x-mn)/r*34}`).join(' ');
 return `<svg class="spark" viewBox="0 0 100 42" preserveAspectRatio="none"><polyline points="${p}" fill="none" stroke="${a.changePct>=0?'#43e08a':'#ff6b7a'}" stroke-width="2"/></svg>`}
function renderAssets(){const m=bySymbol(),sel=selected();
 const cards=sel.map(sym=>{const a=m[sym];
  if(!a)return `<article class="card"><div class="sym">${sym}</div><div class="name">Sin dato en la última actualización. Si es un símbolo nuevo, aparecerá cuando entre en el catálogo de datos; puedes quitarlo en «Editar activos».</div></article>`;
  const pos=a.dayHigh>a.dayLow?Math.max(0,Math.min(100,(a.price-a.dayLow)/(a.dayHigh-a.dayLow)*100)):50;
  return `<article class="card" tabindex="0" title="${a.note}"><div class="sym">${a.symbol}</div><div class="name">${a.name}</div>
  <div class="price">${fmt(a.price,dec(a))}</div><div class="${a.changePct>=0?'up':'down'}">${a.changePct>=0?'▲':'▼'} ${fmt(Math.abs(a.changePct))}% hoy</div>
  ${spark(a)}<div class="name">Mín ${fmt(a.dayLow,dec(a))} · Máx ${fmt(a.dayHigh,dec(a))}</div><div class="range"><i style="left:calc(${pos}% - 6px)"></i></div>
  <div class="name">${a.note}</div></article>`}).join('');
 $('#assets').innerHTML=cards||'<p class="muted">Sin activos elegidos. Toca «Editar activos» para añadir.</p>';
 if(editing)renderEditor();}
function renderEditor(){const sel=selected(),m=bySymbol();
 const cats={};(DATA.catalog||[]).forEach(c=>{(cats[c.category]=cats[c.category]||[]).push(c)});
 const catNames={metales:'Metales',indices:'Índices y futuros',cripto:'Cripto',forex:'Forex y dólar',otros:'Otros'};
 let h=`<h2>Editar activos</h2><p class="ednote">Tu selección se guarda en este dispositivo. Con ↑ ↓ cambias el orden. Solo puedes añadir activos del catálogo de datos gratuitos; si falta uno, pídeselo a Jayu y entra en la próxima actualización del catálogo.</p>`;
 h+=`<h3>En tu dashboard (${sel.length})</h3>`+sel.map((sym,i)=>{
   const a=m[sym];return `<div class="edrow"><div class="grow"><b>${sym}</b> <span class="name">${a?a.name:'sin dato aún'}</span></div>
   <button data-act="up" data-sym="${sym}" ${i===0?'disabled':''} aria-label="Subir ${sym}">↑</button>
   <button data-act="down" data-sym="${sym}" ${i===sel.length-1?'disabled':''} aria-label="Bajar ${sym}">↓</button>
   <button class="del" data-act="del" data-sym="${sym}">Quitar</button></div>`}).join('');
 Object.keys(cats).forEach(cat=>{
   const rest=cats[cat].filter(c=>!sel.includes(c.symbol));
   if(!rest.length)return;
   h+=`<h3>Añadir · ${catNames[cat]||cat}</h3>`+rest.map(c=>
     `<div class="edrow"><div class="grow"><b>${c.symbol}</b> <span class="name">${c.name}</span></div>
      <button class="add" data-act="add" data-sym="${c.symbol}">Añadir</button></div>`).join('');});
 h+=`<p><button class="bigbtn" data-act="reset">Restablecer activos por defecto</button></p>`;
 $('#editor').innerHTML=h;
 $('#editor').querySelectorAll('button[data-act]').forEach(b=>b.onclick=()=>{
   let s=selected();const sym=b.dataset.sym,i=s.indexOf(sym);
   if(b.dataset.act==='add'&&i<0)s.push(sym);
   if(b.dataset.act==='del')s=s.filter(x=>x!==sym);
   if(b.dataset.act==='up'&&i>0)[s[i-1],s[i]]=[s[i],s[i-1]];
   if(b.dataset.act==='down'&&i<s.length-1)[s[i+1],s[i]]=[s[i],s[i+1]];
   if(b.dataset.act==='reset'){try{localStorage.removeItem(LS)}catch(e){}s=selected()}
   if(b.dataset.act!=='reset')saveSelected(s);
   renderAssets();renderNext();renderRead();});}
function renderFG(){const fg=DATA.fearGreed;
 if(!fg||fg.value==null){$('#fearGreed').innerHTML='<p class="muted">Sin dato ahora mismo (la fuente alternative.me no respondió en la última actualización). No se inventa el valor.</p>';return}
 const v=Math.max(0,Math.min(100,fg.value));
 const ang=Math.PI*(1-v/100),x=110+88*Math.cos(ang),y=105-88*Math.sin(ang);
 const col=v<25?'#ff6b7a':v<45?'#ffb86b':v<55?'#f4efff':v<75?'#a3e635':'#43e08a';
 const arc=(a1,a2,c)=>{const p=t=>[110+88*Math.cos(Math.PI*(1-t/100)),105-88*Math.sin(Math.PI*(1-t/100))];
   const [x1,y1]=p(a1),[x2,y2]=p(a2);return `<path d="M ${x1} ${y1} A 88 88 0 0 1 ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round"/>`};
 $('#fearGreed').innerHTML=`<div class="fgwrap">
  <div><svg class="fggauge" viewBox="0 0 220 118" role="img" aria-label="Miedo y codicia cripto ${v} de 100, ${fg.label}">
   ${arc(2,24,'#b91c1c')}${arc(27,44,'#ea580c')}${arc(47,53,'#6d4fc2')}${arc(56,73,'#65a30d')}${arc(76,98,'#16a34a')}
   <line x1="110" y1="105" x2="${x}" y2="${y}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
   <circle cx="110" cy="105" r="8" fill="#fff"/></svg>
   <div class="fgscale"><span>0 miedo extremo</span><span>100 codicia extrema</span></div></div>
  <div><div class="fgvalue" style="color:${col}">${v}</div><div class="fglabel" style="color:${col}">${fg.label}</div>
  <p class="muted">Índice de miedo y codicia del mercado cripto (alternative.me), no de bolsa. Actualizado ${new Date(fg.timestamp*1000).toLocaleString('es-ES',{timeZone:'Europe/Madrid'})} CET.</p></div></div>`}
function nextEvent(){const now=Date.now();return DATA.events.find(e=>new Date(e.date)>now)}
function renderNext(){const e=nextEvent();if(!e){$('#next').textContent='Sin próximas noticias esta semana.';return}
 const ms=new Date(e.date)-Date.now(),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);
 const sel=selected();
 const sens=e.sensitivity.filter(s=>sel.includes(s.symbol)).slice(0,3);
 const top=sens.length?sens:e.sensitivity.slice(0,3);
 $('#next').innerHTML=`<div class="count">en ${h}h ${m}m</div><p><span class="impact ${e.impact}">${e.impact==='High'?'ALTO':'MEDIO'}</span>
 <b>${e.country} · ${e.title}</b><br>${eventWhen(e.date)} CET
 · Previsión ${e.forecast||'—'} · Anterior ${e.previous||'—'}</p>
 <p>Los que más reaccionarían de tus activos:</p>${top.map(s=>`<div>${s.symbol} <b>${s.score}</b><div class="bar"><i style="width:${s.score}%"></i></div></div>`).join('')}
 <button class="bigbtn" onclick="navigator.clipboard&&navigator.clipboard.writeText('${top.map(s=>s.symbol).join(', ')}')">Copiar símbolos</button>`}
function renderRead(){const m=bySymbol(),sel=selected().map(s=>m[s]).filter(a=>a&&a.changePct!=null);
 const up=sel.filter(a=>a.changePct>0).length;
 const gold=m['GC1!']||m['XAUUSD'],nq=m['NQ1!']||m['NASDAQ100'],btc=m['BTCUSD'];
 const bits=[];
 if(gold)bits.push(`oro ${fmt(gold.changePct)}%`);
 if(nq)bits.push(`Nasdaq ${fmt(nq.changePct)}%`);
 if(btc)bits.push(`Bitcoin ${fmt(btc.changePct)}%`);
 $('#read').textContent=`Sesgo ${sel.length&&up>=Math.ceil(sel.length*2/3)?'constructivo':sel.length&&up<=Math.floor(sel.length/3)?'defensivo':'mixto'}: ${up} de ${sel.length} activos elegidos en verde${bits.length?'; '+bits.join(', ')+' marcan el pulso':''}. Si la próxima noticia sale caliente, presión probable en tipos/dólar y viento en contra para oro, cripto e índices USA; si sale fría, alivio transversal. Contrasta siempre precio y dólar antes de concluir.`}
function renderEvents(){const q=$('#q').value.toLowerCase();const sel=selected();
 $('#events').innerHTML=DATA.events.filter(e=>(filter==='all'||e.impact===filter||e.country===filter)&&(!q||`${e.title} ${e.country} ${eventWhen(e.date)}`.toLowerCase().includes(q)))
 .map(e=>{const mine=e.sensitivity.filter(s=>sel.includes(s.symbol)).slice(0,5);
  return `<details class="event"><summary><span class="impact ${e.impact}">${e.impact==='High'?'ALTO':'MEDIO'}</span>
 ${eventWhen(e.date)} · <b>${e.country} ${e.title}</b>
 · Prev ${e.forecast||'—'} · Ant ${e.previous||'—'}${e.actual?` · Real ${e.actual}`:''}</summary>
 <p>Sensibilidad en tus activos: ${mine.map(s=>`<span class="chip">${s.symbol} ${s.score}</span>`).join('')||'—'}</p>
 <p class="muted">Caliente: presión en tipos/divisa y riesgo para oro/cripto/índices según país. Frío: alivio y respiro. Solo macro, sin órdenes.</p></details>`}).join('')||'<p>Sin eventos con ese filtro.</p>'}
async function load(notify=false){const r=await fetch('data.json?t='+Date.now(),{cache:'no-store'});const d=await r.json();
 const changed=DATA&&DATA.updatedAt!==d.updatedAt;DATA=d;
 $('#updated').textContent='Actualizado '+new Date(d.updatedAt).toLocaleString('es-ES',{timeZone:'Europe/Madrid'})+' CET · se renueva solo cada 5 min con la app abierta';
 renderFG();renderAssets();renderNext();renderRead();renderEvents();
 if(notify&&changed&&'Notification' in window&&Notification.permission==='granted')new Notification('JAYU Dashboard actualizado',{body:'Datos macro y precios renovados.'});}
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;document.querySelectorAll('.filters button').forEach(x=>x.classList.toggle('on',x===b));renderEvents()});
$('#q').oninput=renderEvents;$('#refreshBtn').onclick=async()=>{try{if('serviceWorker' in navigator){const r=await navigator.serviceWorker.getRegistration();if(r)await r.update()}}catch(e){} location.reload()};
$('#editBtn').onclick=()=>{editing=!editing;$('#editor').hidden=!editing;$('#editBtn').textContent=editing?'✕ Cerrar editor':'✎ Editar activos';if(editing){renderEditor();$('#editor').scrollIntoView({behavior:'smooth',block:'start'})}};
$('#notifyBtn').onclick=async()=>{if(!('Notification' in window))return alert('Este navegador no permite notificaciones aquí. En iPhone, añade primero el dashboard a la pantalla de inicio y ábrelo desde ahí.');
 const p=await Notification.requestPermission();alert(p==='granted'?'Notificaciones activadas con la app abierta/en segundo plano donde el navegador lo permita.':'Permiso no concedido.')};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
$('#installBtn').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null}
 else alert('Para instalar: en iPhone Safari → Compartir → Añadir a pantalla de inicio. En PC Chrome/Edge → icono de instalar en la barra de direcciones.')};
if('serviceWorker' in navigator){let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloaded&&sessionStorage.getItem('jayu-sw-v4')){reloaded=true;location.reload()}});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});sessionStorage.setItem('jayu-sw-v4','1')}
load();setInterval(()=>load(true),5*60*1000);setInterval(()=>{if(DATA)renderNext()},60000);
