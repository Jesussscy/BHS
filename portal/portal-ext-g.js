/* Portal BHS · Fase 4 · G: pantallas de horarios, asignaciones, salones, plan de estudios, "Hoy" del docente y panel del director de grupo. Demostración. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,isStud,KIDS,USERS,TABS,L,ICON,esc,DIAS,SLOTS,MCOL}=c;
const DB=c.db,G=DB.grupo;
const vis=()=>u.sedes||DB.SEDES;
const fdt=t=>new Date(t).toLocaleDateString('es-CO',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const wd0=()=>{const g=new Date().getDay();return g>=1&&g<=5?g-1:0};
const sel=(id,opts,val,attr='')=>`<select id="${id}" ${attr}>${opts.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
const colOf=s=>MCOL[s]||'#2A2778';
const bl=()=>DB.bloques();

/* ---------- pestañas por rol ---------- */
Object.assign(L,{mihorario:'Mi horario',migrupo:'Mi grupo',asignaciones:'Asignaciones',salones:'Salones',estudios:'Plan de estudios',chats:'Chats',ingenieria:'Ingeniería'});
Object.assign(ICON,{
 mihorario:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',migrupo:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M2 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M15 15c3 0 6 1.3 6 4.5"/>',
 asignaciones:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 4v16"/>',salones:'<path d="M3 21V8l9-5 9 5v13zM9 21v-6h6v6"/>',
 estudios:'<path d="M3 7l9-4 9 4-9 4zM7 9.5V15c0 1.5 2.2 3 5 3s5-1.500 5-3V9.5"/>',chats:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',ingenieria:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'});
const T=(r,fn)=>{TABS[r]=fn(TABS[r].map(t=>t==='mensajes'?'chats':t))};
const add=(a,id,after)=>{if(a.includes(id))return a;const i=a.indexOf(after);a.splice(i<0?a.length:i+1,0,id);return a};
T('acudiente',a=>a);T('estudiante',a=>a);
T('docente',a=>{add(a,'mihorario','inicio');if(DB.dirGroups(dni).length)add(a,'migrupo','mihorario');return a});
T('admin',a=>['inicio','horarios','asignaciones','salones','estudios','chats',...a.filter(t=>!['inicio','horarios','chats','comunicados','historial','financiera'].includes(t)),'comunicados','historial','financiera']);
TABS.ingeniero=['inicio','ingenieria'];
const go0=c.go;c.go=t=>go0(t==='mensajes'?'chats':t);
V.mensajes=()=>V.chats?V.chats():'';
const sheetEl=()=>{let d=$('#xsheet');if(!d){d=document.createElement('dialog');d.id='xsheet';d.className='x-sheet';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}return d};
c.sheet=html=>{const d=sheetEl();d.innerHTML=html;if(!d.open)d.showModal();return d};

/* ===== matriz semanal reutilizable ===== */
const nowIdx=()=>{const n=new Date(),dd=n.getDay(),m=n.getHours()*60+n.getMinutes();if(dd<1||dd>5)return null;const B=bl();for(let i=0;i<5;i++)if(m>=DB.tmin(B[i][0])&&m<DB.tmin(B[i][1]))return [dd-1,i];return null};
const mxTable=(mx,o={})=>{
 const B=bl(),NW=nowIdx();
 const cell=(x,d,s)=>{if(x===0)return '<td class="off"></td>';if(!x)return `<td><${o.edit?'button':'div'} class="x-wc empty" ${o.edit?`data-ce="${d},${s}"`:''}><em>${o.edit?'Asignar':'Libre'}</em></${o.edit?'button':'div'}></td>`;
  return `<td><${o.edit?'button':'div'} class="x-wc ${x.bad?'bad':''} ${NW&&NW[0]===d&&NW[1]===s?'now':''}" style="--mc:${colOf(x.col)}" ${o.edit?`data-ce="${d},${s}"`:''}><b>${esc(x.a)}</b><small>${esc(x.b||'')}</small><small>${esc(x.c||'')}</small></${o.edit?'button':'div'}></td>`};
 const hd=o.day==null?wd0():o.day;
 const row=(x,s,d)=>{if(x===0)return '';if(!x)return `<li class="x-dr empty"><span class="num x-dt">${B[s][0]}<small>${B[s][1]}</small></span><div>${o.edit?`<button class="x-wc empty" data-ce="${d},${s}"><em>Asignar</em></button>`:'<em>Libre</em>'}</div></li>`;
  return `<li class="x-dr ${x.bad?'bad':''} ${NW&&NW[0]===d&&NW[1]===s?'now':''}" style="--mc:${colOf(x.col)}"><span class="num x-dt">${B[s][0]}<small>${B[s][1]}</small></span><div>${o.edit?`<button class="x-wc" data-ce="${d},${s}">`:''}<b>${esc(x.a)}</b><small>${esc(x.b||'')}${x.c?' · '+esc(x.c):''}</small>${o.edit?'</button>':''}</div></li>`};
 return `<div class="x-printable">${o.title?`<p class="x-ptitle">${esc(o.title)}</p>`:''}
 <div class="seg x-dseg" role="group" aria-label="Día">${DIAS.map((d,i)=>`<button data-xd="${i}" aria-pressed="${i===hd}">${d.slice(0,3)}</button>`).join('')}</div>
 <ul class="x-dl">${mx[hd].map((x,s)=>row(x,s,hd)).join('')}</ul>
 <div class="x-wkw"><table class="x-wkt"><thead><tr><th></th>${DIAS.map((d,i)=>`<th class="${i===wd0()?'on':''}">${d}${NW&&NW[0]===i?' <i class="x-nd">hoy</i>':''}</th>`).join('')}</tr></thead><tbody>${B.map((b,s)=>`<tr><th class="num">${b[0]}<small>${b[1]}</small></th>${DIAS.map((_,d)=>cell(mx[d][s],d,s)).join('')}</tr>${s===2?'<tr class="x-recr"><td colspan="6">Descanso 10:05 a 10:30</td></tr>':''}`).join('')}</tbody></table></div></div>`};
const wireDays=(vw,set)=>$$('[data-xd]',vw).forEach(b=>b.onclick=()=>{set(+b.dataset.xd);c.draw()});
const csv=(name,mx)=>{const B=bl();const rows=[['Hora',...DIAS]];B.forEach((b,s)=>rows.push([b[0]+'-'+b[1],...DIAS.map((_,d)=>{const x=mx[d][s];return x?[x.a,x.b,x.c].filter(Boolean).join(' / '):''})]));
 const t=rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+t],{type:'text/csv'}));a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
