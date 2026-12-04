/* Portal BHS · Fase 6 · L: seguridad y datos. Autorización de datos (acudientes), historial con filtros y alertas, respaldo y restauración.
   La verificación en dos pasos vive en portal.js (ingreso). Todo en modo demostración. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,USERS,esc}=c;
const day0=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
const fdt=t=>new Date(t).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});

/* ================= Autorización de tratamiento de datos ================= */
const cons=()=>store.get('bhs_consent')||{};
const FIX={'Crespo|11º#0':'1002','Crespo|3º#0':'1001','Crespo|Preescolar#0':'1001'};
const h32=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
c.consent=sid=>{const d=FIX[sid];if(d){const k=cons()[d];return !!(k&&k.ok)}return h32(sid+'cs')%100<86};
c.consentInfo=sid=>{const d=FIX[sid];return d?cons()[d]:null};
if(R==='acudiente'){
 c.ready(()=>{
  const k=cons()[dni];if(k&&k.ok)return;
  if(sessionStorage.getItem('bhs_cons_skip'))return;
  const d=document.createElement('dialog');d.className='x-sheet x-cons';d.setAttribute('aria-labelledby','xcn');
  d.innerHTML=`<h2 id="xcn">Autorización para tratar los datos de tus hijos</h2>
  <p class="x-p">Según la Ley 1581 de 2012, el colegio necesita tu autorización para guardar y usar los datos de tus hijos.</p>
  <ul class="x-kv"><li><span>Qué datos</span><b>Contacto, ubicación, salud y afiliación a EPS</b></li><li><span>Para qué</span><b>Comunicarnos contigo, atender emergencias y organizar el transporte</b></li><li><span>Quién los ve</span><b>Solo personal autorizado de tu sede. Cada consulta queda registrada</b></li><li><span>Tus derechos</span><b>Conocer, corregir, eliminar o revocar cuando quieras</b></li></ul>
  <label class="check" style="margin:12px 0"><input type="checkbox" id="xcc"> Leí y autorizo el tratamiento de los datos de mis hijos</label>
  <div class="acts"><button class="btn line" id="xcl">Ahora no</button><button class="btn" id="xca" disabled>Autorizo</button></div>`;
  document.body.append(d);d.showModal();
  $('#xcc',d).onchange=e=>{$('#xca',d).disabled=!e.target.checked};
  $('#xcl',d).onclick=()=>{sessionStorage.setItem('bhs_cons_skip','1');d.close()};
  $('#xca',d).onclick=()=>{const o=cons();o[dni]={ok:true,t:Date.now(),v:1};store.set('bhs_consent',o);audit('Autorizó el tratamiento de datos de sus hijos');d.close();toast('Gracias. Guardamos tu autorización.')};
 });
 c.on('inicio',vw=>{const k=cons()[dni];if(k&&k.ok)return;if(!$('#xcb',vw)){const b=document.createElement('div');b.id='xcb';b.className='x-quick';b.innerHTML='<button class="x-q" id="xcbb"><span class="x-qi">!</span><span><b>Falta tu autorización de datos</b><small>Toma un minuto</small></span></button>';vw.prepend(b);$('#xcbb',vw).onclick=()=>{sessionStorage.removeItem('bhs_cons_skip');location.reload()}}});
}

