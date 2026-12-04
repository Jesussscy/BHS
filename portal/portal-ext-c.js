/* Portal BHS · Fase 3A: notificaciones, recorrido, vista Familia, observador, citas, tablero y eventos de administración. Demostración. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,isStud,KIDS,USERS,TASKS,TABS,L,ICON,esc,news,fmt}=c;
const ins=(arr,id,after)=>{const i=arr.indexOf(after);arr.splice(i<0?arr.length:i+1,0,id)};
const T=TABS[R];
if(R==='acudiente'){if(u.kids.length>1)ins(T,'familia','inicio');ins(T,'observador','asistencia');ins(T,'citas','mensajes')}
if(R==='estudiante')ins(T,'observador','asistencia');
if(R==='docente'){ins(T,'observador','lista');ins(T,'citas','mensajes')}
if(R==='admin')ins(T,'eventos','horarios');
Object.assign(L,{familia:'Familia',observador:'Observador',citas:'Citas',eventos:'Eventos'});
Object.assign(ICON,{familia:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M2 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M15 15c3 0 6 1.3 6 4.5"/>',
 observador:'<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M9 11l2 2 4-4"/>',
 citas:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="2"/>',
 eventos:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'});
const dk=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const nameOf=id=>id==='2001'?'Camila Torres':(KIDS[id]?KIDS[id].name:(USERS[id]?USERS[id].name:id));
const cur=()=>c.isStud?dni:c.kid;

/* ---------- OBSERVADOR ---------- */
const obs=()=>store.get('bhs_obs')||[{id:'o1',kid:'2001',by:'3001',tipo:'positiva',txt:'Ayudó a un compañero a entender las fracciones. Muy buena actitud.',t:Date.now()-4*864e5,ack:false},{id:'o2',kid:'5001',by:'3001',tipo:'mejorar',txt:'Llegó tarde dos veces esta semana. Conviene hablarlo en casa.',t:Date.now()-2*864e5,ack:false}];
let ofk='2001';
V.observador=()=>{
 if(R==='docente'){const l=obs().filter(o=>o.by===dni).slice(0,6);
  return `<div class="band"><form class="plain" id="xof" novalidate><h3>Nueva anotación</h3><div class="field"><label for="xok">Estudiante</label><select id="xok">${['2001','5001','5002'].map(k=>`<option value="${k}">${esc(nameOf(k))}</option>`).join('')}</select></div>
  <div class="field"><label for="xot">Tipo</label><select id="xot"><option value="positiva">Positiva</option><option value="mejorar">Para mejorar</option></select></div>
  <div class="field"><label for="xox">Qué observaste</label><textarea id="xox" rows="3" maxlength="300"></textarea></div><div class="tipbad" id="xoe" role="alert"></div><button class="btn">Guardar y avisar a la familia</button></form>
  <div class="plain"><h3>Mis anotaciones</h3><ul class="rows">${l.map(o=>`<li><div>${esc(nameOf(o.kid))}<small>${esc(o.txt)}</small></div><span class="tagp ${o.ack?'t-ok':'t-pend'}">${o.ack?'Familia enterada':'Sin leer'}</span></li>`).join('')||'<li><div>Aún no hay anotaciones</div></li>'}</ul></div></div>`}
 const l=obs().filter(o=>o.kid===cur());
 return `<div class="plain"><h3>Observador de ${esc(nameOf(cur()))}</h3><p class="x-p">Anotaciones de los docentes sobre convivencia y actitud. Confirma que las leíste con "Enterado".</p>
 <ul class="x-reqs">${l.map(o=>`<li class="x-req"><div class="x-rh"><div><b>${o.tipo==='positiva'?'Anotación positiva':'Para mejorar'}</b><small>${esc(USERS[o.by].name)} · ${new Date(o.t).toLocaleDateString('es-CO',{day:'numeric',month:'short'})}</small></div><span class="tagp ${o.tipo==='positiva'?'t-ok':'t-pend'}">${o.tipo==='positiva'?'Positiva':'Mejorar'}</span></div><p style="margin:8px 0">${esc(o.txt)}</p>${o.ack?'<span class="tagp t-ok">Enterado</span>':`<button class="btn line" data-oa="${o.id}">Enterado</button>`}</li>`).join('')||'<li class="vacio"><h3>Sin anotaciones</h3><p style="margin:0">Cuando un docente escriba una, la verás aquí.</p></li>'}</ul></div>`};
