/* Portal BHS · Fase 4 · F: datos de sedes, salones, grupos, plan por grado, asignaciones y horarios (con generador y validaciones).
   Todo en modo demostración (localStorage). La forma de los datos imita las tablas de supabase/schema.sql. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,dni,isStud,KIDS,USERS,TASKS,GR,MCOL,day,SLOTS,DIAS}=c;
const DB={};c.db=DB;
const SEDES=['Crespo','Turbaco','Country','Sede 4'];
const SEDE_LBL={'Sede 4':'Sede 4 (nombre por confirmar)'};
const sedeLbl=s=>SEDE_LBL[s]||s;
const GRADOS=['Preescolar','1º','2º','3º','4º','5º','6º','7º','8º','9º','10º','11º'];
const gShort=g=>g==='Preescolar'?'Preescolar A':g+' A';
Object.assign(DB,{SEDES,SEDE_LBL,sedeLbl,GRADOS,gShort});

/* ---------- grupos (uno por grado y sede en la demostración) ---------- */
const GRUPOS=[];
const gradosDe={Crespo:GRADOS,Turbaco:GRADOS.slice(0,6),'Country':GRADOS.slice(0,4),'Sede 4':GRADOS.slice(0,4)};
SEDES.forEach(s=>gradosDe[s].forEach(g=>GRUPOS.push({id:s+'|'+g,sede:s,grade:g,n:gShort(g)})));
const grupo=id=>GRUPOS.find(g=>g.id===id);
const grupoDe=(sede,grade)=>GRUPOS.find(g=>g.sede===sede&&g.grade===grade);
Object.assign(DB,{GRUPOS,grupo,grupoDe});
const nb=g=>(typeof g==='string'?grupo(g).grade:g.grade)==='Preescolar'?4:5;
DB.nb=nb;

/* ---------- plan de estudios por grado ---------- */
const PLAN0={
 'Preescolar':[['Cognitiva',4],['Comunicativa',4],['Corporal',3],['Socioafectiva',3],['Estética',3],['Inglés inicial',2],['Juego libre',1]],
 '12':[['Matemáticas',5],['Español',5],['Inglés',3],['Ciencias',3],['Sociales',2],['Artística',1],['Educación física',2],['Ética y valores',1],['Religión',1],['Informática',1],['Proyecto lector',1]],
 '35':[['Matemáticas',5],['Español',5],['Inglés',3],['Ciencias',3],['Sociales',2],['Artística',1],['Educación física',2],['Ética y valores',1],['Religión',1],['Informática',1],['Francés',1]],
 '6':[['Matemáticas',5],['Español',4],['Inglés',3],['Ciencias',3],['Sociales',3],['Artística',1],['Educación física',2],['Ética y valores',1],['Religión',1],['Informática',1],['Francés',1]],
 '78':[['Matemáticas',4],['Geometría',1],['Español',4],['Inglés',3],['Ciencias',3],['Sociales',3],['Artística',1],['Educación física',2],['Ética y valores',1],['Religión',1],['Informática',1],['Francés',1]],
 '9':[['Matemáticas',4],['Geometría',1],['Español',4],['Inglés',3],['Ciencias',3],['Sociales',3],['Artística',1],['Educación física',2],['Ética y valores',1],['Filosofía',1],['Informática',1],['Francés',1]],
 '1011':[['Matemáticas',4],['Español',4],['Inglés',3],['Física',3],['Química',3],['Economía y política',2],['Filosofía',2],['Educación física',1],['Ética y valores',1],['Informática',1],['Pre-ICFES',1]]};
const key0=g=>{if(g==='Preescolar')return g;const n=parseInt(g);return n<=2?'12':n<=5?'35':n===6?'6':n<=8?'78':n===9?'9':'1011'};
const planAll=()=>store.get('bhs_plan_grados')||{};
DB.planOf=g=>{const o=planAll()[g];return o||PLAN0[key0(g)].map(([s,h])=>({s,h}))};
DB.setPlan=(g,arr)=>{const o=planAll();o[g]=arr;store.set('bhs_plan_grados',o)};
DB.subjects=g=>DB.planOf(g).map(x=>x.s);
const cap=g=>(g==='Preescolar'?4:5)*5;DB.cap=cap;

