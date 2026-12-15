const $=s=>document.querySelector(s);let DATA=null,filter='all',deferred=null;
const fmt=(n,d=2)=>n==null?'—':Number(n).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
function spark(a){const v=a.spark||[];if(v.length<2)return'';const mn=Math.min(...v),mx=Math.max(...v),r=mx-mn||1;
 const p=v.map((x,i)=>`${i/(v.length-1)*100},${38-(x-mn)/r*34}`).join(' ');
 return `<svg viewBox="0 0 100 42" preserveAspectRatio="none"><polyline points="${p}" fill="none" stroke="${a.changePct>=0?'#43e08a':'#ff6b7a'}" stroke-width="2"/></svg>`}
function renderAssets(){ $('#assets').innerHTML=DATA.assets.map(a=>{const pos=a.dayHigh>a.dayLow?Math.max(0,Math.min(100,(a.price-a.dayLow)/(a.dayHigh-a.dayLow)*100)):50;
 return `<article class="card" tabindex="0" title="${a.note}"><div class="sym">${a.symbol}</div><div class="name">${a.name}</div>
 <div class="price">${fmt(a.price,a.price>1000?0:2)}</div><div class="${a.changePct>=0?'up':'down'}">${a.changePct>=0?'▲':'▼'} ${fmt(Math.abs(a.changePct))}% hoy</div>
 ${spark(a)}<div class="name">Mín ${fmt(a.dayLow,0)} · Máx ${fmt(a.dayHigh,0)}</div><div class="range"><i style="left:calc(${pos}% - 6px)"></i></div>
 <div class="name">${a.note}</div></article>`}).join('')}
function nextEvent(){const now=Date.now();return DATA.events.find(e=>new Date(e.date)>now)}
function renderNext(){const e=nextEvent();if(!e){$('#next').textContent='Sin próximas noticias esta semana.';return}
 const ms=new Date(e.date)-Date.now(),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);
 $('#next').innerHTML=`<div class="count">en ${h}h ${m}m</div><p><span class="impact ${e.impact}">${e.impact==='High'?'ALTO':'MEDIO'}</span>
 <b>${e.country} · ${e.title}</b><br>${new Date(e.date).toLocaleString('es-ES',{timeZone:'Europe/Madrid',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} CET
 · Previsión ${e.forecast||'—'} · Anterior ${e.previous||'—'}</p>
 <p>Los que más reaccionarían:</p>${e.sensitivity.slice(0,3).map(s=>`<div>${s.symbol} <b>${s.score}</b><div class="bar"><i style="width:${s.score}%"></i></div></div>`).join('')}
 <button onclick="navigator.clipboard&&navigator.clipboard.writeText('${e.sensitivity.slice(0,3).map(s=>s.symbol).join(', ')}')">Copiar símbolos</button>`}
function renderRead(){const up=DATA.assets.filter(a=>a.changePct>0).length,gold=DATA.assets[1],nq=DATA.assets[2];
 $('#read').textContent=`Sesgo ${up>=4?'constructivo':up<=2?'defensivo':'mixto'}: ${up} de 6 activos en verde. Oro ${fmt(gold.changePct)}% y mini Nasdaq ${fmt(nq.changePct)}% marcan el pulso; si la próxima noticia sale caliente, presión probable en tipos/dólar y viento en contra para oro e índices USA; si sale fría, alivio transversal. Contrasta siempre precio y dólar antes de concluir.`}
function renderEvents(){const q=$('#q').value.toLowerCase();
 $('#events').innerHTML=DATA.events.filter(e=>(filter==='all'||e.impact===filter||e.country===filter)&&(!q||(e.title+e.country).toLowerCase().includes(q)))
 .map(e=>`<details class="event"><summary><span class="impact ${e.impact}">${e.impact==='High'?'ALTO':'MEDIO'}</span>
 ${new Date(e.date).toLocaleString('es-ES',{timeZone:'Europe/Madrid',weekday:'short',hour:'2-digit',minute:'2-digit'})} · <b>${e.country} ${e.title}</b>
 · Prev ${e.forecast||'—'} · Ant ${e.previous||'—'}${e.actual?` · Real ${e.actual}`:''}</summary>
 <p>Sensibilidad: ${e.sensitivity.map(s=>`<span class="chip">${s.symbol} ${s.score}</span>`).join('')}</p>
 <p class="muted">Caliente: presión en tipos/divisa y riesgo para oro/índices según país. Frío: alivio y respiro. Solo macro, sin órdenes.</p></details>`).join('')||'<p>Sin eventos con ese filtro.</p>'}
async function load(notify=false){const r=await fetch('data.json?t='+Date.now(),{cache:'no-store'});const d=await r.json();
 const changed=DATA&&DATA.updatedAt!==d.updatedAt;DATA=d;
 $('#updated').textContent='Actualizado '+new Date(d.updatedAt).toLocaleString('es-ES',{timeZone:'Europe/Madrid'})+' CET · se renueva solo cada 5 min con la app abierta';
 renderAssets();renderNext();renderRead();renderEvents();
 if(notify&&changed&&Notification.permission==='granted')new Notification('JAYU Dashboard actualizado',{body:'Datos macro y precios renovados.'});}
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;document.querySelectorAll('.filters button').forEach(x=>x.classList.toggle('on',x===b));renderEvents()});
$('#q').oninput=renderEvents;$('#refreshBtn').onclick=()=>load(true);
$('#notifyBtn').onclick=async()=>{if(!('Notification' in window))return alert('Este navegador no permite notificaciones aquí.');
 const p=await Notification.requestPermission();alert(p==='granted'?'Notificaciones activadas con la app abierta/en segundo plano donde el navegador lo permita.':'Permiso no concedido.')};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#installBtn').hidden=false});
$('#installBtn').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$('#installBtn').hidden=true}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
load();setInterval(()=>load(true),5*60*1000);setInterval(()=>{if(DATA)renderNext()},60000);
