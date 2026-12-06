/* Portal BHS · Fase 6 · M: familias. Datos de contacto con aprobación, excusas con soporte, boletín para imprimir o guardar en PDF y recordatorio de pagos.
   Demostración: todo vive en el navegador. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,KIDS,USERS,TABS,L,ICON,esc,DIAS}=c;
const DB=c.db,fd=c.fd;
const SID={'5001':'Crespo|3º#0','5002':'Crespo|Preescolar#0','5003':'Crespo|11º#0'};
const fdate=t=>new Date(t).toLocaleDateString('es-CO',{day:'numeric',month:'short'});
const fdl=s=>new Date(s+'T12:00:00').toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'});

/* ================= Mis datos (acudiente) y aprobación (administración) ================= */
L.misdatos='Mis datos';
ICON.misdatos='<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>';
const chg=()=>store.get('bhs_chg')||[];
const FLD={c1:'Celular del acudiente',mail:'Correo',dir:'Dirección',barrio:'Barrio',eps:'EPS',alergia:'Alergias',cond:'Condiciones a tener en cuenta','em.n':'Contacto de emergencia','em.cel':'Celular de emergencia'};
const val=(f,k)=>k==='c1'?f.ac1.cel:k==='mail'?f.ac1.mail:k==='em.n'?f.em.n:k==='em.cel'?f.em.cel:f[k];
const show=(k,v)=>k==='c1'||k==='em.cel'?fd.fmtC(v):v;
if(R==='acudiente'){
 const t=TABS.acudiente;if(!t.includes('misdatos'))t.splice(Math.max(0,t.indexOf('tramites'))+1,0,'misdatos');
 V.misdatos=()=>{const k=c.kid,sid=SID[k];if(!sid)return '<div class="vacio"><h3>Aún no hay ficha</h3><p style="margin:0">Pide a tu sede que la cree.</p></div>';
  const f=fd.F(sid),mine=chg().filter(x=>x.sid===sid).slice(0,4),pend=mine.find(x=>x.st==='Pendiente');
  const row=(id,lab,v,ex='')=>`<div class="field"><label for="${id}">${lab}</label><input id="${id}" value="${esc(v)}" ${ex}></div>`;
  return `<div class="band"><form class="plain" id="xmd" novalidate><h3>Datos de ${esc(KIDS[k].name)}</h3>
  <p class="x-p">Mantén estos datos al día para que podamos avisarte y atender una emergencia. ${pend?'<b>Tus cambios están en revisión.</b>':'Los cambios los aprueba la administración de tu sede.'}</p>
  ${row('xm1','Tu celular',f.ac1.cel,'inputmode="numeric" maxlength="10"')}${row('xm2','Tu correo',f.ac1.mail,'type="email"')}${row('xm3','Dirección',f.dir,'maxlength="80"')}${row('xm4','Barrio',f.barrio,'maxlength="40"')}
  <div class="field"><label for="xm5">EPS</label><select id="xm5">${[...new Set([...fd.EPS,'Otra'])].map(e=>`<option ${e===f.eps?'selected':''}>${e}</option>`).join('')}</select></div>
  ${row('xm6','Alergias',f.alergia,'maxlength="80"')}${row('xm7','Condiciones a tener en cuenta',f.cond,'maxlength="80"')}
  ${row('xm8','Contacto de emergencia',f.em.n,'maxlength="60"')}${row('xm9','Celular de emergencia',f.em.cel,'inputmode="numeric" maxlength="10"')}
  <div class="tipbad" id="xme" role="alert"></div><button class="btn" ${pend?'disabled':''}>Enviar para aprobación</button></form>
  <div class="plain"><h3>Mis cambios</h3><ul class="rows">${mine.map(x=>`<li><div>${Object.keys(x.f).map(q=>FLD[q]).join(', ')}<small>${fdate(x.t)}${x.nota?' · '+esc(x.nota):''}</small></div><span class="tagp ${x.st==='Aprobado'?'t-ok':x.st==='Rechazado'?'t-late':'t-pend'}">${x.st==='Pendiente'?'En revisión':x.st}</span></li>`).join('')||'<li><div>Aún no has enviado cambios<small>Aquí verás si se aprobaron.</small></div></li>'}</ul></div></div>`};
 c.M.misdatos=vw=>{const f=$('#xmd',vw);if(!f)return;f.onsubmit=e=>{e.preventDefault();const sid=SID[c.kid],cur=fd.F(sid),ch={},er=$('#xme',vw);
  const g=i=>$('#xm'+i,vw).value.trim();const ok=v=>/^3\d{9}$/.test(v);
  const nv={c1:g(1),mail:g(2),dir:g(3),barrio:g(4),eps:g(5),alergia:g(6),cond:g(7),'em.n':g(8),'em.cel':g(9)};
  if(!ok(nv.c1)||!ok(nv['em.cel'])){er.textContent='Un celular debe tener 10 números y empezar por 3.';return}
  if(nv.mail&&!/^\S+@\S+\.\S+$/.test(nv.mail)){er.textContent='Revisa el correo. Debe tener @ y un dominio.';return}
  Object.keys(nv).forEach(k=>{if(String(nv[k])!==String(val(cur,k)))ch[k]=nv[k]});
  if(!Object.keys(ch).length){er.textContent='No cambiaste ningún dato.';return}
  const a=chg();a.unshift({id:'c'+Date.now(),sid,by:dni,kid:c.kid,f:ch,t:Date.now(),st:'Pendiente',nota:''});store.set('bhs_chg',a.slice(0,60));
  audit(`Pidió cambiar datos de ${KIDS[c.kid].name}: ${Object.keys(ch).map(q=>FLD[q]).join(', ')}`);toast('Enviamos tus cambios. La administración los revisa.');c.draw()}};
}
if(R==='admin'&&u.cargo==='administrativo'&&V.estudiantes){
 const base=V.estudiantes;
 const pend=()=>chg().filter(x=>x.st==='Pendiente'&&DB.grupo(x.sid.split('#')[0]).sede&&(u.sedes||DB.SEDES).includes(DB.grupo(x.sid.split('#')[0]).sede));
 V.estudiantes=()=>{const p=pend();return (p.length?`<div class="plain x-chg" style="margin-bottom:20px"><h3>Cambios por aprobar <span class="badge" style="display:inline-grid">${p.length}</span></h3><ul class="x-chl">${p.map(x=>{const f=fd.F(x.sid);return `<li><b>${esc(f.nombre)} · ${esc(f.grupo)}</b><small>Pedido por ${esc(USERS[x.by]?USERS[x.by].name:x.by)} el ${fdate(x.t)}</small><ul class="x-kv">${Object.entries(x.f).map(([k,v])=>`<li><span>${FLD[k]}</span><b>${esc(show(k,String(val(f,k))))} → ${esc(show(k,v))}</b></li>`).join('')}</ul><div class="acts" style="justify-content:flex-start"><button class="btn x-sm" data-xap="${x.id}">Aprobar</button><button class="btn line x-sm" data-xre="${x.id}">Rechazar</button></div></li>`}).join('')}</ul></div>`:'')+base()};
 c.on('estudiantes',vw=>{
  const set=(id,st,nota)=>{const a=chg(),x=a.find(q=>q.id===id);if(!x)return;x.st=st;x.nota=nota;store.set('bhs_chg',a);
   if(st==='Aprobado'){const o=fd.ov(),n=o[x.sid]||{};Object.entries(x.f).forEach(([k,v])=>{if(k==='c1')n.c1=v;else if(k==='mail')n.mail=v;else if(k==='em.n'){n.em=n.em||{};n.em.n=v}else if(k==='em.cel'){n.em=n.em||{};n.em.cel=v}else n[k]=v});n.upd=0;o[x.sid]=n;store.set('bhs_fichas',o)}
   audit(`${st==='Aprobado'?'Aprobó':'Rechazó'} los cambios de datos de ${fd.F(x.sid).nombre}`);toast(st==='Aprobado'?'Cambios aplicados a la ficha':'Cambios rechazados');c.draw()};
  $$('[data-xap]',vw).forEach(b=>b.onclick=()=>set(b.dataset.xap,'Aprobado','Aprobado por administración'));
  $$('[data-xre]',vw).forEach(b=>b.onclick=()=>set(b.dataset.xre,'Rechazado','Revisa los datos y vuelve a enviarlos'))});
}

