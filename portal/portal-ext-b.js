/* Portal BHS · módulos B: plan de notas, lista de asistencia, mensajes, evaluación docente,
   constructor de horarios, alertas y avisos, buscador, tema oscuro e instalación. Modo demostración. */
BHS.use(function(c){
const {$,$$,store,toast,audit,fmt,f1,avg,V,R,u,dni,isStud,KIDS,USERS,TASKS,SUBJ,TABS,L,esc,DIAS,SLOTS,PRE,CATS}=c;
const ST5=['Camila Torres','Juan Díaz','Valeria Ruiz','Samuel Ortega','Isabela Cruz'];
const hoyK=()=>new Date().toISOString().slice(0,10);

/* ================= PLAN PORCENTUAL (docente) ================= */
const PLAN0=[{n:'Tareas',p:20},{n:'Quices',p:20},{n:'Taller en clase',p:20},{n:'Examen del periodo',p:30},{n:'Actitud y participación',p:10}];
const plans=()=>store.get('bhs_plan')||{};
let pp=1;
V.plan=()=>{
 const pl=plans()[pp]||PLAN0.map(x=>({...x})),pub=(store.get('bhs_planpub')||{})[pp],sum=pl.reduce((a,x)=>a+(+x.p||0),0);
 return `<div class="plain"><h3>Plan de notas, 9º A Matemáticas</h3><p class="x-p">Define cuánto vale cada actividad del periodo. Los estudiantes y sus familias verán este plan en Notas cuando lo publiques.</p>
 <div class="seg" role="group" aria-label="Periodo">${[1,2,3,4].map(n=>`<button data-pp="${n}" aria-pressed="${n===pp}">Periodo ${n}</button>`).join('')}</div>
 <div class="x-plan" id="xpl">${pl.map((x,i)=>`<div class="x-prow"><input data-pn="${i}" value="${esc(x.n)}" aria-label="Actividad ${i+1}" maxlength="40"><label class="x-pct"><input data-pv="${i}" inputmode="numeric" value="${x.p}" aria-label="Porcentaje de ${esc(x.n)}"><span>%</span></label><button class="btn line" data-pd="${i}" aria-label="Quitar ${esc(x.n)}">Quitar</button></div>`).join('')}</div>
 <div class="x-meter" aria-live="polite"><div class="x-mb"><i style="width:${Math.min(sum,100)}%" class="${sum===100?'ok':sum>100?'bad':''}"></i></div><b class="num ${sum===100?'ok':'bad'}">${sum} %</b><span>${sum===100?'Listo para publicar':sum>100?'Te pasaste por '+(sum-100)+' %':'Faltan '+(100-sum)+' %'}</span></div>
 <div class="acts" style="justify-content:flex-start;margin-top:14px"><button class="btn line" id="xpa">Agregar actividad</button><button class="btn" id="xpp" ${sum===100?'':'disabled'}>${pub?'Actualizar plan publicado':'Publicar plan'}</button>${pub?'<span class="tagp t-ok">Publicado</span>':''}</div></div>`};
c.M.plan=vw=>{
 const read=()=>$$('.x-prow',vw).map(r=>({n:$('[data-pn]',r).value.trim()||'Actividad',p:parseInt($('[data-pv]',r).value,10)||0}));
 const save=pl=>{const a=plans();a[pp]=pl;store.set('bhs_plan',a)};
 $$('[data-pp]',vw).forEach(b=>b.onclick=()=>{pp=+b.dataset.pp;c.draw()});
 $('#xpa',vw).onclick=()=>{const pl=read();pl.push({n:'Nueva actividad',p:0});save(pl);c.draw()};
 $$('[data-pd]',vw).forEach(b=>b.onclick=()=>{const pl=read();pl.splice(+b.dataset.pd,1);save(pl);c.draw()});
 const upd=()=>{const pl=read(),sum=pl.reduce((a,x)=>a+x.p,0);save(pl);const m=$('.x-meter',vw);$('i',m).style.width=Math.min(sum,100)+'%';$('i',m).className=sum===100?'ok':sum>100?'bad':'';const b=$('b',m);b.textContent=sum+' %';b.className='num '+(sum===100?'ok':'bad');$('span',m).textContent=sum===100?'Listo para publicar':sum>100?'Te pasaste por '+(sum-100)+' %':'Faltan '+(100-sum)+' %';$('#xpp',vw).disabled=sum!==100};
 $$('.x-prow input',vw).forEach(i=>i.oninput=upd);
 $('#xpp',vw).onclick=()=>{const pub=store.get('bhs_planpub')||{};pub[pp]=true;store.set('bhs_planpub',pub);audit('Publicó el plan de notas del periodo '+pp);toast('Plan publicado para el periodo '+pp);c.draw()};
};
/* los estudiantes y familias ven el plan publicado */
const baseN2=V.notas;
V.notas=()=>{const b=baseN2();if(R==='docente'||R==='admin'||!c.grades())return b;const pub=store.get('bhs_planpub')||{},ps=[1,2,3,4].filter(n=>pub[n]);if(!ps.length)return b;const pl=plans();
 return b+`<div class="plain" style="margin-top:30px"><h3>Plan de notas de Matemáticas</h3><p class="x-p">Así se reparte cada periodo según tu docente.</p>${ps.map(n=>`<details class="x-pd"><summary>Periodo ${n}</summary><ul class="x-pl">${(pl[n]||PLAN0).map(x=>`<li><span>${esc(x.n)}</span><i style="--w:${x.p}%"></i><b class="num">${x.p} %</b></li>`).join('')}</ul></details>`).join('')}</div>`};

/* ================= LISTA DE ASISTENCIA (docente) ================= */
const EST=[['p','Presente'],['t','Tarde'],['f','Falta'],['e','Excusa']];
const listas=()=>store.get('bhs_lista')||{};
const pr=()=>Object.assign({faltas:3,vencidas:3,bajo:true,correo:true,wa:false},(c.params().alertas||{}));
V.lista=()=>{
 const d=hoyK(),cur=listas()[d]||{},n=ST5.length,cnt=k=>ST5.filter(s=>(cur[s]||'p')===k).length;
 return `<div class="plain"><h3>Lista de hoy, 9º A Matemáticas</h3><p class="x-p">${new Date().toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})}. Marca solo quién no está presente. Al guardar se avisa a las familias según las reglas de Alertas.</p>
 <div class="acts" style="justify-content:flex-start;margin-bottom:10px"><button class="btn line" id="xall">Todos presentes</button></div>
 <ul class="x-lista">${ST5.map((s,i)=>`<li><span class="x-nm"><i class="x-av">${s[0]}</i>${s}</span><div class="x-opts" role="radiogroup" aria-label="Asistencia de ${s}">${EST.map(([k,l])=>`<button role="radio" aria-checked="${(cur[s]||'p')===k}" data-s="${i}" data-st="${k}" class="x-o x-o-${k}">${l}</button>`).join('')}</div></li>`).join('')}</ul>
 <div class="x-meter"><b class="num" id="xsum">${cnt('p')+cnt('t')} de ${n}</b><span>presentes (incluye llegadas tarde)</span></div>
 <div class="acts" style="justify-content:flex-start;margin-top:14px"><button class="btn" id="xsl">Guardar lista</button>${listas()[d]?'<span class="tagp t-ok">Guardada hoy</span>':''}</div></div>`};
c.M.lista=vw=>{
 const cur=Object.assign({},listas()[hoyK()]||{});
 const sum=()=>{const p=ST5.filter(s=>['p','t'].includes(cur[s]||'p')).length;$('#xsum',vw).textContent=p+' de '+ST5.length};
 $$('.x-o',vw).forEach(b=>b.onclick=()=>{const s=ST5[+b.dataset.s];cur[s]=b.dataset.st;$$(`.x-o[data-s="${b.dataset.s}"]`,vw).forEach(x=>x.setAttribute('aria-checked',x===b));sum()});
 $('#xall',vw).onclick=()=>{ST5.forEach(s=>cur[s]='p');$$('.x-o',vw).forEach(x=>x.setAttribute('aria-checked',x.dataset.st==='p'));sum()};
 $('#xsl',vw).onclick=()=>{
  ST5.forEach(s=>{if(!cur[s])cur[s]='p'});const a=listas();a[hoyK()]=cur;store.set('bhs_lista',a);
  const rule=pr(),al=store.get('bhs_alerts')||[];let made=0;
  ST5.forEach(s=>{const total=Object.values(a).filter(l=>l[s]==='f').length;if(cur[s]==='f'&&total>=rule.faltas){al.unshift({t:Date.now(),who:s,txt:`${s} suma ${total} faltas en Matemáticas. Se avisó a su acudiente por ${rule.wa?'el portal, correo y WhatsApp':rule.correo?'el portal y correo':'el portal'}.`});made++}else if(cur[s]==='f'){al.unshift({t:Date.now(),who:s,txt:`Falta de ${s} hoy. Aviso al acudiente por el portal.`})}});
  store.set('bhs_alerts',al.slice(0,60));audit('Guardó la lista de asistencia de 9º A');toast(made?'Lista guardada. Alertas enviadas: '+made:'Lista guardada');c.draw()};
};
/* los estudiantes ven los registros de clase en Asistencia */
const baseA=V.asistencia;
V.asistencia=()=>{const b=baseA();if(!isStud)return b;const a=listas(),ks=Object.keys(a).sort().reverse().slice(0,6);if(!ks.length)return b;const nm={p:'Presente',t:'Llegada tarde',f:'Falta',e:'Excusa'};
 return b+`<div class="plain" style="margin-top:30px"><h3>Registrado en clase</h3><ul class="rows">${ks.map(k=>`<li><div>Matemáticas<small>${new Date(k+'T12:00:00').toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'short'})}</small></div><span class="tagp ${a[k]['Camila Torres']==='f'?'t-late':a[k]['Camila Torres']==='t'?'t-pend':'t-ok'}">${nm[a[k]['Camila Torres']||'p']}</span></li>`).join('')}</ul></div>`};