const ics=(name,mx)=>{const B=bl(),pad=n=>String(n).padStart(2,'0'),t0=new Date(),mon=new Date(t0);mon.setDate(t0.getDate()-((t0.getDay()+6)%7));
 const dt=(d,hm)=>{const x=new Date(mon);x.setDate(mon.getDate()+d);const [h,m]=hm.split(':').map(Number);return x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(h)+pad(m)+'00'};
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Portal BHS//Horario//ES','CALSCALE:GREGORIAN','X-WR-TIMEZONE:America/Bogota','BEGIN:VTIMEZONE','TZID:America/Bogota','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:-0500','TZOFFSETTO:-0500','TZNAME:-05','END:STANDARD','END:VTIMEZONE'];
 mx.forEach((day,d)=>day.forEach((x,s)=>{if(!x)return;L.push('BEGIN:VEVENT','UID:bhs-'+d+'-'+s+'-'+h32(name)+'@portal-bhs','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d{3}/g,''),'DTSTART;TZID=America/Bogota:'+dt(d,B[s][0]),'DTEND;TZID=America/Bogota:'+dt(d,B[s][1]),'RRULE:FREQ=WEEKLY','SUMMARY:'+[x.a,x.b].filter(Boolean).join(' · ').replace(/[,;]/g,' '),'LOCATION:'+(x.c||'').replace(/[,;]/g,' '),'END:VEVENT')}));
 L.push('END:VCALENDAR');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}));a.download=name+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
const h32=t=>{let h=0;for(const ch of String(t))h=(h*31+ch.charCodeAt(0))>>>0;return h};
c.ics=ics;
const printIt=()=>{document.body.classList.add('x-prt');setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove('x-prt'),300)},60)};

/* ===== matrices por vista ===== */
const gridToMx=(gid,grid,probs)=>{const g=G(gid);return DIAS.map((_,d)=>Array.from({length:5},(_,s)=>{if(s>=DB.nb(g))return 0;const x=grid[d][s];if(!x)return null;
 return {a:x.s,b:x.p?DB.pshort(x.p):'Sin profesor',c:DB.salShort(x.r),col:x.s,bad:(probs||[]).some(p=>p.g===gid&&p.d===d&&p.s===s&&p.k!=='horas')}}))};
const profMx=(sede,pid,fn)=>{const m=DIAS.map(()=>Array(5).fill(null));DB.GRUPOS.filter(g=>g.sede===sede).forEach(g=>{const gr=fn(g.id);gr[0]&&gr.forEach((row,d)=>row.forEach((x,s)=>{if(x&&x.p===pid)m[d][s]={a:g.n,b:x.s,c:DB.salShort(x.r),col:x.s}}))});return m};
const roomMx=(sede,rid,fn)=>{const m=DIAS.map(()=>Array(5).fill(null));DB.GRUPOS.filter(g=>g.sede===sede).forEach(g=>{fn(g.id).forEach((row,d)=>row.forEach((x,s)=>{if(x&&x.r===rid)m[d][s]=m[d][s]?{...m[d][s],a:m[d][s].a+' + '+g.n}:{a:g.n,b:x.s,c:DB.pshort(x.p),col:x.s}}))});return m};

/* ================= HORARIOS (coordinación) ================= */
let hs=vis()[0],hm='grupo',ht=null,hd=wd0(),hp='',armed=false;
const clone=o=>JSON.parse(JSON.stringify(o));
const workAll=sede=>{const o={};DB.GRUPOS.filter(g=>g.sede===sede).forEach(g=>o[g.id]=DB.work(g.id));return o};
const fixT=()=>{
 if(!vis().includes(hs))hs=vis()[0];
 if(hm==='grupo'&&!(G(ht)&&G(ht).sede===hs))ht=DB.GRUPOS.find(g=>g.sede===hs).id;
 if(hm==='profe'&&!DB.profesDeSede(hs).includes(ht))ht=DB.profesDeSede(hs)[0];
 if(hm==='salon'&&!DB.salones(hs).some(r=>r.id===ht))ht=DB.salones(hs)[0].id};
const curMx=probs=>{fixT();if(hm==='grupo')return gridToMx(ht,DB.work(ht),probs);if(hm==='profe')return profMx(hs,ht,DB.work);return roomMx(hs,ht,DB.work)};
const KIND={choque:'Choque de profesor',sinprof:'Sin profesor',horas:'Horas distintas al plan',vacio:'Bloque vacío',salon:'Salón repetido',carga:'Carga alta'};
V.horarios=()=>{
 fixT();const probs=DB.validate(workAll(hs),hs,true),drafts=Object.keys(DB.draft()).filter(id=>G(id)&&G(id).sede===hs),v=DB.version();
 const mx=curMx(probs),tgtOpts=hm==='grupo'?DB.GRUPOS.filter(g=>g.sede===hs).map(g=>[g.id,g.n]):hm==='profe'?DB.profesDeSede(hs).map(p=>[p,DB.pname(p)+' · '+DB.teacherHours(p)+' h']):DB.salones(hs).map(r=>[r.id,r.n+' · Piso '+r.piso]);
 const cnt={};probs.forEach(p=>cnt[p.k]=(cnt[p.k]||0)+1);
 const title=(hm==='grupo'?'Horario de '+G(ht).n:hm==='profe'?'Horario de '+DB.pname(ht):'Uso de '+DB.salLbl(ht))+' · '+DB.sedeLbl(hs);
 return `<div class="plain x-hh"><h3>Horarios</h3>
 <p class="x-p">Tú armas los horarios y asignas a los profesores. Edita un borrador, revisa los avisos y publica: estudiantes, familias y profesores lo ven al instante.</p>
 <div class="x-hrow"><div class="field"><label for="xhs">Sede</label>${sel('xhs',vis().map(s=>[s,DB.sedeLbl(s)]),hs)}</div>
 <div class="field"><label for="xhm">Ver por</label>${sel('xhm',[['grupo','Grupo'],['profe','Profesor'],['salon','Salón']],hm)}</div>
 <div class="field"><label for="xht">${hm==='grupo'?'Grupo':hm==='profe'?'Profesor':'Salón'}</label>${sel('xht',tgtOpts,ht)}</div></div>
 <div class="x-ver ${drafts.length?'dr':''}"><span><b>Versión publicada v${v.n}</b> · ${fdt(v.t)}</span>${drafts.length?`<span class="tagp t-pend">Borrador: ${drafts.map(i=>G(i).n).join(', ')}</span>`:'<span class="tagp t-ok">Sin cambios por publicar</span>'}</div>
 <div class="x-pb"><button class="btn" id="xpub" ${drafts.length?'':'disabled'}>Publicar${drafts.length?' ('+drafts.length+')':''}</button><button class="btn line" id="xdis" ${drafts.length?'':'disabled'}>Descartar borrador</button><button class="btn line" id="xprop">Proponer horario de la sede</button></div></div>
 <div class="plain" style="margin-top:20px">${probs.length?`<details class="x-prob" ${probs.length<=12?'open':''}><summary><b>${probs.length} aviso${probs.length>1?'s':''} para revisar</b> ${Object.keys(cnt).map(k=>`<span class="x-chp r">${KIND[k]} ${cnt[k]}</span>`).join('')}</summary><ul class="rows">${probs.slice(0,14).map((p,i)=>`<li><div>${esc(p.txt)}</div>${p.g&&p.d!=null?`<button class="linkbtn" data-pj="${p.g}|${p.d}">Ir</button>`:''}</li>`).join('')}${probs.length>14?`<li><div>Y ${probs.length-14} más.</div></li>`:''}</ul></details>`:'<p class="x-ok"><b>Sin avisos.</b> Ningún profesor ni salón se repite y las horas coinciden con el plan.</p>'}</div>
 <div class="plain" style="margin-top:20px"><div class="x-tb"><h3 style="margin:0">${esc(title)}</h3><div class="x-pb"><button class="btn line" id="xcsv">CSV</button><button class="btn line" id="xics">Calendario</button><button class="btn line" id="xprt">Imprimir</button></div></div>
 ${hm==='grupo'?'<p class="x-small">Toca una clase para cambiar la asignatura, el profesor o el salón.</p>':''}${mxTable(mx,{edit:hm==='grupo',day:hd,title})}</div>
 <div class="plain" style="margin-top:20px"><div class="seg" role="group" aria-label="Herramientas"><button data-xp="bloques" aria-pressed="${hp==='bloques'}">Bloques y descansos</button><button data-xp="reemp" aria-pressed="${hp==='reemp'}">Reemplazo del día</button><button data-xp="hist" aria-pressed="${hp==='hist'}">Historial</button></div>${panel()}</div>`};
