/* Portal BHS · módulos A: carné, agenda y horario, trámites, notas explicables.
   Modo demostración: todo se guarda en el navegador. */
BHS.use(function(c){
const {$,$$,store,toast,audit,fmt,f1,avg,TABS,L,ICON,V,R,u,dni,isStud,KIDS,SUBJ,MCOL,TASKS,day,news,DIMS,HOY}=c;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
c.esc=esc;
c.on=(v,fn)=>{const o=c.M[v];c.M[v]=w=>{if(o)o(w);fn(w)}};
const DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes'];
const SLOTS=['7:00','8:00','9:10','10:30','11:30'];
const PRE=['Cognitiva','Comunicativa','Corporal','Socioafectiva','Estética','Juego libre'];
c.DIAS=DIAS;c.SLOTS=SLOTS;c.PRE=PRE;

/* ---- pestañas por rol ---- */
Object.assign(TABS,{
 acudiente:['inicio','carne','notas','tareas','agenda','asistencia','comunicados','mensajes','tramites','financiera'],
 estudiante:['inicio','carne','notas','tareas','agenda','asistencia','comunicados','mensajes','tramites','evaluar'],
 docente:['inicio','notas','plan','lista','tareas','agenda','comunicados','mensajes'],
 admin:['inicio','usuarios','solicitudes','horarios','evaluaciones','config','comunicados','historial','financiera']});
Object.assign(L,{carne:'Carné',agenda:'Agenda',tramites:'Trámites',mensajes:'Mensajes',plan:'Plan de notas',lista:'Lista',solicitudes:'Solicitudes',horarios:'Horarios',evaluaciones:'Evaluaciones',config:'Alertas',evaluar:'Evaluar'});
Object.assign(ICON,{
 carne:'<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="2.6"/><path d="M8 17c.6-2 2.2-3 4-3s3.4 1 4 3"/>',
 agenda:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 17.5h3"/>',
 tramites:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
 mensajes:'<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
 plan:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 lista:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.5 12l1.5 1.5 3-3M8.5 17l1.5 1.5 3-3"/>',
 solicitudes:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 14l2 2 4-4"/>',
 horarios:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 evaluaciones:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 config:'<path d="M12 3a6 6 0 0 0-6 6c0 5-2 6-2 6h16s-2-1-2-6a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0"/>',
 evaluar:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'});

/* ---- parámetros y escala ---- */
c.params=()=>Object.assign({min:6,pesos:[25,25,25,25]},store.get('bhs_params')||{});
c.nivel=n=>{const m=c.params().min;return n==null?'-':n>=9?'Superior':n>=8?'Alto':n>=m?'Básico':'Bajo'};

/* ---- horario ---- */
const gen=g=>{const b=g==='Preescolar'?PRE:SUBJ;return DIAS.map((_,d)=>SLOTS.map((_,s)=>b[(d*3+s*2+(s>=3?1:0))%b.length]))};
c.getSched=g=>(store.get('bhs_sched')||{})[g]||gen(g);
c.genSched=gen;
const me=()=>isStud?{id:dni,name:u.name,grade:u.grade,sede:'Crespo'}:(c.kid?{id:c.kid,name:KIDS[c.kid].name,grade:KIDS[c.kid].grade,sede:KIDS[c.kid].sede}:null);
c.me=me;
const wd=()=>{const g=new Date().getDay();return g>=1&&g<=5?g-1:0};
const base0=V.hoy;
V.hoy=()=>{const m=me(),s=c.getSched(m.grade)[wd()];HOY.length=0;(c.hoyRows?c.hoyRows(m):SLOTS.map((t,i)=>[t,s[i]])).forEach(r=>HOY.push(r));return base0()};

/* ---- accesos rápidos en Inicio ---- */
const baseI=V.inicio;
const reqs=()=>store.get('bhs_req')||[{id:'r1',by:'1001',kid:'5001',tipo:'Certificado de estudio',det:'Lo pide la EPS.',t:Date.now()-2*864e5,st:'En revisión',nota:''}];
c.reqs=reqs;
const quick=()=>{
 const q=(t,txt,sub)=>`<button class="x-q" data-t="${t}"><span class="x-qi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[t]}</svg></span><span><b>${txt}</b><small>${sub}</small></span></button>`;
 if(R==='admin'){const n=reqs().filter(r=>r.st==='Recibida'||r.st==='En revisión').length;return `<div class="x-quick">${q('solicitudes','Solicitudes',n?n+' por atender':'Al día')}${q('horarios','Horarios','Armar o editar')}${q('config','Alertas','Inasistencia y avisos')}</div>`}
 if(R==='docente')return `<div class="x-quick">${q('lista','Tomar asistencia','Lista de hoy')}${q('plan','Plan de notas','Porcentajes')}${q('chats','Chats','Grupos y mensajes')}</div>`;
 return `<div class="x-quick">${q('carne','Mi carné','Con código')}${q('agenda','Agenda','Horario y eventos')}${q('tramites','Trámites','Certificados')}</div>`};
V.inicio=()=>quick()+baseI();

/* ================= CARNÉ ================= */
const RH={'2001':'O+','5001':'A+','5002':'O+'};
const barSvg=code=>{let h=7;for(const ch of code)h=(h*31+ch.charCodeAt(0))>>>0;let x=0,r='';for(let i=0;i<48;i++){h=(h*1103515245+12345)>>>0;const k=1+((h>>>16)%3);if(i%2===0)r+=`<rect x="${x}" y="0" width="${k}" height="44"/>`;x+=k}return `<svg viewBox="0 0 ${x} 44" preserveAspectRatio="none" aria-hidden="true">${r}</svg>`};
const live=m=>{const w=Math.floor(Date.now()/30000);let h=(w*2654435761)>>>0;h=(h^(parseInt(String(m.id).replace(/\D/g,''))||1)*40503)>>>0;return String(h%1000000).padStart(6,'0')};
V.carne=()=>{
 const m=me();if(!m)return '';const code='BHS-'+m.id,pre=m.grade==='Preescolar',col=isStud?'#C8281E':KIDS[c.kid].c;
 const anio=new Date().getFullYear();
 return `<div class="x-cwrap"><div class="x-ctop"><div><h2 class="x-h">Carné estudiantil</h2><p class="x-p">Muéstralo en portería, biblioteca y actividades del colegio. Toca el carné para voltearlo.</p></div></div>
 <div class="x-stage"><div class="x-card" id="xcard" tabindex="0" role="button" aria-pressed="false" aria-label="Carné de ${esc(m.name)}. Toca para ver el reverso">
  <div class="x-face x-front" style="--cc:${col}">
   <div class="x-band"><span class="x-med"><img src="../assets/logo-beverlyhills-180.png" alt=""></span><div><b>Beverly Hills School</b><small>Carné estudiantil ${anio}</small></div></div>
   <div class="x-body"><div class="x-photo" aria-hidden="true">${esc(m.name[0])}</div><div class="x-data"><h3>${esc(m.name)}</h3><p>${esc(m.grade)}${pre?'':' · Sede '+esc(m.sede)}</p>
    <dl><div><dt>Documento</dt><dd class="num">${esc(m.id)}</dd></div><div><dt>RH</dt><dd>${RH[m.id]||'O+'}</dd></div><div><dt>Sede</dt><dd>${esc(m.sede)}</dd></div><div><dt>Vigencia</dt><dd>${anio}</dd></div></dl></div></div>
   <div class="x-foot"></div></div>
  <div class="x-face x-back">
   <div class="x-bc">${barSvg(code)}</div><p class="x-code num">${code}</p>
   <div class="x-live"><span>Código vivo</span><b class="num" id="xlive">${live(m)}</b><i class="x-ring" id="xring"></i></div>
   <p class="x-small">El código vivo cambia cada 30 segundos y evita capturas de pantalla antiguas.</p>
   <p class="x-small">Si encuentras este carné, escribe a la sede ${esc(m.sede)} del colegio.</p>
  </div></div></div>
 <div class="x-acts"><button class="btn line" id="xflip">Voltear carné</button><button class="btn line" id="xprint">Imprimir</button><button class="btn line" id="xlost">Pedir duplicado</button></div>
 <p class="x-small" style="margin-top:16px;max-width:60ch">Demostración: el código de barras y el código vivo son de ejemplo. En producción los emite el colegio y se validan contra la base de datos.</p></div>`};
c.M.carne=vw=>{
 const card=$('#xcard',vw),m=me();
 const flip=()=>{const b=card.classList.toggle('flip');card.setAttribute('aria-pressed',b)};
 card.onclick=flip;card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}};
 $('#xflip',vw).onclick=flip;
 $('#xprint',vw).onclick=()=>{document.body.classList.add('x-pc');window.print();setTimeout(()=>document.body.classList.remove('x-pc'),400)};
 $('#xlost',vw).onclick=()=>{const a=reqs();a.unshift({id:'r'+Date.now(),by:dni,kid:isStud?null:c.kid,tipo:'Duplicado de carné',det:'Pedido desde la pantalla del carné.',t:Date.now(),st:'Recibida',nota:''});store.set('bhs_req',a);audit('Pidió un duplicado de carné');toast('Pedido enviado. Sigue el estado en Trámites')};
 const lv=$('#xlive',vw),rg=$('#xring',vw);
 const tick=()=>{if(!lv.isConnected){clearInterval(iv);return}lv.textContent=live(m);};
 const prog=()=>{if(!rg.isConnected)return;const p=(Date.now()%30000)/30000;rg.style.setProperty('--p',(1-p).toFixed(3))};
 prog();const iv=setInterval(()=>{prog();if(Date.now()%30000<1000)tick()},1000);
};

/* ================= AGENDA ================= */
const EV=[[2,'Entrega de boletines del periodo','Académico'],[5,'Salida pedagógica al Castillo de San Felipe','Eventos'],[9,'Jornada de vacunación en Turbaco','Salud y bienestar'],[12,'Izada de bandera','Administrativo'],[16,'Clausura del año escolar','Eventos']];
c.events=()=>[...EV.map(([n,t,k])=>({d:day(n),t,k})),...(store.get('bhs_events')||[]).map(e=>({d:new Date(e.d+'T12:00:00'),t:e.t,k:e.k||'Eventos'}))];
const dk=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
let cal=null;
const AB={'Matemáticas':'Mate.','Español':'Espa.','Ciencias':'Cien.','Sociales':'Soc.','Educación física':'Ed. fís.','Ética y valores':'Ética','Cognitiva':'Cogn.','Comunicativa':'Com.','Socioafectiva':'Socio.','Estética':'Est.','Juego libre':'Juego'};
const schedTable=(grid,mine)=>{
 const hoy=wd(),now=new Date(),mins=now.getHours()*60+now.getMinutes();
 const cur=SLOTS.findIndex((t,i)=>{const [h,m]=t.split(':').map(Number),a=h*60+m,b=SLOTS[i+1]?(()=>{const [h2,m2]=SLOTS[i+1].split(':').map(Number);return h2*60+m2})():a+60;return mins>=a&&mins<b});
 return `<div class="x-sch" role="table" aria-label="Horario semanal"><div class="x-sr x-sh" role="row"><span></span>${DIAS.map((d,i)=>`<b role="columnheader" class="${i===hoy?'on':''}">${d.slice(0,3)}<em>${d.slice(3)}</em></b>`).join('')}</div>
 ${SLOTS.map((t,s)=>`<div class="x-sr" role="row"><span class="num x-t">${t}</span>${DIAS.map((_,d)=>{const v=grid[d][s];return `<span role="cell" class="x-c ${d===hoy&&s===cur?'now':''} ${d===hoy?'td':''}" style="--mc:${MCOL[v]||'#2A2778'}">${v?`<span class="f">${esc(v)}</span><span class="s">${esc(AB[v]||(v.length>8?v.slice(0,4)+'.':v))}</span>`:''}</span>`}).join('')}</div>${s===2?'<div class="x-rec"><span>Descanso 9:50 a 10:30</span></div>':''}`).join('')}</div>`};
const teacherGrid=()=>{if(c.tGrid)return c.tGrid();
const a=c.getSched('9º'),b=c.getSched('10º');return DIAS.map((_,d)=>SLOTS.map((_,s)=>[a[d][s]==='Matemáticas'?'9º A · Matemáticas':'',b[d][s]==='Ciencias'?'10º B · Física':''].filter(Boolean).join(' / ')))};
const monthCal=()=>{
 const t=new Date();if(!cal)cal=new Date(t.getFullYear(),t.getMonth(),1);
 const y=cal.getFullYear(),mo=cal.getMonth(),first=new Date(y,mo,1),off=(first.getDay()+6)%7,len=new Date(y,mo+1,0).getDate();
 const evs=c.events().map(e=>({k:dk(e.d),t:e.t,c:e.k}));
 const tk=(R==='docente'||R==='admin')?[]:TASKS.filter(x=>c.stRank(x)!=='ok').map(x=>({k:dk(x.due),t:x.t+' ('+x.s+')',c:'Tarea'}));
 const all=[...evs,...tk];let cells='';
 for(let i=0;i<off;i++)cells+='<span class="x-d void"></span>';
 for(let d=1;d<=len;d++){const key=dk(new Date(y,mo,d)),m=all.filter(e=>e.k===key),isT=key===dk(t);
  cells+=`<button class="x-d ${isT?'x-now':''} ${m.length?'has':''}" data-dk="${key}" aria-label="${d} de ${first.toLocaleDateString('es-CO',{month:'long'})}${m.length?', '+m.length+' pendientes':''}"><b class="num">${d}</b>${m.length?`<i>${m.slice(0,3).map(e=>`<u class="${e.c==='Tarea'?'tk':'ev'}"></u>`).join('')}</i>`:''}</button>`}
 return {html:`<div class="x-mhead"><button class="btn line" id="xpm" aria-label="Mes anterior">‹</button><h3>${(m=>m.charAt(0).toUpperCase()+m.slice(1))(first.toLocaleDateString('es-CO',{month:'long'}))} de ${y}</h3><button class="btn line" id="xnm" aria-label="Mes siguiente">›</button></div>
 <div class="x-cal" role="grid"><div class="x-wk">${['L','M','M','J','V','S','D'].map(x=>`<span>${x}</span>`).join('')}</div><div class="x-grid">${cells}</div></div>
 <div class="x-leg"><span><u class="ev"></u> Evento del colegio</span>${(R==='docente'||R==='admin')?'':'<span><u class="tk"></u> Tarea pendiente</span>'}</div><div id="xdi" class="x-di" aria-live="polite"></div>`,all};
};
V.agenda=()=>{
 const m=me(),grid=R==='docente'||R==='admin'?teacherGrid():c.getSched(m.grade);
 const cc=monthCal(),limit=day(14),up=cc.all.map(e=>({...e,d:new Date(e.k+'T12:00:00')})).filter(e=>e.d>=new Date(new Date().setHours(0,0,0,0))&&e.d<=limit).sort((a,b)=>a.d-b.d).slice(0,8);
 return `<div class="band x-ag"><div class="plain"><h3>${R==='docente'?'Mi horario':'Horario semanal'}${m&&R!=='docente'?`<small class="x-sub"> ${esc(m.grade)}</small>`:''}</h3>${schedTable(grid)}</div>
 <div class="plain"><h3>Calendario</h3><div id="xmon">${cc.html}</div></div></div>
 <div class="plain" style="margin-top:30px"><h3>Próximos 14 días</h3><ul class="rows">${up.map(e=>`<li><div>${esc(e.t)}<small>${esc(fmt(e.d))}</small></div><span class="tagp ${e.c==='Tarea'?'t-pend':'t-ok'}">${e.c==='Tarea'?'Tarea':esc(e.c)}</span></li>`).join('')||'<li><div>No hay eventos en los próximos días<small>Aquí aparecerán actividades y entregas.</small></div></li>'}</ul></div>`};
c.M.agenda=vw=>{
 const wire=()=>{
  const all=monthCal();$('#xmon',vw).innerHTML=all.html;
  $('#xpm',vw).onclick=()=>{cal=new Date(cal.getFullYear(),cal.getMonth()-1,1);wire()};
  $('#xnm',vw).onclick=()=>{cal=new Date(cal.getFullYear(),cal.getMonth()+1,1);wire()};
  $$('.x-d[data-dk]',vw).forEach(b=>b.onclick=()=>{$$('.x-d.sel',vw).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');const l=all.all.filter(e=>e.k===b.dataset.dk);
   $('#xdi',vw).innerHTML=l.length?'<ul class="rows">'+l.map(e=>`<li><div>${esc(e.t)}<small>${e.c==='Tarea'?'Entrega':esc(e.c)}</small></div></li>`).join('')+'</ul>':'<p class="x-small" style="margin:8px 0 0">No hay nada programado ese día.</p>'});
 };wire();
};

/* ================= TRÁMITES ================= */
const TIPOS=[['Certificado de estudio','Para entidades externas. Tarda 2 días hábiles.'],['Constancia de matrícula','Demuestra que el estudiante está matriculado.'],['Paz y salvo','Para cierre de año o retiro.'],['Boletín de un periodo anterior','Copia de un periodo ya entregado.'],['Duplicado de carné','Por pérdida o daño.'],['Corrección de datos','Nombre, documento o contacto.'],['Cita con coordinación','Para hablar de un tema académico o de convivencia.']];
const ESTADOS=['Recibida','En revisión','Lista','Rechazada'];
c.ESTADOS=ESTADOS;
const stCls=s=>s==='Lista'?'t-ok':s==='Rechazada'?'t-late':'t-pend';
const reqItem=r=>{const i=Math.max(0,ESTADOS.indexOf(r.st)),rej=r.st==='Rechazada';const who=r.kid&&KIDS[r.kid]?KIDS[r.kid].name:(USERS_name(r.by));
 return `<li class="x-req"><div class="x-rh"><div><b>${esc(r.tipo)}</b><small>${esc(who)} · ${new Date(r.t).toLocaleDateString('es-CO',{day:'numeric',month:'short'})}</small></div><span class="tagp ${stCls(r.st)}">${esc(r.st)}</span></div>
 <ol class="x-steps" aria-label="Avance">${['Recibida','En revisión',rej?'Rechazada':'Lista'].map((s,k)=>`<li class="${(rej?k<=2:k<=Math.min(i,2))?'on':''} ${rej&&k===2?'bad':''}"><i></i><span>${s}</span></li>`).join('')}</ol>
 ${r.det?`<p class="x-small" style="margin:6px 0 0">${esc(r.det)}</p>`:''}${r.nota?`<p class="x-note"><b>Respuesta del colegio:</b> ${esc(r.nota)}</p>`:''}</li>`};
const USERS_name=id=>(c.USERS[id]||{name:'Usuario'}).name;
V.tramites=()=>{
 const mine=reqs().filter(r=>r.by===dni);
 return `<div class="band"><form class="plain" id="xrf" novalidate><h3>Nueva solicitud</h3>
 <div class="field"><label for="xt">¿Qué necesitas?</label><select id="xt">${TIPOS.map(t=>`<option>${t[0]}</option>`).join('')}</select><p class="x-small" id="xth" style="margin:6px 0 0">${TIPOS[0][1]}</p></div>
 ${isStud?'':`<div class="field"><label for="xk">¿Para quién?</label><select id="xk">${c.USERS[dni].kids.map(k=>`<option value="${k}" ${k===c.kid?'selected':''}>${esc(KIDS[k].name)}</option>`).join('')}</select></div>`}
 <div class="field"><label for="xd">Detalle <span class="x-opt">(opcional)</span></label><textarea id="xd" rows="3" maxlength="300"></textarea></div>
 <button class="btn" type="submit">Enviar solicitud</button></form>
 <div class="plain"><h3>Mis solicitudes</h3><ul class="x-reqs">${mine.map(reqItem).join('')||'<li class="vacio"><h3>Aún no has pedido nada</h3><p style="margin:0">Cuando envíes una solicitud verás aquí cada paso.</p></li>'}</ul></div></div>`};
c.M.tramites=vw=>{
 const s=$('#xt',vw);s.onchange=()=>{$('#xth',vw).textContent=TIPOS[s.selectedIndex][1]};
 $('#xrf',vw).onsubmit=e=>{e.preventDefault();const a=reqs();a.unshift({id:'r'+Date.now(),by:dni,kid:isStud?null:$('#xk',vw).value,tipo:s.value,det:$('#xd',vw).value.trim(),t:Date.now(),st:'Recibida',nota:''});store.set('bhs_req',a);audit('Envió la solicitud "'+s.value+'"');toast('Solicitud enviada');c.draw()};
};
/* admin: solicitudes */
let sf='Todas';
V.solicitudes=()=>{
 const a=reqs(),l=a.filter(r=>sf==='Todas'||r.st===sf);
 return `<div class="plain"><h3>Solicitudes de familias y estudiantes</h3><div class="chips" role="group" aria-label="Filtrar por estado">${['Todas',...ESTADOS].map(e=>`<button class="chip" data-sf="${e}" aria-pressed="${e===sf}">${e}${e==='Todas'?'':' <span class="num">'+a.filter(r=>r.st===e).length+'</span>'}</button>`).join('')}</div>
 <ul class="x-reqs" style="margin-top:14px">${l.map(r=>`<li class="x-req"><div class="x-rh"><div><b>${esc(r.tipo)}</b><small>${esc(USERS_name(r.by))}${r.kid&&KIDS[r.kid]?' · para '+esc(KIDS[r.kid].name):''} · ${new Date(r.t).toLocaleDateString('es-CO',{day:'numeric',month:'short'})}</small></div><span class="tagp ${stCls(r.st)}">${esc(r.st)}</span></div>
  ${r.det?`<p class="x-small" style="margin:6px 0">${esc(r.det)}</p>`:''}
  <div class="x-adm"><select data-rs="${r.id}" aria-label="Estado">${ESTADOS.map(e=>`<option ${e===r.st?'selected':''}>${e}</option>`).join('')}</select><input data-rn="${r.id}" placeholder="Respuesta para la familia" value="${esc(r.nota)}" maxlength="200"><button class="btn line" data-rg="${r.id}">Guardar</button></div></li>`).join('')||'<li class="vacio"><h3>No hay solicitudes en este estado</h3><p style="margin:0">Prueba con otro filtro.</p></li>'}</ul></div>`};
c.M.solicitudes=vw=>{
 $$('[data-sf]',vw).forEach(b=>b.onclick=()=>{sf=b.dataset.sf;c.draw()});
 $$('[data-rg]',vw).forEach(b=>b.onclick=()=>{const id=b.dataset.rg,a=reqs(),r=a.find(x=>x.id===id);r.st=$(`[data-rs="${id}"]`,vw).value;r.nota=$(`[data-rn="${id}"]`,vw).value.trim();store.set('bhs_req',a);audit('Actualizó la solicitud "'+r.tipo+'" a '+r.st);toast('Solicitud actualizada');c.draw()});
};

/* ================= NOTAS EXPLICABLES ================= */
const baseN=V.notas;
V.notas=()=>{
 const b=baseN();if(R==='docente'||R==='admin')return b;const g=c.grades();if(!g)return b;
 const p=c.params();
 return b+`<div class="plain x-exp" style="margin-top:30px"><h3>¿Cómo se calcula tu nota?</h3>
 <p class="x-p">La nota final de cada materia es el promedio de los 4 periodos. Cada periodo pesa ${p.pesos.map(x=>x+' %').join(', ')}. Se aprueba con <b>${p.min.toFixed(1).replace('.',',')}</b> o más.</p>
 <ul class="x-scale"><li style="--k:#47781D"><b>Superior</b><span>9,0 a 10,0</span></li><li style="--k:#2A2778"><b>Alto</b><span>8,0 a 8,9</span></li><li style="--k:#A98A2E"><b>Básico</b><span>${p.min.toFixed(1).replace('.',',')} a 7,9</span></li><li style="--k:#C8281E"><b>Bajo</b><span>menos de ${p.min.toFixed(1).replace('.',',')}</span></li></ul>
 <h3 style="margin-top:22px">¿Cuánto necesito en el último periodo?</h3>
 <div class="field" style="max-width:360px"><label for="xcm">Materia</label><select id="xcm">${g.map((r,i)=>`<option value="${i}">${r.s}</option>`).join('')}</select></div>
 <div id="xcr" class="x-calc" aria-live="polite"></div></div>`};
c.on('notas',vw=>{
 const sel=$('#xcm',vw);if(!sel)return;const g=c.grades(),p=c.params();
 const show=()=>{const r=g[sel.value],v=r.p.map(x=>x),n=v.findIndex(x=>x==null);let out;
  if(n<0){out=`<b class="num">${f1(avg(v))}</b> promedio final. Nivel: <b>${c.nivel(avg(v))}</b>.`}
  else{const w=p.pesos,done=v.slice(0,n).reduce((a,x,i)=>a+x*w[i],0),rem=w.slice(n).reduce((a,x)=>a+x,0),need=(p.min*100-done)/rem;
   const periodo=n+1;
   out=need>10?`<span class="tagp t-late">Difícil</span> Aun con 10,0 en el periodo ${periodo} el promedio queda por debajo de ${p.min.toFixed(1).replace('.',',')}. Habla con tu docente sobre un plan de mejora.`
    :need<=1?`<span class="tagp t-ok">Aprobada</span> Ya alcanzaste el mínimo. Cualquier nota en el periodo ${periodo} mantiene la materia aprobada.`
    :`Necesitas al menos <b class="num x-need">${need.toFixed(1).replace('.',',')}</b> en el periodo ${periodo} para llegar a ${p.min.toFixed(1).replace('.',',')} de promedio.`}
  $('#xcr',vw).innerHTML=out};
 sel.onchange=show;show();
});
});