/* ================= MENSAJES ================= */
const DOC={'3001':'Luis Herrera · Matemáticas'};
const contacts=()=>{const all=Object.keys(USERS).filter(k=>k!==dni);
 if(R==='docente')return all;return all.filter(k=>USERS[k].role==='docente'||USERS[k].role==='admin')};
const tkey=(a,b)=>[a,b].sort().join('_');
const SEEDM=()=>({[tkey('1001','3001')]:[{f:'3001',t:Date.now()-3*864e5,x:'Buenos días, señora Marta. Sofía entregó muy bien el taller de fracciones.'},{f:'1001',t:Date.now()-3*864e5+36e5,x:'Muchas gracias, profe. Seguiremos reforzando en casa.'}]});
const thr=()=>store.get('bhs_msgs')||SEEDM();
let ct=null;
const cname=k=>k==='4001'?'Coordinación BHS':(DOC[k]||USERS[k].name);
V.mensajes=()=>{
 const cs=contacts(),t=thr();if(!ct||!cs.includes(ct))ct=null;
 const last=k=>{const m=(t[tkey(dni,k)]||[]).slice(-1)[0];return m?(m.f===dni?'Tú: ':'')+m.x:'Escribe el primer mensaje'};
 return `<div class="x-msg ${ct?'open':''}"><div class="x-ml plain"><h3>Conversaciones</h3><ul class="x-cl">${cs.map(k=>`<li><button data-ck="${k}" aria-pressed="${k===ct}"><i class="x-av">${esc(cname(k)[0])}</i><span><b>${esc(cname(k))}</b><small>${esc(last(k))}</small></span></button></li>`).join('')}</ul></div>
 <div class="x-mc plain">${ct?`<div class="x-mh"><button class="linkbtn x-mback" id="xmb">‹ Volver</button><h3>${esc(cname(ct))}</h3></div><div class="x-bub" id="xbub">${(t[tkey(dni,ct)]||[]).map(m=>`<p class="${m.f===dni?'me':''}">${esc(m.x)}<small>${new Date(m.t).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</small></p>`).join('')||'<p class="x-empty">Todavía no hay mensajes. Presenta tu consulta con claridad y respeto.</p>'}</div>
 <form id="xmf" class="x-send"><input id="xmi" placeholder="Escribe un mensaje" maxlength="400" autocomplete="off" aria-label="Mensaje"><button class="btn">Enviar</button></form><p class="x-small" style="margin:8px 0 0">Los mensajes quedan registrados y la coordinación puede revisarlos.</p>`:'<div class="vacio"><h3>Elige una conversación</h3><p style="margin:0">Aquí puedes escribir a docentes y a coordinación.</p></div>'}</div></div>`};
