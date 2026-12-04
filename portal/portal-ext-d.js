/* Portal BHS · Fase 3B: entrega de tareas, justificar inasistencias, autorizaciones, panel de curso, metas, auditoría. Demostración. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,isStud,KIDS,TASKS,TABS,L,ICON,esc,doneTasks}=c;
const ins=(a,id,after)=>{const i=a.indexOf(after);a.splice(i<0?a.length:i+1,0,id)};
if(R==='acudiente')ins(TABS[R],'autoriz','observador');
if(R==='docente')ins(TABS[R],'curso','notas');
Object.assign(L,{autoriz:'Permisos',curso:'Mi curso'});
Object.assign(ICON,{autoriz:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',curso:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'});
const cur=()=>isStud?dni:c.kid;
const nm=id=>id==='2001'?'Camila Torres':(KIDS[id]?KIDS[id].name:id);

/* ---- entrega de tareas con archivo ---- */
const delivs=()=>store.get('bhs_deliv')||[];
const baseT=V.tareas;
V.tareas=()=>{
 const b=baseT();if(R!=='estudiante'&&R!=='acudiente')return b;
 const pend=TASKS.filter(t=>c.stRank(t)==='pend'),mine=delivs().filter(d=>d.by===dni);
 return b+`<div class="band" style="margin-top:34px"><form class="plain" id="xdf" novalidate><h3>Entregar una tarea</h3>${pend.length?`<div class="field"><label for="xdt">Tarea</label><select id="xdt">${pend.map(t=>`<option value="${t.id}">${esc(t.t)} · ${esc(t.s)}</option>`).join('')}</select></div>
 <div class="field"><label for="xdfile">Archivo (PDF, Word o imagen, hasta 5 MB)</label><input id="xdfile" type="file" accept=".pdf,.docx,.jpg,.jpeg,.png,.webp"></div>
 <div class="field"><label for="xdc">Comentario <span class="x-opt">(opcional)</span></label><textarea id="xdc" rows="2" maxlength="200"></textarea></div><div class="tipbad" id="xde" role="alert"></div><button class="btn">Entregar</button>`:'<div class="vacio"><h3>No tienes tareas pendientes</h3><p style="margin:0">Cuando haya nuevas podrás entregarlas aquí.</p></div>'}</form>
 <div class="plain"><h3>Mis entregas</h3><ul class="rows">${mine.map(d=>`<li><div>${esc(d.title)}<small>${esc(d.name)} · ${new Date(d.t).toLocaleDateString('es-CO',{day:'numeric',month:'short'})}</small></div><span class="tagp ${d.late?'t-late':'t-ok'}">${d.late?'Tarde':'A tiempo'}</span></li>`).join('')||'<li><div>Aún no has entregado archivos</div></li>'}</ul></div></div>`};
c.on('tareas',vw=>{const f=$('#xdf',vw);if(!f||!$('#xdt',vw))return;
 f.onsubmit=async e=>{e.preventDefault();const fl=$('#xdfile',vw).files[0],er=$('#xde',vw);
  if(!fl){er.textContent='Elige el archivo que vas a entregar.';return}
  if(fl.size>5*1024*1024){er.textContent='El archivo pesa más de 5 MB. Comprímelo e inténtalo de nuevo.';return}const fe=await BHSSec.checkFile(fl);if(fe){er.textContent=fe;$('#xdfile',vw).value='';return}
  const t=TASKS.find(x=>x.id==$('#xdt',vw).value),a=delivs();a.unshift({by:dni,task:t.id,title:t.t,name:BHSSec.cleanName(fl.name),c:BHSSec.cleanText($('#xdc',vw).value,200).trim(),t:Date.now(),late:t.due<new Date(new Date().setHours(0,0,0,0))});store.set('bhs_deliv',a);
  doneTasks.add(t.id);store.set('bhs_done',[...doneTasks]);audit('Entregó "'+t.t+'" con archivo');toast('Tarea entregada');c.draw()}});

