/* Portal BHS · Fase 6 · N: docentes. Ficha de emergencia del director de grupo, lista de asistencia rápida, tareas con aviso automático y reemplazo sugerido. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,KIDS,USERS,TABS,L,ICON,esc,TASKS,day,DIAS}=c;
const DB=c.db,G=DB.grupo,fd=c.fd;
const hoyK=()=>new Date().toISOString().slice(0,10);
const listas=()=>store.get('bhs_lista')||{};

/* ===== tareas creadas por docentes: entran a la lista de estudiantes y familias ===== */
const mine=()=>store.get('bhs_tnew')||[];
const fromDay=s=>{const d=new Date(s+'T12:00:00');return d};
if(R==='estudiante'||R==='acudiente'){
 const gids=R==='estudiante'?[DB.gidOfStud()]:u.kids.map(k=>DB.gidOfKid(k));
 mine().filter(t=>gids.includes(t.gid)).forEach(t=>{if(!TASKS.some(x=>x.id===t.id)){const due=fromDay(t.due),dd=Math.round((due-new Date().setHours(12,0,0,0))/864e5);TASKS.push({id:t.id,t:t.t,s:t.s,due,st:dd<0?'late':'pend',soon:dd<=2})}});
}
if(R==='docente'&&V.tareas){
 const base=V.tareas;
 V.tareas=()=>{const gs=DB.groupsOf(dni),l=mine().filter(t=>t.by===dni).sort((a,b)=>a.due<b.due?-1:1);
  return `<div class="band"><form class="plain" id="xtn" novalidate><h3>Nueva tarea</h3><p class="x-p">La verán los estudiantes y las familias del grupo. Se les avisa el día antes en el resumen del día y por notificación.</p>
  <div class="field"><label for="xtg">Grupo</label><select id="xtg">${gs.map(g=>`<option value="${esc(g)}">${esc(G(g).n)} · ${esc(DB.sedeLbl(G(g).sede))}</option>`).join('')}</select></div>
  <div class="field"><label for="xts">Asignatura</label><select id="xts"></select></div>
  <div class="field"><label for="xtt">Título</label><input id="xtt" maxlength="60"></div>
  <div class="field"><label for="xtd">Fecha límite</label><input id="xtd" type="date" min="${hoyK()}"></div>
  <div class="tipbad" id="xte" role="alert"></div><button class="btn">Publicar tarea</button></form>
  <div class="plain"><h3>Mis tareas publicadas</h3><ul class="rows">${l.map(t=>`<li><div>${esc(t.t)}<small>${esc(G(t.gid).n)} · ${esc(t.s)} · vence ${fromDay(t.due).toLocaleDateString('es-CO',{day:'numeric',month:'short'})}</small></div><button class="linkbtn" data-xtx="${t.id}">Quitar</button></li>`).join('')||'<li><div>Aún no publicas tareas<small>Aquí verás las que crees.</small></div></li>'}</ul></div></div>`+base()};
 c.on('tareas',vw=>{const f=$('#xtn',vw);if(!f)return;
  const subs=()=>{const g=$('#xtg',vw).value,ss=[...new Set(DB.grid(g).flat().filter(x=>x&&x.p===dni).map(x=>x.s))];$('#xts',vw).innerHTML=ss.map(s=>`<option>${esc(s)}</option>`).join('')};
  if($('#xtg',vw)){$('#xtg',vw).onchange=subs;subs()}
  f.onsubmit=e=>{e.preventDefault();const er=$('#xte',vw),t=$('#xtt',vw).value.trim(),d=$('#xtd',vw).value;
   if(!t||!d){er.textContent='Escribe el título y elige la fecha límite.';return}
   const a=mine();a.push({id:'n'+Date.now(),by:dni,gid:$('#xtg',vw).value,s:$('#xts',vw).value,t,due:d});store.set('bhs_tnew',a);
   audit(`Publicó la tarea "${t}" en ${G($('#xtg',vw).value).n}`);toast('Tarea publicada. Las familias la verán de inmediato.');c.draw()};
  $$('[data-xtx]',vw).forEach(b=>b.onclick=()=>{store.set('bhs_tnew',mine().filter(t=>t.id!==b.dataset.xtx));toast('Tarea quitada');c.draw()})});
}

