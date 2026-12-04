/* Portal BHS · Fase 5 · K: perfiles por sede (administrativo y coordinación) y ficha del estudiante.
   Datos inventados para la demostración. En producción vivirán en tablas con reglas por sede (ver el mega prompt de la fase 5). */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,TABS,L,ICON,esc}=c;
const DB=c.db,adm=u.cargo==='administrativo',sedes=u.sedes||DB.SEDES;

/* ---------- datos de demostración ---------- */
const h32=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const pick=(a,s,k)=>a[h32(s+k)%a.length];
const EPS=['SURA','SURA','Sanitas','Nueva EPS','Salud Total','Coosalud','Mutual Ser'];
const BARRIO={Crespo:['Crespo','Marbella','Torices','Manga','El Cabrero','Zaragocilla'],Turbaco:['Centro de Turbaco','Villa Estela','Arroyo Grande','Cañaveral'],Country:['Ternera','Los Alpes','La Boquilla','Chiquinquirá'],'Sede 4':['Por confirmar']};
const MUN={Crespo:'Cartagena',Country:'Cartagena',Turbaco:'Turbaco','Sede 4':'Cartagena'};
const ALER=['Penicilina','Maní','Polen','Lactosa','Picadura de abejas','Ácaros'],COND=['Asma leve','Usa lentes','Rinitis alérgica','Dermatitis'];
const NAC=['Mamá','Papá','Abuela','Tía','Abuelo'];
const NOMA=['Martha','Luz Marina','Yolanda','Sandra','Carmen','Jorge','Álvaro','Hernán','Rosa','Diana','Fabio','Mireya','Claudia','Ricardo'];
const fixed={'Crespo|11º#0':{ac:'Carlos Mejía',par:'Papá',mail:'carlos.mejia@correo.com'},'Crespo|9º#0':{ac:'Ricardo Torres',par:'Papá',mail:'padres.torres@correo.com'},'Crespo|3º#0':{ac:'Marta Pérez',par:'Mamá',mail:'marta.perez@correo.com'},'Crespo|Preescolar#0':{ac:'Marta Pérez',par:'Mamá',mail:'marta.perez@correo.com'}};
const ageOf=g=>g==='Preescolar'?5:5+parseInt(g,10);
const cel=s=>'300000'+String(1000+h32(s)%9000);
const maskC=n=>n?n.slice(0,3)+' ••• '+n.slice(-4):'Sin registrar';
const fmtC=n=>n.replace(/(\d{3})(\d{3})(\d{4})/,'$1 $2 $3');
const NOW=()=>new Date();
const ov=()=>store.get('bhs_fichas')||{};
const base=(sid)=>{
 const [gid]=sid.split('#'),i=+sid.split('#')[1],g=DB.grupo(gid),nm=DB.roster(gid)[i].n,ap=nm.split(' ').slice(-1)[0],fx=fixed[sid]||{};
 const age=ageOf(g.grade),by=NOW().getFullYear()-age,mo=1+h32(sid+'m')%12,dd=1+h32(sid+'d')%28,s=h32(sid);
 const hasAc2=fx.ac?true:h32(sid+'a2')%10>0,alG=h32(sid+'al')%100<20,coG=h32(sid+'co')%100<18,mora=h32(sid+'mo')%100;
 const ac1n=fx.ac||(pick(NOMA,sid,'1')+' '+ap);
 return {sid,gid,nombre:nm,sede:g.sede,grupo:g.n,
  doc:String(1000000000+s%90000000),nac:new Date(by,mo-1,dd),ingreso:2026-Math.min(age-4,1+h32(sid+'i')%6),
  ac1:{n:ac1n,par:fx.par||pick(NAC,sid,'p1'),cel:cel(sid+'1'),mail:fx.mail||(ac1n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z ]/g,'').trim().replace(/\s+/g,'.')+'@correo.com')},
  ac2:hasAc2?{n:pick(NOMA,sid,'2')+' '+ap,par:pick(NAC,sid,'p2'),cel:cel(sid+'2'),mail:''}:null,
  dir:'Cra '+(3+s%60)+' # '+(10+s%80)+'-'+(10+(s>>3)%80),barrio:pick(BARRIO[g.sede]||BARRIO.Crespo,sid,'b'),mun:MUN[g.sede]||'Cartagena',ruta:h32(sid+'r')%3?('Ruta '+(1+h32(sid+'rr')%4)):'Particular',
  eps:fx.ac?'SURA':pick(EPS,sid,'e'),pol:h32(sid+'pol')%100<70?'Póliza estudiantil SURA · vigente hasta 31/12/2026':'Póliza estudiantil SURA · por renovar',prep:h32(sid+'pp')%100<22?'SURA · Medicina prepagada':'',
  rh:pick(['O+','O+','A+','A+','B+','AB+','O-','A-'],sid,'rh'),alergia:alG?pick(ALER,sid,'a'):'Ninguna conocida',cond:coG?pick(COND,sid,'c'):'Ninguna',
  med:coG&&pick(COND,sid,'c')==='Asma leve'?'Inhalador de rescate (autorizado)':'Ninguno',
  em:{n:hasAc2?pick(NOMA,sid,'2')+' '+ap:ac1n,par:hasAc2?pick(NAC,sid,'p2'):fx.par||'Familiar',cel:cel(sid+(hasAc2?'2':'1'))},
  fin:mora<4?'En mora (2 cuotas)':mora<18?'Pendiente (1 cuota)':'Al día',upd:5+h32(sid+'u')%520};
};
const F=sid=>{const b=base(sid),o=ov()[sid]||{};const m={...b};['dir','barrio','eps','pol','prep','alergia','cond','med'].forEach(k=>{if(o[k]!=null)m[k]=o[k]});
 if(o.c1)m.ac1={...b.ac1,cel:o.c1};if(o.c2&&m.ac2)m.ac2={...b.ac2,cel:o.c2};if(o.mail)m.ac1={...m.ac1,mail:o.mail};if(o.em)m.em={...b.em,...o.em};if(o.upd!=null)m.upd=o.upd;return m};