c.M.observador=vw=>{
 const f=$('#xof',vw);if(f)f.onsubmit=e=>{e.preventDefault();const x=$('#xox',vw).value.trim();if(x.length<8){$('#xoe',vw).textContent='Escribe al menos una frase completa.';return}
  const a=obs();a.unshift({id:'o'+Date.now(),kid:$('#xok',vw).value,by:dni,tipo:$('#xot',vw).value,txt:x,t:Date.now(),ack:false});store.set('bhs_obs',a);audit('Registró una anotación en el observador');toast('Anotación guardada y familia avisada');c.draw()};
 $$('[data-oa]',vw).forEach(b=>b.onclick=()=>{const a=obs();a.find(o=>o.id===b.dataset.oa).ack=true;store.set('bhs_obs',a);audit('Confirmó una anotación del observador');toast('Gracias, quedó confirmado');c.draw();bell()});
};

/* ---------- CITAS ---------- */
const WHO={'3001':'Luis Herrera (Matemáticas)','4001':'Coordinación BHS'};
const cits=()=>store.get('bhs_cit')||[];
const slots=who=>{const out=[];let d=new Date(),n=0;while(out.length<12){d=new Date(d.getTime()+864e5);const g=d.getDay();if(g===0||g===6)continue;['2:00 p. m.','2:30 p. m.','3:00 p. m.'].forEach(h=>out.push({k:dk(d)+'|'+h+'|'+who,d:new Date(d),h}));if(++n>8)break}return out};
let cw='3001';
V.citas=()=>{
 if(R==='docente'||R==='admin'){const l=cits().filter(x=>x.k.endsWith('|'+dni));return `<div class="plain"><h3>Citas reservadas</h3><ul class="rows">${l.map(x=>{const [d,h]=x.k.split('|');return `<li><div>${esc(nameOf(x.by))}<small>${esc(fmt(new Date(d+'T12:00:00')))} · ${h}${x.kid?' · sobre '+esc(nameOf(x.kid)):''}</small></div></li>`}).join('')||'<li><div>No tienes citas reservadas<small>Las familias reservan en los horarios de 2:00 a 3:30 p. m.</small></div></li>'}</ul></div>`}
 const taken=new Set(cits().map(x=>x.k)),mine=cits().filter(x=>x.by===dni);
 return `<div class="band"><div class="plain"><h3>Reservar una cita</h3><div class="field"><label for="xcw">¿Con quién?</label><select id="xcw">${Object.keys(WHO).map(k=>`<option value="${k}" ${k===cw?'selected':''}>${WHO[k]}</option>`).join('')}</select></div>
 <div class="x-slots">${slots(cw).map(s=>{const t=taken.has(s.k);return `<button class="x-sl" data-sl="${s.k}" ${t?'disabled':''}><b>${esc(fmt(s.d))}</b><span>${s.h}</span></button>`}).join('')}</div></div>
 <div class="plain"><h3>Mis citas</h3><ul class="rows">${mine.map(x=>{const [d,h,w]=x.k.split('|');return `<li><div>${esc(WHO[w])}<small>${esc(fmt(new Date(d+'T12:00:00')))} · ${h}</small></div><button class="btn line" data-cx="${x.k}">Cancelar</button></li>`}).join('')||'<li><div>No tienes citas<small>Elige un horario libre a la izquierda.</small></div></li>'}</ul></div></div>`};