c.M.mensajes=vw=>{
 $$('[data-ck]',vw).forEach(b=>b.onclick=()=>{ct=b.dataset.ck;c.draw()});
 const mb=$('#xmb',vw);if(mb)mb.onclick=()=>{ct=null;c.draw()};
 const f=$('#xmf',vw);if(f){const bub=$('#xbub',vw);bub.scrollTop=bub.scrollHeight;
  f.onsubmit=e=>{e.preventDefault();const i=$('#xmi',vw),x=i.value.trim();if(!x)return;const t=thr(),k=tkey(dni,ct);(t[k]=t[k]||[]).push({f:dni,t:Date.now(),x});store.set('bhs_msgs',t);audit('Envió un mensaje a '+cname(ct));
   const p=document.createElement('p');p.className='me';p.innerHTML=esc(x)+'<small>ahora</small>';bub.append(p);bub.scrollTop=bub.scrollHeight;i.value='';i.focus()}}
};

/* ================= EVALUACIÓN DOCENTE ================= */
const DOCS=[['Luis Herrera','Matemáticas'],['Ana Gómez','Español'],['Pedro Salcedo','Inglés'],['Rosa Barrios','Ciencias']];
const QS0=['Explica los temas con claridad','Es respetuoso(a) con los estudiantes','Llega puntual y aprovecha la clase','Retroalimenta las tareas y los exámenes a tiempo','Resuelve las dudas con paciencia'];
const evcfg=()=>Object.assign({open:true,q:QS0},store.get('bhs_evalcfg')||{});
const evals=()=>store.get('bhs_evals')||[];
const evdone=()=>store.get('bhs_evdone')||{};
let evd=null;
V.evaluar=()=>{
 const cf=evcfg(),done=evdone()[dni]||[];
 if(!cf.open)return `<div class="plain"><h3>Evaluación docente</h3><div class="vacio"><h3>La evaluación está cerrada</h3><p style="margin:0">Coordinación la abrirá de nuevo cuando empiece el siguiente periodo de evaluación.</p></div></div>`;
 if(evd!=null){const d=DOCS[evd];return `<form class="plain" id="xef" novalidate><h3>${d[0]}, ${d[1]}</h3><p class="x-p">Califica de 1 (muy mal) a 5 (excelente). Es anónima: coordinación solo ve promedios por docente.</p>
 ${cf.q.map((q,i)=>`<fieldset class="x-q5"><legend>${esc(q)}</legend><div role="radiogroup">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="q${i}" value="${n}"><span>${n}</span></label>`).join('')}</div></fieldset>`).join('')}
 <div class="tipbad" id="xet" role="alert"></div><div class="acts" style="justify-content:flex-start"><button class="btn" type="submit">Enviar evaluación</button><button class="btn line" type="button" id="xec">Cancelar</button></div></form>`}
 return `<div class="plain"><h3>Evalúa a tus docentes</h3><p class="x-p">Tu opinión ayuda a mejorar las clases. Responde con honestidad: nadie verá tu nombre.</p>
 <ul class="rows">${DOCS.map((d,i)=>`<li><div>${d[0]}<small>${d[1]}</small></div>${done.includes(d[0])?'<span class="tagp t-ok">Enviada</span>':`<button class="btn line" data-ev="${i}">Evaluar</button>`}</li>`).join('')}</ul></div>`};
c.M.evaluar=vw=>{
 $$('[data-ev]',vw).forEach(b=>b.onclick=()=>{evd=+b.dataset.ev;c.draw()});
 const f=$('#xef',vw);if(!f)return;const cf=evcfg();
 $('#xec',vw).onclick=()=>{evd=null;c.draw()};
 f.onsubmit=e=>{e.preventDefault();const a=cf.q.map((_,i)=>{const r=f.querySelector(`input[name=q${i}]:checked`);return r?+r.value:0});
  if(a.includes(0)){$('#xet',vw).textContent='Falta responder '+a.filter(x=>!x).length+' pregunta(s).';return}
  const d=DOCS[evd][0],ev=evals();ev.push({doc:d,a,t:Date.now()});store.set('bhs_evals',ev);const dn=evdone();(dn[dni]=dn[dni]||[]).push(d);store.set('bhs_evdone',dn);audit('Envió una evaluación docente');toast('Gracias. Evaluación enviada');evd=null;c.draw()};
};
/* admin: configurar y ver resultados */
const SEEDEV={'Luis Herrera':[4.6,4.8,4.7,4.3,4.6],'Ana Gómez':[4.2,4.5,4.4,3.9,4.3],'Pedro Salcedo':[4.0,4.3,4.5,4.1,4.2],'Rosa Barrios':[4.4,4.6,4.2,4.0,4.5]};
V.evaluaciones=()=>{
 const cf=evcfg(),ev=evals();
 const res=DOCS.map(([n,m])=>{const mine=ev.filter(e=>e.doc===n),base=SEEDEV[n];const prom=cf.q.map((_,i)=>{const vals=mine.map(e=>e.a[i]).filter(Boolean);const seed=(base[i]||4)*6;return (vals.reduce((a,x)=>a+x,0)+seed)/(vals.length+6)});return {n,m,prom,k:mine.length+6}});
 return `<div class="band"><div class="plain"><h3>Periodo de evaluación</h3><p class="x-p">Cuando está abierta, los estudiantes de 6º a 11º ven la pestaña Evaluar con sus docentes.</p>
 <div class="acts" style="justify-content:flex-start"><button class="btn ${cf.open?'line':''}" id="xeo">${cf.open?'Cerrar evaluación':'Abrir evaluación'}</button><span class="tagp ${cf.open?'t-ok':'t-pend'}">${cf.open?'Abierta':'Cerrada'}</span></div>
 <h3 style="margin-top:22px">Preguntas</h3><ol class="x-ql">${cf.q.map((q,i)=>`<li><input data-qi="${i}" value="${esc(q)}" aria-label="Pregunta ${i+1}" maxlength="90"></li>`).join('')}</ol><button class="btn line" id="xqs">Guardar preguntas</button></div>
 <div class="plain"><h3>Resultados por docente</h3><p class="x-p">Promedio de 1 a 5. Las cifras mezclan datos de ejemplo con las evaluaciones enviadas en esta demostración.</p>
 ${res.map(r=>{const t=r.prom.reduce((a,x)=>a+x,0)/r.prom.length;return `<div class="x-res"><div class="x-rt"><b>${r.n}</b><small>${r.m} · ${r.k} respuestas</small><span class="num x-rv">${t.toFixed(1).replace('.',',')}</span></div><div class="x-bars">${r.prom.map((v,i)=>`<div title="${esc(cf.q[i])}"><i style="--w:${(v/5*100).toFixed(0)}%"></i><span>${v.toFixed(1).replace('.',',')}</span></div>`).join('')}</div></div>`}).join('')}</div></div>`};
c.M.evaluaciones=vw=>{
 $('#xeo',vw).onclick=()=>{const cf=evcfg();cf.open=!cf.open;store.set('bhs_evalcfg',cf);audit((cf.open?'Abrió':'Cerró')+' la evaluación docente');toast(cf.open?'Evaluación abierta':'Evaluación cerrada');c.draw()};
 $('#xqs',vw).onclick=()=>{const cf=evcfg();cf.q=$$('[data-qi]',vw).map(i=>i.value.trim()||'Pregunta');store.set('bhs_evalcfg',cf);audit('Editó las preguntas de la evaluación docente');toast('Preguntas guardadas');c.draw()};
};

/* ================= HORARIOS (admin) ================= */
const GRADOS=['Preescolar','3º','9º','10º'];
let hg='9º';
V.horarios=()=>{
 const g=c.getSched(hg),b=hg==='Preescolar'?PRE:SUBJ,pub=!!(store.get('bhs_sched')||{})[hg];
 const dup=[];g.forEach((row,d)=>{const seen={};row.forEach(s=>{seen[s]=(seen[s]||0)+1});Object.keys(seen).filter(s=>seen[s]>1).forEach(s=>dup.push(`${DIAS[d]}: ${s} se repite ${seen[s]} veces`))});
 return `<div class="plain"><h3>Constructor de horarios</h3><p class="x-p">Elige el grado, ajusta cada franja y publica. Familias y estudiantes lo ven al instante en Agenda.</p>
 <div class="seg" role="group" aria-label="Grado">${GRADOS.map(x=>`<button data-hg="${x}" aria-pressed="${x===hg}">${x}</button>`).join('')}</div>
 <div style="overflow-x:auto"><table class="x-hb"><thead><tr><th>Hora</th>${DIAS.map(d=>`<th>${d}</th>`).join('')}</tr></thead><tbody>${SLOTS.map((t,s)=>`<tr><th class="num">${t}</th>${DIAS.map((_,d)=>`<td><select data-hd="${d}" data-hs="${s}" aria-label="${DIAS[d]} ${t}">${b.map(x=>`<option ${x===g[d][s]?'selected':''}>${x}</option>`).join('')}</select></td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <div class="x-warn" id="xw" role="status">${dup.length?'<b>Revisa:</b> '+dup.join('; '):'<span class="ok">Sin choques: ninguna materia se repite el mismo día.</span>'}</div>
 <div class="acts" style="justify-content:flex-start;margin-top:14px"><button class="btn" id="xhp">Publicar horario de ${hg}</button><button class="btn line" id="xhr">Restablecer</button>${pub?'<span class="tagp t-ok">Personalizado</span>':'<span class="tagp t-pend">Horario base</span>'}</div></div>`};
c.M.horarios=vw=>{
 $$('[data-hg]',vw).forEach(b=>b.onclick=()=>{hg=b.dataset.hg;c.draw()});
 const read=()=>DIAS.map((_,d)=>SLOTS.map((_,s)=>$(`[data-hd="${d}"][data-hs="${s}"]`,vw).value));
 $$('.x-hb select',vw).forEach(s=>s.onchange=()=>{const g=read(),dup=[];g.forEach((row,d)=>{const seen={};row.forEach(x=>{seen[x]=(seen[x]||0)+1});Object.keys(seen).filter(x=>seen[x]>1).forEach(x=>dup.push(`${DIAS[d]}: ${x} se repite ${seen[x]} veces`))});$('#xw',vw).innerHTML=dup.length?'<b>Revisa:</b> '+esc(dup.join('; ')):'<span class="ok">Sin choques: ninguna materia se repite el mismo día.</span>'});
 $('#xhp',vw).onclick=()=>{const o=store.get('bhs_sched')||{};o[hg]=read();store.set('bhs_sched',o);audit('Publicó el horario de '+hg);toast('Horario de '+hg+' publicado');c.draw()};
 $('#xhr',vw).onclick=()=>{const o=store.get('bhs_sched')||{};delete o[hg];store.set('bhs_sched',o);audit('Restableció el horario de '+hg);toast('Horario restablecido');c.draw()};
};

/* ================= ALERTAS, REGLAS Y AUDIENCIA (admin) ================= */
const GR12=['Preescolar','1º','2º','3º','4º','5º','6º','7º','8º','9º','10º','11º'],CNT=[34,38,36,37,35,33,40,36,34,32,30,28];
const aud=(g,rol)=>{const idx=g==='Todos'?GR12.map((_,i)=>i):[GR12.indexOf(g)];let n=0,fam=0;idx.forEach(i=>{const small=i<=5;if(rol==='familias'&&!small)return;if(rol==='estudiantes'&&small)return;n+=CNT[i]});
 if(rol==='docentes')n=g==='Todos'?24:Math.max(3,Math.round(24/12*3));
 const ver=Math.round(n*.78),wa=Math.round(n*.46);return {n,ver,wa}};
V.config=()=>{
 const p=c.params(),r=pr(),al=store.get('bhs_alerts')||[];
 return `<div class="band"><form class="plain" id="xcf" novalidate><h3>Notas y alertas</h3>
 <div class="field"><label for="xmn">Nota mínima para aprobar</label><input id="xmn" inputmode="decimal" value="${p.min.toFixed(1)}"></div>
 <fieldset class="x-fs"><legend>Peso de cada periodo (debe sumar 100 %)</legend><div class="x-w4">${p.pesos.map((w,i)=>`<label>P${i+1}<input data-w="${i}" inputmode="numeric" value="${w}"></label>`).join('')}</div></fieldset>
 <div class="field"><label for="xaf">Avisar a la familia desde la falta número</label><input id="xaf" inputmode="numeric" value="${r.faltas}"></div>
 <div class="field"><label for="xav">Avisar cuando acumule tareas vencidas</label><input id="xav" inputmode="numeric" value="${r.vencidas}"></div>
 <label class="x-ck"><input type="checkbox" id="xab" ${r.bajo?'checked':''}> Avisar si el promedio de una materia baja del mínimo</label>
 <label class="x-ck"><input type="checkbox" id="xac" ${r.correo?'checked':''}> Enviar también por correo al acudiente</label>
 <label class="x-ck"><input type="checkbox" id="xaw" ${r.wa?'checked':''}> Enviar también por WhatsApp (solo a quien autorizó)</label>
 <div class="tipbad" id="xcet" role="alert"></div><button class="btn" style="margin-top:10px">Guardar reglas</button></form>
 <div><div class="plain"><h3>Vista previa de audiencia</h3><p class="x-p">Mira a cuántas personas llegaría un comunicado antes de publicarlo. Cifras de ejemplo.</p>
 <div class="field"><label for="xg">Grado</label><select id="xg"><option>Todos</option>${GR12.map(g=>`<option>${g}</option>`).join('')}</select></div>
 <div class="field"><label for="xr">Destinatarios</label><select id="xr"><option value="familias">Familias (Preescolar a 5º)</option><option value="estudiantes">Estudiantes (6º a 11º)</option><option value="docentes">Docentes</option></select></div>
 <div class="x-aud" id="xau" aria-live="polite"></div></div>
 <div class="plain" style="margin-top:30px"><h3>Alertas enviadas</h3><ul class="rows">${al.slice(0,6).map(a=>`<li><div>${esc(a.txt)}<small>${new Date(a.t).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</small></div></li>`).join('')||'<li><div>Aún no se ha enviado ninguna<small>Aparecerán cuando un docente guarde una lista con faltas.</small></div></li>'}</ul></div></div></div>`};
c.M.config=vw=>{
 const f=$('#xcf',vw);
 f.onsubmit=e=>{e.preventDefault();const t=$('#xcet',vw),mn=parseFloat($('#xmn',vw).value.replace(',','.')),w=$$('[data-w]',vw).map(i=>parseInt(i.value,10)||0),fa=parseInt($('#xaf',vw).value,10),ve=parseInt($('#xav',vw).value,10);
  if(!(mn>=1&&mn<=10)){t.textContent='La nota mínima debe estar entre 1,0 y 10,0.';return}
  if(w.reduce((a,x)=>a+x,0)!==100){t.textContent='Los pesos de los periodos deben sumar 100 %. Ahora suman '+w.reduce((a,x)=>a+x,0)+' %.';return}
  if(!(fa>=1)||!(ve>=1)){t.textContent='Los umbrales deben ser números desde 1.';return}
  t.textContent='';store.set('bhs_params',{min:mn,pesos:w,alertas:{faltas:fa,vencidas:ve,bajo:$('#xab',vw).checked,correo:$('#xac',vw).checked,wa:$('#xaw',vw).checked}});audit('Cambió las reglas de notas y alertas');toast('Reglas guardadas')};
 const upd=()=>{const a=aud($('#xg',vw).value,$('#xr',vw).value);$('#xau',vw).innerHTML=`<div><b class="num">${a.n}</b><span>personas recibirán el aviso en el portal</span></div><div><b class="num">${a.ver}</b><span>con correo verificado</span></div><div><b class="num">${a.wa}</b><span>con WhatsApp autorizado</span></div>`};
 $('#xg',vw).onchange=upd;$('#xr',vw).onchange=upd;upd();
};

/* ================= PREFERENCIAS DE AVISOS Y TEMA (Mi cuenta) ================= */
const prefs=()=>Object.assign({cats:Object.keys(CATS),portal:true,correo:true,wa:false,sil:true},(store.get('bhs_prefs')||{})[dni]||{});
const baseC=V.cuenta;
V.cuenta=()=>{
 const p=prefs(),th=store.get('bhs_theme')||'auto';
 return baseC()+`<div class="band" style="margin-top:30px"><div class="plain"><h3>Qué avisos quieres recibir</h3><form id="xpf"><fieldset class="x-fs"><legend>Categorías</legend><div class="x-cats">${Object.keys(CATS).map(k=>`<label class="x-ck"><input type="checkbox" data-pc="${k}" ${p.cats.includes(k)||k==='Urgente'?'checked':''} ${k==='Urgente'?'disabled':''}> ${k}</label>`).join('')}</div><p class="x-small" style="margin:6px 0 0">Los avisos urgentes siempre te llegan.</p></fieldset>
  <fieldset class="x-fs"><legend>Por dónde</legend><label class="x-ck"><input type="checkbox" checked disabled> En el portal</label><label class="x-ck"><input type="checkbox" id="xpc" ${p.correo?'checked':''}> Por correo</label><label class="x-ck"><input type="checkbox" id="xpw" ${p.wa?'checked':''}> Por WhatsApp (si lo autorizaste)</label><label class="x-ck"><input type="checkbox" id="xps" ${p.sil?'checked':''}> No avisar entre 9 p. m. y 6 a. m.</label></fieldset>
  <button class="btn line">Guardar preferencias</button></form></div>
 <div class="plain"><h3>Apariencia</h3><div class="seg" role="group" aria-label="Tema">${[['auto','Sistema'],['light','Claro'],['dark','Oscuro']].map(([k,l])=>`<button data-th="${k}" aria-pressed="${k===th}">${l}</button>`).join('')}</div><p class="x-small" style="margin:10px 0 0">El modo oscuro cuida la vista de noche y ahorra batería en pantallas OLED.</p>
  <h3 style="margin-top:24px">Instalar la app</h3><p class="x-p" id="xih">Instala el portal en tu pantalla de inicio para abrirlo como una app.</p><button class="btn line" id="xib">Instalar Portal BHS</button></div></div>`};
c.on('cuenta',vw=>{
 $('#xpf',vw).onsubmit=e=>{e.preventDefault();const a=store.get('bhs_prefs')||{};a[dni]={cats:$$('[data-pc]',vw).filter(x=>x.checked).map(x=>x.dataset.pc),portal:true,correo:$('#xpc',vw).checked,wa:$('#xpw',vw).checked,sil:$('#xps',vw).checked};store.set('bhs_prefs',a);audit('Cambió sus preferencias de avisos');toast('Preferencias guardadas')};
 $$('[data-th]',vw).forEach(b=>b.onclick=()=>{setTheme(b.dataset.th);$$('[data-th]',vw).forEach(x=>x.setAttribute('aria-pressed',x===b))});
 const ib=$('#xib',vw);ib.onclick=install;
 if(standalone()){ib.disabled=true;ib.textContent='Ya está instalada';}
});

/* ================= TEMA ================= */
const dq=matchMedia('(prefers-color-scheme: dark)');
const setTheme=t=>{store.set('bhs_theme',t);applyTheme()};
const applyTheme=()=>{const t=store.get('bhs_theme')||'auto',d=t==='dark'||(t==='auto'&&dq.matches);document.documentElement.dataset.theme=d?'dark':'light';const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#14132f':'#2A2778';const b=$('#xtheme');if(b){b.setAttribute('aria-pressed',d);b.setAttribute('aria-label',d?'Cambiar a modo claro':'Cambiar a modo oscuro')}};
dq.addEventListener&&dq.addEventListener('change',applyTheme);

/* ================= INSTALAR (PWA) ================= */
let dp=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const ios=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;banner()});
addEventListener('appinstalled',()=>{dp=null;const b=$('#xinst');if(b)b.remove();toast('Portal BHS instalado')});
async function install(){
 if(dp){dp.prompt();await dp.userChoice;dp=null;return}
 if(ios()){toast('En Safari toca Compartir y luego "Añadir a pantalla de inicio"');return}
 toast('Abre el menú del navegador y elige "Instalar app"');
}
function banner(){
 if(standalone()||store.get('bhs_inst')||$('#xinst'))return;
 if(!dp&&!ios())return;
 const d=document.createElement('div');d.id='xinst';d.className='x-inst';d.setAttribute('role','region');d.setAttribute('aria-label','Instalar la app');
 d.innerHTML=`<img src="../assets/logo-beverlyhills-180.png" alt=""><div><b>Instala Portal BHS</b><small>${ios()&&!dp?'En Safari: Compartir, luego "Añadir a pantalla de inicio".':'Ábrelo como una app, sin buscar el enlace.'}</small></div>${ios()&&!dp?'':'<button class="btn" id="xii">Instalar</button>'}<button class="x-x" id="xid" aria-label="Cerrar">×</button>`;
 document.body.append(d);const i=$('#xii',d);if(i)i.onclick=async()=>{await install();d.remove()};$('#xid',d).onclick=()=>{store.set('bhs_inst',1);d.remove()};
}

/* ================= BUSCADOR (Ctrl+K) ================= */
let sd=null;
function openSearch(){
 if(!sd){sd=document.createElement('dialog');sd.className='x-sd';sd.setAttribute('aria-label','Buscar en el portal');
  sd.innerHTML='<input id="xsi" placeholder="Buscar secciones, comunicados, tareas…" aria-label="Buscar" autocomplete="off"><ul id="xsr" role="listbox"></ul><p class="x-small">Enter abre el primero · Esc cierra</p>';
  document.body.append(sd);
  sd.addEventListener('click',e=>{if(e.target===sd)sd.close()});
  const run=()=>{const q=c.norm($('#xsi',sd).value);const items=[];
   (TABS[R]).forEach(t=>items.push({k:'Sección',t:L[t],a:()=>c.go(t)}));
   items.push({k:'Sección',t:'Mi cuenta',a:()=>{$('#acc').click()}});
   if(R!=='docente'&&R!=='admin')TASKS.forEach(t=>items.push({k:'Tarea',t:t.t+' · '+t.s,a:()=>c.go('tareas')}));
   c.news().forEach(n=>items.push({k:'Comunicado',t:n.t,a:()=>c.go('comunicados')}));
   c.events().forEach(e=>items.push({k:'Evento',t:e.t,a:()=>c.go('agenda')}));
   if(R!=='admin')Object.keys(USERS).filter(k=>k!==dni&&['docente','admin'].includes(USERS[k].role)).forEach(k=>items.push({k:'Contacto',t:USERS[k].name,a:()=>{c.go('mensajes')}}));
   const out=items.filter(i=>(TABS[R].includes('mensajes')||i.k!=='Contacto')&&(!q||c.norm(i.t).includes(q))).slice(0,9);
   $('#xsr',sd).innerHTML=out.map((i,n)=>`<li role="option" data-n="${n}" aria-selected="${n===0}"><span class="x-sk">${i.k}</span>${esc(i.t)}</li>`).join('')||'<li class="x-none">No encontré nada con esa búsqueda.</li>';
   sd._out=out;sd._i=0};
  $('#xsi',sd).oninput=run;sd._run=run;
  sd.addEventListener('keydown',e=>{const o=sd._out||[];
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sd._i=(sd._i+(e.key==='ArrowDown'?1:-1)+o.length)%Math.max(o.length,1);$$('#xsr li',sd).forEach((l,n)=>l.setAttribute('aria-selected',n===sd._i))}
   if(e.key==='Enter'&&o[sd._i]){e.preventDefault();const a=o[sd._i].a;sd.close();a()}});
  $('#xsr',sd).addEventListener('click',e=>{const l=e.target.closest('li[data-n]');if(!l)return;const a=sd._out[+l.dataset.n].a;sd.close();a()});
 }
 $('#xsi',sd).value='';sd._run();sd.showModal();$('#xsi',sd).focus();
}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});

/* ================= ENCABEZADO: buscar, tema ================= */
c.ready(()=>{
 const who=$('.top-in .who');if(!who)return;
 const mk=(id,label,svg,fn)=>{const b=document.createElement('button');b.id=id;b.className='x-hbtn';b.type='button';b.setAttribute('aria-label',label);b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg>`;b.onclick=fn;who.before(b)};
 mk('xsearch','Buscar (Ctrl K)','<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',openSearch);
 mk('xtheme','Cambiar tema','<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>',()=>{const d=document.documentElement.dataset.theme==='dark';setTheme(d?'light':'dark')});
 applyTheme();setTimeout(banner,2500);
 const h=location.hash.slice(1);if(h&&TABS[R].includes(h))setTimeout(()=>c.go(h),450);
});
applyTheme();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
});
