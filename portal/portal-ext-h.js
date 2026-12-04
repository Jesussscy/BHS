/* Portal BHS · Fase 4 · H: chats por grupo, grado, sede y privados. Canales automáticos según los datos; avisos con confirmación de lectura;
   moderación opcional; silencio; fijados; reportes. Demostración: los mensajes viven en el navegador (misma forma que supabase/schema.sql). */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,isStud,KIDS,USERS,L,ICON,esc}=c;
const DB=c.db,G=DB.grupo;
let cur=null,cq='',cinfo=false,csede=null,cdraft={},replyTo=null,searching=false;
const MS=()=>store.get('bhs_cmsgs')||{};
const saveM=o=>store.set('bhs_cmsgs',o);
const SET=()=>Object.assign({acuEscriben:true,mod:false,horaEst:false},store.get('bhs_cset')||{});
const lastRead=()=>(store.get('bhs_clect')||{})[dni]||{};
const setRead=(id,n)=>{const a=store.get('bhs_clect')||{};a[dni]=Object.assign(a[dni]||{},{[id]:n});store.set('bhs_clect',a)};
const muted=()=>new Set((store.get('bhs_cmute')||{})[dni]||[]);
const nextId=()=>{const n=(store.get('bhs_cseq')||1000)+1;store.set('bhs_cseq',n);return n};
const nameOf=id=>USERS[id]?USERS[id].name:DB.PROF[id]?DB.PROF[id].n:id;
const roleOf=id=>USERS[id]?USERS[id].role:DB.PROF[id]?'docente':id==='sys'?'sys':'acudiente';
const ROLE={acudiente:'Acudiente',estudiante:'Estudiante',docente:'Profesor',admin:'Coordinación',sys:'Aviso automático',ingeniero:'Ingeniería'};

/* ---------- canales ---------- */
const sedeVis=()=>R==='admin'?(u.sedes||DB.SEDES):R==='docente'?DB.SEDES.filter(s=>DB.GRUPOS.some(g=>g.sede===s&&(DB.groupsOf(dni).includes(g.id)||DB.dirOf(g.id)===dni))):[];
const info=id=>{
 if(id==='gen')return {id,tipo:'gen',nombre:'BHS · Avisos generales',sub:'Todas las sedes'};
 const p=id.split(':'),t=p[0]+(p[0]==='p'||p[0]==='gr'?'':':'+p[1]),v=p[0]==='p'?null:p[p.length-1];
 if(p[0]==='g'){const g=G(v);return {id,tipo:t,gid:v,sede:g.sede,grade:g.grade,nombre:g.n+(t==='g:est'?' · Estudiantes':' · Acudientes'),sub:DB.sedeLbl(g.sede)+' · Director: '+DB.pname(DB.dirOf(v))}}
 if(p[0]==='gr')return {id,tipo:'gr',grade:v,nombre:'Grado '+v+' · Acudientes',sub:'Todas las sedes'};
 if(p[0]==='s'){const n={an:'Avisos',pa:'Padres y madres',pr:'Profesores'}[p[1]];return {id,tipo:t,sede:v,nombre:(p[1]==='pr'?'Profesores · ':'')+(p[1]==='pr'?DB.sedeLbl(v):'Sede '+DB.sedeLbl(v)+' · '+n),sub:p[1]==='an'?'Solo coordinación publica':p[1]==='pa'?'Familias de la sede':'Equipo docente'}}
 if(p[0]==='p'){const o=p[1]===dni?p[2]:p[1];return {id,tipo:'p',a:p[1],b:p[2],nombre:nameOf(o),sub:ROLE[roleOf(o)]+(roleOf(o)==='docente'&&DB.dirGroups(o).length?' · Director de '+DB.dirGroups(o)[0].n:'')}}
 return {id,tipo:'?',nombre:id,sub:''}};
const privs=()=>store.get('bhs_cpriv')||[];
const chansOf=()=>{const o=new Set();
 if(R==='estudiante'){const g=DB.gidOfStud();if(g){o.add('g:est:'+g);o.add('s:an:Crespo');o.add('gen')}}
 if(R==='acudiente')u.kids.forEach(k=>{const g=DB.gidOfKid(k);if(!g)return;const x=G(g);o.add('g:acu:'+g);o.add('gr:'+x.grade);o.add('s:an:'+x.sede);o.add('s:pa:'+x.sede);o.add('gen')});
 if(R==='docente'){const gs=new Set([...DB.groupsOf(dni),...DB.dirGroups(dni).map(g=>g.id)]);gs.forEach(g=>{o.add('g:est:'+g);if(DB.dirOf(g)===dni)o.add('g:acu:'+g)});sedeVis().forEach(s=>{o.add('s:an:'+s);o.add('s:pr:'+s)});o.add('gen')}
 if(R==='admin'){sedeVis().forEach(s=>{o.add('s:an:'+s);o.add('s:pa:'+s);o.add('s:pr:'+s);DB.GRUPOS.filter(g=>g.sede===s).forEach(g=>{o.add('g:est:'+g.id);o.add('g:acu:'+g.id);o.add('gr:'+g.grade)})});o.add('gen')}
 privs().forEach(p=>{if(p.a===dni||p.b===dni)o.add(p.id)});
 return [...o].map(info).filter(x=>x.tipo!=='?')};
