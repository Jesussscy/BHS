/* Portal BHS · Fase 6 · P: avisos en el dispositivo, modo sin conexión e idioma ES/EN. */
BHS.use(function(c){
const {$,$$,store,toast,V,R,u,dni,TASKS,root}=c;
const LANG=()=>'es';

/* ===== modo sin conexión ===== */
c.ready(()=>{
 const b=document.createElement('div');b.className='x-off';b.setAttribute('role','status');b.hidden=true;
 const upd=()=>{b.hidden=navigator.onLine;b.textContent=LANG()==='en'?'You are offline. Your saved data still works; changes stay on this device.':'Sin conexión. Tus datos guardados siguen disponibles y los cambios quedan en este dispositivo.'};
 document.body.appendChild(b);window.addEventListener('online',()=>{upd();toast(LANG()==='en'?'Back online':'Volviste a tener conexión')});window.addEventListener('offline',upd);upd();
});

/* ===== avisos en el dispositivo ===== */
const items=()=>{const o=[],t0=new Date();t0.setHours(0,0,0,0);
 if(R==='estudiante'||R==='acudiente')TASKS.filter(t=>c.stRank(t)==='pend').forEach(t=>{const d=Math.round((new Date(t.due).setHours(0,0,0,0)-t0)/864e5);if(d===0)o.push('Hoy vence: '+t.t+' ('+t.s+')');else if(d===1)o.push('Mañana vence: '+t.t+' ('+t.s+')')});
 const un=c.news?c.news().length:0;if(un&&R!=='admin')o.push('Tienes comunicados del colegio para revisar.');
 return o};
/* Los avisos del dispositivo (permiso, guía de instalación y novedades) los gestiona portal-notify.js. */

});