/* colores para todas las asignaturas */
const PAL=['#2A2778','#C8281E','#47781D','#0f7b8a','#A98A2E','#7b3fa0','#d1561d','#2f6fb3','#6b4e00','#8a3b6b','#3b6e8a','#6d7a1f','#b0392e'];
const allSubj=new Set();Object.values(PLAN0).forEach(a=>a.forEach(([s])=>allSubj.add(s)));
[...allSubj].forEach((s,i)=>{if(!MCOL[s])MCOL[s]=PAL[i%PAL.length]});
MCOL['Inglés inicial']=MCOL['Inglés'];

/* ---------- profesores ---------- */
const PROF={
 '3001':{n:'Luis Herrera',sedes:['Crespo']},'3002':{n:'Jairo Mendoza',sedes:['Crespo']},
 T10:{n:'Sergio Castaño',sedes:['Crespo']},T11:{n:'Marcela Ortiz',sedes:['Crespo']},T12:{n:'Rafael Pardo',sedes:['Crespo']},T13:{n:'Daniela Rojas',sedes:['Crespo']},
 T14:{n:'Kevin Londoño',sedes:['Crespo']},T15:{n:'Andrea Cano',sedes:['Crespo']},T16:{n:'Julián Barrios',sedes:['Crespo']},
 T01:{n:'Carolina Ruiz',sedes:['Crespo']},T02:{n:'Natalia Pérez',sedes:['Crespo']},T03:{n:'Mónica Díaz',sedes:['Crespo']},T04:{n:'Liliana Torres',sedes:['Crespo']},T05:{n:'Gloria Salas',sedes:['Crespo']},T06:{n:'Ricardo Meza',sedes:['Crespo']}};
const NOM=['Paola Vélez','Hernán Cuesta','Diana Polo','Álvaro Ariza','Yirley Mena','Edwin Arrieta','Lucía Bello','Camilo Navas','Rosa Barrios','Iván Gómez','Tatiana Cruz','Jorge Pineda','Mayra Sierra','Óscar Lara','Ángela Duque','Felipe Rueda','Nubia Castro','Leonardo Paz','Sara Amaya','Darío Fuentes','Karina Ochoa','Mauricio Vega','Elena Márquez'];
let ni=0;
['Turbaco','Country','Sede 4'].forEach((s,si)=>{
 gradosDe[s].forEach((g,i)=>{PROF['U'+si+g]={n:NOM[ni++%NOM.length],sedes:[s]}});
 ['EN','EF','IN'].forEach(k=>{PROF['S'+si+k]={n:NOM[ni++%NOM.length],sedes:[s],esp:k}});
});
DB.PROF=PROF;
const pname=id=>id?(PROF[id]?PROF[id].n:(USERS[id]?USERS[id].name:id)):'Sin profesor';
const pshort=id=>{const n=pname(id).split(' ');return id?n[0]+' '+(n[1]||'')[0]+'.':'—'};
DB.pname=pname;DB.pshort=pshort;
const maxH=id=>(store.get('bhs_pmax')||{})[id]||25;DB.maxH=maxH;

/* ---------- asignación profesor ↔ asignatura ↔ grupo ---------- */
const dirsAll=()=>store.get('bhs_dirs')||{};
const defDir=g=>{
 if(g.sede==='Crespo'){return {'Preescolar':'T01','1º':'T02','2º':'T03','3º':'T04','4º':'T05','5º':'T06','6º':'T11','7º':'T12','8º':'T13','9º':'3001','10º':'T14','11º':'3002'}[g.grade]}
 const si=SEDES.indexOf(g.sede)-1;return 'U'+si+g.grade};