const flags=f=>{const a=[];if(f.alergia!=='Ninguna conocida'||f.cond!=='Ninguna')a.push('salud');if(!f.ac2||f.upd>365)a.push('datos');if(/mora/.test(f.fin))a.push('mora');if(c.consent&&!c.consent(f.sid))a.push('sinaut');return a};
const edad=n=>{const t=NOW();let a=t.getFullYear()-n.getFullYear();if(t<new Date(t.getFullYear(),n.getMonth(),n.getDate()))a--;return a};

c.fd={F,base,ov,flags,maskC,fmtC,edad,EPS,cel};
if(R!=='admin')return;
/* ---------- pestañas ---------- */
L.estudiantes='Estudiantes';
ICON.estudiantes='<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5"/>';
if(adm)TABS.admin=TABS.admin.filter(t=>!['horarios','asignaciones','salones','estudios','eventos'].includes(t));
{const a=TABS.admin,i=adm?a.indexOf('inicio'):a.indexOf('estudios');if(!a.includes('estudiantes'))a.splice(i<0?a.length:i+1,0,'estudiantes')}
const prevInicio=V.inicio;
V.inicio=()=>{const h=prevInicio();return adm?h.replace(/<button class="x-q" data-t="horarios">[\s\S]*?<\/button>/,`<button class="x-q" data-t="estudiantes"><span class="x-qi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON.estudiantes}</svg></span><span><b>Estudiantes</b><small>Fichas y contactos</small></span></button>`):h};

/* ---------- permisos por cargo ---------- */
const P=adm?{dir:true,fin:true,pol:true,med:true,edit:true}:{dir:false,fin:false,pol:false,med:true,edit:false};