/* ================= Excusas con soporte ================= */
const MOT=['Enfermedad','Cita médica','Calamidad familiar','Trámite o viaje','Otro'];
const shrink=f=>new Promise((ok,no)=>{
 if(f.type==='application/pdf'){if(f.size>250000)return no('El PDF pesa más de 250 KB. Toma una foto del documento.');const r=new FileReader();r.onload=()=>ok({type:'pdf',url:r.result,name:f.name});r.onerror=()=>no('No pude leer el archivo.');r.readAsDataURL(f);return}
 if(!/^image\//.test(f.type))return no('Adjunta una foto o un PDF.');
 const u2=URL.createObjectURL(f),im=new Image();im.onload=()=>{const s=Math.min(1,900/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u2);ok({type:'img',url:cv.toDataURL('image/jpeg',.7),name:f.name})};
 im.onerror=()=>no('No pude leer esa imagen.');im.src=u2});
const reqsAll=()=>c.reqs?c.reqs():(store.get('bhs_req')||[]);
const kidKey=()=>R==='estudiante'?({'2002':'5003'})[dni]:c.kid;
if(R==='acudiente'){
 const base=V.asistencia;
 V.asistencia=()=>{const k=c.kid,mine=reqsAll().filter(r=>r.tipo==='Justificación de inasistencia'&&r.kid===k&&r.fecha).slice(0,4),hoy=new Date().toISOString().slice(0,10);
  return base()+`<div class="band" style="margin-top:30px"><form class="plain" id="xex" novalidate><h3>Avisar una falta</h3><p class="x-p">Cuéntanos por qué ${esc(KIDS[k].name)} no pudo asistir y adjunta el soporte. El director de grupo lo revisa y la falta queda justificada.</p>
  <div class="field"><label for="xed1">Día de la falta</label><input id="xed1" type="date" max="${hoy}" value="${hoy}"></div>
  <div class="field"><label for="xem1">Motivo</label><select id="xem1">${MOT.map(m=>`<option>${m}</option>`).join('')}</select></div>
  <div class="field"><label for="xet">Detalle <span class="x-opt">(opcional)</span></label><textarea id="xet" rows="2" maxlength="200"></textarea></div>
  <div class="field"><label for="xef">Foto de la incapacidad o del soporte <span class="x-opt">(opcional)</span></label><input id="xef" type="file" accept="image/*,application/pdf" capture="environment"></div>
  <img id="xep" alt="Vista previa del soporte" hidden style="max-width:100%;max-height:200px;border-radius:12px;margin-bottom:10px">
  <div class="tipbad" id="xee" role="alert"></div><button class="btn">Enviar aviso</button></form>
  <div class="plain"><h3>Mis avisos</h3><ul class="rows">${mine.map(r=>`<li><div>${esc(fdl(r.fecha))}<small>${esc(r.motivo)}${r.adj?' · con soporte':''}${r.nota?' · '+esc(r.nota):''}</small></div><span class="tagp ${r.st==='Lista'?'t-ok':r.st==='Rechazada'?'t-late':'t-pend'}">${r.st==='Lista'?'Justificada':r.st==='Rechazada'?'Rechazada':'En revisión'}</span></li>`).join('')||'<li><div>Aún no has avisado ninguna falta<small>Aquí verás el estado de cada aviso.</small></div></li>'}</ul></div></div>`};
 c.on('asistencia',vw=>{const f=$('#xex',vw);if(!f)return;let adj=null;const er=$('#xee',vw);
  $('#xef',vw).onchange=e=>{adj=null;er.textContent='';const fl=e.target.files[0];$('#xep',vw).hidden=true;if(!fl)return;shrink(fl).then(a=>{adj=a;if(a.type==='img'){$('#xep',vw).src=a.url;$('#xep',vw).hidden=false}},m=>{er.textContent=m;e.target.value=''})};
  f.onsubmit=e=>{e.preventDefault();const fecha=$('#xed1',vw).value;if(!fecha){er.textContent='Elige el día de la falta.';return}
   const a=reqsAll(),k=c.kid;if(a.some(r=>r.tipo==='Justificación de inasistencia'&&r.kid===k&&r.fecha===fecha&&r.st!=='Rechazada')){er.textContent='Ya avisaste esa falta. Mira el estado abajo.';return}
   const mo=$('#xem1',vw).value,tx=$('#xet',vw).value.trim();
   const n={id:'x'+Date.now(),by:dni,kid:k,tipo:'Justificación de inasistencia',det:`${fdl(fecha)} · ${mo}${tx?'. '+tx:''}`,fecha,motivo:mo,adj,t:Date.now(),st:'Recibida',nota:''};
   const all=[n,...a];let n2=0;all.forEach(r=>{if(r.adj&&++n2>6)r.adj=null});
   try{store.set('bhs_req',all)}catch(_){all.forEach(r=>{r.adj=null});store.set('bhs_req',all);toast('Guardé el aviso sin la foto: no hay espacio.')}
   audit(`Avisó una falta de ${KIDS[k].name} (${fecha})`);toast('Aviso enviado al director de grupo');c.draw()}});
}
const viewAdj=a=>{c.sheet(`<h2>Soporte adjunto</h2>${a.type==='img'?`<img src="${a.url}" alt="Soporte de la excusa" style="max-width:100%;border-radius:12px">`:`<p class="x-p">${esc(a.name||'Documento PDF')}</p><a class="btn" href="${a.url}" download="${esc(a.name||'soporte.pdf')}">Descargar PDF</a>`}<div class="acts" style="margin-top:12px"><button class="btn line" id="xcl2">Cerrar</button></div>`);$('#xcl2').onclick=()=>$('#xsheet').close()};
/* director de grupo: revisar excusas */
if(R==='docente'&&V.migrupo){
 const base=V.migrupo;
 const mineEx=()=>{const gs=DB.dirGroups(dni).map(g=>g.id);return reqsAll().filter(r=>r.tipo==='Justificación de inasistencia'&&r.fecha&&gs.includes(DB.gidOfKid(r.kid)))};
 V.migrupo=()=>{const l=mineEx().filter(r=>r.st==='Recibida'||r.st==='En revisión');
  return base()+(l.length?`<div class="plain" style="margin-top:20px"><h3>Excusas por revisar <span class="badge" style="display:inline-grid">${l.length}</span></h3><ul class="x-chl">${l.map(r=>`<li><b>${esc(KIDS[r.kid].name)}</b><small>${esc(fdl(r.fecha))} · ${esc(r.motivo)}</small>${r.det?`<p class="x-small" style="margin:4px 0">${esc(r.det)}</p>`:''}<div class="acts" style="justify-content:flex-start">${r.adj?`<button class="btn line x-sm" data-xad="${r.id}">Ver soporte</button>`:''}<button class="btn x-sm" data-xok="${r.id}">Justificar</button><button class="btn line x-sm" data-xno="${r.id}">Rechazar</button></div></li>`).join('')}</ul></div>`:'')};
 c.on('migrupo',vw=>{const set=(id,st,nota)=>{const a=reqsAll(),r=a.find(x=>x.id===id);if(!r)return;r.st=st;r.nota=nota;store.set('bhs_req',a);audit(`${st==='Lista'?'Justificó':'Rechazó'} la falta de ${KIDS[r.kid].name} (${r.fecha})`);toast(st==='Lista'?'Falta justificada. La familia ya lo ve.':'Excusa rechazada');c.draw()};
  $$('[data-xok]',vw).forEach(b=>b.onclick=()=>set(b.dataset.xok,'Lista','Justificada por el director de grupo'));
  $$('[data-xno]',vw).forEach(b=>b.onclick=()=>set(b.dataset.xno,'Rechazada','Habla con el director de grupo'));
  $$('[data-xad]',vw).forEach(b=>b.onclick=()=>{const r=reqsAll().find(x=>x.id===b.dataset.xad);if(r&&r.adj)viewAdj(r.adj)})});
}
if(R==='admin'){c.on('solicitudes',vw=>{const a=reqsAll();$$('[data-rg]',vw).forEach(b=>{const r=a.find(x=>x.id===b.dataset.rg);if(r&&r.adj){const x=document.createElement('button');x.className='linkbtn';x.textContent='Ver soporte';x.onclick=()=>viewAdj(r.adj);b.closest('.x-req').querySelector('.x-rh').after(x)}})})}

/* ================= Boletín para imprimir o guardar en PDF ================= */
if((R==='estudiante'||R==='acudiente')&&V.notas){
 const base=V.notas;
 V.notas=()=>base()+`<div class="acts" style="justify-content:flex-start;margin-top:20px"><button class="btn line" id="xbol">Boletín: imprimir o guardar en PDF</button></div>`;
 c.on('notas',vw=>{const b=$('#xbol',vw);if(!b)return;b.onclick=()=>{const g=c.grades();if(!g){toast('Aún no hay notas para el boletín');return}
  const s=c.subj(),pr=g.map(r=>c.avg(r.p)).filter(x=>x!=null),tot=pr.reduce((a,x)=>a+x,0)/pr.length;
  let p=$('#xpe');if(!p){p=document.createElement('div');p.id='xpe';p.className='x-printable x-pe';document.body.append(p)}
  p.innerHTML=`<div style="display:flex;gap:14px;align-items:center;border-bottom:3px solid #2A2778;padding-bottom:10px;margin-bottom:12px"><img src="../assets/logo-beverlyhills-180.png" alt="" style="width:64px"><div><h1 style="margin:0;font-size:1.4em">Beverly Hills School</h1><div>Boletín de calificaciones · ${new Date().getFullYear()}</div></div></div>
  <p><b>${esc(s.name)}</b> · Grado ${esc(s.grade)}${s.sede?' · Sede '+esc(s.sede):''}</p>
  <table><thead><tr><th>Asignatura</th><th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>Promedio</th></tr></thead><tbody>${g.map(r=>`<tr><td>${esc(r.s)}</td>${r.p.map(x=>`<td>${x==null?'–':Number(x).toFixed(1)}</td>`).join('')}<td><b>${c.avg(r.p)==null?'–':c.avg(r.p).toFixed(1)}</b></td></tr>`).join('')}</tbody></table>
  <p><b>Promedio general: ${tot.toFixed(1)}</b> (escala de 1 a 10). Los periodos en blanco aún no se cierran.</p>
  <p style="margin-top:40px;display:flex;gap:40px"><span style="flex:1;border-top:1px solid #000;padding-top:4px">Director de grupo</span><span style="flex:1;border-top:1px solid #000;padding-top:4px">Coordinación</span></p>
  <p style="font-size:.8em">Generado el ${new Date().toLocaleString('es-CO')}. Documento informativo; el oficial lo firma el colegio.</p>`;
  audit('Generó el boletín de '+s.name);document.body.classList.add('x-prt');setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove('x-prt'),300)},60)}})
}

/* ================= Recordatorio de pagos ================= */
c.remindDays=()=>(store.get('bhs_remind')||{})[dni]||7;
if(R==='acudiente'&&V.financiera){
 const base=V.financiera;
 V.financiera=()=>{const d=c.remindDays();return `<div class="plain" style="margin-bottom:20px"><h3>Recordatorio de vencimientos</h3><p class="x-p">Te avisamos en el resumen del día cuando una cuota esté cerca de vencer.</p><div class="seg" role="group" aria-label="Días de anticipación">${[1,3,7].map(n=>`<button data-xrd="${n}" aria-pressed="${n===d}">${n===1?'1 día antes':n+' días antes'}</button>`).join('')}</div></div>`+base()};
 c.on('financiera',vw=>$$('[data-xrd]',vw).forEach(b=>b.onclick=()=>{const o=store.get('bhs_remind')||{};o[dni]=+b.dataset.xrd;store.set('bhs_remind',o);toast('Te recordaremos '+(+b.dataset.xrd===1?'1 día':b.dataset.xrd+' días')+' antes');c.draw()}));
}
});