DB.dirOf=id=>dirsAll()[id]||defDir(grupo(id));
DB.setDir=(id,p)=>{const o=dirsAll();o[id]=p;store.set('bhs_dirs',o)};
const isPrim=g=>g==='Preescolar'||parseInt(g)<=5;
const defProf=(g,s)=>{
 if(g.sede==='Crespo'){
  if(isPrim(g.grade)){
   if(s==='Inglés'||s==='Inglés inicial')return 'T15';
   if(s==='Educación física')return 'T16';
   if(s==='Artística'||s==='Francés')return 'T13';
   if(s==='Informática')return 'T10';
   return defDir(g)}
  const n=parseInt(g.grade);
  const M={'Matemáticas':n<=7?'T10':'3001','Geometría':n<=7?'T10':'3001','Español':'T11','Inglés':'T14','Ciencias':'3002','Química':'3002','Física':'3001',
   'Sociales':'T12','Economía y política':'T12','Ética y valores':'T12','Religión':'T12','Artística':'T13','Filosofía':'T13','Francés':'T13','Educación física':'T16','Informática':'T10','Pre-ICFES':'T10'};
  return M[s]||defDir(g)}
 const si=SEDES.indexOf(g.sede)-1;
 if(s==='Inglés'||s==='Inglés inicial')return 'S'+si+'EN';
 if(s==='Educación física'||s==='Artística')return 'S'+si+'EF';
 if(s==='Informática'||s==='Francés')return 'S'+si+'IN';
 return 'U'+si+g.grade};
const asigAll=()=>store.get('bhs_asig')||{};
DB.profOf=(gid,s)=>{const k=gid+'|'+s,o=asigAll();return o[k]!==undefined?o[k]:defProf(grupo(gid),s)};
DB.setProf=(gid,s,p)=>{const o=asigAll();o[gid+'|'+s]=p;store.set('bhs_asig',o);
 const hist=store.get('bhs_asig_hist')||[];hist.unshift({t:Date.now(),by:dni,g:gid,s,p});store.set('bhs_asig_hist',hist.slice(0,40));
 /* actualiza el horario publicado y el borrador */
 ['bhs_sched2','bhs_sched_draft'].forEach(k=>{const o2=store.get(k);if(!o2||!o2[gid])return;o2[gid].forEach(r=>r.forEach(x=>{if(x&&x.s===s)x.p=p}));store.set(k,o2)})};
DB.profesDeSede=sede=>Object.keys(PROF).filter(id=>PROF[id].sedes.includes(sede));

/* ---------- salones con piso ---------- */
const SAL0=()=>{
 const o=[];const pisoCr={'Preescolar':1,'1º':1,'2º':1,'3º':1,'4º':2,'5º':2,'6º':2,'7º':2,'8º':3,'9º':3,'10º':3,'11º':3};
 SEDES.forEach(s=>{
  gradosDe[s].forEach(g=>o.push({id:s+'|Aula '+g,sede:s,n:'Salón '+gShort(g),piso:s==='Crespo'?pisoCr[g]:(GRADOS.indexOf(g)<3?1:2),tipo:'aula',cap:30}));
  o.push({id:s+'|Cancha',sede:s,n:'Cancha',piso:1,tipo:'cancha',cap:2});
  o.push({id:s+'|Informática',sede:s,n:'Sala de informática',piso:s==='Crespo'?2:1,tipo:'informatica',cap:1});
  if(s==='Crespo'){o.push({id:'Crespo|Laboratorio',sede:'Crespo',n:'Laboratorio',piso:1,tipo:'laboratorio',cap:1});o.push({id:'Crespo|Biblioteca',sede:'Crespo',n:'Biblioteca',piso:2,tipo:'otro',cap:1})}
 });return o};