/* ===== lista de asistencia rápida ===== */
if(R==='docente'){
 let lg=null,cur={},undo=[],loaded='';
 const ST=['p','f','t'],NM={p:'Presente',f:'Falta',t:'Tarde',e:'Excusa'};
 const names=()=>DB.roster(lg).map(x=>x.n);
 const cnt=k=>names().filter(n=>(cur[n]||'p')===k).length;
 V.lista=()=>{const gs=DB.groupsOf(dni);if(!gs.length)return '<div class="plain"><p>No tienes grupos asignados.</p></div>';if(!lg||!gs.includes(lg)){lg=gs[0]}
  const key=hoyK()+'|'+lg;if(loaded!==key){cur=Object.assign({},listas()[hoyK()]||{});loaded=key;undo=[]}
  const g=G(lg),sv=!!listas()[hoyK()];
  return `<div class="plain"><h3>Lista de hoy · ${esc(g.n)}</h3><p class="x-p">${new Date().toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})}. Todos empiezan presentes. Toca el nombre de quien falte y cambia entre falta y tarde.</p>
  <div class="seg x-gs" role="group" aria-label="Grupo">${gs.map(x=>`<button data-xlg="${esc(x)}" aria-pressed="${x===lg}">${esc(G(x).n)}</button>`).join('')}</div>
  <div class="acts" style="justify-content:flex-start;margin:12px 0"><button class="btn line x-sm" id="xall">Todos presentes</button><button class="btn line x-sm" id="xund" ${undo.length?'':'disabled'}>Deshacer</button>${sv?'<span class="tagp t-ok">Guardada hoy</span>':''}</div>
  <ul class="x-lista x-lr">${names().map((n,i)=>{const s=cur[n]||'p';return `<li><button class="x-lrb s-${s}" data-xn="${i}" aria-label="${esc(n)}: ${NM[s]}. Toca para cambiar."><span class="x-av">${esc(n[0])}</span><b>${esc(n)}</b><span class="tagp ${s==='p'?'t-ok':s==='t'?'t-pend':'t-late'}">${NM[s]}</span></button></li>`}).join('')}</ul>
  <div class="x-sav" role="status"><span><b class="num" id="xp">${cnt('p')+cnt('t')}</b> de ${names().length} presentes · <b id="xf">${cnt('f')}</b> falta${cnt('f')===1?'':'s'} · <b id="xt2">${cnt('t')}</b> tarde</span><button class="btn" id="xsl">Guardar lista</button></div></div>`};
 c.M.lista=vw=>{
  const upd=()=>{$('#xp',vw).textContent=cnt('p')+cnt('t');$('#xf',vw).textContent=cnt('f');$('#xt2',vw).textContent=cnt('t');$('#xund',vw).disabled=!undo.length};
  $$('[data-xlg]',vw).forEach(b=>b.onclick=()=>{lg=b.dataset.xlg;loaded='';c.draw()});
  $$('[data-xn]',vw).forEach(b=>b.onclick=()=>{const n=names()[+b.dataset.xn],s=cur[n]||'p';undo.push([n,s]);const nx=ST[(ST.indexOf(s)+1)%3];cur[n]=nx;b.className='x-lrb s-'+nx;b.setAttribute('aria-label',`${n}: ${NM[nx]}. Toca para cambiar.`);const t=$('.tagp',b);t.textContent=NM[nx];t.className='tagp '+(nx==='p'?'t-ok':nx==='t'?'t-pend':'t-late');upd()});
  $('#xall',vw).onclick=()=>{undo.push(...names().filter(n=>(cur[n]||'p')!=='p').map(n=>[n,cur[n]]));names().forEach(n=>cur[n]='p');c.draw()};
  $('#xund',vw).onclick=()=>{const l=undo.pop();if(l){cur[l[0]]=l[1];c.draw()}};
  $('#xsl',vw).onclick=()=>{const a=listas();names().forEach(n=>{if(!cur[n])cur[n]='p'});a[hoyK()]=Object.assign(a[hoyK()]||{},cur);store.set('bhs_lista',a);
   const rule=Object.assign({faltas:3,wa:false,correo:true},(c.params().alertas||{})),al=store.get('bhs_alerts')||[];const row=DB.teacherDay(dni,new Date()).find(x=>x.g===lg),sj=row?row.asig:'clase';let made=0;
   names().forEach(n=>{if(cur[n]!=='f')return;const total=Object.values(a).filter(l=>l[n]==='f').length;
    if(total>=rule.faltas){al.unshift({t:Date.now(),who:n,txt:`${n} suma ${total} faltas en ${sj}. Se avisó a su acudiente por ${rule.wa?'el portal, correo y WhatsApp':rule.correo?'el portal y correo':'el portal'}.`});made++}else al.unshift({t:Date.now(),who:n,txt:`Falta de ${n} hoy. Aviso al acudiente por el portal.`})});
   store.set('bhs_alerts',al.slice(0,60));audit('Guardó la lista de asistencia de '+G(lg).n);toast(made?'Lista guardada. Alertas enviadas: '+made:'Lista guardada');loaded='';c.draw()};
 };
}