c.M.citas=vw=>{
 const s=$('#xcw',vw);if(s)s.onchange=()=>{cw=s.value;c.draw()};
 $$('[data-sl]',vw).forEach(b=>b.onclick=()=>{const a=cits();if(a.some(x=>x.k===b.dataset.sl))return;a.push({k:b.dataset.sl,by:dni,kid:isStud?null:c.kid,t:Date.now()});store.set('bhs_cit',a);audit('Reservó una cita');toast('Cita reservada');c.draw();bell()});
 $$('[data-cx]',vw).forEach(b=>b.onclick=()=>{store.set('bhs_cit',cits().filter(x=>x.k!==b.dataset.cx));audit('Canceló una cita');toast('Cita cancelada');c.draw()});
};

/* ---------- VISTA FAMILIA ---------- */
V.familia=()=>`<div class="plain"><h3>Resumen de la familia</h3><p class="x-p">Todo de un vistazo. Toca un hijo para ver su detalle.</p><div class="x-fam">${u.kids.map(k=>{const K=KIDS[k],g=c.GR[k],pre=K.grade==='Preescolar',pend=TASKS.filter(t=>c.stRank(t)==='pend').length,ob=obs().filter(o=>o.kid===k&&!o.ack).length;
 const av=g?c.avg(g.map(r=>c.avg(r.p))):null;
 return `<button class="x-fc" data-fk="${k}" style="--c:${K.c};--ct:${K.t}"><span class="av">${K.name[0]}</span><b>${esc(K.name)}</b><small>${K.grade} · sede ${K.sede}</small><dl><div><dt>Promedio</dt><dd class="num">${pre?'Logros':c.f1(av)}</dd></div><div><dt>Tareas</dt><dd class="num">${pre?'-':pend}</dd></div><div><dt>Observador</dt><dd class="num">${ob}</dd></div></dl></button>`}).join('')}</div></div>`;
c.M.familia=vw=>$$('[data-fk]',vw).forEach(b=>b.onclick=()=>{c.setKid(b.dataset.fk);$$('.kid',c.root).forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===b.dataset.fk));c.go('notas')});

/* ---------- TABLERO ADMIN + EVENTOS ---------- */
const baseI=V.inicio;
V.inicio=()=>{
 if(R!=='admin')return baseI();
 const rq=c.reqs(),est=c.ESTADOS.map(e=>[e,rq.filter(r=>r.st===e).length]);
 const asis=[['Preescolar',96],['1º a 5º',94],['6º a 8º',91],['9º a 11º',89]],mat=[['Matemáticas',7.1],['Español',7.6],['Inglés',7.9],['Ciencias',7.4],['Sociales',7.8]];
 const bar=(a,max,fmtv)=>a.map(([n,v])=>`<div class="x-hz"><span>${n}</span><i style="--w:${(v/max*100).toFixed(0)}%"></i><b class="num">${fmtv(v)}</b></div>`).join('');
 return baseI()+`<div class="band" style="margin-top:34px"><div class="plain"><h3>Asistencia por nivel (ejemplo)</h3>${bar(asis,100,v=>v+' %')}</div><div class="plain"><h3>Promedio por materia (ejemplo)</h3>${bar(mat,10,v=>v.toFixed(1).replace('.',','))}</div></div>
 <div class="band" style="margin-top:30px"><div class="plain"><h3>Solicitudes por estado</h3>${bar(est,Math.max(1,...est.map(x=>x[1])),v=>v)}</div><div class="plain"><h3>Pendiente por atender</h3><ul class="rows"><li><div>Solicitudes sin cerrar<small>Trámites de familias</small></div><b class="num">${rq.filter(r=>r.st==='Recibida'||r.st==='En revisión').length}</b></li><li><div>Anotaciones sin leer<small>Observador</small></div><b class="num">${obs().filter(o=>!o.ack).length}</b></li><li><div>Citas reservadas<small>Con coordinación</small></div><b class="num">${cits().filter(x=>x.k.endsWith('|4001')).length}</b></li></ul></div></div>`};