const salAll=()=>{let s=store.get('bhs_salones');if(!s){s=SAL0();store.set('bhs_salones',s)}return s};
DB.salones=sede=>salAll().filter(x=>!sede||x.sede===sede);
DB.salon=id=>salAll().find(x=>x.id===id);
DB.setSalones=a=>store.set('bhs_salones',a);
DB.salLbl=id=>{const s=DB.salon(id);return s?`${s.n} · Piso ${s.piso}`:'Sin salón'};
DB.salShort=id=>{const s=DB.salon(id);return s?`${s.n.replace('Salón ','').replace('Sala de ','')} P${s.piso}`:'—'};
const baseRoomsAll=()=>store.get('bhs_baserooms')||{};
DB.baseRoom=gid=>baseRoomsAll()[gid]||(()=>{const g=grupo(gid);return g.sede+'|Aula '+g.grade})();
DB.setBaseRoom=(gid,r)=>{const o=baseRoomsAll();o[gid]=r;store.set('bhs_baserooms',o)};
const specialRoom=(g,s)=>s==='Educación física'?g.sede+'|Cancha':s==='Informática'?g.sede+'|Informática':(s==='Física'||s==='Química')?g.sede+'|Laboratorio':null;
DB.roomFor=(gid,s)=>{const g=grupo(gid),sp=specialRoom(g,s);return sp&&DB.salon(sp)?sp:DB.baseRoom(gid)};

/* ---------- bloques ---------- */
const BL0=[['7:00','7:55'],['8:00','8:55'],['9:10','10:05'],['10:30','11:25'],['11:30','12:25']];
DB.bloques=()=>store.get('bhs_bloques')||BL0;
DB.setBloques=b=>{store.set('bhs_bloques',b);b.forEach((x,i)=>{SLOTS[i]=x[0]})};
(()=>{const b=DB.bloques();b.forEach((x,i)=>{SLOTS[i]=x[0]})})();
const tmin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};DB.tmin=tmin;

/* ---------- solver de horarios ---------- */
const rngf=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const emptyGrid=g=>DIAS.map(()=>Array.from({length:5},(_,s)=>s<nb(g)?null:0));
DB.emptyGrid=emptyGrid;
DB.solve=(sede,seed)=>{
 const gs=GRUPOS.filter(g=>g.sede===sede);let best=null;
 for(let att=0;att<60;att++){
  const rnd=rngf((seed||7)+att*7919),grids={},busyT={},busyR={};
  gs.forEach(g=>grids[g.id]=emptyGrid(g));
  let items=[];
  gs.forEach(g=>DB.planOf(g.grade).forEach(x=>{for(let h=0;h<x.h;h++)items.push({g,s:x.s,p:DB.profOf(g.id,x.s),r:DB.roomFor(g.id,x.s)})}));
  const share={};items.forEach(i=>{(share[i.p]=share[i.p]||new Set()).add(i.g.id)});
  const rcap={};DB.salones(sede).forEach(r=>rcap[r.id]=r.tipo==='aula'?99:r.cap);
  items.sort((a,b)=>{const x=(share[a.p]||{size:1}).size>1?0:1,y=(share[b.p]||{size:1}).size>1?0:1;return x-y||rnd()-.5});
  const rm=(it,d,s)=>{grids[it.g.id][d][s]=null;if(it.p)delete busyT[it.p+d+s];busyR[it.r+d+s]--};
  const put=(it,d,s)=>{grids[it.g.id][d][s]={s:it.s,p:it.p,r:it.r,_i:it};if(it.p)busyT[it.p+d+s]=1;busyR[it.r+d+s]=(busyR[it.r+d+s]||0)+1};
  const can=(it,d,s)=>(!it.p||!busyT[it.p+d+s])&&(busyR[it.r+d+s]||0)<(rcap[it.r]||99);
  const lost=[];
  items.forEach(it=>{
   let bestS=-1e9,pick=null;
   for(let d=0;d<5;d++)for(let s=0;s<nb(it.g);s++){
    if(grids[it.g.id][d][s]||!can(it,d,s))continue;
    const same=grids[it.g.id][d].filter(x=>x&&x.s===it.s).length;
    const adj=(grids[it.g.id][d][s-1]&&grids[it.g.id][d][s-1].s===it.s?1:0)+(grids[it.g.id][d][s+1]&&grids[it.g.id][d][s+1].s===it.s?1:0);
    const core=['Matemáticas','Español','Física','Química','Geometría'].includes(it.s)?(5-s)*.5:0;
    const sc=-same*12-adj*5+core+rnd()*6;
    if(sc>bestS){bestS=sc;pick=[d,s]}}
   if(pick)put(it,pick[0],pick[1]);else lost.push(it)});
  /* reparación: mueve otra clase del grupo a un hueco para hacerle sitio a la que quedó sin lugar */
  lost.slice().forEach(it=>{const gr=grids[it.g.id];let done=false;
   for(let d2=0;d2<5&&!done;d2++)for(let s2=0;s2<nb(it.g)&&!done;s2++){const z=gr[d2][s2];if(!z||!z._i)continue;const zi=z._i;rm(zi,d2,s2);
    if(can(it,d2,s2)){let spot=null;for(let d=0;d<5&&!spot;d++)for(let s=0;s<nb(it.g)&&!spot;s++){if(!gr[d][s]&&(d!==d2||s!==s2)&&can(zi,d,s))spot=[d,s]}
     if(spot){put(zi,spot[0],spot[1]);put(it,d2,s2);done=true;continue}}
    put(zi,d2,s2)}
   if(done)lost.splice(lost.indexOf(it),1)});
  const un=lost.length;
  if(!best||un<best.un)best={grids,un};
  if(!un)break}
 Object.values(best.grids).forEach(g=>g.forEach(r=>r.forEach(x=>{if(x&&x._i)delete x._i})));
 return best.grids};