const modeOf=ch=>{const ov=(store.get('bhs_cmodo')||{})[ch.id];if(ov)return ov;const s=SET();
 return {'g:est':'conv','g:acu':s.acuEscriben?(s.mod?'mod':'conv'):'anuncios',gr:'anuncios','s:an':'anuncios','s:pa':s.mod?'mod':'conv','s:pr':'conv',gen:'anuncios',p:'conv'}[ch.tipo]};
const isPub=ch=>R==='admin'||(ch.gid&&DB.dirOf(ch.gid)===dni&&(ch.tipo==='g:est'||ch.tipo==='g:acu'));
const canPost=ch=>{if(R==='ingeniero')return false;if(ch.tipo==='p')return true;return modeOf(ch)==='anuncios'?isPub(ch):true};
const isMod=ch=>R==='admin'||(ch.gid&&DB.dirOf(ch.gid)===dni);
const needsRev=ch=>modeOf(ch)==='mod'&&!isPub(ch)&&(R==='acudiente'||R==='estudiante');
const MODO={anuncios:'Solo avisos',conv:'Conversación',mod:'Moderado'};
const count=ch=>{const rs=g=>DB.roster(g).length;const gs=DB.GRUPOS;
 if(ch.tipo==='g:est')return rs(ch.gid)+2+DB.planOf(ch.grade).length;if(ch.tipo==='g:acu')return rs(ch.gid)+2;
 if(ch.tipo==='gr')return gs.filter(g=>g.grade===ch.grade).reduce((a,g)=>a+rs(g.id),0);
 if(ch.tipo==='s:an'||ch.tipo==='s:pa')return gs.filter(g=>g.sede===ch.sede).reduce((a,g)=>a+rs(g.id)*(ch.tipo==='s:an'?2:1),0)+DB.profesDeSede(ch.sede).length;
 if(ch.tipo==='s:pr')return DB.profesDeSede(ch.sede).length+1;if(ch.tipo==='gen')return gs.reduce((a,g)=>a+rs(g.id)*2,0);return 2};

/* ---------- semillas de demostración ---------- */
const ago=m=>Date.now()-m*60000;
if(!store.get('bhs_cseed')){const o={};const add=(id,from,x,min,ex)=>{(o[id]=o[id]||[]).push(Object.assign({id:nextId(),from,n:nameOf(from),t:ago(min),x,k:'msg',st:'ok',ack:[]},ex||{}))};
 add('s:an:Crespo','4001','Mañana las clases de la sede Crespo empiezan a las 8:00 a. m. por mantenimiento eléctrico. Los estudiantes pueden llegar desde las 7:30.',95,{k:'anuncio',title:'Cambio de horario de mañana',pin:true});
 add('s:an:Crespo','4001','Los boletines del tercer periodo se entregan según el horario que envió coordinación. Si no puedes asistir, escribe a tu sede por WhatsApp para acordar otra fecha.',1500,{k:'anuncio',title:'Entrega de boletines'});
 add('s:an:Turbaco','4002','Jornada de vacunación en la sede Turbaco. Las familias interesadas pueden acercarse con el carné de vacunación.',2900,{k:'anuncio',title:'Jornada de vacunación'});
 add('gen','4001','El cierre del año escolar será el 12 de diciembre en todas las sedes. Las familias recibirán el cronograma por este canal.',400,{k:'anuncio',title:'Cierre del año escolar',pin:true});
 add('gr:11º','4001','La ceremonia de grado de 11º será el 5 de diciembre a las 6:00 p. m. Cada estudiante puede invitar a 4 personas.',3200,{k:'anuncio',title:'Ceremonia de grado'});
 add('g:est:Crespo|11º','3002','Buenos días, 11º. Recuerden que mañana entregan el informe de laboratorio de Química.',700);
 add('g:est:Crespo|11º','2002','Profe, ¿se puede entregar en PDF?',640);add('g:est:Crespo|11º','3002','Sí, en PDF por la plataforma. Máximo hasta las 11:59 p. m.',630);
 add('g:acu:Crespo|11º','3002','Reunión de padres de 11º el viernes 12 de diciembre a las 6:30 p. m. en el Salón 11º A (Piso 3). Es importante que asista un acudiente por estudiante.',260,{k:'anuncio',title:'Reunión de padres de 11º',pin:true});
 add('g:acu:Crespo|11º','F1','Gracias, profe. Ahí estaremos.',200,{n:'Yolanda Barrios'});
 add('g:est:Crespo|9º','3001','Camila, Juan, Valeria: traigan calculadora para la clase de mañana.',500);
 add('g:acu:Crespo|9º','3001','Les recuerdo que el taller de proporciones se entrega el próximo martes.',480,{k:'anuncio',title:'Taller de proporciones'});
 add('g:acu:Crespo|3º','T04','Mañana hay actividad en la biblioteca. Los niños deben traer un cuento de casa.',360,{k:'anuncio',title:'Día del cuento'});
 add('g:acu:Crespo|Preescolar','T01','Para la jornada de juegos del jueves, por favor envíen ropa cómoda, gorra y botella con agua.',300,{k:'anuncio',title:'Jornada de juegos'});
 add('s:pa:Crespo','F2','Buenas tardes. ¿Alguien sabe a qué hora termina la reunión del viernes?',220,{n:'Ricardo Mena'});
 add('s:pa:Crespo','4001','Buenas tardes, Ricardo. Las reuniones de cada grupo duran una hora. El director de grupo confirma la hora en el chat de su grupo.',200);
 add('s:pr:Crespo','4001','Profesores: recuerden publicar el plan de notas del cuarto periodo antes del lunes.',1000);
 add('p:1002:3002','1002','Buenas tardes, profesor Jairo. Daniel faltó el miércoles por una cita médica. Le enviaré la excusa.',180);add('p:1002:3002','3002','Buenas tardes, Carlos. Gracias por avisar. Puede subir el soporte en Asistencia para justificar la falta.',150);
 add('p:2002:3002','2002','Profe, ¿me puede explicar la pregunta 3 de la guía de Química?',900);
 add('p:1001:T04','1001','Buenos días, profe Liliana. Sofía llegará tarde mañana por una cita.',500);add('p:1001:T04','T04','Buenos días, Marta. Gracias por avisar.',470);
 store.set('bhs_cmsgs',o);store.set('bhs_cpriv',[{id:'p:1002:3002',a:'1002',b:'3002'},{id:'p:2002:3002',a:'2002',b:'3002'},{id:'p:1001:T04',a:'1001',b:'T04'}]);store.set('bhs_cseed',1)}