/* ---------- lista ---------- */
const st={sede:sedes[0],grado:'',q:'',fl:new Set(),n:30};
const rosterAll=()=>{const o=[];DB.GRUPOS.filter(g=>g.sede===st.sede&&(!st.grado||g.grade===st.grado)).forEach(g=>DB.roster(g.id).forEach((_,i)=>o.push(g.id+'#'+i)));return o};
const filtered=()=>{const q=st.q.trim().toLowerCase();return rosterAll().map(F).filter(f=>(!q||f.nombre.toLowerCase().includes(q)||f.doc.includes(q)||f.ac1.n.toLowerCase().includes(q))&&[...st.fl].every(k=>flags(f).includes(k)))};
const rowH=f=>{const fl=flags(f);return `<li><button class="x-fr" data-fs="${f.sid}"><span class="x-fa" aria-hidden="true">${esc(f.nombre[0])}</span><span class="x-fi"><b>${esc(f.nombre)}</b><small>${esc(f.grupo)} · ${esc(f.ac1.n)} · ${maskC(f.ac1.cel)}</small></span><span class="x-ft">${fl.includes('salud')?'<span class="tagp t-late">Salud</span>':''}${fl.includes('datos')?'<span class="tagp t-pend">Datos</span>':''}${P.fin&&fl.includes('mora')?'<span class="tagp t-late">Mora</span>':''}${fl.includes('sinaut')?'<span class="tagp t-pend">Sin autorización</span>':''}</span></button></li>`};
const listH=()=>{const all=filtered(),sh=all.slice(0,st.n);return `<p class="x-p" style="margin:0 0 8px">${all.length} estudiante${all.length===1?'':'s'}</p><ul class="x-fl">${sh.map(rowH).join('')||'<li class="x-fe">No hay estudiantes con esos filtros. Quita un filtro o cambia la búsqueda.</li>'}</ul>${all.length>st.n?`<button class="btn line" id="xfm" style="margin-top:12px">Ver más (${all.length-st.n})</button>`:''}`};
V.estudiantes=()=>{
 const gs=[...new Set(DB.GRUPOS.filter(g=>g.sede===st.sede).map(g=>g.grade))];
 if(st.grado&&!gs.includes(st.grado))st.grado='';
 const chip=(k,t)=>`<button data-xfc="${k}" aria-pressed="${st.fl.has(k)}">${t}</button>`;
 return `<div class="plain"><h3>Estudiantes</h3><p class="x-p">${adm?'Fichas completas: acudientes, ubicación, salud y afiliación.':'Fichas en modo emergencia: contactos, barrio y salud.'} Los celulares salen ocultos. Cada vez que ves un dato sensible queda registrado en Historial.</p>
 <div class="x-hrow">${sedes.length>1?`<div class="field"><label for="xfs">Sede</label><select id="xfs">${sedes.map(s=>`<option value="${esc(s)}" ${s===st.sede?'selected':''}>${esc(DB.sedeLbl(s))}</option>`).join('')}</select></div>`:''}
 <div class="field"><label for="xfg">Grado</label><select id="xfg"><option value="">Todos</option>${gs.map(g=>`<option ${g===st.grado?'selected':''}>${esc(g)}</option>`).join('')}</select></div></div>
 <div class="tools"><input id="xfq" type="search" placeholder="Buscar por nombre, documento o acudiente" aria-label="Buscar estudiantes" value="${esc(st.q)}"></div>
 <div class="chips" role="group" aria-label="Filtros">${chip('salud','Con alerta de salud')}${chip('datos','Datos por completar')}${P.fin?chip('mora','En mora'):''}${chip('sinaut','Sin autorización de datos')}</div>
 <div id="xfl">${listH()}</div></div>`};
c.M.estudiantes=vw=>{
 const relist=()=>{$('#xfl',vw).innerHTML=listH();wireList()};
 const wireList=()=>{$$('[data-fs]',vw).forEach(b=>b.onclick=()=>ficha(b.dataset.fs));const m=$('#xfm',vw);if(m)m.onclick=()=>{st.n+=30;relist()}};
 const s=$('#xfs',vw);if(s)s.onchange=()=>{st.sede=s.value;st.grado='';st.n=30;c.draw()};
 $('#xfg',vw).onchange=e=>{st.grado=e.target.value;st.n=30;relist()};
 $('#xfq',vw).oninput=e=>{st.q=e.target.value;st.n=30;relist()};
 $$('[data-xfc]',vw).forEach(b=>b.onclick=()=>{const k=b.dataset.xfc;st.fl.has(k)?st.fl.delete(k):st.fl.add(k);b.setAttribute('aria-pressed',st.fl.has(k));st.n=30;relist()});
 wireList();
};