/* ---------- horario publicado, borrador e historial ---------- */
const seedSched=()=>{let o={};SEDES.forEach(s=>Object.assign(o,DB.solve(s,11)));return o};
if(!store.get('bhs_sched2')){const o=seedSched();store.set('bhs_sched2',o);store.set('bhs_sched_v',{n:1,t:Date.now()-7*864e5,by:'4001'});
 /* borrador de demostración con dos problemas en 10º A para mostrar las validaciones */
 const d=JSON.parse(JSON.stringify(o));const g10=d['Crespo|10º'],g11=d['Crespo|11º'];let hit=null;
 g11.forEach((r,di)=>r.forEach((x,si)=>{if(!hit&&x&&x.p==='T14')hit=[di,si]}));
 if(hit){g10[hit[0]][hit[1]]={s:'Inglés',p:'T14',r:DB.baseRoom('Crespo|10º')};}
 g10[4][4]={s:'Química',p:null,r:'Crespo|Laboratorio'};
 store.set('bhs_sched_draft',{'Crespo|10º':g10});store.set('bhs_draft_meta',{t:Date.now()-3600e3,by:'4001'})}
DB.pub=()=>store.get('bhs_sched2')||{};
DB.draft=()=>store.get('bhs_sched_draft')||{};
DB.setDraft=(gid,grid)=>{const o=DB.draft();o[gid]=grid;store.set('bhs_sched_draft',o);store.set('bhs_draft_meta',{t:Date.now(),by:dni})};
DB.dropDraft=gid=>{const o=DB.draft();if(gid)delete o[gid];else Object.keys(o).forEach(k=>delete o[k]);store.set('bhs_sched_draft',o)};
DB.work=gid=>DB.draft()[gid]||DB.pub()[gid];
DB.grid=gid=>DB.pub()[gid]||emptyGrid(grupo(gid));
DB.version=()=>store.get('bhs_sched_v')||{n:1,t:Date.now(),by:'4001'};
DB.publish=(sede)=>{
 const d=DB.draft(),pub=DB.pub(),ch=Object.keys(d).filter(id=>grupo(id)&&(!sede||grupo(id).sede===sede));if(!ch.length)return [];
 const snap={};ch.forEach(id=>{snap[id]=pub[id];pub[id]=d[id];delete d[id]});
 store.set('bhs_sched2',pub);store.set('bhs_sched_draft',d);
 const v=DB.version(),nv={n:v.n+1,t:Date.now(),by:dni};store.set('bhs_sched_v',nv);
 const h=store.get('bhs_sched_hist')||[];h.unshift({n:nv.n,t:nv.t,by:dni,gs:ch,snap});store.set('bhs_sched_hist',h.slice(0,6));
 audit('Publicó el horario v'+nv.n+': '+ch.map(i=>grupo(i).n).join(', '));
 const nw=store.get('bhs_news')||[];const dt=new Date().toLocaleDateString('es-CO',{day:'numeric',month:'short'}).replace('.','');
 nw.unshift({id:'hs'+Date.now(),c:'Académico',t:'Cambió el horario de '+ch.map(i=>grupo(i).n).join(', '),d:dt,x:'Coordinación publicó una nueva versión del horario. Revísalo en Agenda: ahora incluye profesor y salón con piso de cada clase.'});store.set('bhs_news',nw);
 ch.forEach(id=>{if(c.chatSys){c.chatSys('g:est:'+id,'Se publicó un nuevo horario de '+grupo(id).n+'. Revísalo en Agenda.');c.chatSys('g:acu:'+id,'Se publicó un nuevo horario de '+grupo(id).n+'. Revísalo en Agenda.')}});
 return ch};