/* ===== ficha de emergencia del director de grupo ===== */
if(R==='docente'&&V.migrupo){
 const base=V.migrupo;let ef=true;
 V.migrupo=()=>{const gs=DB.dirGroups(dni);if(!gs.length)return base();const g=gs[0],all=DB.roster(g.id).map((_,i)=>fd.F(g.id+'#'+i)),l=ef?all.filter(f=>f.alergia!=='Ninguna conocida'||f.cond!=='Ninguna'):all;
  return base()+`<div class="plain" style="margin-top:20px"><h3>Fichas de emergencia de ${esc(g.n)}</h3><p class="x-p">Contactos y salud solo de tu grupo. Cada vez que abres una ficha o ves un celular queda registrado.</p>
  <div class="chips" role="group" aria-label="Filtro"><button data-xef="1" aria-pressed="${ef}">Con alerta de salud (${all.filter(f=>f.alergia!=='Ninguna conocida'||f.cond!=='Ninguna').length})</button><button data-xef="0" aria-pressed="${!ef}">Todo el grupo (${all.length})</button></div>
  <ul class="x-fl">${l.map(f=>`<li><button class="x-fr" data-xem="${f.sid}"><span class="x-fa" aria-hidden="true">${esc(f.nombre[0])}</span><span class="x-fi"><b>${esc(f.nombre)}</b><small>${esc(f.ac1.n)} · ${fd.maskC(f.ac1.cel)}</small></span><span class="x-ft">${f.alergia!=='Ninguna conocida'?`<span class="tagp t-late">${esc(f.alergia)}</span>`:''}${f.cond!=='Ninguna'?`<span class="tagp t-pend">${esc(f.cond)}</span>`:''}</span></button></li>`).join('')||'<li class="x-fe">Nadie en tu grupo tiene alertas de salud.</li>'}</ul></div>`};
 c.on('migrupo',vw=>{
  $$('[data-xef]',vw).forEach(b=>b.onclick=()=>{ef=b.dataset.xef==='1';c.draw()});
  $$('[data-xem]',vw).forEach(b=>b.onclick=()=>{const sid=b.dataset.xem,f=fd.F(sid),sh=new Set();
   const draw=()=>{const sv=(k,lab,v)=>sh.has(k)?`<b>${esc(fd.fmtC(v))}</b>`:`<b>${fd.maskC(v)} <button class="linkbtn" data-xsv="${k}" data-xl="${esc(lab)}">Ver</button></b>`;
    const r=(l,v)=>`<li><span>${l}</span>${v.startsWith('<b>')?v:`<b>${v}</b>`}</li>`;
    const d=c.sheet(`<div class="x-ficha"><div class="x-fh"><span class="x-fa big" aria-hidden="true">${esc(f.nombre[0])}</span><div><h2>${esc(f.nombre)}</h2><p class="x-p" style="margin:0">${esc(f.grupo)} · ${fd.edad(f.nac)} años</p></div></div>
    <ul class="x-kv">${r('Alergias',esc(f.alergia))}${r('Condiciones',esc(f.cond))}${r('Medicamentos',esc(f.med))}${r('Tipo de sangre',esc(f.rh))}${r('EPS',esc(f.eps))}
    ${r(esc(f.ac1.par)+' · '+esc(f.ac1.n),sv('c1','celular de '+f.ac1.n,f.ac1.cel))}${f.ac2?r(esc(f.ac2.par)+' · '+esc(f.ac2.n),sv('c2','celular de '+f.ac2.n,f.ac2.cel)):''}${r('Emergencia · '+esc(f.em.n),sv('em','celular de emergencia de '+f.nombre,f.em.cel))}</ul>
    <div class="acts x-fa2"><button class="btn line" id="xmx">Cerrar</button></div></div>`);
    $$('[data-xsv]',d).forEach(x=>x.onclick=()=>{sh.add(x.dataset.xsv);audit(`Consultó ${x.dataset.xl} en la ficha de emergencia de ${f.nombre} (${f.grupo})`);draw()});
    $('#xmx',d).onclick=()=>d.close()};
   audit(`Abrió la ficha de emergencia de ${f.nombre} (${f.grupo})`);draw()})});
}