/* ---------- API para otros módulos ---------- */
const vis=m=>m.st==='ok'||m.from===dni||(m.st==='rev'&&(R==='admin'||false));
const msgsOf=ch=>(MS()[ch.id]||[]).filter(m=>!m.del||R==='admin').filter(m=>m.st!=='rev'||m.from===dni||isMod(ch));
const unread=ch=>{const lr=lastRead()[ch.id]||0;return msgsOf(ch).filter(m=>m.id>lr&&m.from!==dni&&m.st==='ok'&&!m.del).length};
const unreadTotal=()=>{const mu=muted();return chansOf().filter(x=>!mu.has(x.id)).reduce((a,x)=>a+unread(x),0)};
c.chat={chansOf,unread,unreadTotal,info,msgsOf,lastAnuncios:n=>{const o=[];chansOf().forEach(ch=>msgsOf(ch).filter(m=>m.k==='anuncio'&&m.from!==dni).forEach(m=>o.push({ch,m})));return o.sort((a,b)=>b.m.t-a.m.t).slice(0,n||3)}};
c.chatSys=(id,x)=>{const o=MS();(o[id]=o[id]||[]).push({id:nextId(),from:'sys',n:'Aviso automático',t:Date.now(),x,k:'msg',st:'ok',ack:[]});saveM(o)};
c.chatOpen=id=>{cur=id;cinfo=false;if(c.tab==='chats')c.draw();else c.go('chats')};
const ctab=c.afterDraw;c.afterDraw=()=>{if(ctab)ctab();const b=$('[data-b="chats"]');if(b){const n=unreadTotal();b.textContent=n>9?'9+':n;b.hidden=!n}};
addEventListener('storage',e=>{if(e.key==='bhs_cmsgs'&&c.tab==='chats'&&!$('.x-cin:focus'))c.draw()});

/* ---------- vista ---------- */
const hhmm=t=>new Date(t).toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'});
const dlab=t=>{const d=new Date(t),n=new Date(),z=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),df=Math.round((z(n)-z(d))/864e5);return df===0?'Hoy':df===1?'Ayer':d.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})};
const short=t=>{const d=new Date(t),n=new Date(),df=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return df===0?hhmm(t):df===1?'Ayer':d.toLocaleDateString('es-CO',{day:'numeric',month:'short'})};
const clip=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
const CI={g:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M2 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M15 15c3 0 6 1.3 6 4.5"/>',
 an:'<path d="M3 11v3l12 5V6zM15 8a4 4 0 0 1 0 8M6 14v4"/>',p:'<path d="M4 5h16v11H9l-5 4z"/>',gr:'<path d="M3 7l9-4 9 4-9 4zM7 9.500V15c0 1.500 2.200 3 5 3s5-1.500 5-3V9.500"/>',s:'<path d="M3 21V8l9-5 9 5v13zM9 21v-6h6v6"/>'};
