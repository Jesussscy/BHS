// Movimiento del diseño clásico, adaptado a las vistas que llegan de la API.
const root=document.documentElement;
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>preference.matches||root.classList.contains('motion-paused');
const running=new Set(),seen=new WeakSet();
function animate(node,frames,options={}){
 if(calm()||!node.animate)return;
 const animation=node.animate(frames,{duration:460,easing:'cubic-bezier(.22,1,.36,1)',...options});
 running.add(animation);
 animation.finished.catch(()=>{}).finally(()=>running.delete(animation));
}
function stop(){if(calm())for(const animation of running)animation.cancel();}
preference.addEventListener('change',stop);
new MutationObserver(stop).observe(root,{attributes:true,attributeFilter:['class']});
function reveal(){
 const view=document.querySelector('#view');
 if(!view)return;
 const nodes=view.querySelectorAll(':scope > *, .dashboard-panel, .grade-meter-fill, .attendance-summary-fill');
 let index=0;
 for(const node of nodes){
  if(seen.has(node)||node.hidden)continue;
  seen.add(node);
  if(node.matches('.grade-meter-fill,.attendance-summary-fill')){
   animate(node,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:700});
  }else{
   animate(node,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{delay:Math.min(index++,5)*55,fill:'backwards'});
  }
 }
}
const view=document.querySelector('#view');
if(view){let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;reveal();});}).observe(view,{childList:true,subtree:true});reveal();}
document.querySelectorAll('#login label,.login-submit').forEach((node,index)=>animate(node,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{delay:180+index*65,fill:'backwards'}));
document.addEventListener('pointerdown',event=>{
 if(calm()||event.button!==0||!(event.target instanceof Element))return;
 const button=event.target.closest('button');
 if(!button||button.disabled)return;
 const bounds=button.getBoundingClientRect(),dot=document.createElement('span');
 dot.className='bhs-ripple';dot.setAttribute('aria-hidden','true');
 const size=Math.hypot(bounds.width,bounds.height)*2;
 Object.assign(dot.style,{width:size+'px',height:size+'px',left:(event.clientX-bounds.left)+'px',top:(event.clientY-bounds.top)+'px'});
 button.append(dot);
 animate(dot,[{opacity:.22,transform:'translate(-50%,-50%) scale(0)'},{opacity:0,transform:'translate(-50%,-50%) scale(1)'}],{duration:550});
 setTimeout(()=>dot.remove(),600);
},{passive:true});
