/* Portal BHS · Fase 6 · S: almacenamiento del asistente. Cuota segura, vencimientos, medidor y limpieza. */
BHS.use(function(c){
const {$,store,toast,R,dni,esc,V}=c;const bot=c.bot;
const DAY=864e5,LIM=5*1024*1024;
const KB=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(n<10240?1:0)+' KB':(n/1048576).toFixed(2)+' MB';
const keys=(pre)=>{const o=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(pre))o.push(k)}return o};
const size=k=>{try{return (k.length+(localStorage.getItem(k)||'').length)*2}catch(e){return 0}};
const usage=()=>{const all=keys('bhs_').map(k=>({k,n:size(k)})).sort((a,b)=>b.n-a.n);const tot=all.reduce((a,x)=>a+x.n,0),botn=all.filter(x=>x.k.startsWith('bhs_bot_')||['bhs_rem','bhs_apuntes','bhs_nick'].includes(x.k)).reduce((a,x)=>a+x.n,0);return {all,tot,bot:botn,pct:Math.min(100,Math.round(tot/LIM*100))}};
/* escritura segura: si la cuota se llena, libera lo menos valioso y reintenta */
const raw=store.set.bind(store);let warned=false;
const rm=k=>{try{localStorage.removeItem(k)}catch(e){}};
const trimHist=n=>{const o=store.get('bhs_bot_hist');if(!o)return;Object.keys(o).forEach(d=>{o[d]=(o[d]||[]).slice(-n)});try{raw('bhs_bot_hist',o)}catch(e){}};
const STEPS=[()=>rm('bhs_bot_miss'),()=>rm('bhs_bot_fb'),()=>rm('bhs_bot_freq'),()=>trimHist(20),()=>rm('bhs_bot_hist'),()=>{const o=store.get('bhs_bot_pins');if(o){Object.keys(o).forEach(d=>o[d]=(o[d]||[]).slice(0,10));try{raw('bhs_bot_pins',o)}catch(e){}}}];
store.set=(k,v)=>{try{raw(k,v);return true}catch(e){
 for(const st of STEPS){try{st()}catch(x){}try{raw(k,v);if(!warned){warned=true;toast('Liberé espacio del asistente para poder guardar')}return true}catch(x){}}
 if(!warned){warned=true;toast('No hay espacio en este navegador. Limpia datos desde Inicio, Almacenamiento.')}return false}};
/* vencimientos */
const plain=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,400);
function prune(){try{
 const ms=store.get('bhs_bot_miss');if(ms){const n=ms.filter(m=>Date.now()-m.t<30*DAY).slice(-60);if(n.length!==ms.length)store.set('bhs_bot_miss',n)}
 const fb=store.get('bhs_bot_fb');if(fb&&fb.length>100)store.set('bhs_bot_fb',fb.slice(-100));
 const h=store.get('bhs_bot_hist');if(h){let ch=false;Object.keys(h).forEach(d=>{if((h[d]||[]).length>60){h[d]=h[d].slice(-60);ch=true}});if(ch)store.set('bhs_bot_hist',h)}
 const p=store.get('bhs_bot_pins');if(p){let ch=false;Object.keys(p).forEach(d=>{p[d]=(p[d]||[]).map(x=>{if(/</.test(x.h||'')){ch=true;return {t:x.t,h:plain(x.h)}}return x}).slice(0,30);});if(ch)store.set('bhs_bot_pins',p)}
 const r=store.get('bhs_rem');if(r){let ch=false;Object.keys(r).forEach(d=>{const n=(r[d]||[]).filter(x=>x.t>Date.now()-DAY);if(n.length!==(r[d]||[]).length){r[d]=n;ch=true}});if(ch)store.set('bhs_rem',r)}
 const fr=store.get('bhs_bot_freq');if(fr){Object.keys(fr).forEach(d=>{const e=Object.entries(fr[d]||{});if(e.length>40){fr[d]=Object.fromEntries(e.sort((a,b)=>b[1]-a[1]).slice(0,30))}});store.set('bhs_bot_freq',fr)}
}catch(e){console.error('prune asistente',e)}}
function clean(all){const h=store.get('bhs_bot_hist')||{};delete h[dni];store.set('bhs_bot_hist',h);rm('bhs_bot_miss');rm('bhs_bot_fb');rm('bhs_bot_freq');if(all)rm('bhs_tnew')}
c.ready(()=>{prune()});
bot&&(bot.storage={usage,prune,clean,KB});
/* tarjeta en Inicio */
const NAMES={bhs_bot_hist:'Historial del chat',bhs_bot_miss:'Preguntas sin respuesta',bhs_bot_fb:'Opiniones',bhs_bot_pins:'Guardados',bhs_bot_freq:'Frases frecuentes',bhs_rem:'Recordatorios',bhs_apuntes:'Apuntes'};
const card=()=>{const u=usage(),o=u.all.filter(x=>NAMES[x.k]);const rows=R==='admin'?u.all.slice(0,6):o;
 return `<div class="plain x-stc"><h3>Almacenamiento del asistente</h3><p class="x-p">El asistente guarda <b>${KB(u.bot)}</b> en este navegador. El portal completo usa <b>${KB(u.tot)}</b> de unos 5 MB (${u.pct}%).</p><div class="x-bar" role="img" aria-label="Uso ${u.pct}%"><i style="width:${Math.max(2,u.pct)}%"></i></div>${rows.length?`<ul class="x-stl">${rows.map(x=>`<li><span>${esc(NAMES[x.k]||x.k)}</span><b>${KB(x.n)}</b></li>`).join('')}</ul>`:''}<button class="btn" id="xstc">Limpiar historial y errores</button><p class="x-small">Se borran solos: errores a los 30 días, historial pasados 60 mensajes y guardados pasados 30. Tus recordatorios y apuntes no se tocan.</p></div>`};
const V0=V.inicio;V.inicio=()=>V0()+card();
c.on('inicio',vw=>{const b=$('#xstc',vw);if(!b)return;let arm=false;b.onclick=()=>{if(!arm){arm=true;b.textContent='Toca otra vez para confirmar';setTimeout(()=>{if(arm){arm=false;b.textContent='Limpiar historial y errores'}},4000);return}clean();toast('Historial y errores borrados');c.draw()}});
/* intents */
if(bot&&bot.I){const out=bot.out,I=(n,r,f)=>{bot.I(n,r,f);const x=bot.INT.pop();bot.INT.unshift(x)};
 I('espacio',/(cuanto|que) (espacio|almacenamiento|memoria) (usa|uso|ocupa|tiene|gasta)|almacenamiento|espacio del asistente/,()=>{const u=usage();return out(`El asistente guarda <b>${KB(u.bot)}</b> y el portal completo <b>${KB(u.tot)}</b> (${u.pct}% de unos 5 MB).`,['Limpia el historial y los errores'])});
 I('limpiaalm',/limpia (el )?(historial|almacenamiento|espacio)( y (los )?errores)?|libera espacio|borra (los )?errores/,()=>({h:'Listo: borré el historial y los registros de errores.',after:()=>clean()}));
 bot.suggest.push('¿Cuánto espacio usa el asistente?');}
});