const panel=()=>{
 if(hp==='bloques'){const b=bl();return `<form id="xbf" class="x-bf"><p class="x-p">Hora de inicio y fin de cada bloque. Preescolar usa solo los 4 primeros. El descanso es el espacio entre bloques.</p>${b.map((x,i)=>`<div class="x-bi"><b>Bloque ${i+1}</b><input type="time" value="${x[0]}" data-bi="${i}0" aria-label="Inicio del bloque ${i+1}"><input type="time" value="${x[1]}" data-bi="${i}1" aria-label="Fin del bloque ${i+1}"></div>`).join('')}<div class="tipbad" id="xbe" role="alert"></div><button class="btn">Guardar bloques</button></form>`}
 if(hp==='reemp'){const ps=DB.profesDeSede(hs),today=DB.dkey(new Date()),rs=DB.reemps().filter(r=>r.date>=today);
  return `<form id="xrf" class="x-bf"><p class="x-p">Si un profesor falta un día, elige quién lo cubre. Solo cambia esa fecha; los estudiantes ven el aviso en su horario.</p>
  <div class="x-hrow"><div class="field"><label for="xrd">Fecha</label><input id="xrd" type="date" min="${today}" value="${today}"></div><div class="field"><label for="xra">Profesor ausente</label>${sel('xra',ps.map(p=>[p,DB.pname(p)]),ps[0])}</div><div class="field"><label for="xrs">Lo cubre</label>${sel('xrs',ps.map(p=>[p,DB.pname(p)]),ps[1])}</div></div>
  <div class="tipbad" id="xre" role="alert"></div><button class="btn">Guardar reemplazo</button></form>
  ${rs.length?`<ul class="rows" style="margin-top:14px">${rs.map(r=>`<li><div>${esc(DB.pname(r.abs))} → ${esc(DB.pname(r.sub))}<small>${esc(r.date)}</small></div><button class="linkbtn" data-rd="${r.id}">Quitar</button></li>`).join('')}</ul>`:''}`}
 if(hp==='hist'){const h=store.get('bhs_sched_hist')||[];return `<ul class="rows" style="margin-top:12px"><li><div>Versión v${DB.version().n} (actual)<small>${fdt(DB.version().t)} · ${esc(USERS[DB.version().by]?USERS[DB.version().by].name:'Sistema')}</small></div></li>${h.map(x=>`<li><div>Versión v${x.n}: ${x.gs.map(i=>G(i).n).join(', ')}<small>${fdt(x.t)} · ${esc(USERS[x.by]?USERS[x.by].name:'Sistema')}</small></div></li>`).join('')}</ul>`}
 return ''};
