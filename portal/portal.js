/* Portal BHS · MODO DEMOSTRACIÓN (datos de ejemplo guardados en el navegador).
   Para producción se cambia la capa de datos por Supabase (ver ../supabase/schema.sql). */
window.BHS=(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const norm=s=>String(s).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k),(x,v)=>(x==='__proto__'||x==='constructor'||x==='prototype')?undefined:v)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const creds=()=>store.get('bhs_creds')||{};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const SEC=window.BHSSec;if(!SEC)throw new Error('Falta portal-security.js');
const esc=SEC.esc,clean=SEC.cleanText;

/* ---------- datos de ejemplo ---------- */
const USERS={
 '1001':{role:'acudiente',name:'Marta Pérez',first:'Marta',email:'marta.perez@correo.com',kids:['5001','5002']},
 '2001':{role:'estudiante',name:'Camila Torres',first:'Camila',grade:'9º',email:'padres.torres@correo.com'},
 '3001':{role:'docente',name:'Luis Herrera',first:'Luis',email:'lherrera@bhs.edu.co'},
 '4001':{role:'admin',cargo:'coordinacion',name:'Coordinación BHS',first:'Admin',email:'coordinacion@crespo.edu.co'},
 '1002':{role:'acudiente',name:'Carlos Mejía',first:'Carlos',email:'carlos.mejia@correo.com',kids:['5003']},
 '2002':{role:'estudiante',name:'Daniel Mejía',first:'Daniel',grade:'11º',email:'carlos.mejia@correo.com'},
 '3002':{role:'docente',name:'Jairo Mendoza',first:'Jairo',email:'jmendoza@bhs.edu.co'},
 '4002':{role:'admin',cargo:'coordinacion',name:'Lucía Fernández',first:'Lucía',email:'lucia.fernandez@turbaco.edu.co',sedes:['Turbaco']},
 '4010':{role:'admin',cargo:'administrativo',name:'Mariana Salcedo',first:'Mariana',email:'mariana.salcedo@crespo.edu.co',sedes:['Crespo']},
 '4011':{role:'admin',cargo:'administrativo',name:'Andrés Blanco',first:'Andrés',email:'andres.blanco@country.edu.co',sedes:['Country']},
 '4012':{role:'admin',cargo:'administrativo',name:'Paola Ortega',first:'Paola',email:'paola.ortega@turbaco.edu.co',sedes:['Turbaco']},
 '4020':{role:'admin',cargo:'coordinacion',name:'Rodrigo Pacheco',first:'Rodrigo',email:'rodrigo.pacheco@country.edu.co',sedes:['Country']},
 '4003':{role:'ingeniero',name:'Ingeniería BHS',first:'Ingeniero',email:'ingenieria@bhs.edu.co'}
};
const KIDS={
 '5001':{name:'Sofía Pérez',grade:'3º',sede:'Crespo',c:'#2A2778',t:'#ececfa'},
 '5002':{name:'Mateo Pérez',grade:'Preescolar',sede:'Crespo',c:'#47781D',t:'#e9f3df'},
 '5003':{name:'Daniel Mejía',grade:'11º',sede:'Crespo',c:'#C8281E',t:'#fdf0ee'}
};
const SUBJ=['Matemáticas','Español','Inglés','Ciencias','Sociales','Francés','Educación física','Ética y valores'];
const seed=id=>{let x=+id%97+7;return SUBJ.map(s=>({s,p:[0,1,2,3].map(i=>{x=(x*37+11)%53;return i<3?+(6+x%40/10).toFixed(1):null})}))};
const GR={'5001':seed(5001),'2001':seed(2001),'2002':seed(2002),'5003':seed(2002)};
const DIMS=[
 {n:'Cognitiva',bg:'#ececfa',fg:'#2A2778',l:'Logrado',g:'<circle cx="42" cy="36" r="20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 66h16M37 74h10M42 8v6M16 36h-6M74 36h-6M24 18l-4-4M60 18l4-4" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'},
 {n:'Comunicativa',bg:'#fff0c4',fg:'#6b4e00',l:'Logrado',g:'<path d="M12 16h60a6 6 0 0 1 6 6v32a6 6 0 0 1-6 6H38L20 74V60h-8a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>'},
 {n:'Corporal',bg:'#e4f0d8',fg:'#2c500f',l:'En proceso',g:'<circle cx="42" cy="16" r="9" fill="currentColor"/><path d="M42 28v28M20 40l22-8 22 8M42 56l-14 22M42 56l14 22" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'},
 {n:'Socioafectiva',bg:'#fbe0dd',fg:'#8a1d15',l:'Logrado',g:'<path d="M42 72C14 52 8 34 20 22c9-8 18-3 22 5 4-8 13-13 22-5 12 12 6 30-22 50z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>'},
 {n:'Estética',bg:'#ececfa',fg:'#2A2778',l:'En proceso',g:'<path d="M42 8l10 22 24 3-18 16 5 24-21-12-21 12 5-24L8 33l24-3z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>'}
];
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d};
const fmt=d=>d.toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'});
const MCOL={'Matemáticas':'#2A2778','Español':'#C8281E','Inglés':'#47781D','Ciencias':'#0f7b8a','Sociales':'#A98A2E','Francés':'#7b3fa0','Mandarín':'#d1561d','Educación física':'#2f6fb3','Ética y valores':'#6b4e00'};
const TASKS=[
 {id:1,t:'Taller de fracciones',s:'Matemáticas',due:day(1),st:'pend',soon:true},
 {id:2,t:'Problemas de proporciones',s:'Matemáticas',due:day(6),st:'pend'},
 {id:3,t:'Lectura: capítulo 4',s:'Español',due:day(5),st:'pend'},
 {id:4,t:'Ensayo corto sobre la lectura',s:'Español',due:day(-3),st:'ok'},
 {id:5,t:'My family (póster)',s:'Inglés',due:day(-2),st:'ok'},
 {id:6,t:'Vocabulary quiz prep',s:'Inglés',due:day(2),st:'pend',soon:true},
 {id:7,t:'Informe del experimento',s:'Ciencias',due:day(-1),st:'late'},
 {id:8,t:'Mapa de las regiones',s:'Sociales',due:day(9),st:'pend'},
 {id:9,t:'Les couleurs (dibujo)',s:'Francés',due:day(7),st:'pend'}
];
const CATS={'Académico':'#2A2778','Administrativo':'#5b5d75','Eventos':'#47781D','Salud y bienestar':'#0f7b8a','Financiero':'#A98A2E','Urgente':'#C8281E'};
const NEWS0=[
 {id:'n0',c:'Urgente',t:'Cambio de horario por mantenimiento eléctrico',d:'3 dic',x:'Mañana las clases de la sede Crespo empiezan a las 8:00 a. m. Los estudiantes pueden llegar desde las 7:30.'},
 {id:'n1',c:'Académico',t:'Entrega de boletines del tercer periodo',d:'2 dic',x:'Los boletines se entregan en cada sede según el horario que envió coordinación. Si no puedes asistir, escribe a tu sede por WhatsApp para acordar otra fecha.'},
 {id:'n4',c:'Eventos',t:'Salida pedagógica al Castillo de San Felipe',d:'1 dic',req:true,x:'Necesitamos tu autorización para la salida del próximo viernes. Confirma con el botón "Enterado" antes del miércoles.'},
 {id:'n2',c:'Administrativo',t:'Izada de bandera',d:'28 nov',x:'Asiste con el uniforme de gala. La actividad empieza a las 7:30 a. m.'},
 {id:'n3',c:'Salud y bienestar',t:'Jornada de vacunación en la sede Turbaco',d:'20 nov',x:'Las familias interesadas pueden acercarse con el carné de vacunación.'}
];
const news=()=>[...(store.get('bhs_news')||[]),...NEWS0].sort((a,b)=>(b.c==='Urgente')-(a.c==='Urgente'));
const readSet=()=>new Set(store.get('bhs_read')||[]);
const OBS=[{d:'25 nov',k:'fel',t:'Felicitación',x:'Excelente participación en clase de inglés.'},{d:'12 nov',k:'lla',t:'Llamado de atención',x:'Llegó tarde a la primera hora. Se habló con el estudiante.'},{d:'3 nov',k:'fel',t:'Felicitación',x:'Ayudó a organizar la biblioteca del salón.'}];
const HOY=[['7:00','Matemáticas'],['8:00','Inglés'],['9:10','Ciencias'],['10:30','Francés'],['11:30','Educación física']];

const avg=p=>{const v=p.filter(n=>n!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
const f1=n=>n==null?'-':n.toFixed(1);
const heat=n=>{if(n==null)return'';const t=Math.max(0,Math.min(1,(n-4)/6)),A=[244,196,192],M=[252,238,200],G=[186,224,164],mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),c=t<.5?mix(A,M,t*2):mix(M,G,(t-.5)*2);return `background:rgb(${c.join(',')})`};
const ICON={
 inicio:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 notas:'<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 9h8M8 13h6"/>',
 tareas:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
 asistencia:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 comunicados:'<path d="M4 6h16v10H9l-5 4z"/>',
 financiera:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 11h18"/>',
 usuarios:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M17 5a3 3 0 0 1 0 6M22 19c0-3-2-4.5-4-5"/>'
};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const HG='<svg class="hourglass" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/></svg>';
const UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
const DN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg>';

function toast(msg){const w=$('#toasts');if(!w)return;const t=document.createElement('div');t.className='toast';t.textContent=msg;w.append(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),300)},2600)}