/* ---------- validaciones ---------- */
DB.validate=(grids,sede,full)=>{
 const out=[],tm={},rm={},load={};
 const gids=Object.keys(grids).filter(id=>grupo(id)&&(!sede||grupo(id).sede===sede));
 gids.forEach(id=>{const g=grupo(id),gr=grids[id],cnt={};
  gr.forEach((row,d)=>row.forEach((x,s)=>{
   if(x===0)return;
   if(!x){out.push({k:'vacio',g:id,d,s,txt:`${g.n}: ${DIAS[d]} a las ${SLOTS[s]} no tiene clase.`});return}
   cnt[x.s]=(cnt[x.s]||0)+1;
   if(!x.p){out.push({k:'sinprof',g:id,d,s,txt:`${g.n}: ${x.s} del ${DIAS[d].toLowerCase()} a las ${SLOTS[s]} no tiene profesor.`});}
   else{const k=x.p+'|'+d+'|'+s;(tm[k]=tm[k]||[]).push(id);load[x.p]=(load[x.p]||0)+1}
   if(x.r){const rr=DB.salon(x.r);if(rr&&rr.tipo!=='aula'){const k=x.r+'|'+d+'|'+s;(rm[k]=rm[k]||[]).push(id)}}}));
  DB.planOf(g.grade).forEach(p=>{const h=cnt[p.s]||0;if(h!==p.h)out.push({k:'horas',g:id,txt:`${g.n}: ${p.s} tiene ${h} h y el plan pide ${p.h} h.`})});
  Object.keys(cnt).filter(s=>!DB.planOf(g.grade).some(p=>p.s===s)).forEach(s=>out.push({k:'horas',g:id,txt:`${g.n}: ${s} no está en el plan de ${g.grade}.`}))});
 Object.keys(tm).forEach(k=>{if(tm[k].length>1){const [p,d,s]=k.split('|');out.push({k:'choque',g:tm[k][0],d:+d,s:+s,txt:`${pname(p)} está en ${tm[k].map(i=>grupo(i).n).join(' y ')} el ${DIAS[+d].toLowerCase()} a las ${SLOTS[+s]}.`})}});
 Object.keys(rm).forEach(k=>{const [r,d,s]=k.split('|'),rr=DB.salon(r);if(rm[k].length>(rr?rr.cap:1))out.push({k:'salon',g:rm[k][0],d:+d,s:+s,txt:`${rr.n} tiene ${rm[k].length} grupos el ${DIAS[+d].toLowerCase()} a las ${SLOTS[+s]} (cabe ${rr.cap}).`})});
 if(full)Object.keys(load).forEach(p=>{if(load[p]>maxH(p))out.push({k:'carga',txt:`${pname(p)} tiene ${load[p]} h y su máximo es ${maxH(p)} h.`})});
 return out};

