/* Portal BHS · Fase 6 · O: horarios. Arrastrar y soltar, deshacer/rehacer, comparar borrador, panel de carga y huecos. */
BHS.use(function(c){
const {$,$$,store,toast,audit,V,R,u,esc}=c;
if(R!=='admin'||!V.horarios)return;
const DB=c.db,G=DB.grupo,DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes'];
const raw=()=>JSON.stringify(store.get('bhs_sched_draft')||{});
let U=[],Rd=[];                       /* pilas de deshacer y rehacer (solo esta sesión) */
const snap=()=>{const s=raw();if(U[U.length-1]!==s){U.push(s);if(U.length>30)U.shift();Rd=[]}};
const set=s=>store.set('bhs_sched_draft',JSON.parse(s));
const sd=DB.setDraft;DB.setDraft=function(gid,grid){snap();return sd.call(DB,gid,grid)};
const dd=DB.dropDraft;DB.dropDraft=function(gid){snap();return dd.call(DB,gid)};
const undo=()=>{if(!U.length)return;Rd.push(raw());set(U.pop());toast('Deshice el último cambio')};
const redo=()=>{if(!Rd.length)return;U.push(raw());set(Rd.pop());toast('Rehice el cambio')};

/* ===== panel de carga y huecos ===== */
const sedeOf=()=>{const s=$('#xhs');return s?s.value:DB.SEDES[0]};
const loadPanel=sede=>{
 const gs=DB.GRUPOS.filter(g=>g.sede===sede),W=gs.map(g=>[g,DB.work(g.id)]);
 const pr=DB.profesDeSede(sede).map(p=>{const m=DIAS.map(()=>Array(5).fill(false));let h=0;W.forEach(([g,w])=>w.forEach((r,d)=>r.forEach((x,s)=>{if(x&&x.p===p){m[d][s]=true;h++}})));
  let gaps=0;m.forEach(r=>{const a=r.indexOf(true),b=r.lastIndexOf(true);if(a>=0)for(let i=a;i<=b;i++)if(!r[i])gaps++});return {p,h,gaps,max:DB.maxH(p)}}).sort((a,b)=>b.h/b.max-a.h/a.max);
 const rooms=DB.salones(sede),slots=[0,1,2,3,4].map(s=>rooms.filter(r=>!W.some(([g,w])=>w.some(row=>row[s]&&row[s].r===r.id))).length);
 const over=pr.filter(x=>x.h>x.max).length,gp=pr.filter(x=>x.gaps>=3).length;
 return `<details class="plain x-ld" style="margin-top:20px"><summary><b>Carga y huecos</b> <span class="x-chp ${over?'r':''}">${over} con carga alta</span> <span class="x-chp ${gp?'r':''}">${gp} con muchos huecos</span></summary>
 <p class="x-p">Cada barra muestra las horas semanales frente al máximo del profesor. Un hueco es una hora libre entre dos clases del mismo día.</p>
 <ul class="rows x-lo">${pr.map(x=>`<li><div>${esc(DB.pname(x.p))}<small>${x.h} de ${x.max} h · ${x.gaps} hueco${x.gaps===1?'':'s'}</small><span class="x-bar" role="img" aria-label="${x.h} de ${x.max} horas"><i style="width:${Math.min(100,Math.round(x.h/x.max*100))}%" class="${x.h>x.max?'hi':x.h/x.max>.85?'mid':''}"></i></span></div></li>`).join('')}</ul>
 <h3 style="margin-top:16px">Salones libres por bloque</h3><p class="x-small">${slots.map((n,i)=>`Bloque ${i+1}: <b>${n}</b>`).join(' · ')} (de ${rooms.length} salones)</p></details>`};

/* ===== comparar borrador con lo publicado ===== */
const compare=sede=>{const out=[],pub=DB.pub(),dr=DB.draft(),bl=DB.bloques();
 Object.keys(dr).filter(id=>G(id)&&G(id).sede===sede).forEach(id=>{const a=pub[id]||[],b=dr[id];b.forEach((row,d)=>row.forEach((x,s)=>{const o=(a[d]||[])[s],f=y=>y?`${y.s} · ${DB.pshort(y.p)} · ${DB.salShort(y.r)}`:'libre';if(f(o)!==f(x))out.push(`<li><div><b>${esc(G(id).n)}</b> · ${DIAS[d]} ${esc((bl[s]||[''])[0])}<small>Antes: ${esc(f(o))}</small><small>Ahora: ${esc(f(x))}</small></div></li>`)}))});
 return out.length?`<h2>Borrador frente a lo publicado</h2><p class="x-p">${out.length} franja${out.length>1?'s':''} distinta${out.length>1?'s':''}.</p><ul class="rows">${out.join('')}</ul><div class="acts"><button class="btn line" id="xcmx">Cerrar</button></div>`:`<h2>Sin diferencias</h2><p class="x-p">El borrador es igual a lo publicado.</p><div class="acts"><button class="btn line" id="xcmx">Cerrar</button></div>`};

const base=V.horarios;
V.horarios=()=>base()+`<div class="plain x-tools" style="margin-top:20px"><div class="x-pb"><button class="btn line" id="xund" ${U.length?'':'disabled'}>Deshacer</button><button class="btn line" id="xrdo" ${Rd.length?'':'disabled'}>Rehacer</button><button class="btn line" id="xcmp">Comparar con lo publicado</button></div><p class="x-small">En la vista por grupo puedes arrastrar una clase sobre otra para intercambiarlas. En el celular, mantén pulsada la clase un instante antes de moverla.</p></div>`+'<div id="xlp"></div>';

c.on('horarios',vw=>{
 const hs=$('#xhs',vw).value;
 try{$('#xlp',vw).innerHTML=loadPanel(hs)}catch(e){console.error('carga',e)}
 $('#xund',vw).onclick=()=>{undo();c.draw()};$('#xrdo',vw).onclick=()=>{redo();c.draw()};
 $('#xcmp',vw).onclick=()=>{const d=c.sheet(compare(hs));$('#xcmx',d).onclick=()=>d.close()};
 /* arrastrar y soltar con eventos de puntero */
 const cells=$$('button.x-wc[data-ce]',vw);if(!cells.length)return;
 const gid=()=>$('#xht',vw).value;let drag=null,ghost=null,timer=null,moved=false;
 const key=b=>b.dataset.ce.split(',').map(Number);
 const at=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.closest?e.closest('button.x-wc[data-ce]'):null};
 const conflict=(a,b)=>{const w=DB.work(gid()),[d1,s1]=key(a),[d2,s2]=key(b),x=w[d1][s1],y=w[d2][s2],m=[];
  const busy=(p,d,s)=>p&&DB.GRUPOS.find(o=>o.sede===hs&&o.id!==gid()&&((DB.work(o.id)[d]||[])[s]||{}).p===p);
  const bs=(r,d,s)=>r&&DB.GRUPOS.find(o=>o.sede===hs&&o.id!==gid()&&((DB.work(o.id)[d]||[])[s]||{}).r===r);
  if(x&&busy(x.p,d2,s2))m.push(`${DB.pname(x.p)} ya da clase en ${busy(x.p,d2,s2).n} a esa hora`);
  if(y&&busy(y.p,d1,s1))m.push(`${DB.pname(y.p)} ya da clase en ${busy(y.p,d1,s1).n} a esa hora`);
  if(x&&bs(x.r,d2,s2))m.push('el salón está ocupado a esa hora');if(y&&bs(y.r,d1,s1))m.push('el salón de la otra clase está ocupado');return m};
 const clear=()=>{cells.forEach(b=>b.classList.remove('x-ok','x-no','x-src'));if(ghost){ghost.remove();ghost=null}};
 const end=(ev)=>{clearTimeout(timer);window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
  document.body.classList.remove('x-dragging');
  if(drag&&moved){const t=at(ev.clientX,ev.clientY);
   if(t&&t!==drag){const bad=conflict(drag,t),[d1,s1]=key(drag),[d2,s2]=key(t),g2=JSON.parse(JSON.stringify(DB.work(gid())));const tmp=g2[d1][s1];g2[d1][s1]=g2[d2][s2];g2[d2][s2]=tmp;DB.setDraft(gid(),g2);
    audit(`Intercambió dos clases de ${G(gid()).n} (${DIAS[d1]} y ${DIAS[d2]})`);toast(bad.length?'Intercambié las clases, pero revisa: '+bad[0]+'.':'Clases intercambiadas. Quedó en borrador.');clear();drag=null;c.draw();return}}
  clear();drag=null};
 const mv=e=>{if(!drag)return;if(!moved&&Math.hypot(e.clientX-sx,e.clientY-sy)>6){moved=true;document.body.classList.add('x-dragging')}
  if(!moved)return;e.preventDefault();if(ghost){ghost.style.transform=`translate(${e.clientX-ghost.offsetWidth/2}px,${e.clientY-ghost.offsetHeight-8}px)`}
  cells.forEach(b=>b.classList.remove('x-ok','x-no'));const t=at(e.clientX,e.clientY);if(t&&t!==drag)t.classList.add(conflict(drag,t).length?'x-no':'x-ok')};
 const up=e=>end(e);let sx=0,sy=0;
 cells.forEach(b=>{b.addEventListener('pointerdown',e=>{if(e.button>0)return;sx=e.clientX;sy=e.clientY;moved=false;
  const start=()=>{drag=b;b.classList.add('x-src');ghost=document.createElement('div');ghost.className='x-ghost';ghost.textContent=((b.querySelector('b')||b).textContent.trim()).slice(0,28)||'Clase';document.body.appendChild(ghost);ghost.style.transform=`translate(${sx-ghost.offsetWidth/2}px,${sy-ghost.offsetHeight-8}px)`;if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}
   window.addEventListener('pointermove',mv,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)};
  if(e.pointerType==='mouse'){e.preventDefault();start()}else timer=setTimeout(()=>{start();moved=true;document.body.classList.add('x-dragging')},350)});
  b.addEventListener('pointerup',()=>clearTimeout(timer));
  b.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();e.preventDefault();moved=false}},true);
  b.addEventListener('contextmenu',e=>{if(drag)e.preventDefault()})});
 document.addEventListener('keydown',function k(e){if(!$('#xund')){document.removeEventListener('keydown',k);return}if((e.ctrlKey||e.metaKey)&&!/INPUT|SELECT|TEXTAREA/.test((document.activeElement||{}).tagName)){if(e.key==='z'){e.preventDefault();undo();c.draw()}if(e.key==='y'){e.preventDefault();redo();c.draw()}}});
});
});
