/* Portal BHS · Navbar v2: encabezado compacto con progreso de lectura, ondas al tocar, desvanecido en pestañas largas y dock que se oculta al bajar. */
BHS.use(function(c){
const {$,$$,root,reduced}=c;
c.ready(function(){
const top=$('.top',root);if(!top)return;
let tick=false,lastY=window.scrollY,bar=null;
function metrics(){const h=top.offsetHeight;document.documentElement.style.setProperty('--topH',h+'px')}
function fades(){const t=$('.tabs',root);if(!t||getComputedStyle(t).display==='none')return;const max=t.scrollWidth-t.clientWidth;t.style.setProperty('--fl',max>4&&t.scrollLeft>4?'22px':'0px');t.style.setProperty('--fr',max>4&&t.scrollLeft<max-4?'22px':'0px')}
function revealActive(){const t=$('.tabs',root);const a=t&&$('[aria-selected=true]',t);if(a&&t.scrollWidth>t.clientWidth)t.scrollTo({left:a.offsetLeft-t.clientWidth/2+a.offsetWidth/2,behavior:reduced?'auto':'smooth'})}
function onScroll(){
 if(tick)return;tick=true;
 requestAnimationFrame(()=>{
  const y=window.scrollY,max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  top.classList.toggle('scrolled',y>12);
  top.style.setProperty('--sp',Math.min(1,y/max).toFixed(3));
  if(bar&&getComputedStyle(bar).display!=='none'){const d=y-lastY;if(y>140&&d>8)bar.classList.add('hide');else if(d<-6||y<=140)bar.classList.remove('hide')}
  lastY=y;tick=false;metrics();
 });
}
bar=$('.bar',root);if(window.ResizeObserver)new ResizeObserver(metrics).observe(top);
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{metrics();fades()});
$$('.tabs',root).forEach(t=>t.addEventListener('scroll',fades,{passive:true}));
/* onda al tocar */
root.addEventListener('pointerdown',e=>{
 if(reduced)return;const tab=e.target.closest&&e.target.closest('.tab');if(!tab)return;
 const r=tab.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,rp=document.createElement('span');
 rp.className='rip';rp.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;
 tab.appendChild(rp);setTimeout(()=>rp.remove(),600);
 if(navigator.vibrate)try{navigator.vibrate(8)}catch(_){}
},{passive:true});
/* al cambiar de pestaña: centrar la activa y refrescar fundidos; al subir un contador, rebote de la insignia */
const mo=new MutationObserver(m=>{
 if(m.some(x=>x.attributeName==='aria-selected')){revealActive();setTimeout(fades,420);if(bar)bar.classList.remove('hide')}
 m.forEach(x=>{if(x.type==='childList'||x.type==='characterData'){const b=x.target.parentElement&&x.target.parentElement.closest&&x.target.parentElement.closest('.badge');if(b&&!reduced){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}}});
});
$$('[role=tab]',root).forEach(t=>mo.observe(t,{attributes:true,attributeFilter:['aria-selected']}));
$$('.badge',root).forEach(b=>mo.observe(b,{childList:true,characterData:true,subtree:true}));
metrics();fades();setTimeout(()=>{metrics();fades();revealActive()},300);onScroll();
});
});