/* ---- justificar inasistencia ---- */
const baseA=V.asistencia;
V.asistencia=()=>{const b=baseA();if(R!=='estudiante'&&R!=='acudiente')return b;
 const mine=c.reqs().filter(r=>r.by===dni&&r.tipo==='Justificación de inasistencia');
 return b+`<div class="band" style="margin-top:34px"><form class="plain" id="xjf" novalidate><h3>Justificar una inasistencia</h3><div class="field"><label for="xjd">Fecha de la falta</label><input id="xjd" type="date" max="${new Date().toISOString().slice(0,10)}"></div>
 <div class="field"><label for="xjm">Motivo</label><select id="xjm"><option>Salud o cita médica</option><option>Calamidad familiar</option><option>Viaje o trámite</option><option>Otro</option></select></div>
 <div class="field"><label for="xjs">Soporte <span class="x-opt">(opcional)</span></label><input id="xjs" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp"></div><div class="tipbad" id="xje" role="alert"></div><button class="btn">Enviar justificación</button></form>
 <div class="plain"><h3>Mis justificaciones</h3><ul class="rows">${mine.map(r=>`<li><div>${esc(r.det)}<small>${new Date(r.t).toLocaleDateString('es-CO',{day:'numeric',month:'short'})}${r.nota?' · '+esc(r.nota):''}</small></div><span class="tagp ${r.st==='Lista'?'t-ok':r.st==='Rechazada'?'t-late':'t-pend'}">${r.st==='Lista'?'Aceptada':r.st}</span></li>`).join('')||'<li><div>No has enviado justificaciones</div></li>'}</ul></div></div>`};
c.on('asistencia',vw=>{const f=$('#xjf',vw);if(!f)return;f.onsubmit=e=>{e.preventDefault();const d=$('#xjd',vw).value;if(!d){$('#xje',vw).textContent='Elige la fecha de la falta.';return}if(!BHSSec.valid.date(d)||new Date(d+'T00:00:00')>new Date()||Date.now()-new Date(d+'T00:00:00')>90*864e5){$('#xje',vw).textContent='La fecha debe ser de los últimos 90 días.';return}if(!['Salud o cita médica','Calamidad familiar','Viaje o trámite','Otro'].includes($('#xjm',vw).value))return;
 const s=$('#xjs',vw).files[0],a=c.reqs();a.unshift({id:'r'+Date.now(),by:dni,kid:isStud?null:c.kid,tipo:'Justificación de inasistencia',det:`Falta del ${d}. Motivo: ${$('#xjm',vw).value}${s?'. Soporte: '+BHSSec.cleanName(s.name):''}`,t:Date.now(),st:'Recibida',nota:''});store.set('bhs_req',a);audit('Envió una justificación de inasistencia');toast('Justificación enviada');c.draw()}});

/* ---- autorizaciones ---- */
const AUT=[['salida','Salida pedagógica al Castillo de San Felipe','Viernes, con transporte del colegio. Regreso a la hora de salida.'],['fotos','Uso de fotos en actividades del colegio','Imágenes del estudiante en la página del colegio y redes, sin nombres completos.'],['datos','Tratamiento de datos personales','Uso de los datos del estudiante para fines académicos según la Ley 1581 de 2012.']];
const auth=()=>store.get('bhs_auth')||{};
V.autoriz=()=>{const k=c.kid,a=auth();return `<div class="plain"><h3>Permisos de ${esc(nm(k))}</h3><p class="x-p">Decide cada permiso. Puedes cambiarlo cuando quieras; queda el historial.</p><ul class="x-reqs">${AUT.map(([id,t,d])=>{const v=a[k+'|'+id];return `<li class="x-req"><div class="x-rh"><div><b>${t}</b><small>${d}</small></div>${v?`<span class="tagp ${v.st==='si'?'t-ok':'t-late'}">${v.st==='si'?'Autorizado':'No autorizado'}</span>`:'<span class="tagp t-pend">Pendiente</span>'}</div>
 <div class="acts" style="justify-content:flex-start;margin-top:10px"><button class="btn ${v&&v.st==='si'?'':'line'}" data-au="${id}|si">Autorizo</button><button class="btn line" data-au="${id}|no">No autorizo</button></div>${v?`<p class="x-small" style="margin:8px 0 0">Última decisión: ${new Date(v.t).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</p>`:''}</li>`}).join('')}</ul></div>`};
c.M.autoriz=vw=>$$('[data-au]',vw).forEach(b=>b.onclick=()=>{const [id,st]=b.dataset.au.split('|'),a=auth();a[c.kid+'|'+id]={st,t:Date.now()};store.set('bhs_auth',a);audit('Respondió el permiso "'+id+'" para '+nm(c.kid)+': '+st);toast(st==='si'?'Permiso autorizado':'Permiso no autorizado');c.draw()});