const ico=ch=>{const k=ch.tipo==='s:an'||ch.tipo==='gen'?'an':ch.tipo[0]==='g'&&ch.tipo!=='gr'?'g':ch.tipo==='gr'?'gr':ch.tipo==='p'?'p':'s';return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[k]}</svg>`};
const SEC=[['Mis grupos',x=>x.tipo==='g:est'||x.tipo==='g:acu'],['Mi grado',x=>x.tipo==='gr'],['Mi sede',x=>x.tipo[0]==='s'],['Avisos generales',x=>x.tipo==='gen'],['Mensajes privados',x=>x.tipo==='p']];
const listHtml=()=>{
 let all=chansOf();const ss=sedeVis();
 if(R==='admin'&&ss.length>1){if(!csede||!ss.includes(csede))csede=ss[0];all=all.filter(x=>x.tipo==='gen'||x.tipo==='p'||x.tipo==='gr'||x.sede===csede)}
 const mu=muted(),ms=MS();
 const row=ch=>{const l=msgsOf(ch).filter(m=>!m.del),last=l[l.length-1],un=unread(ch),pin=l.some(m=>m.pin);
  return `<li><button class="x-ci ${ch.id===cur?'on':''}" data-co="${esc(ch.id)}"><span class="x-cav t-${ch.tipo.replace(':','')}">${ico(ch)}</span><span class="x-cb"><b>${esc(ch.nombre)}</b><small>${last?esc((last.from===dni?'Tú: ':'')+clip((last.k==='anuncio'&&last.title?last.title+': ':'')+last.x,60)):'Sin mensajes todavía'}</small></span><span class="x-cm">${last?`<em>${short(last.t)}</em>`:''}${mu.has(ch.id)?'<i class="x-mu" title="Silenciado">🔕</i>':un?`<i class="x-un">${un}</i>`:pin?'<i class="x-pn2">📌</i>':''}</span></button></li>`};
 return `<div class="x-ch"><h3>Chats</h3><div class="x-chb"><button class="btn line x-sm" id="xcn">Nuevo privado</button>${R==='admin'?'<button class="btn line x-sm" id="xcs">Ajustes</button>':''}</div></div>
 ${R==='admin'&&ss.length>1?`<div class="field" style="margin:0 0 10px"><label class="sr" for="xcsd">Sede</label><select id="xcsd">${ss.map(s=>`<option value="${esc(s)}" ${s===csede?'selected':''}>${esc(DB.sedeLbl(s))}</option>`).join('')}</select></div>`:''}
 ${SEC.map(([t,f])=>{const l=all.filter(f);return l.length?`<h4 class="x-cs">${t}</h4><ul class="x-cl2">${l.sort((a,b)=>((msgsOf(b).slice(-1)[0]||{}).t||0)-((msgsOf(a).slice(-1)[0]||{}).t||0)).map(row).join('')}</ul>`:''}).join('')||'<p class="x-p">Todavía no estás en ningún chat. Cuando coordinación te asigne un grupo, aparecerán aquí.</p>'}`};
const bubble=(ch,m,lr,first)=>{
 const mine=m.from===dni,sys=m.from==='sys',rl=sys?'sys':m.from===dni?R:roleOf(m.from);
 const dirTag=rl==='docente'&&ch.gid&&DB.dirOf(ch.gid)===m.from?'Director de grupo':ROLE[rl];
 const rep=m.reply?(MS()[ch.id]||[]).find(x=>x.id===m.reply):null;
 const pubr=isPub(ch)||m.from===dni;
 const tot=count(ch),read=Math.min(tot,Math.round(tot*.78)+m.ack.length);
 return `${first?`<div class="x-sep"><span>Mensajes nuevos</span></div>`:''}<div class="x-m ${mine?'me':''} ${sys?'sys':''} ${m.k==='anuncio'?'an':''} ${m.del?'del':''} ${m.st==='rev'?'rev':''}" id="m${m.id}">
 ${sys?'':`<div class="x-mh2"><b>${esc(m.n||nameOf(m.from))}</b><span class="x-chp">${dirTag}</span></div>`}
 ${m.k==='anuncio'?`<div class="x-at"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI.an}</svg>${esc(m.title||'Aviso')}</div>`:''}
 ${rep&&!rep.del?`<blockquote class="x-q2"><b>${esc(rep.n||nameOf(rep.from))}</b> ${esc(clip(rep.x,70))}</blockquote>`:''}
 <p>${m.del?'<em>Mensaje retirado por coordinación</em>':esc(m.x).replace(/\n/g,'<br>')}</p>
 ${m.att?`<div class="x-att">📎 ${esc(m.att)}</div>`:''}
 <div class="x-mf"><span>${m.pin?'📌 ':''}${hhmm(m.t)}${m.st==='rev'?' · En revisión':''}</span>
 ${m.k==='anuncio'&&!mine&&!m.del?`<button class="x-ack ${m.ack.includes(dni)?'on':''}" data-ak="${m.id}">${m.ack.includes(dni)?'✓ Enterado':'Enterado'}</button>`:''}
 ${m.k==='anuncio'&&pubr&&!m.del?`<span class="x-rd" title="Confirmaciones de lectura">Leído por ${read} de ${tot}</span>`:''}
 ${!sys&&!m.del?`<button class="x-mm" data-mm="${m.id}" aria-label="Más opciones del mensaje">⋯</button>`:''}</div>
 ${m.st==='rev'&&isMod(ch)?`<div class="x-mr"><button class="btn x-sm" data-ap="${m.id}">Aprobar</button><button class="btn line x-sm" data-rj="${m.id}">Rechazar</button></div>`:''}</div>`};
const convHtml=()=>{
 const ch=info(cur),all=chansOf();if(!all.some(x=>x.id===cur)){cur=null;return ''}
 const ms=msgsOf(ch),mode=modeOf(ch),lr=lastRead()[ch.id]||0,pin=ms.find(m=>m.pin&&!m.del);
 let list=ms;if(cq){const q=c.norm(cq);list=ms.filter(m=>c.norm((m.x||'')+' '+(m.n||nameOf(m.from))+' '+(m.title||'')).includes(q))}
 let lastDay='',firstNew=true;
 const body=list.map(m=>{const d=dlab(m.t);let h='';if(d!==lastDay){h=`<div class="x-day"><span>${d}</span></div>`;lastDay=d}const isNew=firstNew&&m.id>lr&&m.from!==dni&&m.st==='ok';if(isNew)firstNew=false;return h+bubble(ch,m,lr,isNew)}).join('');
 const can=canPost(ch);
 const anPost=can&&mode==='anuncios';
 return `<div class="x-cvh"><button class="linkbtn x-cback" id="xcb" aria-label="Volver a los chats">‹ Chats</button><div class="x-cvt"><b>${esc(ch.nombre)}</b><small>${esc(ch.sub)} · ${count(ch)} personas · ${MODO[mode]}</small></div><button class="btn line x-sm" id="xcsr" aria-label="Buscar en el chat">Buscar</button><button class="btn line x-sm" id="xci">Info</button></div>
 ${searching||cq?`<div class="x-sb"><input class="x-cin" id="xcq" type="search" placeholder="Buscar en este chat" value="${esc(cq)}" aria-label="Buscar en este chat"></div>`:''}
 ${pin&&!cq?`<a class="x-pin" href="#m${pin.id}" data-pj2="${pin.id}">📌 <b>${esc(pin.title||'Fijado')}</b> ${esc(clip(pin.x,70))}</a>`:''}
 <div class="x-msgs" id="xmsgs" aria-live="polite">${body||`<p class="x-empty">${cq?'No encontramos mensajes con esa búsqueda.':mode==='anuncios'?'Aún no hay avisos. Aquí llegará la información importante.':'Aún no hay mensajes. Escribe el primero.'}</p>`}</div>
 ${can?`<form class="x-comp" id="xcf" ${anPost?'data-an="1"':''}>${replyTo?`<div class="x-rp">Respondiendo a <b>${esc((function(){const r=(MS()[cur]||[]).find(x=>x.id===replyTo);return r?(r.n||nameOf(r.from)):''})())}</b> <button type="button" class="linkbtn" id="xrx">Cancelar</button></div>`:''}
 ${anPost?'<input class="x-cin" id="xct" maxlength="60" placeholder="Asunto del aviso (opcional)" aria-label="Asunto del aviso">':''}
 <div class="x-crow"><label class="x-clip" title="Adjuntar archivo"><input type="file" id="xcfile" hidden accept=".pdf,.png,.jpg,.jpeg,.docx"><span aria-hidden="true">📎</span><span class="sr">Adjuntar archivo</span></label><textarea class="x-cin" id="xcm" rows="1" maxlength="1000" placeholder="${anPost?'Escribe el aviso':'Escribe un mensaje'}" aria-label="Mensaje">${esc(cdraft[cur]||'')}</textarea><button class="btn" id="xcsend">${anPost?'Publicar':'Enviar'}</button></div><div class="x-fn" id="xcfn"></div>${needsRev(ch)?'<p class="x-small" style="margin:6px 0 0">Este chat es moderado: tu mensaje se publica cuando el director o coordinación lo aprueben.</p>':''}</form>`
 :`<div class="x-comp ro"><p class="x-small" style="margin:0">${mode==='anuncios'?'Este canal es solo de avisos. Toca "Enterado" para confirmar que leíste.':'No tienes permiso para escribir aquí.'}</p></div>`}`};
V.chats=()=>{const ok=cur&&chansOf().some(x=>x.id===cur);if(!ok)cur=null;
 return `<div class="x-chat ${cur?'open':''}"><aside class="x-cls">${listHtml()}</aside><section class="x-cvs" aria-label="Conversación">${cur?convHtml():'<div class="x-cnone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg><p>Elige un chat para leer los mensajes.</p></div>'}</section></div>`};
c.M.mensajes=null;
c.M.chats=vw=>{
 const ch=cur?info(cur):null;
 $$('[data-co]',vw).forEach(b=>b.onclick=()=>{cur=b.dataset.co;cq='';searching=false;replyTo=null;c.draw()});
 const sd=$('#xcsd',vw);if(sd)sd.onchange=()=>{csede=sd.value;cur=null;c.draw()};
 $('#xcn',vw).onclick=newPriv;const cs=$('#xcs',vw);if(cs)cs.onclick=settings;
 if(!ch)return;
 /* marcar como leído */
 const ms=msgsOf(ch),last=ms.reduce((a,m)=>Math.max(a,m.id),0);if(last)setRead(ch.id,last);
 const box=$('#xmsgs',vw);if(box){const nw=$('.x-sep',box);if(nw&&!cq)box.scrollTop=Math.max(0,nw.offsetTop-60);else box.scrollTop=box.scrollHeight}
 const bd=$('[data-b="chats"]');if(bd){const n=unreadTotal();bd.textContent=n>9?'9+':n;bd.hidden=!n}
 $('#xcb',vw).onclick=()=>{cur=null;cq='';searching=false;replyTo=null;c.draw()};
 $('#xcsr',vw).onclick=()=>{searching=!searching;if(!searching)cq='';c.draw();const q=$('#xcq');if(q)q.focus()};
 const q=$('#xcq',vw);if(q)q.oninput=()=>{cq=q.value;const pos=q.selectionStart;c.draw();const q2=$('#xcq');if(q2){q2.focus();q2.setSelectionRange(pos,pos)}};
 $('#xci',vw).onclick=()=>chInfo(ch);
 $$('[data-ak]',vw).forEach(b=>b.onclick=()=>{const o=MS(),m=(o[ch.id]||[]).find(x=>x.id==b.dataset.ak);if(m&&!m.ack.includes(dni)){m.ack.push(dni);saveM(o);audit('Confirmó lectura de un aviso en '+ch.nombre);toast('Gracias, quedó registrado que leíste el aviso')}c.draw()});
 $$('[data-mm]',vw).forEach(b=>b.onclick=()=>msgMenu(ch,+b.dataset.mm));
 $$('[data-ap]',vw).forEach(b=>b.onclick=()=>modMsg(ch,+b.dataset.ap,'ok'));$$('[data-rj]',vw).forEach(b=>b.onclick=()=>modMsg(ch,+b.dataset.rj,'no'));
 const px=$('[data-pj2]',vw);if(px)px.onclick=e=>{e.preventDefault();const t=$('#m'+px.dataset.pj2,vw);if(t){t.scrollIntoView({block:'center'});t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),1500)}};
 const f=$('#xcf',vw);if(!f)return;
 const ta=$('#xcm',vw),fl=$('#xcfile',vw),fn=$('#xcfn',vw);let att='';
 const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(140,ta.scrollHeight)+'px'};ta.oninput=()=>{cdraft[cur]=ta.value;grow()};grow();
 ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();f.requestSubmit()}};
 fl.onchange=()=>{const x=fl.files[0];if(!x)return;if(x.size>5*1048576){fn.textContent='El archivo pesa más de 5 MB. Elige uno más liviano.';fl.value='';return}att=x.name;fn.textContent='Adjunto: '+x.name+' ('+Math.round(x.size/1024)+' KB)'};
 const rx=$('#xrx',vw);if(rx)rx.onclick=()=>{replyTo=null;c.draw()};
 f.onsubmit=e=>{e.preventDefault();const t=ta.value.trim();if(!t&&!att){fn.textContent='Escribe un mensaje o adjunta un archivo.';return}
  if(ch.tipo==='p'&&R==='estudiante'&&SET().horaEst){const h=new Date().getHours()+new Date().getMinutes()/60;if(h<6.5||h>15){fn.textContent='El chat con profesores está disponible de 6:30 a. m. a 3:00 p. m.';return}}
  const o=MS(),an=f.dataset.an==='1',rev=needsRev(ch);
  (o[ch.id]=o[ch.id]||[]).push({id:nextId(),from:dni,n:u.name,t:Date.now(),x:t||'(archivo)',k:an?'anuncio':'msg',title:an?($('#xct',vw).value.trim()||'Aviso'):'',reply:replyTo||null,att,st:rev?'rev':'ok',ack:[]});saveM(o);
  cdraft[cur]='';replyTo=null;audit((an?'Publicó un aviso en ':'Escribió en ')+ch.nombre);if(rev)toast('Tu mensaje quedó en revisión');c.draw()};
};
function msgMenu(ch,id){
 const m=(MS()[ch.id]||[]).find(x=>x.id===id);if(!m)return;
 const d=c.sheet(`<h2>Mensaje</h2><p class="x-p">${esc(clip(m.x,120))}</p><ul class="x-menu">
 ${canPost(ch)?'<li><button data-ma="rep">Responder</button></li>':''}
 ${isMod(ch)?`<li><button data-ma="pin">${m.pin?'Quitar de fijados':'Fijar en el chat'}</button></li>`:''}
 ${m.from!==dni?'<li><button data-ma="rpt">Reportar mensaje</button></li>':''}
 ${isMod(ch)&&m.from!==dni?'<li><button data-ma="del" class="x-danger">Retirar mensaje</button></li>':''}
 ${m.from===dni?'<li><button data-ma="del2" class="x-danger">Eliminar mi mensaje</button></li>':''}
 <li><button data-ma="x">Cerrar</button></li></ul>`);
 $$('[data-ma]',d).forEach(b=>b.onclick=()=>{const a=b.dataset.ma,o=MS(),mm=(o[ch.id]||[]).find(x=>x.id===id);d.close();
  if(a==='rep'){replyTo=id;c.draw();const t=$('#xcm');if(t)t.focus()}
  if(a==='pin'){(o[ch.id]||[]).forEach(x=>{if(x.id!==id)x.pin=false});mm.pin=!mm.pin;saveM(o);toast(mm.pin?'Mensaje fijado':'Mensaje desfijado');c.draw()}
  if(a==='rpt'){const r=store.get('bhs_crep')||[];r.unshift({id:'r'+Date.now(),ch:ch.id,m:id,by:dni,t:Date.now(),st:'abierto'});store.set('bhs_crep',r);audit('Reportó un mensaje en '+ch.nombre);toast('Reporte enviado a coordinación')}
  if(a==='del'){mm.del=true;mm.x='';saveM(o);audit('Retiró un mensaje en '+ch.nombre);toast('Mensaje retirado');c.draw()}
  if(a==='del2'){o[ch.id]=o[ch.id].filter(x=>x.id!==id);saveM(o);toast('Mensaje eliminado');c.draw()}})}
function modMsg(ch,id,v){const o=MS(),l=o[ch.id]||[],m=l.find(x=>x.id===id);if(!m)return;if(v==='ok'){m.st='ok';toast('Mensaje aprobado')}else{o[ch.id]=l.filter(x=>x.id!==id);toast('Mensaje rechazado')}saveM(o);audit((v==='ok'?'Aprobó':'Rechazó')+' un mensaje en '+ch.nombre);c.draw()}
function chInfo(ch){
 const mu=muted().has(ch.id),mode=modeOf(ch),pins=msgsOf(ch).filter(m=>m.pin&&!m.del),pend=msgsOf(ch).filter(m=>m.st==='rev').length;
 const d=c.sheet(`<h2>${esc(ch.nombre)}</h2><p class="x-p">${esc(ch.sub)}</p><ul class="rows"><li><div>Personas<small>${count(ch)} en este canal</small></div></li><li><div>Tipo de canal<small>${MODO[mode]}</small></div>${isMod(ch)&&ch.tipo!=='p'?`<select id="xcmd" aria-label="Cambiar tipo de canal"><option value="anuncios" ${mode==='anuncios'?'selected':''}>Solo avisos</option><option value="conv" ${mode==='conv'?'selected':''}>Conversación</option><option value="mod" ${mode==='mod'?'selected':''}>Moderado</option></select>`:''}</li>
 ${pend&&isMod(ch)?`<li><div>Mensajes por aprobar<small>Están dentro del chat</small></div><span class="tagp t-pend">${pend}</span></li>`:''}
 <li><div>Silenciar este chat<small>No cuenta en la insignia de pendientes</small></div><button class="btn line x-sm" id="xcmu">${mu?'Activar':'Silenciar'}</button></li></ul>
 ${pins.length?`<h3 style="margin-top:14px">Fijados</h3><ul class="rows">${pins.map(m=>`<li><div>${esc(m.title||'Fijado')}<small>${esc(clip(m.x,90))}</small></div></li>`).join('')}</ul>`:''}
 <div class="acts"><button class="btn" id="xcok">Listo</button></div>`);
 $('#xcok',d).onclick=()=>d.close();
 $('#xcmu',d).onclick=()=>{const a=store.get('bhs_cmute')||{},s=new Set(a[dni]||[]);s.has(ch.id)?s.delete(ch.id):s.add(ch.id);a[dni]=[...s];store.set('bhs_cmute',a);d.close();toast(s.has(ch.id)?'Chat silenciado':'Chat activado');c.draw()};
 const md=$('#xcmd',d);if(md)md.onchange=()=>{const a=store.get('bhs_cmodo')||{};a[ch.id]=md.value;store.set('bhs_cmodo',a);audit('Cambió el tipo del canal '+ch.nombre+' a '+MODO[md.value]);d.close();toast('Canal: '+MODO[md.value]);c.draw()}}
function contacts(){
 const o=[],add=(id,why)=>{if(id&&id!==dni&&!o.some(x=>x.id===id))o.push({id,why})};
 if(R==='acudiente')u.kids.forEach(k=>{const gid=DB.gidOfKid(k);if(!gid)return;const g=G(gid);add(DB.dirOf(gid),'Director de '+g.n+' · '+KIDS[k].name);DB.planOf(g.grade).forEach(p=>add(DB.profOf(gid,p.s),p.s+' · '+g.n));Object.keys(USERS).filter(x=>USERS[x].role==='admin'&&(!USERS[x].sedes||USERS[x].sedes.includes(g.sede))).forEach(x=>add(x,'Coordinación'))});
 if(R==='estudiante'){const gid=DB.gidOfStud();if(gid){add(DB.dirOf(gid),'Director de grupo');DB.planOf(G(gid).grade).forEach(p=>add(DB.profOf(gid,p.s),p.s))}}
 if(R==='docente'){Object.keys(USERS).filter(x=>USERS[x].role==='admin').forEach(x=>add(x,'Coordinación'));DB.groupsOf(dni).forEach(gid=>{Object.keys(USERS).filter(x=>(USERS[x].role==='estudiante'&&USERS[x].grade===G(gid).grade&&G(gid).sede==='Crespo')).forEach(x=>add(x,'Estudiante de '+G(gid).n));Object.keys(USERS).filter(x=>USERS[x].role==='acudiente'&&USERS[x].kids.some(k=>DB.gidOfKid(k)===gid)).forEach(x=>add(x,'Acudiente de '+G(gid).n))})}
 if(R==='admin')Object.keys(USERS).filter(x=>x!==dni&&USERS[x].role!=='ingeniero').forEach(x=>add(x,ROLE[USERS[x].role]));
 return o};
function newPriv(){
 const cs=contacts(),h=SET().horaEst&&R==='estudiante';
 const d=c.sheet(`<h2>Nuevo mensaje privado</h2><p class="x-p">${R==='estudiante'?'Solo puedes escribir a tus profesores. Coordinación puede revisar estos chats.':'Elige con quién quieres hablar.'}</p>${h?'<p class="x-small">Disponible de 6:30 a. m. a 3:00 p. m.</p>':''}<ul class="x-menu">${cs.map(x=>`<li><button data-pc="${esc(x.id)}"><b>${esc(nameOf(x.id))}</b><small>${esc(x.why)}</small></button></li>`).join('')||'<li><p class="x-p">No hay contactos disponibles.</p></li>'}</ul><div class="acts"><button class="btn line" id="xpx">Cancelar</button></div>`);
 $('#xpx',d).onclick=()=>d.close();
 $$('[data-pc]',d).forEach(b=>b.onclick=()=>{const o=b.dataset.pc,[a,bb]=[dni,o].sort(),id='p:'+a+':'+bb,ps=privs();if(!ps.some(p=>p.id===id)){ps.push({id,a,b:bb});store.set('bhs_cpriv',ps);audit('Inició un chat privado con '+nameOf(o))}d.close();cur=id;c.draw()})}
function settings(){
 const s=SET(),rep=(store.get('bhs_crep')||[]).filter(r=>r.st==='abierto');
 const d=c.sheet(`<h2>Ajustes del chat</h2><ul class="rows x-set"><li><div>Acudientes pueden escribir en el chat de su grupo<small>Si lo apagas, el chat del grupo queda solo de avisos</small></div><input type="checkbox" id="xs1" ${s.acuEscriben?'checked':''} aria-label="Acudientes pueden escribir"></li>
 <li><div>Moderar mensajes de familias y estudiantes<small>Antes de publicarse, el director o coordinación los aprueban</small></div><input type="checkbox" id="xs2" ${s.mod?'checked':''} aria-label="Moderar mensajes"></li>
 <li><div>Chat estudiante–profesor solo en horario escolar<small>6:30 a. m. a 3:00 p. m.</small></div><input type="checkbox" id="xs3" ${s.horaEst?'checked':''} aria-label="Solo en horario escolar"></li></ul>
 <h3 style="margin-top:14px">Reportes abiertos (${rep.length})</h3>${rep.length?`<ul class="rows">${rep.slice(0,5).map(r=>{const m=((MS()[r.ch])||[]).find(x=>x.id===r.m);return `<li><div>${esc(m?clip(m.x||'(retirado)',60):'Mensaje')}<small>${esc(info(r.ch).nombre)} · reporta ${esc(nameOf(r.by))}</small></div><button class="linkbtn" data-rc="${r.id}">Cerrar</button></li>`}).join('')}</ul>`:'<p class="x-small">No hay reportes.</p>'}
 <div class="acts"><button class="btn" id="xsok">Guardar</button></div>`);
 $$('[data-rc]',d).forEach(b=>b.onclick=()=>{const r=store.get('bhs_crep')||[];r.forEach(x=>{if(x.id===b.dataset.rc)x.st='cerrado'});store.set('bhs_crep',r);settings()});
 $('#xsok',d).onclick=()=>{store.set('bhs_cset',{acuEscriben:$('#xs1',d).checked,mod:$('#xs2',d).checked,horaEst:$('#xs3',d).checked});audit('Cambió los ajustes del chat');d.close();toast('Ajustes guardados');c.draw()}}
});
