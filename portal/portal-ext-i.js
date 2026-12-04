/* Portal BHS · Fase 4 · I: Asistente BHS (chatbot local con los datos del portal), Resumen del día al entrar y perfil Ingeniería (reservado).
   Sin internet ni IA externa: reglas + datos. La función BHS.bot.answer(texto) queda aislada para conectar un modelo real más adelante. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,isStud,KIDS,USERS,TABS,L,ICON,esc,norm,news,doneTasks,GR,params}=c;
const DB=c.db,G=DB.grupo;

/* ================= PERFIL INGENIERÍA (reservado) ================= */
if(R==='ingeniero'){
 V.inicio=()=>`<div class="plain x-ing"><h3>Perfil técnico</h3><p class="x-p">Aquí irán los cambios del sitio y del portal: parámetros técnicos, respaldos y registros de errores. Todavía no tiene funciones.</p><ul class="rows"><li><div>Horarios, asignaciones y plan de estudios<small>Los configura coordinación, no ingeniería</small></div></li><li><div>Mensajes de los chats<small>Ingeniería no puede leerlos</small></div></li></ul></div>`;
 V.ingenieria=()=>`<div class="plain"><h3>Ingeniería</h3><p class="x-p">Reservado para la siguiente fase.</p><ul class="rows"><li><div>Cambios del sitio web</div><span class="tagp t-pend">Próximamente</span></li><li><div>Parámetros técnicos y respaldos</div><span class="tagp t-pend">Próximamente</span></li><li><div>Registro de errores</div><span class="tagp t-pend">Próximamente</span></li></ul></div>`;
 return}

/* ================= DATOS DEL USUARIO PARA EL ASISTENTE ================= */
const DN=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const fecha=d=>{const x=typeof d==='string'?new Date(d+'T12:00:00'):d;return x.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})};
const hoy0=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const sameDay=(a,b)=>DB.dkey(a)===DB.dkey(b);
const people=()=>{
 if(R==='estudiante')return [{id:dni,name:u.name,first:u.name.split(' ')[0],grade:u.grade,sede:'Crespo',gid:DB.gidOfStud(),self:true}];
 if(R==='acudiente')return u.kids.map(k=>({id:k,name:KIDS[k].name,first:KIDS[k].name.split(' ')[0],grade:KIDS[k].grade,sede:KIDS[k].sede,gid:DB.gidOfKid(k)}));
 return []};
const gradesOf=p=>{const id=p.self?dni:p.id;return GR[id]||[]};
const pend=p=>DB.tasksFor(p.grade).filter(t=>!doneTasks.has(t.id)&&t.st!=='ok');
const ALIAS=[['Matemáticas',/mate(matica)?s?\b|calculo/],['Español',/espanol|lengua|lenguaje|castellano|lectura/],['Inglés',/ingles|english/],['Ciencias',/ciencias|naturales|biologia/],['Sociales',/sociales|historia|geografia/],['Francés',/frances/],['Química',/quimica/],['Física',/fisica/],['Educación física',/(ed(ucacion)?\.? ?fisica)|deporte|gimnasia/],['Artística',/artistica|artes|dibujo/],['Informática',/informatica|sistemas|computacion|tecnologia/],['Filosofía',/filosofia/],['Geometría',/geometria/],['Ética y valores',/etica|valores/],['Religión',/religion/],['Economía y política',/economia|politica/],['Pre-ICFES',/icfes|saber 11/],['Proyecto lector',/proyecto lector/]];
const asigIn=q=>{const f=ALIAS.find(([,r])=>r.test(q));return f?f[0]:null};
const dateIn=q=>{const t=hoy0();let d=null,lab='';
 if(/pasado manana/.test(q)){d=new Date(t.getTime()+2*864e5);lab='pasado mañana'}
 else if(/manana/.test(q)){d=new Date(t.getTime()+864e5);lab='mañana'}
 else if(/\bhoy\b|ahora|ahorita/.test(q)){d=t;lab='hoy'}
 else{const i=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'].findIndex(x=>new RegExp('\\b'+x+'\\b').test(q));if(i>=0){d=new Date(t);let k=(i-d.getDay()+7)%7;if(!k&&!/\bhoy\b/.test(q))k=7;d.setDate(d.getDate()+k);lab='el '+DN[i]}}
 return d?{d,lab}:null};
const rel=d=>{const k=Math.round((d-hoy0())/864e5);return k<0?'venció hace '+(-k)+' día'+(k===-1?'':'s'):k===0?'vence hoy':k===1?'vence mañana':'vence en '+k+' días'};

/* ================= MOTOR DE RESPUESTAS ================= */
const bot={};c.bot=bot;
const A=(l,t)=>({l,t});
const kidIn=(q,ps)=>ps.find(p=>q.includes(norm(p.first)))||null;
const pick=(q,ps)=>kidIn(q,ps)||(c.kid&&ps.find(p=>p.id===c.kid))||ps[0];
const li=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
bot.answer=text=>{
 const q=norm(text).replace(/[¿?¡!.,;:]/g,' ').replace(/\s+/g,' ').trim();
 const has=r=>r.test(q);
 if(!q)return {h:'Escríbeme tu pregunta. Por ejemplo: "¿qué tareas tengo?"',chips:chipsFor()};
 if(has(/^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|ola)\b/)&&q.split(' ').length<4)return {h:`Hola, ${esc(u.name.split(' ')[0])}. ¿Qué quieres saber?`,chips:chipsFor()};
 if(has(/\b(gracias|muchas gracias|vale|ok|listo)\b/)&&q.split(' ').length<4)return {h:'Con gusto. Si necesitas algo más, aquí estoy.',chips:chipsFor()};
 if(has(/ayuda|que (puedes|sabes)|como funciona|que haces/))return {h:'Puedo responderte con los datos del portal: '+(R==='admin'?'choques de horario, grupos sin horario completo, solicitudes pendientes y carga de profesores.':R==='docente'?'tu clase de ahora, tu horario, tus grupos, la asistencia de hoy y tus mensajes.':'tareas, notas, horario, salón, inasistencias, comunicados, pagos y mensajes de tu grupo.'),chips:chipsFor()};
 return R==='admin'?adminQ(q,has):R==='docente'?docQ(q,has):famQ(q,has)};