/* ---- panel de curso (docente) ---- */
const EST=['Camila Torres','Juan Díaz','Valeria Ruiz','Samuel Ortega','Isabela Cruz'];
const rows=()=>{const s=store.get('bhs_tg')||{};return EST.map((n,r)=>{const p=[0,1,2,3].map(cc=>{const v=parseFloat(String(s[r+'-'+cc]||'').replace(',','.'));return isNaN(v)?null:v});return {n,p,a:c.avg(p)}})};
V.curso=()=>{const rs=rows(),min=c.params().min,con=rs.filter(r=>r.a!=null),prom=con.length?con.reduce((x,r)=>x+r.a,0)/con.length:null,rk=con.filter(r=>r.a<min);
 const bk=[['Bajo (menos de '+min.toFixed(1).replace('.',',')+')',x=>x<min],['Básico',x=>x>=min&&x<8],['Alto',x=>x>=8&&x<9],['Superior',x=>x>=9]].map(([l,f])=>[l,con.filter(r=>f(r.a)).length]);
 return `<div class="counters"><div><b class="num">${prom==null?'-':prom.toFixed(1).replace('.',',')}</b><span>promedio del curso</span></div><div><b class="num">${rk.length}</b><span>en riesgo</span></div><div><b class="num">${EST.length-con.length}</b><span>sin notas aún</span></div></div>
 <div class="band" style="margin-top:30px"><div class="plain"><h3>Distribución de notas</h3>${bk.map(([l,n])=>`<div class="x-hz"><span>${l}</span><i style="--w:${con.length?(n/con.length*100).toFixed(0):0}%"></i><b class="num">${n}</b></div>`).join('')}<p class="x-small">Se calcula con las notas que escribes en la pestaña Notas.</p></div>
 <div class="plain"><h3>Estudiantes en riesgo</h3><ul class="rows">${rk.map(r=>`<li><div>${esc(r.n)}<small>Promedio ${r.a.toFixed(1).replace('.',',')}</small></div><span class="tagp t-late">En riesgo</span></li>`).join('')||'<li><div>Nadie por debajo del mínimo<small>Aparecerán aquí si el promedio baja.</small></div></li>'}</ul>
 <div class="acts" style="justify-content:flex-start;margin-top:12px"><button class="btn line" id="xcsv">Exportar notas (CSV)</button></div></div></div>`};
const dl=(name,txt)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+txt],{type:'text/csv'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
c.M.curso=vw=>$('#xcsv',vw).onclick=()=>{dl('notas-9A-matematicas.csv',BHSSec.csvRow(['Estudiante','Periodo 1','Periodo 2','Periodo 3','Periodo 4','Promedio'])+'\n'+rows().map(r=>BHSSec.csvRow([r.n,...r.p.map(x=>x==null?'':x),r.a==null?'':r.a.toFixed(1)])).join('\n'));audit('Exportó las notas de 9º A');toast('Archivo descargado')};

/* ---- metas de nota (estudiante) ---- */
const meta=()=>(store.get('bhs_meta')||{})[dni]||{};
const baseN=V.notas;
V.notas=()=>{const b=baseN();if(!isStud||!c.grades())return b;const m=meta();
 return b+`<div class="plain" style="margin-top:30px"><h3>Mis metas</h3><p class="x-p">Elige la nota que quieres sacar en cada materia y mira cuánto te falta.</p>${c.grades().map((r,i)=>{const a=c.avg(r.p),g=m[r.s]||8,ok=a>=g;return `<div class="x-meta"><label for="xm${i}">${r.s}</label><input id="xm${i}" data-mt="${esc(r.s)}" type="number" min="1" max="10" step="0.5" value="${g}" aria-label="Meta en ${esc(r.s)}"><div class="x-mb"><i style="width:${Math.min(100,a/g*100).toFixed(0)}%" class="${ok?'ok':''}"></i></div><b class="num">${c.f1(a)}</b><span class="tagp ${ok?'t-ok':'t-pend'}">${ok?'Lograda':'Faltan '+(g-a).toFixed(1).replace('.',',')}</span></div>`}).join('')}</div>`};
c.on('notas',vw=>$$('[data-mt]',vw).forEach(i=>i.onchange=()=>{const v=Math.min(10,Math.max(1,parseFloat(i.value)||8)),o=store.get('bhs_meta')||{};(o[dni]=o[dni]||{})[i.dataset.mt]=v;store.set('bhs_meta',o);c.draw()}));

/* ---- auditoría: buscar y exportar ---- */
c.on('historial',vw=>{const h=$('h3',vw);if(!h)return;const bar=document.createElement('div');bar.className='x-tools';
 bar.innerHTML='<input id="xhq" placeholder="Buscar en el historial" aria-label="Buscar en el historial"><button class="btn line" id="xhe">Exportar CSV</button>';h.after(bar);
 $('#xhq',vw).oninput=e=>{const q=c.norm(e.target.value);$$('li',vw).forEach(l=>l.hidden=q&&!c.norm(l.textContent).includes(q))};
 $('#xhe',vw).onclick=()=>{const a=store.get('bhs_audit')||[];dl('historial-portal-bhs.csv',BHSSec.csvRow(['Fecha','Usuario','Acción'])+'\n'+a.map(x=>BHSSec.csvRow([new Date(x.t).toLocaleString('es-CO'),x.who,x.act])).join('\n'));toast('Archivo descargado')}});
});