/* ---------- consultas por día (con reemplazos) ---------- */
const dkey=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
DB.dkey=dkey;
DB.reemps=()=>store.get('bhs_reemplazos')||[];
DB.setReemps=a=>store.set('bhs_reemplazos',a);
DB.dayIdx=d=>{const w=(d||new Date()).getDay();return w>=1&&w<=5?w-1:-1};
/* clases de un grupo en una fecha */
DB.groupDay=(gid,date)=>{const di=DB.dayIdx(date),g=grupo(gid);if(di<0||!g)return [];const gr=DB.grid(gid),rep=DB.reemps().filter(r=>r.date===dkey(date)),bl=DB.bloques();
 const o=[];for(let s=0;s<nb(g);s++){const x=gr[di][s];if(!x)continue;const r=rep.find(q=>q.abs===x.p);o.push({s,i:bl[s][0],f:bl[s][1],asig:x.s,p:r?r.sub:x.p,orig:r?x.p:null,rep:!!r,r:x.r,g:gid})}return o};
/* clases de un profesor en una fecha (incluye las que cubre) */
DB.teacherDay=(pid,date)=>{const di=DB.dayIdx(date);if(di<0)return [];const o=[];
 GRUPOS.forEach(g=>DB.groupDay(g.id,date).forEach(x=>{if(x.p===pid)o.push(x)}));return o.sort((a,b)=>a.s-b.s)};
DB.teacherWeek=pid=>{const m=DIAS.map(()=>Array(5).fill(null));GRUPOS.forEach(g=>{const gr=DB.grid(g.id);gr.forEach((row,d)=>row.forEach((x,s)=>{if(x&&x.p===pid)m[d][s]={g:g.id,asig:x.s,r:x.r}}))});return m};
DB.teacherHours=pid=>DB.teacherWeek(pid).flat().filter(Boolean).length;
DB.groupsOf=pid=>[...new Set(GRUPOS.flatMap(g=>DB.grid(g.id).flat().filter(x=>x&&x.p===pid).map(()=>g.id)))];
DB.myPid=()=>R==='docente'?dni:null;
DB.dirGroups=pid=>GRUPOS.filter(g=>DB.dirOf(g.id)===pid);
/* grupo de una persona de la demostración */
DB.sedeOf=()=>isStud?'Crespo':(c.kid?KIDS[c.kid].sede:(u.sedes?u.sedes[0]:'Crespo'));
DB.gidOfKid=k=>{const x=KIDS[k];return x&&grupoDe(x.sede,x.grade)?grupoDe(x.sede,x.grade).id:null};
DB.gidOfStud=()=>isStud?(grupoDe('Crespo',u.grade)||{}).id:null;

/* ---------- compatibilidad con módulos anteriores ---------- */
const oldGen=c.getSched;
c.getSched=g=>{const gg=grupoDe('Crespo',g);if(!gg)return oldGen(g);return DB.grid(gg.id).map(r=>r.map(x=>x&&x.s?x.s:''))};
c.tGrid=()=>{const pid=R==='docente'?dni:null;const m=pid?DB.teacherWeek(pid):DIAS.map(()=>Array(5).fill(null));return m.map(r=>r.map(x=>x?grupo(x.g).n+' · '+(x.asig.length>9?x.asig.slice(0,4)+'.':x.asig):''))};
c.hoyRows=m=>{const g=grupoDe(m.sede||'Crespo',m.grade);if(!g)return SLOTS.map((t,i)=>[t,oldGen(m.grade)[0][i]]);
 const d=DB.dayIdx()<0?new Date(Date.now()+(8-new Date().getDay())%7*864e5):new Date();
 return DB.groupDay(g.id,d).map(x=>[x.i,`${c.esc(x.asig)}<small>${c.esc(pshort(x.p))}${x.rep?' (reemplazo)':''} · ${c.esc(DB.salShort(x.r))}</small>`])};