/* ---- estudiantes y acudientes ---- */
function famQ(q,has){
 const ps=people();if(!ps.length)return {h:'No encuentro estudiantes vinculados a tu cuenta.'};
 const p=pick(q,ps),who=ps.length>1?`<b>${esc(p.first)}</b>: `:'',asig=asigIn(q),dt=dateIn(q);
 const plan=DB.subjects(p.grade);
 const need=asig&&!plan.includes(asig)&&!(asig==='Ciencias'&&plan.includes('Física'))?asig:null;
 if(need)return {h:`${who}${esc(p.grade)} no tiene ${esc(need)} en su plan. Las asignaturas de ${esc(p.grade)} son: ${esc(plan.join(', '))}.`};
 /* inasistencias */
 if(has(/falt(e|o|as|a)\b|faltado|inasisten|ausen|asistencia|llegue tarde|retardo|falla/)&&!has(/tarea|nota/)){
  const l=DB.ausentes(p.name).filter(x=>x.s!=='p');const f=l.filter(x=>x.s==='f'||x.s==='e'),t=l.filter(x=>x.s==='t');
  if(!l.length)return {h:`${who}No tiene inasistencias ni llegadas tarde registradas. Va muy bien.`,acts:[A('Ver asistencia','asistencia')]};
  const sj=f.filter(x=>!x.j).length,st={f:'falta',t:'llegada tarde',e:'excusa'};
  return {h:`${who}${f.length?`Sí. Tiene ${f.length} inasistencia${f.length>1?'s':''}`:'No tiene inasistencias'}${t.length?` y ${t.length} llegada${t.length>1?'s':''} tarde`:''}:`+li(l.slice(0,5).map(x=>`${esc(fecha(x.d))} (${st[x.s]}${x.s==='f'?x.j?', justificada':', sin justificar':''})`))+(sj?`<p>${sj===1?'Falta una por justificar.':'Faltan '+sj+' por justificar.'} ¿Quieres hacerlo ahora?</p>`:''),acts:sj?[A('Justificar una falta','asistencia')]:[A('Ver asistencia','asistencia')]}}
 /* cuánto necesito sacar */
 if(has(/(que|cuanto|cuanta) (nota )?(necesito|debo|tengo que|me toca|toca)|para pasar|pasar (la )?materia|ganar (la )?materia/)){
  const g=gradesOf(p);const rows=asig?g.filter(r=>r.s===asig||(asig==='Ciencias'&&r.s==='Física')):g;const min=params().min;
  const out=rows.map(r=>{const done=r.p.filter(x=>x!=null),miss=4-done.length;if(!miss)return `${esc(r.s)}: el año ya cerró con ${c.f1(c.avg(r.p))}.`;const need=(min*4-done.reduce((a,b)=>a+b,0))/miss;return need>10?`${esc(r.s)}: ya no alcanza el ${min.toFixed(1)}. Habla con el profesor sobre un plan de mejora.`:need<=1?`${esc(r.s)}: ya está aprobada, aunque saque lo mínimo.`:`${esc(r.s)}: necesita <b>${need.toFixed(1)}</b> en ${miss===1?'el periodo que falta':'cada uno de los '+miss+' periodos que faltan'} para llegar a ${min.toFixed(1)}.`}).slice(0,asig?3:4);
  return {h:`${who}Para pasar con ${min.toFixed(1)} o más:`+li(out),acts:[A('Calculadora de notas','notas')]}}
 /* notas */
 if(has(/nota|promedio|cuanto llevo|calificacion|como voy|boletin|periodo/)&&!has(/tarea/)){
  const g=gradesOf(p);if(!g.length)return {h:`${who}${esc(p.grade)} se evalúa por dimensiones, sin notas numéricas. Revisa el informe en Notas.`,acts:[A('Ver notas','notas')]};
  const rows=asig?g.filter(r=>r.s===asig||(asig==='Ciencias'&&r.s==='Física')):g;
  if(asig&&rows.length)return {h:`${who}`+rows.map(r=>`${esc(r.s)}: ${r.p.map((n,i)=>n==null?`P${i+1} —`:`P${i+1} <b>${c.f1(n)}</b>`).join(' · ')}. Promedio ${c.f1(c.avg(r.p))} (${c.nivel(c.avg(r.p))}).`).join('<br>'),acts:[A('Ver notas','notas')]};
  const av=g.map(r=>({s:r.s,a:c.avg(r.p)})).sort((a,b)=>a.a-b.a),tot=av.reduce((a,x)=>a+x.a,0)/av.length;
  return {h:`${who}El promedio general es <b>${c.f1(tot)}</b> (${c.nivel(tot)}). Lo más bajo: ${esc(av[0].s)} ${c.f1(av[0].a)} y ${esc(av[1].s)} ${c.f1(av[1].a)}. Lo más alto: ${esc(av[av.length-1].s)} ${c.f1(av[av.length-1].a)}.`,acts:[A('Ver notas','notas')]}}
 /* examen */
 if(has(/examen|evaluacion|parcial|quiz|simulacro|prueba/)){
  const hoy=hoy0(),ev=c.events().filter(e=>e.d>=hoy&&/examen|evaluaci|quiz|simulacro|prueba/i.test(e.t)&&(!asig||new RegExp(asig,'i').test(e.t))).sort((a,b)=>a.d-b.d).slice(0,4);
  const tq=pend(p).filter(t=>/quiz|simulacro|prueba/i.test(t.t)&&(!asig||t.s===asig));
  const l=[...ev.map(e=>`${esc(e.t)} — ${esc(fecha(e.d))}`),...tq.map(t=>`${esc(t.t)} (${esc(t.s)}) — ${esc(rel(t.due))}`)];
  return l.length?{h:`${who}Esto es lo que veo en el calendario:`+li(l),acts:[A('Abrir agenda','agenda')]}:{h:`${who}No veo exámenes programados${asig?' de '+esc(asig):''} en el calendario por ahora.`,acts:[A('Abrir agenda','agenda')]}}
 /* tareas */
 if(has(/tarea|deber|taller|entreg|pendiente|trabajo/)||(has(/que tengo/)&&has(/hacer|entregar/))){
  let l=pend(p);if(asig)l=l.filter(t=>t.s===asig);
  if(dt)l=l.filter(t=>sameDay(t.due,dt.d)||t.st==='late'&&false);
  if(has(/semana/))l=l.filter(t=>t.due-hoy0()<=7*864e5);
  l.sort((a,b)=>a.due-b.due);
  if(!l.length)return {h:`${who}No hay tareas pendientes${asig?' de '+esc(asig):''}${dt?' para '+dt.lab:''}. ¡Todo al día!`,acts:[A('Ver tareas','tareas')]};
  return {h:`${who}${l.length===1?'Hay 1 tarea pendiente':'Hay '+l.length+' tareas pendientes'}${asig?' de '+esc(asig):''}${dt?' para '+dt.lab:''}:`+li(l.slice(0,6).map(t=>`<b>${esc(t.t)}</b> (${esc(t.s)}), ${esc(rel(t.due))}${t.st==='late'?' ⚠':''}`))+(l.length>6?`<p>Y ${l.length-6} más.</p>`:''),acts:[A('Ver mis tareas','tareas')]}}
 /* director */
 if(has(/director|directora|dire de grupo/)){const gid=p.gid;return gid?{h:`${who}El director de grupo de ${esc(G(gid).n)} es <b>${esc(DB.pname(DB.dirOf(gid)))}</b>. Su salón es ${esc(DB.salLbl(DB.baseRoom(gid)))}.`,acts:[A('Abrir chats','chats')]}:{h:'No encuentro el grupo.'}}
 /* profesor de X */
 if(has(/(quien|cual) (es|son|da|dicta|me da)|profe|profesor|docente/)&&asig&&p.gid){const pr=DB.profOf(p.gid,asig);return {h:`${who}${esc(asig)} la dicta <b>${esc(DB.pname(pr))}</b>.`}}
 /* salón / piso */
 if(has(/salon|piso|donde (es|queda|tengo|voy)|aula/)){
  const rows=DB.groupDay(p.gid,dt?dt.d:hoy0()),now=new Date(),m=now.getHours()*60+now.getMinutes();
  const t=asig?rows.find(x=>x.asig===asig):(!dt?rows.find(x=>DB.tmin(x.f)>m):rows[0]);
  return t?{h:`${who}${esc(t.asig)} es a las ${t.i} en <b>${esc(DB.salLbl(t.r))}</b>${t.rep?' (reemplazo)':''}. Tu salón base es ${esc(DB.salLbl(DB.baseRoom(p.gid)))}.`,acts:[A('Ver horario','agenda')]}:{h:`${who}Su salón base es <b>${esc(DB.salLbl(DB.baseRoom(p.gid)))}</b>.`}}
 /* horario */
 if(has(/horario|clase|materias? (de|hoy|manana)|que (tengo|hay|veo|toca)|primera|siguiente|proxima|ahora/)){
  let d=dt?dt.d:hoy0(),lab=dt?dt.lab:'hoy';
  if(DB.dayIdx(d)<0){const k=(8-d.getDay())%7||1;d=new Date(d.getTime()+k*864e5);lab=(dt?dt.lab:'hoy')+' no hay clases; el lunes';}
  let rows=DB.groupDay(p.gid,d);if(asig)rows=rows.filter(x=>x.asig===asig);
  if(has(/ahora|siguiente|proxima/)&&sameDay(d,hoy0())){const m=new Date().getHours()*60+new Date().getMinutes();const n=rows.find(x=>DB.tmin(x.f)>m);return n?{h:`${who}${DB.tmin(n.i)<=m?'Ahora está en':'La siguiente clase es'} <b>${esc(n.asig)}</b> (${n.i} a ${n.f}) con ${esc(DB.pname(n.p))}, en ${esc(DB.salLbl(n.r))}.`,acts:[A('Ver horario','agenda')]}:{h:`${who}Ya no quedan clases hoy.`}}
  const extra=(!asig&&/manana|que tengo|que hay/.test(q)&&!/clase|horario/.test(q))?pend(p).filter(t=>sameDay(t.due,d)):[];
  return rows.length?{h:`${who}Clases de ${esc(lab)} (${esc(fecha(d))}):`+li(rows.map(x=>`${x.i} <b>${esc(x.asig)}</b> · ${esc(DB.pshort(x.p))} · ${esc(DB.salShort(x.r))}${x.rep?' (reemplazo)':''}`))+(extra.length?`<p>Además se entrega: ${extra.map(t=>esc(t.t)+' ('+esc(t.s)+')').join(', ')}.</p>`:''),acts:[A('Ver agenda','agenda')]}:{h:`${who}No encuentro clases${asig?' de '+esc(asig):''} ese día.`}}
 /* asignaturas */
 if(has(/asignaturas|materias|que veo|cuantas materias/))return {h:`${who}Las asignaturas de ${esc(p.grade)} son: ${esc(plan.join(', '))}.`};
 /* pagos */
 if(has(/pension|pago|pagos|debo|deuda|mora|saldo|cuota|matricula|cuanto (pago|debo)|vence/)&&R==='acudiente'&&c.finResumen){
  const r=c.finResumen(p.id),m=c.money;
  if(!r.saldo&&!r.rev)return {h:`${who}Está al día. No tiene pagos pendientes.`,acts:[A('Ver mi estado de cuenta','financiera')]};
  return {h:`${who}${r.saldo?`Saldo pendiente <b>${m(r.saldo)}</b>${r.mora?` (${r.mora} cuota${r.mora>1?'s':''} vencida${r.mora>1?'s':''})`:''}. `:''}${r.prox?`La próxima cuota es ${esc(r.prox.t)}, que vence el ${esc(fecha(r.prox.due))}. `:''}${r.rev?`Hay ${m(r.rev)} en revisión por tesorería.`:''}`,acts:[A('Ir a Financiera','financiera')]}}
 /* comunicados y chats */
 if(has(/comunicad|aviso|avisos|noticia|anuncio|informacion importante|mensaje|chat|chats|escribio|escribieron/)){
  const an=c.chat.lastAnuncios(3),nw=news().filter(n=>!(store.get('bhs_read')||[]).includes(n.id)).length,un=c.chat.unreadTotal();
  return {h:`Tienes ${un?`<b>${un}</b> mensaje${un>1?'s':''} sin leer en tus chats`:'tus chats al día'} y ${nw?`<b>${nw}</b> comunicado${nw>1?'s':''} sin leer`:'ningún comunicado sin leer'}.`+(an.length?`<p>Últimos avisos:</p>`+li(an.map(x=>`<b>${esc(x.m.title||'Aviso')}</b> en ${esc(x.ch.nombre)}: ${esc(x.m.x.length>90?x.m.x.slice(0,89)+'…':x.m.x)}`)):''),acts:[A('Abrir chats','chats'),A('Comunicados','comunicados')]}}
 if(has(/justific|excusa|incapacidad/))return {h:'Para justificar una falta: ve a Asistencia, elige la fecha y adjunta el soporte (excusa o incapacidad). Coordinación lo revisa y te avisa.',acts:[A('Ir a Asistencia','asistencia')]};
 if(has(/certific|constancia|paz y salvo|tramite|duplicado/))return {h:'Puedes pedir certificados, constancias y paz y salvo en Trámites. Los certificados tardan 2 días hábiles.',acts:[A('Ir a Trámites','tramites')]};
 if(has(/carne|credencial/)&&R==='estudiante')return {h:'Tu carné digital está en la pestaña Carné. El código vivo cambia cada 30 segundos.',acts:[A('Abrir mi carné','carne')]};
 if(has(/resumen|que hay hoy|novedades|que paso|que me perdi/))return {h:'Te abro el resumen del día.',run:()=>resumen(true)};
 return {h:'No entendí bien esa pregunta. Puedo ayudarte con tareas, notas, horario, salón, inasistencias, comunicados'+(R==='acudiente'?' y pagos':'')+'.',chips:chipsFor()}}