/* ================= Historial con filtros y alertas ================= */
if(R==='admin'){
 const TIPOS={'':'Todo','ing':'Ingresos','con':'Consultas de datos','cam':'Cambios','imp':'Impresiones','aut':'Autorizaciones'};
 const tipo=a=>/^Inicio de sesión/.test(a)?'ing':/^(Consultó|Abrió)/.test(a)?'con':/^Imprimió/.test(a)?'imp':/autorizó|Autorizó/.test(a)?'aut':'cam';
 const hf={who:'',tp:'',per:'7'};
 const rows=()=>{const a=store.get('bhs_audit')||[],from=hf.per==='0'?day0():hf.per==='7'?day0()-6*864e5:0;return a.filter(x=>x.t>=from&&(!hf.who||x.who===hf.who)&&(!hf.tp||tipo(x.act)===hf.tp))};
 const unusual=()=>{const a=store.get('bhs_audit')||[],lim=Date.now()-10*60000,m={};a.filter(x=>x.t>=lim&&/^Consultó/.test(x.act)).forEach(x=>m[x.who]=(m[x.who]||0)+1);return Object.entries(m).filter(([,n])=>n>=8)};
 const listH=()=>{const r=rows().slice(0,80);return r.length?`<ul class="rows">${r.map(x=>`<li><div>${esc(x.act)}<small>${USERS[x.who]?esc(USERS[x.who].name)+' · ':''}Documento ${esc(x.who)}</small></div><time class="num" style="color:var(--suave);font-size:.9rem">${fdt(x.t)}</time></li>`).join('')}</ul>`:'<div class="vacio"><h3>No hay movimientos con ese filtro</h3><p style="margin:0">Cambia el periodo o quita un filtro.</p></div>'};
 V.historial=()=>{const a=store.get('bhs_audit')||[],people=[...new Set(a.map(x=>x.who))],un=unusual();
  return `<div class="plain" style="max-width:860px"><h3>Historial de cambios</h3><p style="margin:0 0 10px;color:var(--suave)">Quién hizo qué y cuándo. Aquí nunca aparece ninguna clave.</p>
  ${un.length?`<div class="x-alerta" role="alert"><b>Consultas inusuales</b>${un.map(([w,n])=>`<span>${esc(USERS[w]?USERS[w].name:w)} consultó ${n} datos sensibles en 10 minutos.</span>`).join('')}</div>`:''}
  <div class="x-hrow"><div class="field"><label for="xhw">Persona</label><select id="xhw"><option value="">Todas</option>${people.map(p=>`<option value="${esc(p)}" ${p===hf.who?'selected':''}>${esc(USERS[p]?USERS[p].name:p)}</option>`).join('')}</select></div>
  <div class="field"><label for="xht2">Tipo</label><select id="xht2">${Object.entries(TIPOS).map(([k,v])=>`<option value="${k}" ${k===hf.tp?'selected':''}>${v}</option>`).join('')}</select></div></div>
  <div class="chips" role="group" aria-label="Periodo">${[['0','Hoy'],['7','7 días'],['all','Todo']].map(([k,v])=>`<button data-xhp="${k}" aria-pressed="${hf.per===k}">${v}</button>`).join('')}</div>
  <div id="xhl2">${listH()}</div></div>
  <div class="plain" style="max-width:860px;margin-top:24px"><h3>Respaldo de los datos de la demostración</h3><p class="x-p">Guarda todo en un archivo para no perderlo si limpias el navegador. No incluye claves ni sesiones.</p>
  <div class="acts" style="justify-content:flex-start"><button class="btn line" id="xbk">Descargar respaldo</button><label class="btn line" for="xbr" style="cursor:pointer">Restaurar desde un archivo</label><input type="file" id="xbr" accept="application/json,.json" hidden></div><div class="tipbad" id="xbe" role="alert"></div></div>`};
 c.M.historial=vw=>{
  const re=()=>{$('#xhl2',vw).innerHTML=listH()};
  $('#xhw',vw).onchange=e=>{hf.who=e.target.value;re()};$('#xht2',vw).onchange=e=>{hf.tp=e.target.value;re()};
  $$('[data-xhp]',vw).forEach(b=>b.onclick=()=>{hf.per=b.dataset.xhp;$$('[data-xhp]',vw).forEach(x=>x.setAttribute('aria-pressed',x===b));re()});
  /* buscador y exportar (de la fase 3) */
  const h=$('h3',vw);if(h&&!$('#xhq',vw)){const bar=document.createElement('div');bar.className='x-tools';bar.innerHTML='<input id="xhq" placeholder="Buscar en el historial" aria-label="Buscar en el historial"><button class="btn line" id="xhe">Exportar CSV</button>';h.after(bar);
   $('#xhq',vw).oninput=e=>{const q=c.norm(e.target.value);$$('#xhl2 li',vw).forEach(l=>l.hidden=q&&!c.norm(l.textContent).includes(q))};
   $('#xhe',vw).onclick=()=>{const a=rows();const t='Fecha,Usuario,Acción\n'+a.map(x=>[new Date(x.t).toLocaleString('es-CO'),x.who,'"'+String(x.act).replace(/"/g,'""')+'"'].join(',')).join('\n');const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['﻿'+t],{type:'text/csv'}));l.download='historial-portal-bhs.csv';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),500);toast('Archivo descargado')}}
  $('#xbk',vw).onclick=()=>{const o={};Object.keys(localStorage).filter(k=>k.startsWith('bhs_')&&!['bhs_creds','bhs_att','bhs_remember','bhs_trust','bhs_lastdoc'].includes(k)).forEach(k=>o[k]=localStorage.getItem(k));
   const b=new Blob([JSON.stringify({app:'portal-bhs',v:1,t:Date.now(),data:o})],{type:'application/json'}),l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='respaldo-portal-bhs-'+new Date().toISOString().slice(0,10)+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),500);audit('Descargó un respaldo de los datos');toast('Respaldo descargado')};
  $('#xbr',vw).onchange=e=>{const f=e.target.files[0];if(!f)return;const er=$('#xbe',vw);er.textContent='';
   if(f.size>5e6){er.textContent='El archivo es muy grande para ser un respaldo del portal.';return}
   f.text().then(t=>{let j;try{j=JSON.parse(t)}catch(_){er.textContent='Ese archivo no se puede leer. Elige un respaldo descargado desde aquí.';return}
    if(!j||j.app!=='portal-bhs'||!j.data||typeof j.data!=='object'){er.textContent='Ese archivo no es un respaldo del Portal BHS.';return}
    const ks=Object.keys(j.data).filter(k=>/^bhs_[a-z0-9_]+$/.test(k)&&!['bhs_creds','bhs_att','bhs_remember','bhs_trust'].includes(k)&&typeof j.data[k]==='string');
    ks.forEach(k=>localStorage.setItem(k,j.data[k]));audit('Restauró un respaldo ('+ks.length+' grupos de datos)');toast('Respaldo restaurado. Recargando…');setTimeout(()=>location.reload(),900)})};
 };
}
});