/* ---------- asignaturas por grado: notas y tareas ---------- */
const mk=(id,sub)=>{let x=(+id%97)+7+sub.length;return {s:sub,p:[0,1,2,3].map(i=>{x=(x*37+11)%53;return i<3?+(6+x%40/10).toFixed(1):null})}};
const reseed=()=>{[['2001','9º'],['2002','11º'],['5003','11º'],['5001','3º']].forEach(([id,gr])=>{const old=GR[id]||[];GR[id]=DB.subjects(gr).map(s=>old.find(o=>o.s===s)||mk(id,s))})};
reseed();DB.reseed=reseed;
const TT={'Matemáticas':['Taller de fracciones','Problemas de proporciones'],'Español':['Lectura: capítulo 4','Ensayo corto sobre la lectura'],'Inglés':['My family (póster)','Vocabulary quiz prep'],'Ciencias':['Informe del experimento'],'Sociales':['Mapa de las regiones'],'Francés':['Les couleurs (dibujo)'],'Física':['Guía de cinemática'],'Química':['Balanceo de ecuaciones'],'Geometría':['Construcciones con compás'],'Filosofía':['Reseña de un texto'],'Economía y política':['Análisis de una noticia'],'Informática':['Práctica de hojas de cálculo'],'Pre-ICFES':['Simulacro de lectura crítica'],'Artística':['Boceto en carboncillo'],'Educación física':['Rutina de acondicionamiento'],'Ética y valores':['Reflexión de la semana'],'Religión':['Cuaderno de valores'],'Proyecto lector':['Lectura en casa'],'Cognitiva':['Actividad en casa: clasificar objetos'],'Comunicativa':['Actividad en casa: contar un cuento'],'Inglés inicial':['Colors song']};
const OFF=[1,6,5,-3,-2,2,-1,9,7,3,4,8];
DB.tasksFor=grade=>{const gi=GRADOS.indexOf(grade)+1,out=[];let k=0;
 DB.subjects(grade).forEach(s=>(TT[s]||[]).forEach(t=>{if(out.length>=9)return;const off=OFF[k%OFF.length];out.push({id:gi*100+k,t,s,due:day(off),st:off<0?(k%5===2?'late':'ok'):'pend',soon:off>=0&&off<=2});k++}));
 if(grade==='Preescolar')out.forEach(t=>{if(t.st==='late')t.st='ok'});
 return out};
const pre=c.beforeDraw;
c.beforeDraw=()=>{if(pre)pre();const s=c.subj&&c.subj();if(s&&(R==='acudiente'||R==='estudiante'))TASKS.splice(0,TASKS.length,...DB.tasksFor(s.grade))};
/* tareas del grado de cada estudiante de la demostración, aunque no esté seleccionado */
DB.pendingFor=(grade)=>DB.tasksFor(grade).filter(t=>!c.doneTasks.has(t.id)&&t.st!=='ok');

/* ---------- ausencias de demostración (para el asistente y el resumen) ---------- */
const wk=n=>{const d=new Date();let k=0;while(k<n){d.setDate(d.getDate()-1);if(d.getDay()%6)k++}return dkey(d)};
DB.ausDemo=()=>({'Camila Torres':[[wk(8),'f'],[wk(3),'t']],'Sofía Pérez':[[wk(6),'f']],'Mateo Pérez':[[wk(2),'t']],'Daniel Mejía':[[wk(2),'f'],[wk(9),'f']]});
DB.ausentes=name=>{const l=(DB.ausDemo()[name]||[]).slice();const L=store.get('bhs_lista')||{};Object.keys(L).forEach(d=>{const s=L[d][name];if(s&&s!=='p'&&!l.some(x=>x[0]===d))l.push([d,s])});
 const js=c.reqs().filter(r=>r.tipo==='Justificación de inasistencia').map(r=>(/Falta del (\d{4}-\d{2}-\d{2})/.exec(r.det||'')||[])[1]).filter(Boolean);
 return l.map(([d,s])=>({d,s,j:s==='e'||js.includes(d)})).sort((a,b)=>b.d<a.d?-1:1)};
});