/* ---- docentes ---- */
function docQ(q,has){
 const now=new Date(),m=now.getHours()*60+now.getMinutes(),dt=dateIn(q),d=dt?dt.d:hoy0(),asig=asigIn(q);
 const rows=DB.teacherDay(dni,DB.dayIdx(d)<0?new Date(d.getTime()+((8-d.getDay())%7||1)*864e5):d);
 if(has(/(que|cual) clase (tengo|toca)|ahora|siguiente|proxima/)&&!dt){const cur=rows.find(x=>DB.tmin(x.i)<=m&&m<DB.tmin(x.f)),nx=rows.find(x=>DB.tmin(x.i)>m);
  if(cur)return {h:`Ahora tienes <b>${esc(cur.asig)}</b> con ${esc(G(cur.g).n)} en ${esc(DB.salLbl(cur.r))} (hasta las ${cur.f}).${nx?` Después: ${esc(nx.asig)} con ${esc(G(nx.g).n)} a las ${nx.i}.`:''}`,acts:[A('Tomar asistencia','lista')]};
  return nx?{h:`Ahora no tienes clase. La siguiente es <b>${esc(nx.asig)}</b> con ${esc(G(nx.g).n)} a las ${nx.i} en ${esc(DB.salLbl(nx.r))}.`}:{h:'Ya no te quedan clases hoy.'}}
 if(has(/horario|clases|que (tengo|doy|dicto)/)){return rows.length?{h:`Tus clases de ${esc(dt?dt.lab:'hoy')} (${esc(fecha(d))}):`+li(rows.map(x=>`${x.i} <b>${esc(x.asig)}</b> · ${esc(G(x.g).n)} · ${esc(DB.salLbl(x.r))}${x.rep?' (reemplazo)':''}`)),acts:[A('Mi horario','mihorario')]}:{h:'No tienes clases ese día.',acts:[A('Mi horario','mihorario')]}}
 if(has(/grupos|cursos|a quien|que grupos/)){const gs=DB.groupsOf(dni);return {h:'Dictas en: '+li(gs.map(id=>`${esc(G(id).n)}${DB.dirOf(id)===dni?' (director de grupo)':''}`)),acts:[A('Mi horario','mihorario')]}}
 if(has(/quien falto|faltas|inasisten|asistencia|lista/)){const L=store.get('bhs_lista')||{},t=L[DB.dkey(new Date())];if(!t)return {h:'Todavía no has guardado la asistencia de hoy.',acts:[A('Tomar asistencia','lista')]};const f=Object.keys(t).filter(k=>t[k]==='f'),tr=Object.keys(t).filter(k=>t[k]==='t');return {h:`Asistencia de hoy: ${f.length?'faltaron '+esc(f.join(', ')):'no faltó nadie'}${tr.length?'; llegaron tarde '+esc(tr.join(', ')):''}.`,acts:[A('Ver lista','lista')]}}
 if(has(/director|mi grupo/)){const dg=DB.dirGroups(dni);return dg.length?{h:`Eres director de <b>${esc(dg[0].n)}</b>. Su salón es ${esc(DB.salLbl(DB.baseRoom(dg[0].id)))}.`,acts:[A('Mi grupo','migrupo'),A('Chat del grupo','chats')]}:{h:'No eres director de grupo.'}}
 if(has(/por calificar|entregas|calificar/)){const n=(store.get('bhs_deliv')||[]).length;return {h:n?`Hay ${n} entrega${n>1?'s':''} de estudiantes en el portal.`:'No hay entregas nuevas por calificar.',acts:[A('Mi curso','curso')]}}
 if(has(/mensaje|chat|escribio|escribieron|aviso/)){const un=c.chat.unreadTotal();return {h:un?`Tienes <b>${un}</b> mensajes sin leer.`:'No tienes mensajes sin leer.',acts:[A('Abrir chats','chats')]}}
 if(has(/salon|piso|donde/)){const t=rows.find(x=>DB.tmin(x.f)>m)||rows[0];return t?{h:`Tu próxima clase (${esc(t.asig)}, ${esc(G(t.g).n)}) es en ${esc(DB.salLbl(t.r))}.`}:{h:'No tienes clases ese día.'}}
 if(has(/resumen|novedades|que hay hoy/))return {h:'Te abro el resumen del día.',run:()=>resumen(true)};
 return {h:'No entendí bien. Puedo decirte tu clase de ahora, tu horario, tus grupos, la asistencia de hoy y tus mensajes.',chips:chipsFor()}}