c.M.horarios=vw=>{
 const redo=()=>{armed=false;c.draw()};
 $('#xhs',vw).onchange=e=>{hs=e.target.value;ht=null;redo()};$('#xhm',vw).onchange=e=>{hm=e.target.value;ht=null;redo()};$('#xht',vw).onchange=e=>{ht=e.target.value;redo()};
 wireDays(vw,d=>{hd=d});
 $$('[data-xp]',vw).forEach(b=>b.onclick=()=>{hp=hp===b.dataset.xp?'':b.dataset.xp;c.draw()});
 $$('[data-pj]',vw).forEach(b=>b.onclick=()=>{const [g,d]=b.dataset.pj.split('|');hm='grupo';ht=g;hd=+d;redo();window.scrollTo({top:0,behavior:'smooth'})});
 $('#xcsv',vw).onclick=()=>csv('horario-'+(hm==='grupo'?G(ht).n:ht).replace(/\W+/g,'-'),curMx());
 $('#xics',vw).onclick=()=>{ics('horario-'+(hm==='grupo'?G(ht).n:ht).replace(/\W+/g,'-'),curMx());toast('Descargué el calendario. Ábrelo para agregarlo a tu agenda.')};
 $('#xprt',vw).onclick=printIt;
 $('#xprop',vw).onclick=()=>{const g=DB.solve(hs,Date.now()%997+1);Object.keys(g).forEach(id=>DB.setDraft(id,g[id]));audit('Propuso un horario nuevo para la sede '+hs);toast('Propuesta lista como borrador. Revísala y publica.');redo()};
 $('#xdis',vw).onclick=()=>{DB.GRUPOS.filter(g=>g.sede===hs).forEach(g=>DB.dropDraft(g.id));audit('Descartó el borrador de horarios de '+hs);toast('Borrador descartado');redo()};
 $('#xpub',vw).onclick=()=>{const bad=DB.validate(workAll(hs),hs).filter(p=>p.k==='choque'||p.k==='sinprof').length;
  if(bad&&!armed){armed=true;$('#xpub',vw).textContent='Publicar con '+bad+' problema'+(bad>1?'s':'');toast('Hay '+bad+' problemas. Toca de nuevo para publicar así.');return}
  const ch=DB.publish(hs);armed=false;toast('Horario publicado: '+ch.map(i=>G(i).n).join(', '));c.draw()};
 $$('[data-ce]',vw).forEach(b=>b.onclick=()=>editCell(...b.dataset.ce.split(',').map(Number)));
 const bf=$('#xbf',vw);if(bf)bf.onsubmit=e=>{e.preventDefault();const b=[];for(let i=0;i<5;i++)b.push([$(`[data-bi="${i}0"]`,vw).value,$(`[data-bi="${i}1"]`,vw).value]);
  if(b.some(x=>!x[0]||!x[1]||DB.tmin(x[0])>=DB.tmin(x[1])||0)||b.some((x,i)=>i&&DB.tmin(x[0])<DB.tmin(b[i-1][1]))){$('#xbe',vw).textContent='Revisa las horas: cada bloque debe empezar después de que termine el anterior.';return}
  DB.setBloques(b);audit('Cambió los bloques y descansos');toast('Bloques guardados');c.draw()};
 const rf=$('#xrf',vw);if(rf)rf.onsubmit=e=>{e.preventDefault();const a=$('#xra',vw).value,s=$('#xrs',vw).value,d=$('#xrd',vw).value;if(!d||a===s){$('#xre',vw).textContent='Elige una fecha y dos profesores distintos.';return}
  const r=DB.reemps();r.push({id:'rp'+Date.now(),date:d,abs:a,sub:s,by:dni});DB.setReemps(r);audit(`Reemplazo del ${d}: ${DB.pname(s)} cubre a ${DB.pname(a)}`);toast('Reemplazo guardado. Se avisó a los grupos.');
  DB.GRUPOS.forEach(g=>{if(g.sede===hs&&DB.grid(g.id).flat().some(x=>x&&x.p===a)&&c.chatSys)c.chatSys('g:est:'+g.id,`El ${d} ${DB.pname(s)} cubre las clases de ${DB.pname(a)}.`)});c.draw()};
 $$('[data-rd]',vw).forEach(b=>b.onclick=()=>{DB.setReemps(DB.reemps().filter(r=>r.id!==b.dataset.rd));toast('Reemplazo quitado');c.draw()});
};
function editCell(d,s){
 const gid=ht,g=G(gid),cur=DB.work(gid)[d][s],plan=DB.planOf(g.grade).map(x=>x.s),pros=DB.profesDeSede(hs),rooms=DB.salones(hs),nbk=DB.nb(g);
 const busyG=pid=>pid?DB.GRUPOS.find(o=>o.sede===hs&&o.id!==gid&&((DB.work(o.id)[d]||[])[s]||{}).p===pid):null;
 const busyR=rid=>rid?DB.GRUPOS.find(o=>o.sede===hs&&o.id!==gid&&((DB.work(o.id)[d]||[])[s]||{}).r===rid):null;
 const others=[];DIAS.forEach((dn,d2)=>{for(let s2=0;s2<nbk;s2++){if(d2===d&&s2===s)continue;const x=DB.work(gid)[d2][s2];others.push([d2+','+s2,dn.slice(0,3)+' '+bl()[s2][0]+(x?' · '+x.s:' · libre')])}});
 const dlg=c.sheet(`<form id="xcf"><h2>${DIAS[d]}, ${bl()[s][0]} a ${bl()[s][1]}</h2><p class="x-p">${esc(g.n)} · ${esc(DB.sedeLbl(hs))}</p>
 <div class="field"><label for="xca">Asignatura</label>${sel('xca',[['','Dejar sin clase'],...plan.map(x=>[x,x])],cur?cur.s:'')}</div>
 <div class="field"><label for="xcp">Profesor</label>${sel('xcp',[['','Sin profesor'],...pros.map(p=>{const b=busyG(p);return [p,DB.pname(p)+(b?' · ocupado en '+b.n:'')]})],cur?cur.p||'':'')}</div>
 <div class="field"><label for="xcr">Salón</label>${sel('xcr',rooms.map(r=>{const b=busyR(r.id);return [r.id,r.n+' · Piso '+r.piso+(b?' · lo usa '+b.n:'')]}),cur?cur.r:DB.baseRoom(gid))}</div>
 <div class="field"><label for="xcw">Intercambiar con otra franja del grupo</label>${sel('xcw',[['','No intercambiar'],...others],'')}</div>
 <p class="x-wn" id="xcn" role="status" aria-live="polite"></p>
 <div class="acts"><button type="button" class="btn line" id="xcx">Cancelar</button><button class="btn">Guardar en borrador</button></div></form>`);
 const warn=()=>{const p=$('#xcp',dlg).value,r=$('#xcr',dlg).value,m=[];const bp=busyG(p),br=busyR(r);if(bp)m.push(`${DB.pname(p)} ya da clase en ${bp.n} a esa hora.`);if(br)m.push(`El salón lo usa ${br.n} a esa hora.`);$('#xcn',dlg).textContent=m.join(' ');$('#xcn',dlg).classList.toggle('on',!!m.length)};
 $('#xca',dlg).onchange=e=>{const s2=e.target.value;if(s2){$('#xcp',dlg).value=DB.profOf(gid,s2)||'';$('#xcr',dlg).value=DB.roomFor(gid,s2)}warn()};
 $('#xcp',dlg).onchange=warn;$('#xcr',dlg).onchange=warn;warn();
 $('#xcx',dlg).onclick=()=>dlg.close();
 $('#xcf',dlg).onsubmit=e=>{e.preventDefault();const g2=clone(DB.work(gid)),a=$('#xca',dlg).value;g2[d][s]=a?{s:a,p:$('#xcp',dlg).value||null,r:$('#xcr',dlg).value}:null;
  const sw=$('#xcw',dlg).value;if(sw){const [d2,s2]=sw.split(',').map(Number),t=g2[d][s];g2[d][s]=g2[d2][s2];g2[d2][s2]=t;audit(`Intercambió dos franjas de ${g.n}: ${DIAS[d]} ${bl()[s][0]} y ${DIAS[d2]} ${bl()[s2][0]}`)}
  DB.setDraft(gid,g2);dlg.close();toast(sw?'Franjas intercambiadas en el borrador':'Cambio guardado en el borrador');c.draw()};
}