V.eventos=()=>{const ev=store.get('bhs_events')||[];return `<div class="band"><form class="plain" id="xvf" novalidate><h3>Nuevo evento</h3><div class="field"><label for="xvt">Nombre</label><input id="xvt" maxlength="80"></div><div class="field"><label for="xvd">Fecha</label><input id="xvd" type="date" value="${dk(new Date())}"></div>
 <div class="field"><label for="xvk">Categoría</label><select id="xvk">${Object.keys(c.CATS).filter(k=>k!=='Urgente').map(k=>`<option>${k}</option>`).join('')}</select></div><div class="tipbad" id="xve" role="alert"></div><button class="btn">Publicar en la agenda</button></form>
 <div class="plain"><h3>Eventos publicados</h3><ul class="rows">${ev.map((e,i)=>`<li><div>${esc(e.t)}<small>${esc(fmt(new Date(e.d+'T12:00:00')))} · ${esc(e.k)}</small></div><button class="btn line" data-ed="${i}">Quitar</button></li>`).join('')||'<li><div>No hay eventos propios<small>Los que publiques aparecen en la Agenda de todos.</small></div></li>'}</ul></div></div>`};
c.M.eventos=vw=>{
 $('#xvf',vw).onsubmit=e=>{e.preventDefault();const t=$('#xvt',vw).value.trim(),d=$('#xvd',vw).value;if(!t||!d){$('#xve',vw).textContent='Escribe el nombre y elige la fecha.';return}
  const a=store.get('bhs_events')||[];a.push({t,d,k:$('#xvk',vw).value});store.set('bhs_events',a);audit('Publicó el evento "'+t+'"');toast('Evento publicado');c.draw()};
 $$('[data-ed]',vw).forEach(b=>b.onclick=()=>{const a=store.get('bhs_events')||[];a.splice(+b.dataset.ed,1);store.set('bhs_events',a);toast('Evento quitado');c.draw()});
};

/* ---------- NOTIFICACIONES ---------- */
const nread=()=>(store.get('bhs_nread')||{})[dni]||[];
const items=()=>{const l=[];
 news().filter(n=>n.c==='Urgente').forEach(n=>l.push({id:'n'+n.id,t:n.t,s:'Comunicado urgente',go:'comunicados'}));
 if(R==='acudiente'||R==='estudiante'){TASKS.filter(t=>t.soon&&c.stRank(t)==='pend').forEach(t=>l.push({id:'t'+t.id,t:t.t,s:'Vence pronto · '+t.s,go:'tareas'}));
  c.reqs().filter(r=>r.by===dni&&r.st==='Lista').forEach(r=>l.push({id:'r'+r.id,t:r.tipo+' está lista',s:'Trámites',go:'tramites'}));
  obs().filter(o=>o.kid===cur()&&!o.ack).forEach(o=>l.push({id:'o'+o.id,t:'Nueva anotación en el observador',s:esc(USERS[o.by].name),go:'observador'}))}
 if(R==='admin')c.reqs().filter(r=>r.st==='Recibida').forEach(r=>l.push({id:'a'+r.id,t:'Solicitud nueva: '+r.tipo,s:'Solicitudes',go:'solicitudes'}));
 (store.get('bhs_alerts')||[]).slice(0,3).forEach(a=>{if(R==='admin'||R==='docente')l.push({id:'al'+a.t,t:a.txt,s:'Alerta de asistencia',go:'config'})});
 return l};
function bell(){const b=$('#xbell');if(!b)return;const n=items().filter(i=>!nread().includes(i.id)).length;let k=$('.x-bn',b);if(!k){k=document.createElement('span');k.className='x-bn';b.append(k)}k.textContent=n;k.hidden=!n;b.setAttribute('aria-label','Notificaciones'+(n?', '+n+' sin leer':''))}
let nd;
function openBell(){
 if(!nd){nd=document.createElement('dialog');nd.className='x-sd';nd.setAttribute('aria-label','Notificaciones');document.body.append(nd);nd.addEventListener('click',e=>{if(e.target===nd)nd.close()})}
 const l=items(),r=nread();
 nd.innerHTML=`<div class="x-nh"><h2>Notificaciones</h2><button class="linkbtn" id="xna">Marcar todo leído</button></div><ul class="x-nl">${l.map(i=>`<li><button data-ng="${esc(i.go)}" data-ni="${esc(i.id)}" class="${r.includes(i.id)?'':'new'}"><b>${esc(i.t)}</b><small>${esc(i.s)}</small></button></li>`).join('')||'<li class="x-none">Estás al día. No hay nada nuevo.</li>'}</ul>`;
 const mark=ids=>{const o=store.get('bhs_nread')||{};o[dni]=[...new Set([...(o[dni]||[]),...ids])];store.set('bhs_nread',o);bell()};
 $('#xna',nd).onclick=()=>{mark(l.map(i=>i.id));openBell()};
 $$('[data-ng]',nd).forEach(b=>b.onclick=()=>{mark([b.dataset.ni]);nd.close();c.go(b.dataset.ng)});
 nd.showModal();
}