/* ---------- ficha ---------- */
const shown=new Set();let timer=null,cur=null;
const secret=(f,key,val,label)=>{const k=f.sid+'|'+key,on=shown.has(k);return `<span class="x-sv"><span data-xs="${k}">${on?esc(val.show):esc(val.mask)}</span>${on?'':`<button class="linkbtn" data-xv="${k}" data-xl="${esc(label)}">Ver</button>`}</span>`};
const row=(l,v)=>`<li><span>${l}</span><b>${v}</b></li>`;
function ficha(sid,edit){
 cur=sid;const f=F(sid),fl=flags(f);
 const phone=(p,key,lab)=>p.cel?secret(f,key,{mask:maskC(p.cel),show:fmtC(p.cel)},lab):'Sin registrar';
 const acBlock=(p,key,t)=>p?`<div class="x-ac"><h4>${t}: ${esc(p.n)}</h4><ul class="x-kv">${row('Parentesco',esc(p.par))}${row('Celular',phone(p,key,'celular de '+p.n))}${p.mail?row('Correo',esc(p.mail)):''}</ul><div class="acts" style="justify-content:flex-start"><button class="btn line x-sm" data-xcall="${key}">Llamar</button><button class="btn line x-sm" data-xwa="${key}">WhatsApp</button></div></div>`:`<div class="x-ac"><h4>${t}</h4><p class="x-p" style="margin:0">Sin registrar. Pide el segundo contacto en la próxima visita.</p></div>`;
 if(edit&&P.edit){
  c.sheet(`<form id="xfe"><h2>Editar ficha</h2><p class="x-p">${esc(f.nombre)} · ${esc(f.grupo)}</p>
  <div class="field"><label for="xe1">Celular de ${esc(f.ac1.n)}</label><input id="xe1" inputmode="numeric" maxlength="10" value="${f.ac1.cel}"></div>
  ${f.ac2?`<div class="field"><label for="xe2">Celular de ${esc(f.ac2.n)}</label><input id="xe2" inputmode="numeric" maxlength="10" value="${f.ac2.cel}"></div>`:''}
  <div class="field"><label for="xem">Correo del acudiente</label><input id="xem" type="email" value="${esc(f.ac1.mail)}"></div>
  <div class="field"><label for="xed">Dirección</label><input id="xed" value="${esc(f.dir)}" maxlength="80"></div>
  <div class="field"><label for="xeb">Barrio</label><input id="xeb" value="${esc(f.barrio)}" maxlength="40"></div>
  <div class="field"><label for="xep">EPS</label><select id="xep">${[...new Set([...EPS,'Otra'])].map(e=>`<option ${e===f.eps?'selected':''}>${e}</option>`).join('')}</select></div>
  <div class="field"><label for="xea">Alergias</label><input id="xea" value="${esc(f.alergia)}" maxlength="80"></div>
  <div class="field"><label for="xec">Condiciones a tener en cuenta</label><input id="xec" value="${esc(f.cond)}" maxlength="80"></div>
  <div class="tipbad" id="xee" role="alert"></div>
  <div class="acts"><button type="button" class="btn line" id="xex">Cancelar</button><button class="btn">Guardar cambios</button></div></form>`);
  const d=$('#xsheet');$('#xex',d).onclick=()=>ficha(sid);
  $('#xfe',d).onsubmit=e=>{e.preventDefault();const ok=v=>/^3\d{9}$/.test(v),c1=$('#xe1',d).value.trim(),c2=$('#xe2',d)?$('#xe2',d).value.trim():null;
   if(!ok(c1)||(c2!==null&&!ok(c2))){$('#xee',d).textContent='Un celular debe tener 10 números y empezar por 3.';return}
   const o=ov(),n=o[sid]||{},ch=[];const set=(k,v,lab,sens)=>{if(String(v)!==String(f[k]??'')){n[k]=v;ch.push(lab+(sens?'':': '+f[k]+' → '+v))}};
   if(c1!==f.ac1.cel){n.c1=c1;ch.push('celular del acudiente 1 ('+maskC(f.ac1.cel)+' → '+maskC(c1)+')')}
   if(c2!==null&&c2!==f.ac2.cel){n.c2=c2;ch.push('celular del acudiente 2 ('+maskC(f.ac2.cel)+' → '+maskC(c2)+')')}
   const em=$('#xem',d).value.trim();if(em!==f.ac1.mail){n.mail=em;ch.push('correo del acudiente')}
   set('dir',$('#xed',d).value.trim(),'dirección',true);set('barrio',$('#xeb',d).value.trim(),'barrio');set('eps',$('#xep',d).value,'EPS');set('alergia',$('#xea',d).value.trim(),'alergias');set('cond',$('#xec',d).value.trim(),'condiciones');
   if(!ch.length){ficha(sid);return}
   n.upd=0;o[sid]=n;store.set('bhs_fichas',o);audit(`Editó la ficha de ${f.nombre} (${f.grupo}): ${ch.join('; ')}`);toast('Ficha actualizada');ficha(sid);if($('#xfl'))$('#xfl').innerHTML=listH(),$$('[data-fs]').forEach(b=>b.onclick=()=>ficha(b.dataset.fs))};
  return}
 const html=`<div class="x-fh"><span class="x-fa big" aria-hidden="true">${esc(f.nombre[0])}</span><div><h2>${esc(f.nombre)}</h2><p class="x-p" style="margin:0">${esc(f.grupo)} · ${esc(DB.sedeLbl(f.sede))} · ${edad(f.nac)} años</p></div></div>
 <div class="x-fb">${fl.includes('salud')?'<span class="tagp t-late">Alerta de salud</span>':''}${fl.includes('datos')?`<span class="tagp t-pend">${f.ac2?'Datos con más de un año':'Falta segundo contacto'}</span>`:''}${P.fin&&fl.includes('mora')?'<span class="tagp t-late">En mora</span>':''}${fl.includes('sinaut')?'<span class="tagp t-pend">Sin autorización de datos</span>':''}<span class="tagp t-ok">Actualizada hace ${f.upd===0?'un momento':f.upd+' días'}</span></div>
 <details open><summary>Estudiante</summary><ul class="x-kv">${row('Documento',secret(f,'doc',{mask:'••••• '+f.doc.slice(-4),show:f.doc},'documento'))}${row('Nacimiento',f.nac.toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'}))}${row('Director de grupo',esc(DB.pname(DB.dirOf(f.gid))))}${row('Ingreso',f.ingreso)}</ul></details>
 <details open><summary>Acudientes</summary>${acBlock(f.ac1,'c1','Acudiente 1')}${acBlock(f.ac2,'c2','Acudiente 2')}</details>
 <details open><summary>Ubicación</summary><ul class="x-kv">${P.dir?row('Dirección',secret(f,'dir',{mask:'•••••• '+esc(f.barrio),show:esc(f.dir)+', '+esc(f.barrio)},'dirección')):''}${row('Barrio',esc(f.barrio)+', '+esc(f.mun))}${row('Transporte',esc(f.ruta))}</ul><a class="linkbtn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.barrio+', '+f.mun+', Colombia')}">Ver el barrio en el mapa</a></details>
 <details><summary>Salud y afiliación</summary><ul class="x-kv" id="xhl">${(shown.has(f.sid+'|salud'))?healthRows(f):`<li><span>Datos de salud</span><b><button class="btn line x-sm" data-xv="${f.sid}|salud" data-xl="datos de salud">Ver datos de salud</button></b></li>`}</ul></details>
 ${P.fin?`<details><summary>Resumen financiero</summary><ul class="x-kv">${row('Estado del año',esc(f.fin))}</ul></details>`:''}
 <div class="acts x-fa2"><button class="btn line" id="xfx">Cerrar</button><button class="btn line" id="xfp">Ficha de emergencia</button>${P.edit?'<button class="btn" id="xfed">Editar datos</button>':''}</div>`;
 const d=c.sheet(`<div class="x-ficha">${html}</div>`);wire(d,f);
}
const healthRows=f=>row('EPS',esc(f.eps))+(P.pol?row('Póliza',esc(f.pol))+(f.prep?row('Prepagada',esc(f.prep)):''):'')+row('Tipo de sangre',esc(f.rh))+row('Alergias',esc(f.alergia))+row('Condiciones',esc(f.cond))+row('Medicamentos en el colegio',esc(f.med));
function wire(d,f){
 const val=k=>{const [sid,key]=k.split('|');const x=F(sid);return key==='doc'?x.doc:key==='dir'?x.dir+', '+x.barrio:key==='c1'?x.ac1.cel:key==='c2'?x.ac2.cel:''};
 $$('[data-xv]',d).forEach(b=>b.onclick=()=>{const k=b.dataset.xv;shown.add(k);audit(`Consultó ${b.dataset.xl} en la ficha de ${f.nombre} (${f.grupo})`);
  clearTimeout(timer);timer=setTimeout(()=>{shown.clear();if(d.open&&cur)ficha(cur)},20000);ficha(f.sid);const dd=$('#xsheet');if(k.endsWith('|salud')){const det=$$('details',dd).find(x=>/Salud/.test(x.textContent.slice(0,20)));if(det)det.open=true}});
 const num=key=>(key==='c1'?f.ac1:f.ac2).cel;
 $$('[data-xcall]',d).forEach(b=>b.onclick=()=>{const n=num(b.dataset.xcall);audit(`Abrió una llamada al acudiente de ${f.nombre}`);location.href='tel:+57'+n});
 $$('[data-xwa]',d).forEach(b=>b.onclick=()=>{const n=num(b.dataset.xwa);audit(`Abrió WhatsApp con el acudiente de ${f.nombre}`);window.open('https://wa.me/57'+n,'_blank','noopener')});
 $('#xfx',d).onclick=()=>{shown.clear();d.close()};
 const ed=$('#xfed',d);if(ed)ed.onclick=()=>ficha(f.sid,true);
 $('#xfp',d).onclick=()=>{audit(`Imprimió la ficha de emergencia de ${f.nombre} (${f.grupo})`);let p=$('#xpe');if(!p){p=document.createElement('div');p.id='xpe';p.className='x-printable x-pe';document.body.append(p)}
  const ph=x=>x?fmtC(x.cel):'Sin registrar';
  p.innerHTML=`<h1>Ficha de emergencia</h1><p><b>${esc(f.nombre)}</b> · ${esc(f.grupo)} · ${esc(DB.sedeLbl(f.sede))} · ${edad(f.nac)} años</p>
  <table><tr><th>Acudiente 1</th><td>${esc(f.ac1.n)} (${esc(f.ac1.par)}) · ${ph(f.ac1)}</td></tr>${f.ac2?`<tr><th>Acudiente 2</th><td>${esc(f.ac2.n)} (${esc(f.ac2.par)}) · ${ph(f.ac2)}</td></tr>`:''}<tr><th>Emergencia</th><td>${esc(f.em.n)} (${esc(f.em.par)}) · ${ph(f.em)}</td></tr>
  <tr><th>EPS</th><td>${esc(f.eps)}</td></tr><tr><th>Sangre</th><td>${esc(f.rh)}</td></tr><tr><th>Alergias</th><td>${esc(f.alergia)}</td></tr><tr><th>Condiciones</th><td>${esc(f.cond)}</td></tr><tr><th>Medicamentos</th><td>${esc(f.med)}</td></tr></table>
  <p style="font-size:.8em">Impresa por ${esc(u.name)} el ${new Date().toLocaleString('es-CO')}. Documento confidencial: no lo compartas ni lo dejes a la vista.</p>`;
  document.body.classList.add('x-prt');setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove('x-prt'),300)},60)};
}
let idle;const arm=()=>{clearTimeout(idle);idle=setTimeout(()=>{const d=$('#xsheet');if(shown.size||(d&&d.open&&d.querySelector('.x-ficha'))){shown.clear();if(d&&d.open)d.close();toast('Por seguridad cerramos la ficha tras 3 minutos sin actividad.')}},180000)};
['pointerdown','keydown','scroll'].forEach(ev=>addEventListener(ev,arm,{passive:true,capture:true}));arm();
document.addEventListener('close',e=>{if(e.target&&e.target.id==='xsheet'){shown.clear();clearTimeout(timer)}},true);
});