/* ================= ASIGNACIONES ================= */
let as=vis()[0],ag=null;
V.asignaciones=()=>{
 if(!vis().includes(as))as=vis()[0];const gs=DB.GRUPOS.filter(g=>g.sede===as);if(!ag||!G(ag)||G(ag).sede!==as)ag=gs[0].id;
 const g=G(ag),pros=DB.profesDeSede(as),opts=[['','Sin profesor'],...pros.map(p=>[p,DB.pname(p)])];
 const hist=(store.get('bhs_asig_hist')||[]).slice(0,5);
 const hrs=pros.map(p=>({p,h:DB.teacherHours(p),m:DB.maxH(p),gs:DB.groupsOf(p).length})).sort((a,b)=>b.h-a.h);
 return `<div class="plain"><h3>Asignaciones</h3><p class="x-p">Define qué profesor dicta cada asignatura en cada grupo. Al cambiar, el horario, el panel del profesor y las listas se actualizan.</p>
 <div class="x-hrow"><div class="field"><label for="xas">Sede</label>${sel('xas',vis().map(s=>[s,DB.sedeLbl(s)]),as)}</div></div>
 <div class="seg x-gs" role="group" aria-label="Grupo">${gs.map(x=>`<button data-xg="${x.id}" aria-pressed="${x.id===ag}">${x.n}</button>`).join('')}</div>
 <div class="field" style="margin-top:14px"><label for="xad">Director de grupo de ${esc(g.n)}</label>${sel('xad',opts.slice(1),DB.dirOf(ag))}</div>
 <ul class="rows x-al">${DB.planOf(g.grade).map(x=>`<li><div><span class="x-dot" style="background:${colOf(x.s)}"></span>${esc(x.s)}<small>${x.h} h por semana</small></div><div class="x-asel"><select data-as="${esc(x.s)}" aria-label="Profesor de ${esc(x.s)}">${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===(DB.profOf(ag,x.s)||'')?'selected':''}>${esc(l)}</option>`).join('')}</select></div></li>`).join('')}</ul></div>
 <div class="plain" style="margin-top:20px"><h3>Carga de los profesores</h3><ul class="x-load">${hrs.map(x=>{const r=x.h/x.m;return `<li><div><b>${esc(DB.pname(x.p))}</b><small>${x.gs} grupo${x.gs===1?'':'s'}${DB.dirGroups(x.p).length?' · Director de '+DB.dirGroups(x.p).map(q=>q.n).join(', '):''}</small></div><div class="x-lb"><i class="${r>1?'bad':r>.9?'mid':'ok'}" style="width:${Math.min(100,r*100)}%"></i></div><span class="num">${x.h}/${x.m} h</span></li>`}).join('')}</ul></div>
 ${hist.length?`<div class="plain" style="margin-top:20px"><h3>Últimos cambios</h3><ul class="rows">${hist.map(h=>`<li><div>${esc(G(h.g)?G(h.g).n:h.g)}: ${esc(h.s)} → ${esc(DB.pname(h.p))}<small>${fdt(h.t)} · ${esc(USERS[h.by]?USERS[h.by].name:'')}</small></div></li>`).join('')}</ul></div>`:''}`};
c.M.asignaciones=vw=>{
 $('#xas',vw).onchange=e=>{as=e.target.value;ag=null;c.draw()};
 $$('[data-xg]',vw).forEach(b=>b.onclick=()=>{ag=b.dataset.xg;c.draw()});
 $('#xad',vw).onchange=e=>{const old=DB.dirOf(ag);DB.setDir(ag,e.target.value);audit(`Director de ${G(ag).n}: ${DB.pname(e.target.value)}`);toast(`${DB.pname(e.target.value)} dirige ${G(ag).n}. Sus chats se actualizaron.`);c.draw()};
 $$('[data-as]',vw).forEach(s=>s.onchange=()=>{DB.setProf(ag,s.dataset.as,s.value||null);audit(`Asignó a ${DB.pname(s.value)} en ${G(ag).n}, ${s.dataset.as}`);
  const pr=DB.validate({[ag]:DB.work(ag)},as,true).filter(p=>p.k==='choque'||p.k==='carga');toast(pr.length?'Guardado, pero hay '+pr.length+' aviso(s) de horario. Revisa Horarios.':'Asignación guardada y horario actualizado');c.draw()});
};

/* ================= SALONES ================= */
let ss=vis()[0],sr=null;
V.salones=()=>{
 if(!vis().includes(ss))ss=vis()[0];const rs=DB.salones(ss);if(!sr||!rs.some(r=>r.id===sr))sr=rs[0].id;
 const mx=roomMx(ss,sr,DB.grid);
 return `<div class="plain"><h3>Salones</h3><p class="x-p">Cada salón tiene piso y tipo. En el horario aparece, por ejemplo, "Salón 9º A · Piso 3".</p>
 <div class="x-hrow"><div class="field"><label for="xss">Sede</label>${sel('xss',vis().map(s=>[s,DB.sedeLbl(s)]),ss)}</div></div>
 <div style="overflow-x:auto"><table class="ut x-rt"><thead><tr><th>Nombre</th><th>Piso</th><th>Tipo</th><th>Cupo</th><th><span class="sr">Acciones</span></th></tr></thead><tbody>${rs.map(r=>`<tr class="${r.id===sr?'on':''}"><td><button class="linkbtn" data-sr="${r.id}">${esc(r.n)}</button></td><td><input class="x-ri" type="number" min="1" max="9" value="${r.piso}" data-rf="${r.id}|piso" aria-label="Piso de ${esc(r.n)}"></td><td>${sel('',[['aula','Aula'],['laboratorio','Laboratorio'],['informatica','Informática'],['cancha','Cancha'],['otro','Otro']],r.tipo,`data-rf="${r.id}|tipo" aria-label="Tipo de ${esc(r.n)}"`).replace('id=""','')}</td><td><input class="x-ri" type="number" min="1" max="99" value="${r.cap}" data-rf="${r.id}|cap" aria-label="Cupo de ${esc(r.n)}"></td><td><button class="linkbtn" data-rx="${r.id}">Quitar</button></td></tr>`).join('')}</tbody></table></div>
 <form id="xnr" class="x-hrow" style="margin-top:14px"><div class="field"><label for="xnn">Nuevo salón</label><input id="xnn" placeholder="Ej.: Sala de música" maxlength="40"></div><div class="field"><label for="xnp">Piso</label><input id="xnp" type="number" min="1" max="9" value="1"></div><div class="field"><label for="xnt">Tipo</label>${sel('xnt',[['aula','Aula'],['laboratorio','Laboratorio'],['informatica','Informática'],['cancha','Cancha'],['otro','Otro']],'aula')}</div><button class="btn">Agregar</button></form></div>
 <div class="plain" style="margin-top:20px"><h3>Salón base de cada grupo</h3><ul class="rows">${DB.GRUPOS.filter(g=>g.sede===ss).map(g=>`<li><div>${esc(g.n)}</div><div class="x-asel">${sel('',rs.filter(r=>r.tipo==='aula').map(r=>[r.id,r.n+' · Piso '+r.piso]),DB.baseRoom(g.id),`data-bg="${g.id}" aria-label="Salón base de ${esc(g.n)}"`).replace('id=""','')}</div></li>`).join('')}</ul></div>
 <div class="plain" style="margin-top:20px"><h3>Uso de la semana: ${esc(DB.salon(sr).n)}</h3>${mxTable(mx,{day:hd,title:'Uso de '+DB.salLbl(sr)})}</div>`};
c.M.salones=vw=>{
 const all=()=>DB.salones();const save=(id,f,v)=>{const a=DB.salones(),x=a.find(r=>r.id===id);x[f]=f==='tipo'?v:Math.max(1,+v||1);DB.setSalones(a)};
 $('#xss',vw).onchange=e=>{ss=e.target.value;sr=null;c.draw()};
 $$('[data-sr]',vw).forEach(b=>b.onclick=()=>{sr=b.dataset.sr;c.draw()});
 $$('[data-rf]',vw).forEach(i=>i.onchange=()=>{const [id,f]=i.dataset.rf.split('|');save(id,f,i.value);toast('Salón actualizado');c.draw()});
 $$('[data-rx]',vw).forEach(b=>b.onclick=()=>{const id=b.dataset.rx;if(DB.GRUPOS.some(g=>DB.baseRoom(g.id)===id)||DB.pub&&Object.values(DB.pub()).some(gr=>gr.flat().some(x=>x&&x.r===id))){toast('Ese salón se usa en el horario. Cámbialo antes de quitarlo.');return}DB.setSalones(DB.salones().filter(r=>r.id!==id));toast('Salón quitado');c.draw()});
 $$('[data-bg]',vw).forEach(s=>s.onchange=()=>{DB.setBaseRoom(s.dataset.bg,s.value);toast('Salón base guardado. Aplica a los horarios nuevos.');});
 wireDays(vw,d=>{hd=d});
 $('#xnr',vw).onsubmit=e=>{e.preventDefault();const n=$('#xnn',vw).value.trim();if(!n){toast('Escribe el nombre del salón');return}const a=DB.salones();a.push({id:ss+'|'+n+Date.now()%999,sede:ss,n,piso:+$('#xnp',vw).value||1,tipo:$('#xnt',vw).value,cap:$('#xnt',vw).value==='aula'?30:1});DB.setSalones(a);audit('Agregó el salón '+n);toast('Salón agregado');c.draw()};
};

/* ================= PLAN DE ESTUDIOS ================= */
let eg='9º';
V.estudios=()=>{
 const pl=DB.planOf(eg),tot=pl.reduce((a,x)=>a+x.h,0),cap=DB.cap(eg),pr=DB.validate({['Crespo|'+eg]:DB.pub()['Crespo|'+eg]},'Crespo').filter(p=>p.k==='horas');
 return `<div class="plain"><h3>Plan de estudios por grado</h3><p class="x-p">Las asignaturas de cada grado salen de aquí: notas, tareas, agenda, chats y el asistente leen este plan.</p>
 <div class="seg x-gs" role="group" aria-label="Grado">${DB.GRADOS.map(g=>`<button data-eg="${g}" aria-pressed="${g===eg}">${g}</button>`).join('')}</div>
 <div class="x-meter" style="margin-top:14px"><i class="${tot===cap?'ok':tot>cap?'bad':''}" style="width:${Math.min(100,tot/cap*100)}%"></i><b class="num ${tot===cap?'':'bad'}">${tot} / ${cap} h</b></div>
 <p class="x-small">${tot===cap?'Las horas del plan llenan toda la semana.':tot>cap?`Sobran ${tot-cap} h: no caben en el horario.`:`Faltan ${cap-tot} h para llenar la semana.`}</p>
 <ul class="rows x-pl2">${pl.map((x,i)=>`<li><div><span class="x-dot" style="background:${colOf(x.s)}"></span><input class="x-pn" value="${esc(x.s)}" data-pn="${i}" maxlength="40" aria-label="Asignatura"></div><div class="x-pq"><input type="number" min="0" max="10" value="${x.h}" data-ph="${i}" aria-label="Horas de ${esc(x.s)}"><span>h</span><button class="linkbtn" data-pd="${i}" aria-label="Quitar ${esc(x.s)}">Quitar</button></div></li>`).join('')}</ul>
 <form id="xpa" class="x-hrow" style="margin-top:12px"><div class="field"><label for="xan">Nueva asignatura</label><input id="xan" maxlength="40" placeholder="Ej.: Robótica"></div><div class="field"><label for="xah">Horas</label><input id="xah" type="number" min="1" max="10" value="1"></div><button class="btn">Agregar</button></form>
 <div class="acts" style="justify-content:flex-start;margin-top:12px"><div class="field" style="margin:0"><label class="sr" for="xcp2">Copiar plan de</label>${sel('xcp2',DB.GRADOS.filter(g=>g!==eg).map(g=>[g,'Copiar desde '+g]),'')}</div><button class="btn line" id="xcpy">Copiar</button><button class="btn line" id="xrst">Restablecer</button></div>
 ${pr.length?`<div class="x-warn" role="status"><b>El horario publicado no coincide:</b> ${pr.slice(0,4).map(p=>esc(p.txt)).join(' ')} Genera una propuesta en Horarios para ajustarlo.</div>`:''}</div>`};
c.M.estudios=vw=>{
 const save=pl=>{DB.setPlan(eg,pl);DB.reseed();audit('Cambió el plan de estudios de '+eg)};
 const read=()=>DB.planOf(eg).map((x,i)=>({s:($(`[data-pn="${i}"]`,vw).value.trim()||x.s),h:Math.max(0,Math.min(10,parseInt($(`[data-ph="${i}"]`,vw).value,10)||0))}));
 $$('[data-eg]',vw).forEach(b=>b.onclick=()=>{eg=b.dataset.eg;c.draw()});
 $$('[data-pn],[data-ph]',vw).forEach(i=>i.onchange=()=>{save(read());toast('Plan guardado');c.draw()});
 $$('[data-pd]',vw).forEach(b=>b.onclick=()=>{const p=read();p.splice(+b.dataset.pd,1);save(p);toast('Asignatura quitada');c.draw()});
 $('#xpa',vw).onsubmit=e=>{e.preventDefault();const n=$('#xan',vw).value.trim();if(!n)return;const p=read();if(p.some(x=>x.s.toLowerCase()===n.toLowerCase())){toast('Esa asignatura ya está en el plan');return}p.push({s:n,h:Math.max(1,+$('#xah',vw).value||1)});if(!c.MCOL[n])c.MCOL[n]='#6d7a1f';save(p);toast('Asignatura agregada');c.draw()};
 $('#xcpy',vw).onclick=()=>{const g=$('#xcp2',vw).value;if(!g)return;save(DB.planOf(g).map(x=>({...x})));toast('Plan copiado de '+g);c.draw()};
 $('#xrst',vw).onclick=()=>{const o=store.get('bhs_plan_grados')||{};delete o[eg];store.set('bhs_plan_grados',o);DB.reseed();toast('Plan restablecido');c.draw()};
};

/* ================= DOCENTE: Hoy, Mi horario, Mi grupo ================= */
const nextMon=()=>{const n=new Date();return new Date(n.getTime()+(((8-n.getDay())%7)||1)*864e5)};
const hoyDoc=()=>{
 const now=new Date(),w=DB.dayIdx(now)<0,ref=w?nextMon():now,rows=DB.teacherDay(dni,ref),B=bl(),mins=now.getHours()*60+now.getMinutes();
 const st=s=>w?'':mins>=DB.tmin(B[s][0])&&mins<DB.tmin(B[s][1])?'ahora':mins<DB.tmin(B[s][0])?'sig':'fin';
 let nextDone=false;const items=[];
 for(let s=0;s<5;s++){const x=rows.find(q=>q.s===s);let state=st(s);if(state==='sig'){if(nextDone)state='';else if(x)nextDone=true}
  items.push({s,x,state,libre:!x})}
 const dn=ref.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'}),cl=dn.charAt(0).toUpperCase()+dn.slice(1);
 const dirs=DB.dirGroups(dni),gs=DB.groupsOf(dni);
 return `<div class="x-hoy"><p class="bigdate">${cl}</p><p style="margin:0 0 14px;color:var(--suave)">${w?'Hoy no hay clases. Esto es lo que tienes el lunes: ':''}${rows.length?`Tienes ${rows.length} clase${rows.length>1?'s':''}${w?'':' hoy'}.`:'No tienes clases asignadas ese día.'}</p>
 <ul class="x-dl x-hl">${items.map(({s,x,state})=>x?`<li class="x-dr ${state}" style="--mc:${colOf(x.asig)}"><span class="num x-dt">${x.i}<small>${x.f}</small></span><div><b>${esc(x.asig)} · ${esc(G(x.g).n)}</b><small>${esc(DB.salLbl(x.r))}</small>${x.rep?`<span class="x-chp g">Reemplazo de ${esc(DB.pname(x.orig))}</span>`:''}</div>${state==='ahora'?'<span class="tagp t-late">Ahora</span>':state==='sig'?'<span class="tagp t-pend">Siguiente</span>':state==='fin'?'<span class="tagp t-ok">Terminada</span>':''}${!w?`<button class="btn line x-sm" data-t="lista">Asistencia</button>`:''}</li>`:`<li class="x-dr empty"><span class="num x-dt">${B[s][0]}<small>${B[s][1]}</small></span><div><em>Libre</em><small>Hora para calificar o preparar clases</small></div></li>`).join('')}</ul></div>
 ${dirs.map(g=>`<div class="plain x-dir" style="margin-top:20px"><h3>Director de grupo: ${esc(g.n)}</h3><p class="x-p" style="margin:0 0 12px">${esc(DB.salLbl(DB.baseRoom(g.id)))}</p><div class="acts" style="justify-content:flex-start"><button class="btn" data-t="migrupo">Ver mi grupo</button><button class="btn line" data-xchat="g:est:${g.id}">Chat de estudiantes</button><button class="btn line" data-xchat="g:acu:${g.id}">Chat de acudientes</button></div></div>`).join('')}
 <div class="plain" style="margin-top:20px"><h3>Mis grupos</h3><ul class="rows">${gs.map(id=>{const as=DB.planOf(G(id).grade).filter(p=>DB.profOf(id,p.s)===dni).map(p=>p.s);return `<li><div>${esc(G(id).n)}<small>${esc(as.join(', '))}</small></div><span class="tagp t-ok">${as.reduce((a,s)=>a+DB.planOf(G(id).grade).find(p=>p.s===s).h,0)} h</span></li>`}).join('')||'<li><div>Aún no tienes grupos asignados.</div></li>'}</ul></div>`};
const prevInicio=V.inicio;
V.inicio=()=>R==='docente'?hoyDoc():prevInicio();
V.mihorario=()=>{const mx=DB.teacherWeek(dni).map(r=>r.map(x=>x?{a:G(x.g).n,b:x.asig,c:DB.salShort(x.r),col:x.asig}:null));const h=DB.teacherHours(dni);
 return `<div class="plain"><div class="x-tb"><h3 style="margin:0">Mi horario</h3><div class="x-pb"><button class="btn line" id="xcsv">CSV</button><button class="btn line" id="xics">Calendario</button><button class="btn line" id="xprt">Imprimir</button></div></div>
 <p class="x-p">${h} horas de clase por semana de ${DB.maxH(dni)} posibles. Los salones muestran el piso.</p>${mxTable(mx,{day:hd,title:'Horario de '+u.name})}</div>
 <div class="plain" style="margin-top:20px"><h3>Salones que uso</h3><ul class="rows">${[...new Set(DB.teacherWeek(dni).flat().filter(Boolean).map(x=>x.r))].map(r=>`<li><div>${esc(DB.salLbl(r))}</div></li>`).join('')}</ul></div>`};
c.M.mihorario=vw=>{wireDays(vw,d=>{hd=d});$('#xcsv',vw).onclick=()=>csv('mi-horario',DB.teacherWeek(dni).map(r=>r.map(x=>x?{a:G(x.g).n,b:x.asig,c:DB.salLbl(x.r)}:null)));$('#xics',vw).onclick=()=>{ics('mi-horario',DB.teacherWeek(dni).map(r=>r.map(x=>x?{a:G(x.g).n,b:x.asig,c:DB.salLbl(x.r)}:null)));toast('Descargué el calendario. Ábrelo para agregarlo a tu agenda.')};$('#xprt',vw).onclick=printIt};
c.on('inicio',vw=>{$$('[data-xchat]',vw).forEach(b=>b.onclick=()=>c.chatOpen&&c.chatOpen(b.dataset.xchat))});

/* ---------- panel del director de grupo ---------- */
const NA=['Valentina','Samuel','Isabella','Mateo','Sara','Juan David','María José','Santiago','Luciana','Emmanuel','Gabriela','Thomas','Laura','Nicolás','Mariana','Esteban','Salomé','Miguel Ángel','Antonella','Sebastián','Daniela','Joaquín','Paulina','Andrés','Manuela','Alejandro'];
const AP=['Rojas','Barrios','Cabarcas','Pérez','Vásquez','Meza','Ortega','Arrieta','Cruz','Bermúdez','Hoyos','Lora','Palacio','Rivera','Salgado','Tapia','Montes','Herrera','Caro','Zúñiga'];
const roster=gid=>{const g=G(gid),h=[...gid].reduce((a,ch)=>a*31+ch.charCodeAt(0)>>>0,7),n=18+h%11,o=[];
 const fixed={'Crespo|11º':'Daniel Mejía','Crespo|9º':'Camila Torres','Crespo|3º':'Sofía Pérez','Crespo|Preescolar':'Mateo Pérez'}[gid];if(fixed)o.push(fixed);
 for(let i=0;o.length<n;i++){const nm=NA[(h+i*7)%NA.length]+' '+AP[(h+i*3)%AP.length];if(!o.includes(nm))o.push(nm)}
 return o.map((nm,i)=>{const r=(h+i*131)%100;return {n:nm,asis:Math.min(100,88+r%13),prom:+(5.6+(r%38)/10).toFixed(1),tel:`+57 3${(h+i)%10}0 ••• ${String(1000+(h*7+i*53)%9000)}`}})};
DB.roster=roster;
V.migrupo=()=>{const gs=DB.dirGroups(dni);if(!gs.length)return '<div class="plain"><p>No eres director de grupo.</p></div>';const g=gs[0],r=roster(g.id),bajos=r.filter(x=>x.prom<6),pend=c.reqs().filter(q=>q.tipo==='Justificación de inasistencia'&&q.st!=='Lista'&&q.st!=='Resuelta').length;
 return `<div class="band"><div class="hero-n"><div><h2>${esc(g.n)}</h2><p>${esc(DB.sedeLbl(g.sede))} · ${esc(DB.salLbl(DB.baseRoom(g.id)))}</p></div><div class="num" style="font-size:4rem;font-weight:800;color:var(--oro)">${r.length}</div></div>
 <div class="plain"><h3>Resumen del grupo</h3><ul class="rows"><li><div>Asistencia promedio<small>Este mes</small></div><b class="num">${Math.round(r.reduce((a,x)=>a+x.asis,0)/r.length)} %</b></li><li><div>Promedio en notas<small>Periodo actual</small></div><b class="num">${(r.reduce((a,x)=>a+x.prom,0)/r.length).toFixed(1)}</b></li><li><div>Estudiantes con promedio bajo<small>Por debajo de ${c.params().min}</small></div><span class="tagp ${bajos.length?'t-late':'t-ok'}">${bajos.length}</span></li><li><div>Justificaciones por revisar</div><span class="tagp ${pend?'t-pend':'t-ok'}">${pend}</span></li></ul></div></div>
 <div class="plain" style="margin-top:20px"><h3>Comunicarme con el grupo</h3><div class="acts" style="justify-content:flex-start"><button class="btn" data-xchat="g:est:${g.id}">Chat de estudiantes</button><button class="btn line" data-xchat="g:acu:${g.id}">Chat de acudientes</button></div></div>
 <div class="plain" style="margin-top:20px"><h3>Lista del grupo</h3><div style="overflow-x:auto"><table class="ut"><thead><tr><th>Estudiante</th><th>Asistencia</th><th>Promedio</th><th>Acudiente</th></tr></thead><tbody>${r.map(x=>`<tr><td>${esc(x.n)}</td><td class="num">${x.asis} %</td><td class="num ${x.prom<6?'x-low':''}">${x.prom.toFixed(1)}</td><td class="num">${x.tel}</td></tr>`).join('')}</tbody></table></div></div>`};
c.M.migrupo=vw=>$$('[data-xchat]',vw).forEach(b=>b.onclick=()=>c.chatOpen&&c.chatOpen(b.dataset.xchat));

/* ================= ESTUDIANTES Y ACUDIENTES: horario con profesor y salón ================= */
const prevAg=V.agenda;
V.agenda=()=>{const b=prevAg();if(R!=='estudiante'&&R!=='acudiente')return b;const m=c.me();if(!m)return b;const g=DB.grupoDe(m.sede||'Crespo',m.grade);if(!g)return b;
 const now=new Date(),w=DB.dayIdx(now)<0,ref=w?nextMon():now,rows=DB.groupDay(g.id,ref),dir=DB.dirOf(g.id);
 const cur=!w?rows.find(x=>{const mi=now.getHours()*60+now.getMinutes();return mi>=DB.tmin(x.i)&&mi<DB.tmin(x.f)}):null;
 return `<div class="plain x-hoyd"><h3>${w?'El lunes en detalle':'Hoy en detalle'}<small class="x-sub"> ${esc(g.n)} · Director: ${esc(DB.pname(dir))}</small></h3>${rows.length?`<ul class="x-dl x-hl">${rows.map(x=>`<li class="x-dr ${cur&&cur.s===x.s?'ahora':''}" style="--mc:${colOf(x.asig)}"><span class="num x-dt">${x.i}<small>${x.f}</small></span><div><b>${esc(x.asig)}</b><small>${esc(DB.pname(x.p))} · ${esc(DB.salLbl(x.r))}</small>${x.rep?`<span class="x-chp g">Reemplazo de ${esc(DB.pname(x.orig))}</span>`:''}</div>${cur&&cur.s===x.s?'<span class="tagp t-late">Ahora</span>':''}</li>`).join('')}</ul>`:'<p class="x-p">No hay clases ese día.</p>'}</div>`+b};

const ag2=V.agenda;
V.agenda=()=>{const h=ag2();if(R!=='estudiante'&&R!=='acudiente'||!c.me())return h;return h+`<div class="acts" style="justify-content:flex-start;margin-top:14px"><button class="btn line" id="xics2">Agregar mi horario al calendario</button></div>`};
c.on('agenda',vw=>{const b=$('#xics2',vw);if(!b)return;b.onclick=()=>{const m=c.me(),g=DB.grupoDe(m.sede||'Crespo',m.grade);if(!g)return;ics('horario-'+g.n.replace(/\W+/g,'-'),gridToMx(g.id,DB.grid(g.id)));toast('Descargué el calendario. Ábrelo para agregarlo a tu agenda.')}});
});