/* ---- coordinación ---- */
function adminQ(q,has){
 const ss=u.sedes||DB.SEDES;
 const allW=sede=>{const o={};DB.GRUPOS.filter(g=>g.sede===sede).forEach(g=>o[g.id]=DB.grid(g.id));return o};
 if(has(/choque|conflicto|cruce|problema/)){const l=ss.flatMap(s=>DB.validate(allW(s),s,true).filter(p=>p.k==='choque'||p.k==='carga'||p.k==='sinprof'));return l.length?{h:`Encontré ${l.length} aviso${l.length>1?'s':''} en el horario publicado:`+li(l.slice(0,6).map(p=>esc(p.txt))),acts:[A('Ir a Horarios','horarios')]}:{h:'El horario publicado no tiene choques de profesor ni salones repetidos.',acts:[A('Ir a Horarios','horarios')]}}
 if(has(/borrador|sin publicar|pendiente de publicar/)){const d=Object.keys(DB.draft());return d.length?{h:`Hay borrador en: ${esc(d.map(i=>G(i).n).join(', '))}. Revisa los avisos y publícalo.`,acts:[A('Ir a Horarios','horarios')]}:{h:'No hay borradores pendientes.'}}
 if(has(/incomplet|sin horario|vacio|bloques? vacios?|horas/)){const l=ss.flatMap(s=>DB.validate(allW(s),s).filter(p=>p.k==='vacio'||p.k==='horas'));return l.length?{h:`Hay ${l.length} aviso${l.length>1?'s':''} de horas o bloques vacíos:`+li(l.slice(0,5).map(p=>esc(p.txt))),acts:[A('Ir a Horarios','horarios')]}:{h:'Todos los grupos tienen sus horas completas según el plan de estudios.'}}
 if(has(/solicitud|tramite|pendiente/)){const n=c.reqs().filter(r=>r.st==='Recibida'||r.st==='En revisión').length;return {h:n?`Tienes <b>${n}</b> solicitud${n>1?'es':''} por atender.`:'No hay solicitudes pendientes.',acts:[A('Ir a Solicitudes','solicitudes')]}}
 if(has(/carga|sobrecarg|horas.*profesor|profesor.*horas/)){const l=ss.flatMap(s=>DB.profesDeSede(s)).map(p=>({p,h:DB.teacherHours(p),m:DB.maxH(p)})).sort((a,b)=>b.h-a.h).slice(0,5);return {h:'Los profesores con más carga:'+li(l.map(x=>`${esc(DB.pname(x.p))}: ${x.h} de ${x.m} h`)),acts:[A('Asignaciones','asignaciones')]}}
 if(has(/director/)){const g=DB.GRUPOS.find(g=>q.includes(norm(g.grade))&&ss.includes(g.sede));return g?{h:`El director de ${esc(g.n)} (${esc(DB.sedeLbl(g.sede))}) es <b>${esc(DB.pname(DB.dirOf(g.id)))}</b>.`}:{h:'Dime el grado, por ejemplo: "director de 11".'}}
 if(has(/reporte|reportes|moderacion/)){const n=(store.get('bhs_crep')||[]).filter(r=>r.st==='abierto').length;return {h:n?`Hay ${n} mensaje${n>1?'s':''} reportado${n>1?'s':''} en los chats.`:'No hay reportes abiertos en los chats.',acts:[A('Abrir chats','chats')]}}
 if(has(/mensaje|chat|aviso/)){const un=c.chat.unreadTotal();return {h:un?`Tienes ${un} mensajes sin leer.`:'No tienes mensajes sin leer.',acts:[A('Abrir chats','chats')]}}
 if(has(/resumen|novedades|que hay hoy/))return {h:'Te abro el resumen del día.',run:()=>resumen(true)};
 return {h:'No entendí bien. Puedo decirte los choques de horario, grupos con horas incompletas, borradores, solicitudes y la carga de los profesores.',chips:chipsFor()}}

