/* Portal BHS · Financiera (versión 1, valores de ejemplo). La familia paga por fuera (consignación, efectivo, Nequi/Daviplata),
   avisa por WhatsApp y la tesorería aprueba aquí. No procesa pagos reales. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,KIDS,USERS,esc}=c;
if(R!=='acudiente'&&R!=='admin')return;
const WA_TES='573008642309'; /* cambiar por el WhatsApp de tesorería */
const money=n=>n.toLocaleString('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0});
const MES=['','enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const YEAR=new Date().getFullYear();
const par=()=>Object.assign({matricula:450000,pension:380000,almuerzo:120000,tareas:90000,dia:10},store.get('bhs_fin')||{});
const opt=k=>Object.assign({almuerzo:k==='5001',tareas:false},(store.get('bhs_finopt')||{})[k]||{});
const pays=()=>store.get('bhs_pay')||[];
const charges=k=>{const p=par(),o=opt(k),l=[];
 l.push({id:k+'|matricula',t:'Matrícula '+YEAR,due:new Date(YEAR,0,31),v:p.matricula,seed:true});
 for(let m=2;m<=11;m++){const due=new Date(YEAR,m-1,p.dia),seed=m<=10;
  l.push({id:`${k}|pension|${m}`,t:'Pensión de '+MES[m],due,v:p.pension,seed});
  if(o.almuerzo)l.push({id:`${k}|almuerzo|${m}`,t:'Almuerzo de '+MES[m],due,v:p.almuerzo,seed});
  if(o.tareas)l.push({id:`${k}|tareas|${m}`,t:'Tareas dirigidas de '+MES[m],due,v:p.tareas,seed})}
 return l};
const status=ch=>{const ps=pays().filter(x=>x.ids.includes(ch.id));
 if(ps.some(x=>x.st==='Aprobado'))return 'Pagado';if(ps.some(x=>x.st==='Pendiente'))return 'En revisión';
 if(ch.seed)return 'Pagado';return ch.due<new Date(new Date().setHours(0,0,0,0))?'Vencida':'Pendiente'};
const cls=s=>s==='Pagado'?'t-ok':s==='Vencida'?'t-late':'t-pend';
const d8=d=>d.toLocaleDateString('es-CO',{day:'numeric',month:'short'});
const resumen=k=>{const l=charges(k).map(x=>({...x,st:status(x)})),debe=l.filter(x=>x.st==='Vencida'||x.st==='Pendiente'),rev=l.filter(x=>x.st==='En revisión'),ven=l.filter(x=>x.st==='Vencida');
 return {l,saldo:debe.reduce((a,x)=>a+x.v,0),rev:rev.reduce((a,x)=>a+x.v,0),mora:ven.length,prox:debe.slice().sort((a,b)=>a.due-b.due)[0]}};
c.finResumen=resumen;c.money=money;
const chip=r=>r.mora?'<span class="tagp t-late">En mora</span>':r.saldo?'<span class="tagp t-pend">Con saldo</span>':'<span class="tagp t-ok">Al día</span>';

/* ---------- Recibo imprimible ---------- */
function recibo(p){
 const k=p.kid,d=document.createElement('div');d.className='x-rcp';
 d.innerHTML=`<h1>Beverly Hills School</h1><h2>Confirmación de pago</h2><p>N.º <b>${p.id.slice(-6)}</b></p><table><tr><th>Estudiante</th><td>${esc(KIDS[k].name)} · ${KIDS[k].grade}</td></tr><tr><th>Acudiente</th><td>${esc(USERS[p.by].name)}</td></tr><tr><th>Medio</th><td>${esc(p.medio)}${p.ref?' · ref. '+esc(p.ref):''}</td></tr><tr><th>Aprobado</th><td>${new Date(p.apr||p.t).toLocaleDateString('es-CO')}</td></tr><tr><th>Conceptos</th><td>${p.nombres.map(esc).join('<br>')}</td></tr><tr><th>Total</th><td><b>${money(p.total)}</b></td></tr></table><p>Este documento confirma que la tesorería verificó el pago. No es factura electrónica.</p>`;
 document.body.append(d);document.body.classList.add('x-rc');window.print();setTimeout(()=>{document.body.classList.remove('x-rc');d.remove()},400)}

/* ---------- FAMILIA ---------- */
if(R==='acudiente'){
 V.financiera=()=>{const k=c.kid,r=resumen(k),mine=pays().filter(x=>x.kid===k).sort((a,b)=>b.t-a.t);
  return `<div class="counters"><div><b class="num">${money(r.saldo)}</b><span>saldo por pagar ${chip(r)}</span></div><div><b class="num">${r.prox?d8(r.prox.due):'-'}</b><span>${r.prox?'próximo vencimiento: '+esc(r.prox.t):'sin vencimientos'}</span></div><div><b class="num">${money(r.rev)}</b><span>en revisión por tesorería</span></div></div>
  <div class="band" style="margin-top:30px"><form class="plain" id="xpf2" novalidate><h3>Cuotas de ${esc(KIDS[k].name)}</h3><p class="x-p">Marca lo que ya pagaste y avísanos. La tesorería lo confirma y verás el pago aprobado aquí.</p>
  <ul class="x-fin">${r.l.filter(x=>x.st!=='Pagado'||x.due>new Date(YEAR,8,1)).map(x=>`<li><label class="x-ck"><input type="checkbox" data-ch="${x.id}" ${x.st==='Pagado'||x.st==='En revisión'?'disabled':''}> <span><b>${esc(x.t)}</b><small>Vence el ${d8(x.due)}</small></span></label><span class="num">${money(x.v)}</span><span class="tagp ${cls(x.st)}">${x.st}</span></li>`).join('')}</ul>
  <div class="field"><label for="xfm">¿Cómo pagaste?</label><select id="xfm"><option>Consignación o transferencia</option><option>Efectivo en el colegio</option><option>Nequi</option><option>Daviplata</option></select></div>
  <div class="field"><label for="xfr">Referencia o número del comprobante <span class="x-opt">(opcional)</span></label><input id="xfr" maxlength="30"></div>
  <p class="x-small" id="xft" style="margin:8px 0">Total a reportar: <b class="num">${money(0)}</b></p><div class="tipbad" id="xfe" role="alert"></div><button class="btn">Ya pagué, avisar a tesorería</button></form>
  <div class="plain"><h3>Historial de pagos</h3><ul class="rows">${mine.map(p=>`<li><div>${money(p.total)} · ${esc(p.medio)}<small>${new Date(p.t).toLocaleDateString('es-CO',{day:'numeric',month:'short'})} · ${p.nombres.length} concepto(s)${p.nota?' · '+esc(p.nota):''}</small></div><div style="text-align:right"><span class="tagp ${p.st==='Aprobado'?'t-ok':p.st==='Rechazado'?'t-late':'t-pend'}">${p.st==='Pendiente'?'En revisión':p.st}</span>${p.st==='Aprobado'?`<br><button class="linkbtn" data-rc="${p.id}">Ver confirmación</button>`:p.st==='Pendiente'?`<br><a class="linkbtn" href="https://wa.me/${WA_TES}?text=${encodeURIComponent(`Hola, soy acudiente de ${KIDS[k].name}. Envío el comprobante de pago por ${money(p.total)} (${p.nombres.join(', ')}).`)}" target="_blank" rel="noopener">Enviar comprobante por WhatsApp</a>`:''}</div></li>`).join('')||'<li><div>Aún no has reportado pagos</div></li>'}</ul>
  <p class="x-small" style="margin-top:14px">Valores de ejemplo. La tesorería confirma cada pago.</p></div></div>`};
 c.M.financiera=vw=>{const k=c.kid,l=resumen(k).l,f=$('#xpf2',vw);
  const sel=()=>$$('[data-ch]:checked',vw).map(x=>l.find(y=>y.id===x.dataset.ch));
  $$('[data-ch]',vw).forEach(x=>x.onchange=()=>{$('#xft b',vw).textContent=money(sel().reduce((a,y)=>a+y.v,0))});
  f.onsubmit=e=>{e.preventDefault();const s=sel();if(!s.length){$('#xfe',vw).textContent='Marca al menos una cuota que ya pagaste.';return}
   const p={id:'p'+Date.now(),kid:k,by:dni,ids:s.map(x=>x.id),nombres:s.map(x=>x.t),total:s.reduce((a,x)=>a+x.v,0),medio:$('#xfm',vw).value,ref:BHSSec.cleanText($('#xfr',vw).value,40).replace(/[^A-Za-z0-9 .\-]/g,'').trim(),t:Date.now(),st:'Pendiente',nota:''};
   const a=pays();a.unshift(p);store.set('bhs_pay',a);audit('Reportó un pago de '+money(p.total));toast('Pago reportado. Envía el comprobante por WhatsApp');c.draw()};
  $$('[data-rc]',vw).forEach(b=>b.onclick=()=>recibo(pays().find(x=>x.id===b.dataset.rc)))};
}

/* ---------- TESORERÍA (administración) ---------- */
if(R==='admin'){
 V.financiera=()=>{const ps=pays(),pend=ps.filter(x=>x.st==='Pendiente'),apr=ps.filter(x=>x.st==='Aprobado'),p=par(),ks=Object.keys(KIDS);
  const rs=ks.map(k=>({k,...resumen(k)})),cart=rs.reduce((a,r)=>a+r.l.filter(x=>x.st==='Vencida').reduce((s,x)=>s+x.v,0),0);
  return `<div class="counters"><div><b class="num">${pend.length}</b><span>pagos por aprobar</span></div><div><b class="num">${money(apr.reduce((a,x)=>a+x.total,0))}</b><span>aprobado en esta demostración</span></div><div><b class="num">${money(cart)}</b><span>cartera vencida</span></div></div>
  <div class="band" style="margin-top:30px"><div class="plain"><h3>Pagos por aprobar</h3><ul class="x-reqs">${pend.map(x=>`<li class="x-req"><div class="x-rh"><div><b>${esc(KIDS[x.kid].name)} · ${money(x.total)}</b><small>${esc(USERS[x.by].name)} · ${esc(x.medio)}${x.ref?' · ref. '+esc(x.ref):''}</small></div></div><p class="x-small" style="margin:6px 0">${x.nombres.map(esc).join(', ')}</p><div class="x-adm"><span></span><input data-pn="${x.id}" placeholder="Nota (opcional)" maxlength="120"><span class="acts" style="gap:6px"><button class="btn" data-pa="${x.id}">Aprobar</button><button class="btn line" data-pr="${x.id}">Rechazar</button></span></div></li>`).join('')||'<li class="vacio"><h3>No hay pagos por aprobar</h3><p style="margin:0">Cuando una familia reporte un pago aparecerá aquí.</p></li>'}</ul></div>
  <div><div class="plain"><h3>Cartera por estudiante</h3><ul class="rows">${rs.map(r=>`<li><div>${esc(KIDS[r.k].name)}<small>${KIDS[r.k].grade} · saldo ${money(r.saldo)}</small></div>${chip(r)}</li>`).join('')}</ul></div>
  <form class="plain" id="xvl" style="margin-top:30px" novalidate><h3>Valores y servicios (ejemplo)</h3>${[['matricula','Matrícula'],['pension','Pensión mensual'],['almuerzo','Almuerzo mensual'],['tareas','Tareas dirigidas mensual']].map(([i,l])=>`<div class="field"><label for="xv_${i}">${l}</label><input id="xv_${i}" inputmode="numeric" value="${p[i]}"></div>`).join('')}<div class="field"><label for="xv_dia">Día de vencimiento cada mes</label><input id="xv_dia" inputmode="numeric" value="${p.dia}"></div>
  <fieldset class="x-fs"><legend>Servicios por estudiante</legend>${ks.map(k=>`<div class="x-ck" style="gap:14px;flex-wrap:wrap"><b style="min-width:110px">${esc(KIDS[k].name.split(' ')[0])}</b><label class="x-ck"><input type="checkbox" data-so="${k}|almuerzo" ${opt(k).almuerzo?'checked':''}> Almuerzo</label><label class="x-ck"><input type="checkbox" data-so="${k}|tareas" ${opt(k).tareas?'checked':''}> Tareas dirigidas</label></div>`).join('')}</fieldset>
  <div class="tipbad" id="xve2" role="alert"></div><button class="btn" style="margin-top:12px">Guardar valores</button></form></div></div>`};
 c.M.financiera=vw=>{
  const upd=(id,st)=>{const a=pays(),p=a.find(x=>x.id===id);p.st=st;p.nota=($(`[data-pn="${id}"]`,vw)||{value:''}).value.trim();p.apr=Date.now();store.set('bhs_pay',a);audit((st==='Aprobado'?'Aprobó':'Rechazó')+' un pago de '+money(p.total)+' de '+KIDS[p.kid].name);toast(st==='Aprobado'?'Pago aprobado':'Pago rechazado');c.draw()};
  $$('[data-pa]',vw).forEach(b=>b.onclick=()=>upd(b.dataset.pa,'Aprobado'));$$('[data-pr]',vw).forEach(b=>b.onclick=()=>upd(b.dataset.pr,'Rechazado'));
  $('#xvl',vw).onsubmit=e=>{e.preventDefault();const o={};for(const i of ['matricula','pension','almuerzo','tareas','dia']){const v=parseInt($('#xv_'+i,vw).value.replace(/\D/g,''),10);if(!(v>0)){$('#xve2',vw).textContent='Escribe solo números mayores que cero en cada valor.';return}o[i]=v}
   if(o.dia>28){$('#xve2',vw).textContent='El día de vencimiento debe estar entre 1 y 28.';return}
   store.set('bhs_fin',o);const so={};$$('[data-so]',vw).forEach(x=>{const [k,s]=x.dataset.so.split('|');(so[k]=so[k]||{})[s]=x.checked});store.set('bhs_finopt',so);audit('Actualizó los valores de Financiera');toast('Valores guardados');c.draw()}};
}
});