/* ===== reemplazo sugerido (coordinación) ===== */
if(R==='admin'&&V.horarios){
 c.on('horarios',vw=>{const a=$('#xra',vw),d=$('#xrd',vw),s=$('#xrs',vw);if(!a||!d||!s)return;
  const box=document.createElement('div');box.className='x-sug';box.setAttribute('aria-live','polite');s.closest('.field').after(box);
  const run=()=>{box.innerHTML='';if(!d.value||!a.value)return;const dt=new Date(d.value+'T12:00:00'),di=DB.dayIdx(dt);if(di<0){box.innerHTML='<p class="x-small">Ese día no hay clases.</p>';return}
   const need=DB.teacherDay(a.value,dt).map(x=>x.s);if(!need.length){box.innerHTML='<p class="x-small">Ese profesor no tiene clases ese día.</p>';return}
   const sede=DB.GRUPOS.find(g=>DB.groupsOf(a.value).includes(g.id)).sede,subj=new Set(DB.grid(DB.groupsOf(a.value)[0]).flat().filter(x=>x&&x.p===a.value).map(x=>x.s));
   const sug=DB.profesDeSede(sede).filter(p=>p!==a.value).map(p=>{const busy=new Set(DB.teacherDay(p,dt).map(x=>x.s)),free=need.filter(x=>!busy.has(x)).length,same=[...new Set(DB.grid(DB.groupsOf(p)[0]||'').flat?DB.grid(DB.groupsOf(p)[0]).flat().filter(x=>x&&x.p===p).map(x=>x.s):[])].some(x=>subj.has(x));return {p,free,h:DB.teacherHours(p),same}})
    .filter(x=>x.free===need.length).sort((x,y)=>(y.same-x.same)||(x.h-y.h)).slice(0,4);
   box.innerHTML=sug.length?`<p class="x-small" style="margin:4px 0">Libres en las ${need.length} hora${need.length>1?'s':''} de ${esc(DB.pname(a.value))}:</p><div class="chips">${sug.map(x=>`<button type="button" data-xsg="${x.p}">${esc(DB.pname(x.p))} · ${x.h} h${x.same?' · misma área':''}</button>`).join('')}</div>`:'<p class="x-small">Nadie está libre en todas esas horas. Elige a mano y cubre por partes.</p>';
   $$('[data-xsg]',box).forEach(b=>b.onclick=()=>{s.value=b.dataset.xsg;toast('Elegiste a '+DB.pname(b.dataset.xsg))})};
  a.addEventListener('change',run);d.addEventListener('change',run);run()});
}
});