const chipsFor=()=>R==='admin'?['¿Hay choques de horario?','¿Qué grupos están incompletos?','¿Cuántas solicitudes hay?','Carga de profesores']:R==='docente'?['¿Qué clase tengo ahora?','Mi horario de hoy','¿Quién faltó hoy?','¿Qué grupos tengo?']:R==='acudiente'?['¿Qué tareas tiene?','¿Ha faltado algún día?','Horario de mañana','¿Cuánto debo?']:['¿Qué tareas tengo?','¿Falté algún día?','¿Qué tengo mañana?','¿Cómo voy en notas?'];

/* ================= INTERFAZ DEL ASISTENTE ================= */
const HK='bhs_bot_hist';const hist=()=>(store.get(HK)||{})[dni]||[];const saveH=h=>{const o=store.get(HK)||{};o[dni]=h.slice(-60);store.set(HK,o)};
let bd;
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const hm=t=>new Date(t).toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'});
function msgHtml(m,fresh){return `<div class="x-bm ${m.r}${fresh?' in':''}">${m.r==='b'?'<span class="x-bav" aria-hidden="true">B</span>':''}<div class="x-bw"><div class="x-bb">${m.h}${m.acts?`<div class="x-ba">${m.acts.map(a=>`<button class="btn line x-sm" data-bg="${a.t}">${esc(a.l)}</button>`).join('')}</div>`:''}</div><div class="x-bt"><time>${m.ts?hm(m.ts):''}</time>${m.r==='b'?'<button class="x-bi2" data-bcp title="Copiar respuesta" aria-label="Copiar respuesta">Copiar</button><button class="x-bi2" data-bsp title="Leer en voz alta" aria-label="Leer en voz alta">Leer</button><button class="x-bi2" data-bpin title="Guardar respuesta" aria-label="Guardar respuesta">Guardar</button><button class="x-bi2" data-bfb="1" title="Me sirvió" aria-label="Me sirvió">Útil</button><button class="x-bi2" data-bfb="0" title="No me sirvió" aria-label="No me sirvió">No útil</button>':''}</div></div></div>`}
bot.welcome=()=>({h:`Hola, ${esc(u.name.split(' ')[0])}. Soy el asistente del portal. Pregúntame lo que necesites.`});
bot.suggest=[];bot.afterAsk=()=>{};
const dlab=t=>{const d=new Date(t),n=new Date();d.setHours(0,0,0,0);n.setHours(0,0,0,0);const k=Math.round((n-d)/864e5);return k===0?'Hoy':k===1?'Ayer':d.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})};
function histHtml(h){let last='';return h.map(m=>{const l=m.ts?dlab(m.ts):'';const sep=l&&l!==last?`<div class="x-ds"><span>${esc(l)}</span></div>`:'';last=l||last;return sep+msgHtml(m)}).join('')}
bot.hooks=[];bot.status=()=>'Pensando…';
const badge=()=>{try{return items().filter(i=>i.lv!=='i').length}catch(e){return 0}};
function openBot(){
 if(!bd){bd=document.createElement('dialog');bd.className='x-bot';bd.setAttribute('aria-label','Asistente BHS');document.body.append(bd);bd.addEventListener('click',e=>{if(e.target===bd)bd.close()})}
 const h=hist(),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 bd.innerHTML=`<div class="x-bh"><span class="x-bav big alive" aria-hidden="true">B</span><div><b>Asistente BHS</b><small><i class="x-on"></i>En línea · sin internet</small></div><button class="linkbtn" id="xbs" aria-label="Ver mi resumen del día">Mi día</button><button class="linkbtn" id="xbc" aria-label="Cerrar asistente">Cerrar</button></div>
 <div class="x-bl" id="xbl" role="log" aria-live="polite">${histHtml(h)}</div>
 <div class="x-bsg" id="xbsg" hidden></div>
 <div class="x-bchips" id="xbch"></div>
 <form id="xbf2" class="x-bf2"><input id="xbi" class="x-cin" maxlength="200" placeholder="Escribe tu pregunta" autocomplete="off" aria-label="Pregunta">${SR?'<button type="button" class="btn line x-mic" id="xmic" aria-label="Hablar" title="Hablar">Voz</button>':''}<button class="btn">Enviar</button></form>${h.length?'<button class="linkbtn x-bclr" id="xbx">Limpiar conversación</button>':''}`;
 const lst=$('#xbl',bd),chipsEl=$('#xbch',bd),sg=$('#xbsg',bd);
 const setChips=a=>{chipsEl.innerHTML=(a&&a.length?a:(bot.chips?bot.chips():chipsFor())).map(x=>`<button class="x-bc">${esc(x)}</button>`).join('');$$('.x-bc',chipsEl).forEach(b=>b.onclick=()=>ask(b.textContent))};
 const down=()=>lst.scrollTo({top:lst.scrollHeight,behavior:reduce()?'auto':'smooth'});
 const wire=()=>{$$('[data-bg]',bd).forEach(b=>b.onclick=()=>{bd.close();c.go(b.dataset.bg)});
  $$('[data-bcp]',lst).forEach(b=>b.onclick=()=>{const t=b.closest('.x-bw').querySelector('.x-bb').innerText;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Respuesta copiada'),()=>toast('No pude copiar. Selecciona el texto.'))});
  $$('[data-bsp]',lst).forEach(b=>b.onclick=()=>{if(!('speechSynthesis' in window)){toast('Tu navegador no lee en voz alta.');return}const t=b.closest('.x-bw').querySelector('.x-bb').innerText;speechSynthesis.cancel();const u2=new SpeechSynthesisUtterance(t);u2.lang='es-CO';u2.rate=1;b.textContent='Detener';b.onclick=()=>{speechSynthesis.cancel();b.textContent='Leer';wire()};u2.onend=()=>{b.textContent='Leer'};speechSynthesis.speak(u2)});
  $$('[data-bpin]',lst).forEach(b=>b.onclick=()=>{const o=store.get('bhs_bot_pins')||{},l=o[dni]||[];l.unshift({t:Date.now(),h:(b.closest('.x-bw').querySelector('.x-bb').innerText||'').replace(/\s+/g,' ').trim().slice(0,400)});o[dni]=l.slice(0,30);store.set('bhs_bot_pins',o);b.textContent='Guardada';b.disabled=true;toast('Respuesta guardada. Escribe "guardados" para verlas.')});
  $$('[data-bfb]',lst).forEach(b=>b.onclick=()=>{const o=store.get('bhs_bot_fb')||[];o.push({t:Date.now(),ok:b.dataset.bfb==='1',q:bot.last||''});store.set('bhs_bot_fb',o.slice(-100));b.closest('.x-bt').innerHTML='<span class="x-gr">Gracias por avisarme</span>'})};
 const push=(m,keep)=>{m.ts=m.ts||Date.now();lst.insertAdjacentHTML('beforeend',msgHtml(m,!keep&&!reduce()));if(!keep){const hh=hist();hh.push(Object.assign({},m,{acts:m.acts}));saveH(hh)}wire();down()};
 const typing=()=>{const d=document.createElement('div');d.className='x-bm b x-ty';d.innerHTML='<span class="x-bav" aria-hidden="true">B</span><div class="x-bb" aria-label="Escribiendo"><i></i><i></i><i></i><small class="x-tyt">'+esc(bot.status(bot.last||''))+'</small></div>';lst.append(d);down();return d};
 let busy=false;
 const ask=t=>{t=t.trim();if(!t||busy)return;busy=true;sg.hidden=true;push({r:'u',h:esc(t)});bot.last=t;let a;try{a=bot.answer(t)}catch(e){console.error(e);a={h:'Algo salió mal con esa pregunta. Intenta de otra forma.'}}
  bd.dataset.mood='think';const ty=reduce()?null:typing(),wait=reduce()?0:Math.min(1100,350+String(a.h||'').length*3);
  setTimeout(()=>{if(ty)ty.remove();push({r:'b',h:a.h,acts:a.acts});setChips(a.chips);busy=false;bd.dataset.mood='happy';setTimeout(()=>{if(bd)bd.dataset.mood=''},1600);if(a.run){bd.close();a.run()}if(a.after)a.after();bot.afterAsk(t,a)},wait);
  audit('Consultó al asistente ('+(a.acts&&a.acts[0]?a.acts[0].t:'consulta')+')')};
 bot.ask=ask;
 $('#xbf2',bd).onsubmit=e=>{e.preventDefault();const i=$('#xbi',bd);const t=i.value;i.value='';ask(t)};
 $('#xbi',bd).oninput=e=>{const v=norm(e.target.value);if(v.length<2){sg.hidden=true;return}const l=bot.suggest.filter(x=>norm(x).includes(v)).slice(0,4);sg.hidden=!l.length;sg.innerHTML=l.map(x=>`<button type="button">${esc(x)}</button>`).join('');$$('button',sg).forEach(b=>b.onclick=()=>{$('#xbi',bd).value='';ask(b.textContent)})};
 const mic=$('#xmic',bd);if(mic)mic.onclick=()=>{try{const r=new SR();r.lang='es-CO';r.interimResults=false;mic.classList.add('on');mic.textContent='Escucho…';r.onresult=e=>{$('#xbi',bd).value=e.results[0][0].transcript;$('#xbf2',bd).requestSubmit()};r.onend=()=>{mic.classList.remove('on');mic.textContent='Voz'};r.onerror=()=>{toast('No pude escuchar. Revisa el permiso del micrófono.')};r.start()}catch(e){toast('Tu navegador no permite voz aquí.')}};
 $('#xbc',bd).onclick=()=>bd.close();$('#xbs',bd).onclick=()=>ask('Resumen de mi día');
 const cx=$('#xbx',bd);if(cx)cx.onclick=()=>{saveH([]);openBot()};
 bot.ui={push,ask,setChips,lst,down,wire,chipsEl,sg};setChips();wire();if(!bd.open)bd.showModal();bot.hooks.forEach(f=>{try{f(bd,bot.ui)}catch(e){console.error('hook asistente',e)}});lst.scrollTop=lst.scrollHeight;
 if(!h.length||(Date.now()-(h[h.length-1].ts||0))>4*36e5){const w=bot.welcome();setTimeout(()=>{push({r:'b',h:w.h,acts:w.acts});if(w.chips)setChips(w.chips)},reduce()?0:250)}
 $('#xbi',bd).focus({preventScroll:true});
}
c.ready(()=>{
 const b=document.createElement('button');b.id='xbot';b.className='x-botb';b.type='button';b.setAttribute('aria-label','Abrir el asistente BHS');
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3M5 9h14a2 2 0 0 1 2 2v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-6a2 2 0 0 1 2-2zM8.500 14h.01M15.500 14h.01M9.500 17.500h5"/></svg><span>Asistente</span><em class="x-bn" hidden></em>';
 b.onclick=()=>{const t=document.querySelector('.x-bteaser');if(t)t.remove();openBot()};document.body.append(b);
 const n=badge(),bn=$('.x-bn',b);if(n){bn.textContent=n;bn.hidden=false;bn.setAttribute('aria-label',n+' pendientes')}
 if(n&&!sessionStorage.getItem('bhs_teaser')&&!reduce()){sessionStorage.setItem('bhs_teaser','1');setTimeout(()=>{if(document.querySelector('dialog[open]'))return;const t=document.createElement('button');t.className='x-bteaser';t.type='button';t.textContent=`Hola, ${u.name.split(' ')[0]}. Tienes ${n} cosa${n>1?'s':''} por revisar.`;t.onclick=()=>{t.remove();openBot()};document.body.append(t);setTimeout(()=>t.remove(),7500)},4000)}
 document.addEventListener('keydown',e=>{if(e.altKey&&(e.key==='a'||e.key==='A')){e.preventDefault();bd&&bd.open?bd.close():openBot()}});
});
c.botk={people,pend,rel,fecha,hoy0,sameDay,DN,li,A,items,chipsFor:()=>bot.chips?bot.chips():chipsFor(),resumen:f=>resumen(f),dateIn,asigIn,kidIn,pick,gradesOf,openBot};

/* ================= RESUMEN DEL DÍA ================= */
function items(){
 const o=[],add=(lv,t,s,go)=>o.push({lv,t,s,go});const hoy=hoy0(),k=DB.dkey(hoy);
 const nwU=news().filter(n=>!(store.get('bhs_read')||[]).includes(n.id)).length,un=c.chat.unreadTotal();
 if(R==='estudiante'||R==='acudiente'){
  people().forEach(p=>{const pre=R==='acudiente'&&u.kids.length>1?p.first+': ':'';
   DB.ausentes(p.name).filter(x=>(x.s==='f')&&!x.j&&(hoy-new Date(x.d+'T12:00:00'))<=21*864e5).slice(0,2).forEach(x=>add('r',`${pre}${R==='estudiante'?'Faltaste':'Faltó'} el ${fecha(x.d)}`,'Sin justificar. Toca para justificarla.','asistencia'));
   const pe=pend(p);const venc=pe.filter(t=>t.st==='late'||t.due<hoy),hy=pe.filter(t=>sameDay(t.due,hoy)),mn=pe.filter(t=>t.due-hoy===864e5);
   if(venc.length)add('r',`${pre}${venc.length} tarea${venc.length>1?'s':''} vencida${venc.length>1?'s':''}`,venc.slice(0,2).map(t=>t.t+' ('+t.s+')').join(', '),'tareas');
   if(hy.length||mn.length)add('y',`${pre}${hy.length?hy.length+' para hoy':''}${hy.length&&mn.length?' y ':''}${mn.length?mn.length+' para mañana':''}`,[...hy,...mn].slice(0,3).map(t=>t.t+' ('+t.s+')').join(', '),'tareas');
   const rows=DB.groupDay(p.gid,DB.dayIdx()<0?new Date(hoy.getTime()+((8-hoy.getDay())%7||1)*864e5):hoy);
   if(rows.length)add('i',`${pre}${DB.dayIdx()<0?'El lunes':'Hoy'}: ${rows.length} clases`,`${rows[0].asig} a las ${rows[0].i} en ${DB.salLbl(rows[0].r)}${rows.some(x=>x.rep)?'. Hay un reemplazo.':''}`,'agenda');
   if(R==='acudiente'&&c.finResumen){const r=c.finResumen(p.id);if(r.mora)add('r',`${pre}${r.mora} cuota${r.mora>1?'s':''} vencida${r.mora>1?'s':''}`,`Saldo ${c.money(r.saldo)}`,'financiera');else if(r.prox&&r.prox.due-hoy<=(c.remindDays?c.remindDays():7)*864e5)add('y',`${pre}Pago próximo`,`${r.prox.t} vence el ${fecha(r.prox.due)}`,'financiera')}});
  const ev=c.events().filter(e=>e.d>=hoy&&e.d-hoy<=3*864e5)[0];if(ev)add('i','Evento cercano: '+ev.t,fecha(ev.d),'agenda')}
 if(R==='docente'){
  const cl=DB.teacherDay(dni,DB.dayIdx()<0?new Date(hoy.getTime()+((8-hoy.getDay())%7||1)*864e5):hoy);
  if(cl.length)add('i',`${DB.dayIdx()<0?'El lunes':'Hoy'}: ${cl.length} clases`,`${cl[0].asig} con ${G(cl[0].g).n} a las ${cl[0].i} en ${DB.salLbl(cl[0].r)}`,'mihorario');
  const rp=cl.filter(x=>x.rep);if(rp.length)add('y',`Cubres a ${DB.pname(rp[0].orig)}`,`${rp[0].asig} · ${G(rp[0].g).n} · ${DB.salLbl(rp[0].r)}`,'mihorario');
  if(DB.dayIdx()>=0&&cl.length&&!(store.get('bhs_lista')||{})[k])add('y','Aún no tomas la asistencia de hoy','Guárdala antes de terminar la jornada.','lista');
  const dg=DB.dirGroups(dni);if(dg.length)add('i','Eres director de '+dg[0].n,'Revisa tu grupo y los justificativos pendientes.','migrupo');
  const dl=(store.get('bhs_deliv')||[]).length;if(dl)add('y',dl+' entrega'+(dl>1?'s':'')+' de estudiantes','Pendientes de revisar.','curso')}
 if(R==='admin'){
  const ss=u.sedes||DB.SEDES;let n=0;ss.forEach(s=>{const o2={};DB.GRUPOS.filter(g=>g.sede===s).forEach(g=>o2[g.id]=DB.grid(g.id));n+=DB.validate(o2,s,true).filter(p=>p.k==='choque'||p.k==='sinprof'||p.k==='carga').length});
  if(n)add('r',n+' aviso'+(n>1?'s':'')+' en el horario publicado','Choques, clases sin profesor o carga alta.','horarios');
  const dr=Object.keys(DB.draft()).filter(i=>G(i)&&ss.includes(G(i).sede));if(dr.length)add('y','Borrador sin publicar: '+dr.map(i=>G(i).n).join(', '),'Revisa los avisos y publica.','horarios');
  const rq=c.reqs().filter(r=>r.st==='Recibida'||r.st==='En revisión').length;if(rq)add('y',rq+' solicitud'+(rq>1?'es':'')+' por atender','Trámites de familias.','solicitudes');
  const rp=(store.get('bhs_crep')||[]).filter(r=>r.st==='abierto').length;if(rp)add('y',rp+' mensaje'+(rp>1?'s':'')+' reportado'+(rp>1?'s':'')+' en chats','Revisa y modera.','chats')}
 if(un)add('i',un+' mensaje'+(un>1?'s':'')+' sin leer','En tus chats.','chats');
 if(nwU)add('i',nwU+' comunicado'+(nwU>1?'s':'')+' sin leer','Del colegio.','comunicados');
 const rk={r:0,y:1,i:2};return o.sort((a,b)=>rk[a.lv]-rk[b.lv]).slice(0,5)}
let rd;
function resumen(force){
 if(rd&&rd.open)return;const k='bhs_resno_'+DB.dkey(new Date())+'_'+dni;
 if(!force){if(store.get(k)||sessionStorage.getItem('bhs_res_s'))return;sessionStorage.setItem('bhs_res_s','1')}
 const l=items(),h=new Date().getHours(),sal=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';
 if(!rd){rd=document.createElement('dialog');rd.className='x-sheet x-res';rd.setAttribute('aria-label','Resumen del día');document.body.append(rd);rd.addEventListener('click',e=>{if(e.target===rd)rd.close()})}
 rd.innerHTML=`<h2>${sal}, ${esc(u.name.split(' ')[0])}</h2><p class="x-p">${esc(fecha(new Date()).replace(/^./,x=>x.toUpperCase()))}. Esto es lo más importante hoy.</p>
 ${l.length?`<ul class="x-rs">${l.map(i=>`<li><button data-rg="${i.go}" class="lv-${i.lv}"><i aria-hidden="true"></i><span><b>${esc(i.t)}</b><small>${esc(i.s)}</small></span></button></li>`).join('')}</ul>`:'<p class="x-ok"><b>Todo en orden.</b> No tienes pendientes urgentes. Que tengas un buen día.</p>'}
 <div class="acts"><button class="btn line" id="xrn">No mostrar hoy</button><button class="btn" id="xro">Entendido</button></div>`;
 $$('[data-rg]',rd).forEach(b=>b.onclick=()=>{rd.close();c.go(b.dataset.rg)});
 $('#xro',rd).onclick=()=>rd.close();$('#xrn',rd).onclick=()=>{store.set(k,1);rd.close();toast('Listo. Hoy no te lo vuelvo a mostrar')};
 rd.showModal()}
c.resumen=resumen;
c.ready(()=>{let n=0;const t=setInterval(()=>{n++;if(!document.querySelector('dialog[open]')){clearInterval(t);resumen(false)}else if(n>25)clearInterval(t)},700)});
});