/* ---------- RECORRIDO Y AYUDA ---------- */
const TOUR={acudiente:[['Elige a tu hijo','Arriba puedes cambiar entre tus hijos. Todo lo que ves cambia con él.'],['Mira lo importante','Notas, tareas, observador y comunicados están en las pestañas. La campana te avisa de lo nuevo.'],['Hazlo desde aquí','Pide certificados en Trámites, reserva citas y escribe a los docentes en Mensajes.']],
 estudiante:[['Tu carné siempre a la mano','En Carné está tu identificación con un código que cambia.'],['Planea tu semana','Agenda junta tu horario, las tareas y los eventos del colegio.'],['Calcula tus notas','En Notas puedes ver cuánto necesitas para aprobar cada materia.']],
 docente:[['Califica en tu cuadrícula','En Notas escribes de 1,0 a 10,0 y se guarda solo.'],['Define tu plan','En Plan de notas repartes los porcentajes y los publicas.'],['Asistencia y observador','Toma la lista y deja anotaciones. La familia recibe el aviso.']],
 admin:[['Tablero','Inicio resume asistencia, notas y trámites.'],['Atiende solicitudes','En Solicitudes cambias el estado y respondes a la familia.'],['Publica y configura','Comunicados, Eventos, Horarios y Alertas controlan lo que ve cada persona.']]};
function tour(force){
 const k=store.get('bhs_tour')||{};if(k[dni]&&!force)return;const st=TOUR[R];let i=0;
 const d=document.createElement('dialog');d.className='x-tour';document.body.append(d);
 const paint=()=>{d.innerHTML=`<p class="x-small">Paso ${i+1} de ${st.length}</p><h2>${st[i][0]}</h2><p>${st[i][1]}</p><div class="acts"><button class="btn line" id="xts">Saltar</button><button class="btn" id="xtn">${i<st.length-1?'Siguiente':'Empezar'}</button></div>`;
  $('#xts',d).onclick=end;$('#xtn',d).onclick=()=>{if(i<st.length-1){i++;paint()}else end()}};
 const end=()=>{const o=store.get('bhs_tour')||{};o[dni]=1;store.set('bhs_tour',o);d.close();d.remove()};
 paint();d.showModal();
}
function help(){const d=document.createElement('dialog');d.innerHTML=`<h2>Atajos</h2><ul class="rows"><li><div>Buscar en el portal</div><b>Ctrl + K</b></li><li><div>Esta ayuda</div><b>?</b></li><li><div>Cambiar de sección</div><b>← →</b></li></ul><div class="acts"><button class="btn line" id="xhr2">Ver el recorrido</button><button class="btn" id="xhc">Cerrar</button></div>`;document.body.append(d);d.showModal();
 const z=()=>{d.close();d.remove()};$('#xhc',d).onclick=z;$('#xhr2',d).onclick=()=>{z();tour(true)}}
addEventListener('keydown',e=>{if(e.key==='?'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();help()}});

c.ready(()=>{
 const s=$('#xsearch');if(!s)return;const b=document.createElement('button');b.id='xbell';b.className='x-hbtn';b.type='button';b.style.position='relative';
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6zM10 19a2 2 0 0 0 4 0"/></svg>';
 b.onclick=openBell;s.before(b);bell();setTimeout(()=>tour(false),1200);
});
});