function spark(vals,w,h,pad){const n=vals.length;const pts=vals.map((v,i)=>[pad+(n===1?0:i*(w-2*pad)/(n-1)),h-pad-((v-4)/6)*(h-2*pad)]);return{d:pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' '),last:pts[pts.length-1]}}
function setLens(root){$$('path[data-draw]',root).forEach(p=>p.style.setProperty('--l',Math.ceil(p.getTotalLength())+1))}

/* ---------- ayudas de cuenta ---------- */
const WA_SEDE='573008642309';
const DEFAULT_WA={'1001':'+57 300 555 2309'};
const audit=(act,who)=>{const a=store.get('bhs_audit')||[];a.unshift({t:Date.now(),who:who||sessionStorage.getItem('bhs_sess')||'sistema',act});store.set('bhs_audit',a.slice(0,200))};
const contactOf=d=>{const c=(store.get('bhs_contact')||{})[d];return c||{email:USERS[d]?USERS[d].email:'',wa:DEFAULT_WA[d]||'',consent:!!DEFAULT_WA[d],verified:false,set:false}};
const saveContact=(d,c)=>{const all=store.get('bhs_contact')||{};all[d]={...c,set:true};store.set('bhs_contact',all)};
const maskWa=w=>w?w.replace(/^(\+57 \d{3}) \d{3}/,'$1 •••'):'Sin registrar';
const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYEOFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.3 2 12 2 12s4 7 10 7c1.5 0 2.8-.3 4-.9"/></svg>';
function pwField(id,label,auto){return `<div class="field"><label for="${id}">${label}</label><div class="pw"><input id="${id}" type="password" autocomplete="${auto}"><button type="button" class="eye" data-eye="${id}" aria-pressed="false" aria-label="Mostrar clave">${EYE}</button></div><div class="caps" hidden>Bloq Mayús está activado.</div></div>`}
function wirePw(scope){$$('[data-eye]',scope).forEach(b=>{const inp=$('#'+b.dataset.eye,scope);let t;
 const hide=()=>{inp.type='password';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Mostrar clave');b.innerHTML=EYE;clearTimeout(t)};
 b.onclick=()=>{if(inp.type==='text')return hide();inp.type='text';b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Ocultar clave');b.innerHTML=EYEOFF;t=setTimeout(hide,10000)};
 inp.addEventListener('blur',e=>{if(e.relatedTarget!==b)hide()});
 const caps=inp.closest('.field').querySelector('.caps');inp.addEventListener('keydown',e=>{if(e.getModifierState)caps.hidden=!e.getModifierState('CapsLock')})})}
const attGet=()=>store.get('bhs_att')||{};
const lockLeft=d=>{const a=attGet()[d];return a&&a.until>Date.now()?Math.ceil((a.until-Date.now())/60000):0};
const failAtt=d=>{const all=attGet(),a=all[d]||{n:0};a.n=(a.n||0)+1;if(a.n>=5){a.until=Date.now()+15*60000;a.n=0;audit('Bloqueo de 15 minutos por intentos fallidos',d)}all[d]=a;store.set('bhs_att',all)};
const okAtt=d=>{const all=attGet();delete all[d];store.set('bhs_att',all)};
const waLink=(t)=>`https://wa.me/${WA_SEDE}?text=${encodeURIComponent(t)}`;
const parseWa=v=>{const d=String(v).replace(/\D/g,'').replace(/^57/,'');return /^3\d{9}$/.test(d)?`+57 ${d.slice(0,3)} ${d.slice(3,6)} ${d.slice(6)}`:null};
const okMail=v=>SEC.valid.email(v);

/* ================= LOGIN ================= */
function initLogin(){
 const rem=SEC.remembered();
 if(rem&&USERS[rem.doc]){SEC.startSession(rem.doc,null,'sesión recordada');location.replace('app.html');return}
 const box=$('#box'),doors=$('#doors'),medal=$('#medal'),crest=$('#crest'),stars=$('#stars');
 const N=10;let remember=false;
 for(let i=0;i<N;i++){const a=(i/N)*Math.PI*2-Math.PI/2;const s=document.createElement('i');s.style.left=(50+50*Math.cos(a))+'%';s.style.top=(50+50*Math.sin(a))+'%';s.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';stars.append(s)}
 const light=n=>$$('i',stars).forEach((s,i)=>s.classList.toggle('on',i<n));
 const trusted=d=>{const t=(store.get('bhs_trust')||{})[d];return !!(t&&t>Date.now())};
 const done=d=>{const x=USERS[d];return x&&x.cargo&&!trusted(d)?twofa(d):finish(d)};
 const finish=async d=>{SEC.startSession(d,remember);audit('Inicio de sesión'+(remember?' (sesión recordada)':''),d);await closeDoors();location.href='app.html'};

 function twofa(d){
  const rb=new Uint32Array(1);crypto.getRandomValues(rb);const code=String(100000+rb[0]%900000),exp=Date.now()+5*60000;let tries=0;
  const em=USERS[d].email,at=em.indexOf('@');
  box.className='card slide-in';
  box.innerHTML=`<h2>Verifica que eres tú</h2><p class="sub">Enviamos un código de 6 números a ${esc(em.slice(0,2))}•••${esc(em.slice(at))}. Vale por 5 minutos.</p>
  <div class="demo"><b>Modo demostración.</b> No se envía ningún correo. Tu código es <b class="num">${code}</b>.</div>
  <form id="f" novalidate><div class="field"><label for="cv">Código de verificación</label><input id="cv" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></div>
  <label class="check"><input type="checkbox" id="tr"> Confiar en este dispositivo por 30 días</label><button class="btn block">Verificar</button></form>
  <button class="linkbtn" id="cb" type="button">Volver al ingreso</button>`;
  const i=$('#cv');i.focus();i.addEventListener('input',()=>{i.value=i.value.replace(/\D/g,'');i.closest('.field').classList.remove('bad')});
  $('#cb').onclick=form;
  $('#f').onsubmit=e=>{e.preventDefault();
   if(Date.now()>exp){audit('Código de verificación vencido',d);return bad('El código venció. Vuelve al ingreso para pedir uno nuevo.',i)}
   if(i.value!==code){tries++;if(tries>=3){audit('Falló la verificación en dos pasos',d);form();return bad('Fallaste 3 veces. Vuelve a ingresar para pedir un código nuevo.',null)}return bad('Ese código no coincide. Te quedan '+(3-tries)+' intento'+(3-tries>1?'s':'')+'.',i)}
   if($('#tr').checked){const t=store.get('bhs_trust')||{};t[d]=Date.now()+30*864e5;store.set('bhs_trust',t)}
   audit('Verificación en dos pasos correcta'+($('#tr').checked?' (dispositivo de confianza)':''),d);finish(d)};
 }
 function bad(msg,field,html){const f=$('#f');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');if(field)field.closest('.field').classList.add('bad');let n=$('.note',box);if(!n){n=document.createElement('div');n.className='note';n.setAttribute('role','alert');box.append(n)}if(html)n.innerHTML=msg;else n.textContent=msg}
 function form(){
  box.className='card slide-in';
  box.innerHTML=`<h2>Ingresar</h2><p class="sub">Usa tu documento o, si eres de administración o coordinación, tu correo del colegio, y la clave.</p>
  <form id="f" novalidate><div class="field"><label for="d">Documento o correo del colegio</label><input id="d" inputmode="email" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="80" required></div>
  ${pwField('p','Clave','current-password')}
  <label class="check"><input type="checkbox" id="rm"> Mantener la sesión iniciada en este dispositivo</label>
  <label class="check"><input type="checkbox" id="rd"> Recordar mi documento</label>
  <button class="btn block">Entrar</button></form>
  <button class="linkbtn" id="rec" type="button">Olvidé mi clave</button>
  <div class="demo"><b>Modo demostración.</b> La clave inicial es el primer nombre.<br>Acudiente: 1001, Marta<br>Estudiante: 2001, Camila<br>Docente: 3001, Luis<br>Coordinación: 4001, Admin<br>Administración Crespo: mariana.salcedo@crespo.edu.co, Mariana<br>Administración Country: andres.blanco@country.edu.co, Andrés<br>Administración Turbaco: paola.ortega@turbaco.edu.co, Paola<br>Coordinación Turbaco: lucia.fernandez@turbaco.edu.co, Lucía<br>Más: acudiente 1002 Carlos · estudiante 2002 Daniel (11º) · docente 3002 Jairo (director 11º) · ingeniero 4003 Ingeniero</div>`;
  wirePw(box);
  const d=$('#d'),p=$('#p'),last=localStorage.getItem('bhs_lastdoc');if(last){d.value=last;$('#rd').checked=true;light(last.length)}
  d.addEventListener('input',()=>{if(!/[@a-zA-Z]/.test(d.value))d.value=d.value.replace(/\D/g,'');d.closest('.field').classList.remove('bad');light(d.value.length)});
  p.addEventListener('input',()=>p.closest('.field').classList.remove('bad'));
  let busy=false;$('#f').onsubmit=async e=>{e.preventDefault();if(busy)return;const t0=performance.now();const raw=d.value.trim().toLowerCase().replace(/\s+/g,''),dv=raw.includes('@')?(Object.keys(USERS).find(k=>USERS[k].cargo&&USERS[k].email.toLowerCase()===raw)||'0'):raw,pv=p.value,u=Object.prototype.hasOwnProperty.call(USERS,dv)?USERS[dv]:null;
   remember=$('#rm').checked;
   if(!dv||!pv)return bad('Escribe el documento y la clave.',dv?p:d);
   if(!SEC.valid.doc(dv)&&!raw.includes('@'))return bad('Escribe tu documento (solo números) o tu correo del colegio.',d);
   if(pv.length>64)return bad('Revisa el documento o escribe la clave de nuevo.',p);
   const tw=SEC.throttle.wait();if(tw)return bad(`Demasiados intentos desde este dispositivo. Espera ${tw} segundos e inténtalo de nuevo.`,p);
   const lk=lockLeft(dv);if(lk)return bad(`Por seguridad, bloqueamos los intentos por ${lk} minutos. Escribe a tu sede para recuperar el acceso: <a href="${waLink('Hola, no puedo ingresar al Portal BHS. Mi documento es '+dv+'.')}" target="_blank" rel="noopener noreferrer">pedir ayuda por WhatsApp</a>.`,p,true);
   if($('#rd').checked)localStorage.setItem('bhs_lastdoc',dv);else localStorage.removeItem('bhs_lastdoc');
   busy=true;const sb=$('#f button.btn');sb.disabled=true;sb.setAttribute('aria-busy','true');
   const release=()=>{busy=false;sb.disabled=false;sb.removeAttribute('aria-busy')};
   let res;try{res=u?await SEC.verifyPassword(dv,pv):false}catch(_){res=false}
   await SEC.evenDelay(t0);release();
   p.value='';
   const err='Revisa el documento o escribe la clave de nuevo.';
   const wrong=()=>{failAtt(dv);SEC.throttle.fail();const l=lockLeft(dv);bad(l?`Llegaste a 5 intentos. Espera ${l} minutos o <a href="${waLink('Hola, no puedo ingresar al Portal BHS. Mi documento es '+dv+'.')}" target="_blank" rel="noopener noreferrer">pide ayuda a tu sede</a>.`:err,p,!!l)};
   if(!u)return wrong();
   if(res===true){okAtt(dv);SEC.throttle.ok();return done(dv)}
   if(res===false)return wrong();
   if(norm(pv)!==norm(u.first))return wrong();
   okAtt(dv);SEC.throttle.ok();change(dv)};
  $('#rec').onclick=recover;
 }
 function change(dv){
  box.className='card slide-in';
  box.innerHTML=`<h2>Crea tu clave nueva</h2><p class="sub">Es tu primer ingreso. Elige una clave que solo tú conozcas.</p>
  <form id="f" novalidate>${pwField('n1','Clave nueva','new-password')}
  <div class="meter" aria-hidden="true"><i id="mt"></i></div>
  <ul class="reqs"><li id="r1"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/><path d="M6 10.5l3 3 5-6"/></svg>8 caracteres o más</li><li id="r2"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/><path d="M6 10.5l3 3 5-6"/></svg>Letras y al menos un número</li><li id="r3"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/><path d="M6 10.5l3 3 5-6"/></svg>Sin tu nombre ni tu documento</li></ul>
  ${pwField('n2','Repite la clave','new-password')}
  <button class="btn block">Continuar</button></form>`;
  wirePw(box);const n1=$('#n1');
  n1.addEventListener('input',()=>{const v=n1.value,a=v.length>=8,b=/\d/.test(v)&&/[a-zñ]/i.test(v),f=norm(v),c3=!!v&&!f.includes(dv)&&!f.includes(norm(USERS[dv].first));$('#r1').classList.toggle('ok',a);$('#r2').classList.toggle('ok',b);$('#r3').classList.toggle('ok',c3);
   const sc=SEC.checkPassword(v,{doc:dv,first:USERS[dv].first})?Math.min(SEC.passwordScore(v),1):SEC.passwordScore(v);const m=$('#mt');m.style.transform=`scaleX(${v?Math.max(sc,.25)/3:0})`;m.style.background=sc>=3?'#47781D':sc===2?'#EBC250':'#C8281E'});
  $('#f').onsubmit=async e=>{e.preventDefault();const a=n1.value,b=$('#n2').value;
   const pe=SEC.checkPassword(a,{doc:dv,first:USERS[dv].first});if(pe)return bad(pe,n1);
   if(a!==b)return bad('Las dos claves deben ser iguales.',$('#n2'));
   const lk1=await SEC.pwned(a);if(lk1)return bad(`Esta clave apareció ${lk1.toLocaleString('es-CO')} veces en filtraciones públicas de datos. Elige otra.`,n1);
   try{await SEC.setPassword(dv,a)}catch(err){return bad(err.message,n1)}
   n1.value='';$('#n2').value='';audit('Creó su clave nueva',dv);
   contactOf(dv).set?done(dv):recovery(dv)};
  n1.focus();
 }
 function recovery(dv){
  const c0=contactOf(dv),isS=USERS[dv].role==='estudiante';
  box.className='card slide-in';
  box.innerHTML=`<h2>Datos de recuperación</h2><p class="sub">Los usamos solo para devolverte el acceso si olvidas la clave. ${isS?'Usa el correo de tu acudiente.':''}</p>
  <form id="f" novalidate><div class="field"><label for="em">Correo de recuperación</label><input id="em" type="email" autocomplete="email" maxlength="254" value="${esc(c0.email)}"></div>
  <div class="field"><label for="wa">WhatsApp de recuperación (opcional)</label><div class="pre"><span>+57</span><input id="wa" inputmode="tel" autocomplete="tel-national" placeholder="300 123 4567" maxlength="16" value="${esc(c0.wa.replace('+57 ',''))}"></div></div>
  <label class="check"><input type="checkbox" id="cs"> Autorizo al colegio a usar este número solo para recuperar el acceso y enviar avisos del portal.</label>
  <button class="btn block">Guardar y entrar</button></form>`;
  $('#f').onsubmit=e=>{e.preventDefault();const em=$('#em').value.trim(),wv=$('#wa').value.trim();
   if(!okMail(em))return bad('Escribe un correo válido, por ejemplo nombre@correo.com.',$('#em'));
   let wa='';if(wv){wa=parseWa(wv);if(!wa)return bad('El WhatsApp debe tener 10 dígitos y empezar por 3.',$('#wa'));if(!$('#cs').checked)return bad('Para guardar el número, marca la autorización.',$('#wa'))}
   saveContact(dv,{email:em,wa,consent:!!wa,verified:false});audit('Registró sus datos de recuperación',dv);done(dv)};
  $('#em').focus();
 }
 function recover(){
  box.className='card slide-in';
  box.innerHTML=`<h2>Recuperar clave</h2><p class="sub">Enviamos las instrucciones al correo o al WhatsApp que registraste.</p>
  <form id="f" novalidate><div class="field"><label for="d">Documento</label><input id="d" inputmode="numeric" required></div><button class="btn block">Enviar instrucciones</button></form>
  <button class="linkbtn" id="b" type="button">Volver a ingresar</button><div id="r"></div>`;
  $('#b').onclick=form;
  $('#f').onsubmit=e=>{e.preventDefault();const dv=$('#d').value.trim();if(!dv)return bad('Escribe el documento.',$('#d'));if(!SEC.valid.doc(dv))return bad('El documento debe tener solo números (entre 4 y 12).',$('#d'));const rq=(SEC.store.get('bhs_recq')||[]).filter(t=>typeof t==='number'&&Date.now()-t<36e5);if(rq.length>=3)return bad('Ya pediste 3 recuperaciones en la última hora. Intenta más tarde o escribe a tu sede.',$('#d'));rq.push(Date.now());SEC.store.set('bhs_recq',rq);
   $('#r').innerHTML=`<svg class="mail" viewBox="0 0 84 60" aria-hidden="true"><g class="env"><rect x="6" y="14" width="72" height="42" rx="6" fill="#fff" stroke="#2A2778" stroke-width="3"/><path class="flap" d="M8 18l34 22 34-22" fill="none" stroke="#2A2778" stroke-width="3" stroke-linejoin="round"/></g></svg><div class="note ok" role="status">Si el documento existe, enviamos las instrucciones al correo o al WhatsApp registrado. En la demostración no se envía nada.</div><p style="margin:12px 0 0;font-size:.92rem">¿No registraste ninguno? <a href="${waLink('Hola, necesito que restablezcan mi clave del Portal BHS. Mi documento es '+dv+'.')}" target="_blank" rel="noopener noreferrer">Pide a tu sede que restablezca tu clave</a>.</p>`};
  $('#d').focus();
 }
 /* puertas */
 function closeDoors(){
  if(reduced){return wait(150)}
  doors.classList.remove('gone');medal.classList.remove('gone');
  const l=$('.door.l'),r=$('.door.r');medal.style.transform='none';
  const o={duration:450,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'};
  l.animate([{transform:'translateX(-100%)'},{transform:'none'}],o);r.animate([{transform:'translateX(100%)'},{transform:'none'}],o);
  const a=medal.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],{...o,duration:400});
  return a.finished.then(()=>wait(120));
 }
 async function openDoors(){
  if(reduced||sessionStorage.getItem('bhs_door')){doors.classList.add('gone');medal.classList.add('gone');return}
  crest.style.visibility='hidden';box.style.opacity=0;
  const img=$('img',medal);if(!img.complete)await new Promise(r=>{img.onload=img.onerror=r});
  await wait(250);
  const t=crest.getBoundingClientRect(),cx=innerWidth/2,cy=innerHeight/2;
  const dx=t.left+t.width/2-cx,dy=t.top+t.height/2-cy,sc=t.width/240;
  const ease='cubic-bezier(.22,1,.36,1)';
  $('.door.l').animate([{transform:'none'},{transform:'translateX(-100%)'}],{duration:1000,easing:ease,fill:'forwards'});
  $('.door.r').animate([{transform:'none'},{transform:'translateX(100%)'}],{duration:1000,easing:ease,fill:'forwards'});
  const m=medal.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(${sc})`}],{duration:1000,easing:ease,fill:'forwards'});
  box.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:500,delay:800,easing:ease,fill:'both'}).finished.then(()=>{box.style.opacity=''});
  await m.finished;crest.style.visibility='';doors.classList.add('gone');medal.classList.add('gone');sessionStorage.setItem('bhs_door','1');
 }
 form();
 box.classList.remove('slide-in');
 openDoors();
}

/* ================= APP ================= */
const EXT=[];
function use(f){EXT.push(f)}
function initApp(root){
 const dni=sessionStorage.getItem('bhs_sess'),u=USERS[dni];
 if(!u){location.href='index.html';return}
 const R=u.role,isStud=R==='estudiante';
 let tab='inicio',kid=u.kids?u.kids[0]:null,dir=1;
 const TABS={acudiente:['inicio','notas','tareas','asistencia','comunicados','financiera'],estudiante:['inicio','notas','tareas','asistencia','comunicados'],docente:['inicio','notas','tareas','comunicados'],admin:['inicio','usuarios','comunicados','historial','financiera']};
 const L={inicio:'Inicio',notas:'Notas',tareas:'Tareas',asistencia:'Asistencia',comunicados:'Comunicados',financiera:'Financiera',usuarios:'Usuarios',historial:'Historial',cuenta:'Mi cuenta'};
 const ROL=R==='admin'?((u.cargo==='administrativo'?'Administración':'Coordinación')+(u.sedes&&u.sedes.length===1?' · '+u.sedes[0]:'')):{acudiente:'Acudiente',estudiante:'Estudiante',docente:'Docente',ingeniero:'Ingeniería'}[R];
 const subj=()=>isStud?{name:u.name,grade:u.grade}:(kid?KIDS[kid]:null);
 const grades=()=>GR[isStud?dni:kid]||null;
 const doneTasks=new Set(store.get('bhs_done')||[]);
 const stRank=t=>doneTasks.has(t.id)?'ok':t.st;

 const subAvg=g=>{const a=g.map(r=>avg(r.p)).filter(x=>x!=null);return a.reduce((x,y)=>x+y,0)/a.length};
 const tagFor=t=>{const s=stRank(t);return s==='ok'?'<span class="tagp t-ok">Entregada</span>':s==='late'?'<span class="tagp t-late">Vencida</span>':'<span class="tagp t-pend">Pendiente</span>'};

 /* ---- vistas ---- */
 const V={};let tview='materia',tf={st:'',q:''},cf={c:'Todos',unread:false,q:''};
 V.inicio=()=>{
  if(R==='docente')return `<div class="band"><div class="hero-n"><div><h2>Pendiente por calificar</h2><p>Entregas del taller de fracciones de 9º A</p></div><div class="num" style="font-size:4rem;font-weight:800;color:var(--oro)">14</div></div>
   <div class="plain"><h3>Mis cursos</h3><ul class="rows"><li><div>9º A, Matemáticas<small>32 estudiantes</small></div></li><li><div>10º B, Física<small>28 estudiantes</small></div></li></ul></div></div>`;
  if(R==='admin')return `<div class="counters" id="counters"><div><b class="num" data-n="${Object.keys(USERS).length}">0</b><span>cuentas de demostración</span></div><div><b class="num" data-n="4">0</b><span>sedes</span></div><div><b class="num" data-n="3">0</b><span>niveles</span></div></div>
   <div class="plain"><h3>Acciones frecuentes</h3><ul class="rows"><li><div>Restablecer la clave de un usuario<small>En la pestaña Usuarios</small></div></li><li><div>Publicar un comunicado<small>En la pestaña Comunicados</small></div></li></ul></div>`;
  if(isStud)return V.hoy();
  const g=grades(),pend=TASKS.filter(t=>stRank(t)==='pend');
  const hero=g?`<div class="hero-n"><div class="ring" id="ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="86"/><circle class="fg" cx="100" cy="100" r="86" style="--len:540.35"/></svg><div class="val num" id="rv" data-v="${subAvg(g).toFixed(1)}">0.0</div></div><div><h2>Promedio de los 3 periodos</h2><p>Sobre 10.0. El cuarto periodo aún no empieza.</p></div></div>`
   :`<div class="hero-n"><div><h2>Informe por logros</h2><p>${KIDS[kid].name} se evalúa por dimensiones, sin notas numéricas. Revisa el detalle en Notas.</p></div></div>`;
  return `<div class="band">${hero}<div class="plain"><h3>Próximas entregas</h3><ul class="rows">${pend.map(t=>`<li><div>${t.t}<small>${t.s}, ${fmt(t.due)}</small></div>${t.soon?`<span class="tagp t-late">${HG} Vence pronto</span>`:''}</li>`).join('')||'<li>No hay entregas pendientes.</li>'}</ul></div></div>
   <div class="band" style="margin-top:34px"><div class="plain"><h3>Asistencia del mes</h3><p style="margin:0">Hasta hoy: <b class="num">92 %</b> de asistencia, <b class="num">1</b> falla y <b class="num">2</b> llegadas tarde.</p></div><div class="plain"><h3>Último comunicado</h3><b>${esc(news()[0].t)}</b><p style="margin:4px 0 0;color:var(--suave)">${esc(news()[0].d)}</p></div></div>`;
 };
 V.hoy=()=>{
  const seen=sessionStorage.getItem('bhs_today')?' seen':'';sessionStorage.setItem('bhs_today','1');
  const d=new Date(),nm=d.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'});
  const due=TASKS.filter(t=>stRank(t)==='pend').slice(0,3);
  return `<div class="today${seen}"><div style="--i:0"><p class="bigdate">${nm.charAt(0).toUpperCase()+nm.slice(1)}</p><p style="margin:0;color:var(--suave)">Tienes ${HOY.length} clases hoy.</p></div>
   <div class="plain" style="--i:1"><h3>Clases de hoy</h3><ul class="rows">${HOY.map(h=>`<li><div>${h[1]}</div><span class="num" style="font-weight:700">${h[0]}</span></li>`).join('')}</ul></div>
   <div class="plain" style="--i:2"><h3>Para entregar</h3><ul class="rows">${due.map(t=>`<li><div>${esc(t.t)}<small>${esc(t.s)}, ${fmt(t.due)}</small></div></li>`).join('')}</ul></div>
   <div class="plain" style="--i:3"><h3>Último comunicado</h3><b>${esc(news()[0].t)}</b><p style="margin:4px 0 0;color:var(--suave)">${esc(news()[0].d)}</p></div></div>`;
 };
 V.notas=()=>{
  if(R==='docente'){
   const ST=['Camila Torres','Juan Díaz','Valeria Ruiz','Samuel Ortega','Isabela Cruz'];const saved=store.get('bhs_tg')||{};
   return `<div class="plain"><h3>9º A, Matemáticas</h3><p style="margin:0 0 14px;color:var(--suave)">Escribe notas de 1.0 a 10.0. Usa Enter para bajar y Tab para avanzar.</p>
   <div style="overflow-x:auto"><table class="grid-n"><thead><tr><th>Estudiante</th><th>Periodo 1</th><th>Periodo 2</th><th>Periodo 3</th><th>Periodo 4</th></tr></thead><tbody>${ST.map((n,r)=>`<tr><td>${n}</td>${[0,1,2,3].map(c=>`<td><input inputmode="decimal" data-r="${r}" data-c="${c}" aria-label="${n}, periodo ${c+1}" value="${saved[r+'-'+c]??''}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>
   <div class="tipbad" id="tip" role="alert"></div><div class="save ok" id="sv"><i></i><span>Guardado</span></div></div>`;
  }
  const g=grades();
  if(!g)return `<div class="dims">${DIMS.map(d=>`<div class="dim" style="--bg:${d.bg};--fg:${d.fg}"><svg viewBox="0 0 84 84" aria-hidden="true">${d.g}</svg><h3>${d.n}</h3><p><b>${d.l}</b></p></div>`).join('')}</div><p style="color:var(--suave);margin-top:18px;max-width:60ch">Informe de demostración por dimensiones. El colegio define cómo se califica preescolar.</p>`;
  if(isStud)return `<div class="plain"><h3>Mis notas</h3>${g.map((r,i)=>{const v=r.p.filter(x=>x!=null),sp=spark(v,140,44,5),dl=v.length>1?v[v.length-1]-v[v.length-2]:0;
   return `<div class="mat-card"><div><h3>${r.s}</h3><small style="color:var(--suave)">Promedio ${f1(avg(r.p))}</small></div><svg class="minispark" viewBox="0 0 140 44" aria-hidden="true"><path data-draw d="${sp.d}"/><circle cx="${sp.last[0]}" cy="${sp.last[1]}" r="4"/></svg><span class="delta ${dl>=0?'up':'dn'}">${dl>=0?UP:DN}<span class="num">${(dl>=0?'+':'')+dl.toFixed(1)}</span><span class="sr"> frente al periodo anterior</span></span></div>`}).join('')}</div>`;
  return `<table class="sheet"><thead><tr><th>Materia</th><th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>Promedio</th></tr></thead><tbody>${g.map((r,i)=>{const v=r.p.filter(x=>x!=null),sp=spark(v,260,70,8);
   return `<tr class="mat" data-m="${i}" tabindex="0" role="button" aria-expanded="false"><td>${r.s}</td>${r.p.map((n,c)=>`<td><span class="cell" style="--c:${c};--r:${i};${heat(n)}">${f1(n)}</span></td>`).join('')}<td class="prom">${f1(avg(r.p))}</td></tr>
   <tr class="detail" id="d${i}"><td colspan="6"><div class="in"><div><div class="box"><svg class="spark" viewBox="0 0 260 70" aria-label="Evolución de ${r.s}"><path data-draw d="${sp.d}"/>${v.map((_,k,a)=>{const q=spark(a,260,70,8);return ''}).join('')}<circle cx="${sp.last[0]}" cy="${sp.last[1]}" r="5"/></svg><span style="color:var(--suave)">Evolución en ${v.length} periodos</span></div></div></div></td></tr>`}).join('')}</tbody></table>
   <div class="legend"><i style="background:rgb(246,206,200)"></i>4.0 o menos<i style="background:rgb(196,226,170);margin-left:10px"></i>10.0</div>
   <div class="acts"><button class="btn line" id="dl">Descargar boletín</button><span style="color:var(--suave)">Toca una materia para ver cómo cambió.</span></div>`;
 };
 const taskRow=t=>{const st=stRank(t);return `<div class="task ${st==='late'?'late':''}"><div><h3>${esc(t.t)}</h3><small>${esc(t.s)}, entrega ${fmt(t.due)}</small></div><div>${st==='ok'&&doneTasks.has(t.id)?'<span class="stamp">Entregada</span>':tagFor(t)}${isStud&&st!=='ok'?` <button class="btn line" style="min-height:44px;margin-left:8px" data-done="${t.id}">Marcar entregada</button>`:''}</div></div>`};
 const filtTasks=()=>TASKS.filter(t=>(!tf.st||stRank(t)===tf.st)&&(!tf.q||(t.t+' '+t.s).toLowerCase().includes(tf.q.toLowerCase())));
 const tasksBody=()=>{const L=filtTasks();if(!L.length)return `<div class="vacio"><h3>No hay tareas con ese filtro</h3><p style="margin:0">Cambia el estado o borra la búsqueda.</p></div>`;
  if(tview==='materia'){const fold=store.get('bhs_fold')||{},g={};L.forEach(t=>(g[t.s]=g[t.s]||[]).push(t));
   return Object.keys(g).map(m=>{const pend=g[m].filter(t=>stRank(t)==='pend').length;return `<details class="grp" data-m="${m}" ${fold[m]===false?'':'open'} style="--mc:${MCOL[m]||'#2A2778'}"><summary><span class="mb">${m[0]}</span><b>${m}</b><span class="cnt">${pend?pend+(pend>1?' pendientes':' pendiente'):'Al día'}</span></summary><div class="gb">${g[m].map(taskRow).join('')}</div></details>`}).join('')}
  const now=new Date();now.setHours(0,0,0,0);const wk=new Date(now);wk.setDate(wk.getDate()+7);
  const secs=[['Vencidas',t=>stRank(t)==='late'],['Esta semana',t=>stRank(t)==='pend'&&t.due<wk],['Próximas',t=>stRank(t)==='pend'&&t.due>=wk],['Entregadas',t=>stRank(t)==='ok']];
  return secs.map(([n,f])=>{const a=L.filter(f).sort((x,y)=>x.due-y.due);return a.length?`<div class="plain" style="margin-bottom:22px"><h3>${n}</h3>${a.map(t=>`<div class="mrow" style="--mc:${MCOL[t.s]||'#2A2778'}">${taskRow(t)}</div>`).join('')}</div>`:''}).join('')};
 V.tareas=()=>`<div class="tools"><div class="seg" role="group" aria-label="Vista de tareas"><button data-tv="materia" aria-pressed="${tview==='materia'}">Por materia</button><button data-tv="fecha" aria-pressed="${tview==='fecha'}">Por fecha</button></div><select id="tfs" aria-label="Filtrar por estado"><option value="">Todos los estados</option><option value="pend">Pendiente</option><option value="late">Vencida</option><option value="ok">Entregada</option></select><input id="tq" type="search" placeholder="Buscar tarea o materia" aria-label="Buscar tareas" value="${esc(tf.q)}"></div><div id="tlist">${tasksBody()}</div>`;
 V.asistencia=()=>{
  const now=new Date(),y=now.getFullYear(),m=now.getMonth(),first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate();
  const kk=isStud?({'2002':'5003'})[dni]:kid,jus=new Set((store.get('bhs_req')||[]).filter(r=>r.tipo==='Justificación de inasistencia'&&r.fecha&&r.st==='Lista'&&r.kid===kk).map(r=>r.fecha));
  const off=(first+6)%7;let cells='';for(let i=0;i<off;i++)cells+='<span class="day n"></span>';
  for(let d=1;d<=last;d++){const wd=new Date(y,m,d).getDay();let c='p',lab='Asistió';
   if(wd===0||wd===6){cells+=`<span class="day x" aria-label="${d}, fin de semana">${d}</span>`;continue}
   if(d>now.getDate()){cells+=`<span class="day x" aria-label="${d}, aún no ocurre">${d}</span>`;continue}
   if(d%11===4){c='f';lab=jus.has(`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`)?'Falla justificada':'Falla'}else if(d%9===2){c='t';lab='Llegó tarde'}
   cells+=`<button class="day ${c}" data-d="${d}" data-l="${lab}" aria-pressed="false" aria-label="${d}, ${lab}">${d}</button>`}
  return `<div class="band"><div><h3 style="margin-bottom:14px;color:var(--azul)">${now.toLocaleDateString('es-CO',{month:'long',year:'numeric'})}</h3><div class="cal">${['L','M','M','J','V','S','D'].map(x=>`<b>${x}</b>`).join('')}${cells}</div>
   <div class="dinfo" id="di" aria-live="polite">Toca un día para ver el detalle.</div>
   <div class="keyrow"><span><i style="background:#bcd9a2"></i>Asistió</span><span><i style="background:var(--oro)"></i>Llegó tarde</span><span><i style="background:var(--rojo)"></i>Falla</span></div></div>
   <div class="plain"><h3>Observador</h3><ol class="tl" id="tl">${OBS.map(o=>`<li class="${o.k}"><span class="pt">${o.k==='fel'?'<svg viewBox="0 0 24 24" fill="#1B1950"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>':''}</span><b>${esc(o.t)}</b> <small>${esc(o.d)}</small><div>${esc(o.x)}</div></li>`).join('')}</ol></div></div>`;
 };
 const ackSet=()=>new Set(store.get('bhs_ack')||[]);
 const newsFiltered=()=>news().filter(n=>(cf.c==='Todos'||n.c===cf.c)&&(!cf.unread||!readSet().has(n.id))&&(!cf.q||(n.t+' '+n.x).toLowerCase().includes(cf.q.toLowerCase())));
 const newsItem=n=>{const rd=readSet().has(n.id),ak=ackSet().has(n.id),col=CATS[n.c]||'#2A2778';
  return `<div class="news ${rd?'read':''} ${n.c==='Urgente'?'urg':''}" data-id="${esc(n.id)}" style="--cc:${col}"><button aria-expanded="false"><span class="dot"></span><span class="cat">${esc(n.c)}</span><b>${esc(n.t)}</b><time>${esc(n.d)}</time></button><div class="body"><div><p>${esc(n.x)}</p>${n.req?(R==='admin'?`<p class="rep">Leído por 2 de 4 familias. <button class="linkbtn" data-rem="${esc(n.id)}">Reenviar recordatorio a quienes faltan</button></p>`:`<div class="enter">${ak?'<span class="tagp t-ok">Enterado</span>':`<button class="btn" style="min-height:44px" data-ack="${esc(n.id)}">Enterado</button>`}</div>`):''}</div></div></div>`};
 const newsBody=()=>{const L=newsFiltered();return L.length?L.map(newsItem).join(''):'<div class="vacio"><h3>No hay comunicados con ese filtro</h3><p style="margin:0">Elige otra categoría o quita la búsqueda.</p></div>'};
 V.comunicados=()=>{
  const form=R==='admin'?`<form id="nf" class="plain" style="margin-bottom:28px;max-width:560px"><h3>Publicar comunicado</h3><div class="field"><label for="nt">Título</label><input id="nt" required maxlength="120"></div><div class="field"><label for="nc">Categoría</label><select id="nc" style="width:100%;min-height:50px;border:2px solid var(--linea);border-radius:10px;padding:0 12px;background:#fff">${Object.keys(CATS).map(c=>`<option>${c}</option>`).join('')}</select></div><div class="field"><label for="nx">Mensaje</label><textarea id="nx" rows="3" required maxlength="2000" style="width:100%;border:2px solid var(--linea);border-radius:10px;padding:12px 14px;font:inherit"></textarea></div><label class="check"><input type="checkbox" id="nr"> Pedir confirmación "Enterado"</label><button class="btn" style="margin-top:10px">Publicar comunicado</button></form>`:'';
  return form+`<div class="chips" role="group" aria-label="Filtrar por categoría">${['Todos',...Object.keys(CATS)].map(c=>`<button data-cc="${c}" aria-pressed="${cf.c===c}">${c}</button>`).join('')}<button data-cu aria-pressed="${cf.unread}">Sin leer</button></div><div class="tools"><input id="cq" type="search" placeholder="Buscar en comunicados" aria-label="Buscar comunicados" value="${esc(cf.q)}"></div><div class="plain" style="max-width:860px"><div id="nlist">${newsBody()}</div></div>`};
 V.financiera=()=>`<div class="vacio"><h3>Pagos y paz y salvo</h3><p style="margin:0">Aquí verás tus pagos y paz y salvo cuando el colegio los active.</p></div>`;
 V.usuarios=()=>`<div class="tools"><input id="q" type="search" placeholder="Buscar por nombre o documento" aria-label="Buscar usuarios"><select id="rf" aria-label="Filtrar por rol"><option value="">Todos los roles</option><option>acudiente</option><option>estudiante</option><option>docente</option><option>admin</option></select></div>
  <div style="overflow-x:auto"><table class="ut"><thead><tr><th>Documento</th><th>Nombre</th><th>Rol</th><th>Correo</th><th>WhatsApp</th><th>Estado</th><th><span class="sr">Acciones</span></th></tr></thead><tbody>${Object.entries(USERS).map(([k,v])=>{const c=contactOf(k);return `<tr class="u" data-s="${esc((k+' '+v.name).toLowerCase())}" data-r="${esc(v.role)}"><td><div class="num">${esc(k)}</div></td><td><div>${esc(v.name)}</div></td><td><div>${esc(v.role)}</div></td><td><div>${esc(c.email?SEC.maskMail(c.email):'Sin registrar')}</div></td><td><div><span data-wa="${esc(k)}">${esc(maskWa(c.wa))}</span>${c.wa?`&nbsp;<button class="linkbtn" data-sw="${k}">Ver completo</button>`:''}</div></td><td><div>${c.verified?'<span class="tagp t-ok">Verificado</span>':'<span class="tagp t-pend">Sin verificar</span>'}</div></td><td><div style="gap:8px"><button class="btn line" style="min-height:44px" data-edit="${k}">Editar contacto</button><button class="btn line" style="min-height:44px" data-reset="${k}">Restablecer clave</button></div></td></tr>`}).join('')}</tbody></table></div>
  <dialog id="dg"><h2>Restablecer clave</h2><p id="dgt"></p><div class="acts"><button class="btn line" id="dgc">Cancelar</button><button class="btn rojo" id="dgo">Restablecer clave</button></div></dialog>
  <dialog id="dg2"><h2>Editar contacto</h2><form id="ef" novalidate><div class="field"><label for="ee">Correo de recuperación</label><input id="ee" type="email"></div><div class="field"><label for="ew">WhatsApp (opcional)</label><div class="pre"><span>+57</span><input id="ew" inputmode="tel"></div></div><div class="tipbad" id="et" role="alert"></div><div class="acts"><button type="button" class="btn line" id="ec">Cancelar</button><button class="btn">Guardar cambios</button></div></form></dialog>`;
 V.historial=()=>{const a=store.get('bhs_audit')||[];return `<div class="plain" style="max-width:860px"><h3>Historial de cambios</h3><p style="margin:0 0 10px;color:var(--suave)">Quién hizo qué y cuándo. Aquí nunca aparece ninguna clave.</p>${a.length?`<ul class="rows">${a.slice(0,60).map(x=>`<li><div>${esc(x.act)}<small>${USERS[x.who]?esc(USERS[x.who].name)+' · ':''}Documento ${esc(x.who)}</small></div><time class="num" style="color:var(--suave);font-size:.9rem">${new Date(x.t).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</time></li>`).join('')}</ul>`:'<div class="vacio"><h3>Aún no hay movimientos</h3><p style="margin:0">Aquí aparecerán los ingresos, cambios de contacto y restablecimientos de clave.</p></div>'}</div>`};
 V.cuenta=()=>{const c=contactOf(dni),rem=store.get('bhs_remember');return `<div class="band"><div class="plain"><h3>Datos de recuperación</h3>
  <form id="cf" novalidate><div class="field"><label for="ce">Correo de recuperación</label><input id="ce" type="email" autocomplete="email" maxlength="254" value="${esc(c.email)}"></div>
  ${isStud?'<p style="margin:6px 0 0;color:var(--suave);font-size:.92rem">Usa el correo de tu acudiente.</p>':''}
  <div class="field"><label for="cw">WhatsApp de recuperación (opcional)</label><div class="pre"><span>+57</span><input id="cw" inputmode="tel" maxlength="16" value="${esc(c.wa.replace('+57 ',''))}" placeholder="300 123 4567"></div></div>
  <label class="check"><input type="checkbox" id="cc" ${c.consent?'checked':''}> Autorizo al colegio a usar este número solo para recuperar el acceso y enviar avisos del portal.</label>
  <div class="tipbad" id="ct" role="alert"></div><button class="btn" style="margin-top:6px">Guardar cambios</button></form>
  <p style="margin:18px 0 0">Correo: ${c.verified?'<span class="tagp t-ok">Verificado</span>':'<span class="tagp t-pend">Sin verificar</span>'} ${c.verified?'':'<button class="linkbtn" id="vf" type="button">Verificar correo</button>'}</p><div id="vbox"></div></div>
  <div><div class="plain"><h3>Sesión y dispositivos</h3><ul class="rows"><li><div>Este dispositivo<small>${rem?'Sesión recordada hasta el '+new Date(rem.exp).toLocaleDateString('es-CO',{day:'numeric',month:'long'}):'La sesión se cierra tras 30 minutos sin actividad'}</small></div><span class="tagp t-ok">Activo</span></li></ul><button class="btn line" id="so" style="margin-top:10px">Cerrar sesión en todos</button></div>
  <form id="pf" class="plain" style="margin-top:30px" novalidate><h3>Cambiar clave</h3>${pwField('p0','Clave actual','current-password')}${pwField('p1','Clave nueva','new-password')}<p class="x-small" style="margin:4px 0 0;color:var(--suave)">8 caracteres o más, con letras y números, sin tu nombre ni tu documento.</p>${pwField('p2','Repite la clave','new-password')}<div class="tipbad" id="pt" role="alert"></div><button class="btn line" style="margin-top:6px">Cambiar clave</button></form>
  <div class="plain" style="margin-top:30px"><h3>Tus datos</h3><p style="margin:0;max-width:52ch">Puedes pedir que corrijamos o eliminemos tus datos. <a href="${waLink('Hola, quiero corregir o eliminar mis datos del Portal BHS. Mi documento es '+dni+'.')}" target="_blank" rel="noopener noreferrer">Escribe a tu sede por WhatsApp</a>.</p></div></div></div>`};
 /* ---- extensiones (módulos en portal-ext-*.js) ---- */
 const M={},READY=[];
 const ctx={doneTasks,$,$$,store,toast,audit,wait,fmt,f1,avg,reduced,norm,GR,KIDS,USERS,TASKS,HOY,MCOL,SUBJ,CATS,DIMS,day,news,seed,TABS,L,ICON,ico,V,M,R,u,dni,isStud,root,
  get kid(){return kid},get tab(){return tab},grades,subj,draw:()=>draw(),go:t=>go(t),stRank,
  setKid:k=>{kid=k},ready:f=>READY.push(f)};
 EXT.forEach(f=>{try{f(ctx)}catch(e){console.error('Módulo del portal',e)}});
 /* ---- montaje por vista ---- */
 function mount(v){mount0(v);if(M[v])M[v]($('#view'))}
 function mount0(v){
  const vw=$('#view');
  setLens(vw);
  if(v==='inicio'&&$('#ring')){
   const val=+$('#rv').dataset.v,len=540.35,key='bhs_cnt_'+kid;
   const fg=$('.fg',vw),set=()=>fg.style.strokeDashoffset=len*(1-val/10);
   if(reduced||sessionStorage.getItem(key)){$('#rv').textContent=val.toFixed(1);set()}
   else{sessionStorage.setItem(key,'1');requestAnimationFrame(()=>requestAnimationFrame(set));const t0=performance.now();const rvEl=$('#rv');const tick=t=>{const k=Math.min(1,(t-t0)/700);if(!rvEl.isConnected)return;rvEl.textContent=(val*(1-Math.pow(1-k,3))).toFixed(1);if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
  }
  if(v==='inicio'&&$('#counters')){$$('#counters b').forEach(b=>{const n=+b.dataset.n;if(reduced){b.textContent=n;return}const t0=performance.now();const tick=t=>{if(!b.isConnected)return;const k=Math.min(1,(t-t0)/800);b.textContent=Math.round(n*k);if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)})}
  if(v==='notas'){
   $$('tr.mat',vw).forEach(r=>{const go=()=>{const d=$('#d'+r.dataset.m),o=!d.classList.contains('open');$$('.detail.open',vw).forEach(x=>x.classList.remove('open'));$$('tr.mat',vw).forEach(x=>x.setAttribute('aria-expanded','false'));if(o){d.classList.add('open');r.setAttribute('aria-expanded','true')}};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
   const dl=$('#dl');if(dl)dl.onclick=async()=>{dl.disabled=true;dl.textContent='Preparando…';await wait(900);dl.textContent='Listo';toast('Boletín listo');await wait(300);window.print();await wait(1200);dl.disabled=false;dl.textContent='Descargar boletín'};
   if(R==='docente')mountGrid(vw);
  }
  if(v==='tareas'){
   const wireT=()=>{$$('[data-done]',vw).forEach(b=>b.onclick=()=>{doneTasks.add(+b.dataset.done);store.set('bhs_done',[...doneTasks]);audit('Marcó una tarea como entregada');refreshT();badges()});
    $$('details.grp',vw).forEach(d=>d.addEventListener('toggle',()=>{const f=store.get('bhs_fold')||{};f[d.dataset.m]=d.open;store.set('bhs_fold',f)}))};
   const refreshT=()=>{$('#tlist').innerHTML=tasksBody();wireT()};
   $$('[data-tv]',vw).forEach(b=>b.onclick=()=>{tview=b.dataset.tv;$$('[data-tv]',vw).forEach(x=>x.setAttribute('aria-pressed',x===b));refreshT()});
   const fs=$('#tfs');fs.value=tf.st;fs.onchange=()=>{tf.st=fs.value;refreshT()};$('#tq').oninput=e=>{tf.q=e.target.value;refreshT()};wireT();
  }
  if(v==='asistencia'){
   $$('.day[data-d]',vw).forEach(b=>b.onclick=()=>{$$('.day[aria-pressed=true]',vw).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');$('#di').textContent=`${b.dataset.d} de ${new Date().toLocaleDateString('es-CO',{month:'long'})}: ${b.dataset.l}.`});
   const tl=$('#tl');if('IntersectionObserver' in window&&!reduced){const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){tl.classList.add('in');io.disconnect()}},{threshold:.2});io.observe(tl)}else tl.classList.add('in');
  }
  if(v==='comunicados'){
   const wireN=()=>{
    $$('.news>button',vw).forEach(b=>b.onclick=()=>{const n=b.parentElement,o=!n.classList.contains('open');n.classList.toggle('open',o);b.setAttribute('aria-expanded',o);if(o){n.classList.add('read');const st=readSet();st.add(n.dataset.id);store.set('bhs_read',[...st]);badges()}});
    $$('[data-ack]',vw).forEach(b=>b.onclick=()=>{const a=ackSet();a.add(b.dataset.ack);store.set('bhs_ack',[...a]);audit('Confirmó "Enterado" en un comunicado');b.outerHTML='<span class="tagp t-ok">Enterado</span>';toast('Enterado')});
    $$('[data-rem]',vw).forEach(b=>b.onclick=()=>toast('Recordatorio enviado'))};
   const refreshN=()=>{$('#nlist').innerHTML=newsBody();wireN()};
   $$('[data-cc]',vw).forEach(b=>b.onclick=()=>{cf.c=b.dataset.cc;$$('[data-cc]',vw).forEach(x=>x.setAttribute('aria-pressed',x===b));refreshN()});
   const cu=$('[data-cu]',vw);cu.onclick=()=>{cf.unread=!cf.unread;cu.setAttribute('aria-pressed',cf.unread);refreshN()};
   $('#cq').oninput=e=>{cf.q=e.target.value;refreshN()};wireN();
   const nf=$('#nf');if(nf)nf.onsubmit=e=>{e.preventDefault();if(R!=='admin')return;const nt=clean($('#nt').value,120).trim(),nx=clean($('#nx').value,2000).trim(),nc=$('#nc').value;
   if(nt.length<4||nx.length<10||!Object.prototype.hasOwnProperty.call(CATS,nc)){toast('Escribe un título (4+ letras) y un mensaje (10+ letras).');return}
   const a=(store.get('bhs_news')||[]).slice(0,199);a.unshift({id:'x'+SEC.randomId(8),c:nc,t:nt,d:'hoy',x:nx,req:$('#nr').checked});store.set('bhs_news',a);audit('Publicó el comunicado "'+a[0].t+'"');toast('Comunicado publicado');draw()};
  }
  if(v==='cuenta'){
   wirePw(vw);
   $('#cf').onsubmit=e=>{e.preventDefault();const em=$('#ce').value.trim(),wv=$('#cw').value.trim(),t=$('#ct');t.textContent='';
    if(!okMail(em)){t.textContent='Escribe un correo válido, por ejemplo nombre@correo.com.';return}
    let wa='';if(wv){wa=parseWa(wv);if(!wa){t.textContent='El WhatsApp debe tener 10 dígitos y empezar por 3.';return}if(!$('#cc').checked){t.textContent='Para guardar el número, marca la autorización.';return}}
    const o=contactOf(dni);saveContact(dni,{email:em,wa,consent:!!wa,verified:o.verified&&o.email===em});audit('Actualizó sus datos de recuperación');toast('Cambios guardados');draw()};
   const vf=$('#vf');if(vf)vf.onclick=()=>{$('#vbox').innerHTML='<div class="field"><label for="vc">Código de 6 dígitos</label><input id="vc" inputmode="numeric" maxlength="6"></div><p style="margin:6px 0 0;color:var(--suave);font-size:.9rem">Demostración: el código es 123456.</p><button class="btn line" id="vg" style="margin-top:10px">Verificar</button><div class="tipbad" id="vt" role="alert"></div>';let vtries=0;$('#vg').onclick=()=>{if(vtries>=5){$('#vt').textContent='Demasiados intentos. Pide un código nuevo más tarde.';$('#vg').disabled=true;return}if(!SEC.valid.code6($('#vc').value)||$('#vc').value.trim()!=='123456'){vtries++;$('#vt').textContent='El código no coincide. Revisa tu correo e inténtalo de nuevo.';return}const c=contactOf(dni);saveContact(dni,{...c,verified:true});audit('Verificó su correo');toast('Correo verificado');draw()}};
   $('#so').onclick=()=>{localStorage.removeItem('bhs_remember');try{localStorage.setItem('bhs_logout',Date.now())}catch(_){}audit('Cerró sesión en todos los dispositivos');toast('Sesión cerrada en los demás dispositivos');draw()};
   $('#pf').onsubmit=async e=>{e.preventDefault();const o=$('#p0').value,a=$('#p1').value,b=$('#p2').value,t=$('#pt');t.textContent='';
    const tw=SEC.throttle.wait();if(tw){t.textContent=`Demasiados intentos. Espera ${tw} segundos.`;return}
    const cur=await SEC.verifyPassword(dni,o);if(cur!==true&&!(cur===null&&norm(o)===norm(u.first))){SEC.throttle.fail();t.textContent='La clave actual no es correcta.';return}
    const pe=SEC.checkPassword(a,{doc:dni,first:u.first});if(pe){t.textContent=pe;return}
    if(a===o){t.textContent='La clave nueva debe ser distinta de la actual.';return}
    if(a!==b){t.textContent='Las dos claves deben ser iguales.';return}
    const lk2=await SEC.pwned(a);if(lk2){t.textContent=`Esta clave apareció ${lk2.toLocaleString('es-CO')} veces en filtraciones públicas de datos. Elige otra.`;return}
    try{await SEC.setPassword(dni,a)}catch(err){t.textContent=err.message;return}
    SEC.throttle.ok();audit('Cambió su clave');toast('Clave cambiada');$('#p0').value='';$('#p1').value='';$('#p2').value=''};
  }
  if(v==='usuarios'){
   const f=()=>{const q=$('#q').value.trim().toLowerCase(),r=$('#rf').value;$$('tr.u',vw).forEach(t=>t.classList.toggle('hide',!(t.dataset.s.includes(q)&&(!r||t.dataset.r===r))))};
   $('#q').oninput=f;$('#rf').onchange=f;
   const dg=$('#dg'),dg2=$('#dg2');let cur=null;
   $$('[data-reset]',vw).forEach(b=>b.onclick=()=>{cur=b.dataset.reset;$('#dgt').textContent=`La clave de ${USERS[cur].name} volverá a ser su primer nombre y la persona deberá cambiarla al ingresar.`;dg.showModal()});
   $('#dgc').onclick=()=>dg.close();
   $('#dgo').onclick=()=>{if(R!=='admin')return;const c=creds();delete c[cur];store.set('bhs_creds',c);audit('Restableció la clave de '+cur);dg.close();toast('Clave restablecida')};
   $$('[data-sw]',vw).forEach(b=>b.onclick=()=>{const k=b.dataset.sw;$(`[data-wa="${k}"]`,vw).textContent=contactOf(k).wa;b.remove();audit('Vio el WhatsApp completo de '+k)});
   $$('[data-edit]',vw).forEach(b=>b.onclick=()=>{cur=b.dataset.edit;const c=contactOf(cur);$('#ee').value=c.email;$('#ew').value=c.wa.replace('+57 ','');$('#et').textContent='';dg2.showModal()});
   $('#ec').onclick=()=>dg2.close();
   $('#ef').onsubmit=e=>{e.preventDefault();const em=$('#ee').value.trim(),wv=$('#ew').value.trim(),t=$('#et');
    if(!okMail(em)){t.textContent='Escribe un correo válido.';return}
    let wa='';if(wv){wa=parseWa(wv);if(!wa){t.textContent='El WhatsApp debe tener 10 dígitos y empezar por 3.';return}}
    const o=contactOf(cur);saveContact(cur,{email:em,wa,consent:o.consent,verified:o.verified&&o.email===em});audit('Editó el contacto de '+cur);dg2.close();toast('Contacto actualizado');draw()};
  }
 }
 function mountGrid(vw){
  const inputs=$$('.grid-n input',vw),sv=$('#sv'),tip=$('#tip');let timer;
  const saved=store.get('bhs_tg')||{};
  inputs.forEach(i=>{
   i.addEventListener('input',()=>{const raw=i.value.replace(',','.').trim();const n=parseFloat(raw);
    const bad=raw!==''&&(isNaN(n)||n<1||n>10);i.classList.toggle('bad',bad);tip.textContent=bad?'Escribe una nota entre 1.0 y 10.0.':'';
    if(bad)return;saved[i.dataset.r+'-'+i.dataset.c]=raw;sv.classList.remove('ok');sv.lastChild.textContent='Guardando…';clearTimeout(timer);timer=setTimeout(()=>{store.set('bhs_tg',saved);sv.classList.add('ok');sv.lastChild.textContent='Guardado'},700)});
   i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const nx=$(`.grid-n input[data-r="${+i.dataset.r+1}"][data-c="${i.dataset.c}"]`,vw);(nx||i).focus()}});
  });
 }

 /* ---- armazón ---- */
 const tabsFor=TABS[R];
 const tabBtn=t=>`<button class="tab" role="tab" data-t="${t}" aria-selected="${t===tab}" ${t===tab?'':'tabindex="-1"'}>${isStud?ico(t):''}<span>${L[t]}</span><span class="badge" data-b="${t}" hidden></span></button>`;
 function head(){
  const s=subj();
  return `<header class="top"><div class="top-in"><div class="mini"><img src="../assets/logo-beverlyhills.png" alt=""></div><div><b>Portal BHS</b><small>${ROL}</small></div><span class="sp"></span><span class="who">${u.name}</span><button class="out" id="acc">Mi cuenta</button><button class="out" id="out">Salir</button></div></header>
  <div class="wrap"><div class="hello"><div><h1>Hola, ${u.name.split(' ')[0]}</h1><p id="sub">${s?`${s.name}, ${s.grade}${s.sede?', sede '+s.sede:''}`:'Beverly Hills School'}</p></div></div>
  ${u.kids?`<div class="kids" role="group" aria-label="Elegir estudiante">${u.kids.map(k=>`<button class="kid" data-k="${k}" aria-pressed="${k===kid}" style="--c:${KIDS[k].c};--ct:${KIDS[k].t}"><span class="av">${KIDS[k].name[0]}</span><span><b>${KIDS[k].name}</b><small>${KIDS[k].grade}</small></span></button>`).join('')}</div>`:''}
  ${isStud?`<div class="shell"><nav class="side" role="tablist" aria-label="Secciones"><span class="pill"></span>${tabsFor.map(tabBtn).join('')}</nav><div><div class="ptr" id="ptr"><img src="../assets/logo-beverlyhills.png" alt=""></div><section id="view" class="view" tabindex="-1"></section></div></div><nav class="bar" role="tablist" aria-label="Secciones"><span class="ind"></span>${tabsFor.map(tabBtn).join('')}</nav>`
  :`<nav class="tabs" role="tablist" aria-label="Secciones"><span class="ind"></span>${tabsFor.map(tabBtn).join('')}</nav><section id="view" class="view" tabindex="-1"></section>`}
  </div>`;
 }
 function place(){
  const sel=t=>$$(`[data-t="${t}"]`,root);
  $$('[role=tab]',root).forEach(b=>{const on=b.dataset.t===tab;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  const act=$$(`.tabs [data-t="${tab}"],.bar [data-t="${tab}"]`,root);
  if(!act.length)$$('.ind',root).forEach(i=>i.style.setProperty('--w','0px'));act.forEach(b=>{const w=b.parentElement,i=$('.ind',w);if(i&&getComputedStyle(w).display!=='none'){i.style.setProperty('--x',b.offsetLeft+'px');i.style.setProperty('--w',b.offsetWidth+'px')}});
  const sb=$('.bar',root);if(sb&&getComputedStyle(sb).display!=='none'){const a=$('[aria-selected=true]',sb);if(a)sb.scrollTo({left:a.offsetLeft-sb.clientWidth/2+a.offsetWidth/2,behavior:reduced?'auto':'smooth'})}
  const sd=$('.side',root);if(sd&&getComputedStyle(sd).display!=='none'){const b=$(`.side [data-t="${tab}"]`,root);if(b)$('.pill',sd).style.setProperty('--y',b.offsetTop+'px')}
  document.documentElement.style.setProperty('--kid',kid?KIDS[kid].c:(isStud?'#C8281E':'#2A2778'));
  document.documentElement.style.setProperty('--kid-t',kid?KIDS[kid].t:(isStud?'#fdf0ee':'#ececfa'));
 }
 function skeleton(){return `<div style="display:grid;gap:14px"><div class="sk" style="height:150px;border-radius:28px"></div><div class="sk" style="height:22px;width:60%"></div><div class="sk" style="height:22px;width:80%"></div><div class="sk" style="height:22px;width:50%"></div></div>`}
 function badges(){const un=news().filter(n=>!readSet().has(n.id)).length,pe=TASKS.filter(t=>stRank(t)==='pend').length;$$('[data-b]',root).forEach(b=>{const n=b.dataset.b==='comunicados'?un:(b.dataset.b==='tareas'&&(R==='acudiente'||R==='estudiante'))?pe:0;b.textContent=n;b.hidden=!n;b.setAttribute('aria-label',n+' sin revisar')})}
 function draw(){
  const vw=$('#view');vw.style.setProperty('--dir',dir);vw.classList.remove('view');void vw.offsetWidth;vw.classList.add('view');
  if(ctx.beforeDraw)ctx.beforeDraw();vw.innerHTML=V[tab]();place();mount(tab);badges();if(ctx.afterDraw)ctx.afterDraw();
  const sbt=$('#sub');if(sbt&&subj()){const s=subj();sbt.textContent=`${s.name}, ${s.grade}${s.sede?', sede '+s.sede:''}`}
 }
 function go(t){if(t===tab)return;dir=tabsFor.indexOf(t)>tabsFor.indexOf(tab)?1:-1;tab=t;draw()}
 root.innerHTML=head();
 root.className=isStud?'stud':'';
 READY.forEach(f=>{try{f()}catch(e){console.error('Módulo del portal',e)}});
 $('#out').onclick=()=>{audit('Cerró sesión');SEC.logoutEverywhere();location.replace('index.html')};
 $('#acc').onclick=()=>{if(tab!=='cuenta'){dir=1;tab='cuenta';draw()}};
 if(!store.get('bhs_remember')){let it,ct;const dgi=document.createElement('dialog');dgi.innerHTML='<h2>¿Sigues ahí?</h2><p>Por seguridad, cerraremos tu sesión en <b id="cd">60</b> segundos.</p><div class="acts"><button class="btn line" id="ci">Cerrar sesión</button><button class="btn" id="ck">Seguir en el portal</button></div>';root.append(dgi);
  const outI=()=>{audit('Sesión cerrada por inactividad');SEC.endSession(false);location.replace('index.html?sesion=expirada')};
  const arm=()=>{clearTimeout(it);it=setTimeout(()=>{let n=60;$('#cd',dgi).textContent=n;dgi.showModal();ct=setInterval(()=>{n--;$('#cd',dgi).textContent=n;if(n<=0){clearInterval(ct);outI()}},1000)},29*60*1000)};
  ['click','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>{if(!dgi.open)arm()},{passive:true}));
  $('#ck',dgi).onclick=()=>{clearInterval(ct);dgi.close();arm()};$('#ci',dgi).onclick=outI;arm()}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)go(b.dataset.t);const k=e.target.closest('[data-k]');
  if(k&&k.dataset.k!==kid){dir=u.kids.indexOf(k.dataset.k)>u.kids.indexOf(kid)?1:-1;kid=k.dataset.k;$$('.kid',root).forEach(x=>x.setAttribute('aria-pressed',x===k));draw()}});
 root.addEventListener('keydown',e=>{const b=e.target.closest('[role=tab]');if(!b||!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key))return;const i=tabsFor.indexOf(b.dataset.t),n=(i+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1)+tabsFor.length)%tabsFor.length;go(tabsFor[n]);$$(`[data-t="${tabsFor[n]}"]`,root).find(x=>x.offsetParent)?.focus()});
 addEventListener('resize',place);
 /* gestos (celular, estudiantes) */
 if(isStud){let sx=0,sy=0,pull=false;const vw=$('#view');
  vw.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;pull=scrollY<=0},{passive:true});
  vw.addEventListener('touchend',async e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
   if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){const i=tabsFor.indexOf(tab),n=i+(dx<0?1:-1);if(tabsFor[n])go(tabsFor[n])}
   else if(pull&&dy>90){const p=$('#ptr');p.classList.add('on','spin');await wait(900);p.classList.remove('spin');p.classList.remove('on');toast('Actualizado')}},{passive:true})}
 /* primera carga con esqueleto, una sola vez por sesión */
 const vw0=$('#view');
 if(!reduced&&!sessionStorage.getItem('bhs_skel')){sessionStorage.setItem('bhs_skel','1');vw0.innerHTML=skeleton();place();setTimeout(draw,320)}else draw();
 requestAnimationFrame(place);
}
return{initLogin,initApp,use};
})();
