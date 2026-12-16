{
const field=document.getElementById('field'),world=document.getElementById('world');
const figs=[...world.children];
for(let i=figs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[figs[i],figs[j]]=[figs[j],figs[i]]}
figs.forEach((el,i)=>{el.querySelector('span').textContent=String(i+1).padStart(2,'0');world.appendChild(el)});
const N=figs.length,T=260,G=14,cols=Math.ceil(Math.sqrt(N*1.5));
world.style.gridTemplateColumns=`repeat(${cols},${T}px)`;world.style.padding='120px';
// --- zoom & pan (cu inerție ușoară) ---
let s=1,x=0,y=0,ts=1,tx=0,ty=0,min=.1,max=3.5;
const zoomEl=document.getElementById('zoom');
function fit(){const w=world.offsetWidth,h=world.offsetHeight,W=innerWidth,H=innerHeight;
  min=Math.min(W/w,H/h)*.95;ts=min;tx=(W-w*ts)/2;ty=(H-h*ts)/2+10}
function clamp(){const w=world.offsetWidth*ts,h=world.offsetHeight*ts,W=innerWidth,H=innerHeight;
  tx=w<W?(W-w)/2:Math.min(W*.3,Math.max(W*.7-w,tx));ty=h<H?(H-h)/2:Math.min(H*.3,Math.max(H*.7-h,ty))}
function zoomAt(f,cx,cy){const n=Math.min(max,Math.max(min,ts*f));const k=n/ts;tx=cx-(cx-tx)*k;ty=cy-(cy-ty)*k;ts=n;clamp()}
function tick(){s+=(ts-s)*.18;x+=(tx-x)*.18;y+=(ty-y)*.18;
  world.style.transform=`translate(${x}px,${y}px) scale(${s})`;zoomEl.textContent='×'+(s/min).toFixed(1);requestAnimationFrame(tick)}
addEventListener('load',()=>{fit();s=ts*1.25;x=tx-(world.offsetWidth*ts*.125);y=ty-(world.offsetHeight*ts*.125)});
fit();s=ts;x=tx;y=ty;tick();
addEventListener('resize',()=>{if(!document.body.classList.contains('view')){fit()}});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}}));
figs.forEach((f,i)=>{f.style.transitionDelay=(i%9)*45+'ms';io.observe(f)});
field.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),e.clientX,e.clientY)},{passive:false});
const pts=new Map();let moved=0,pinch=null,last=null;
field.addEventListener('pointerdown',e=>{field.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;
  if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}}else{last={x:e.clientX,y:e.clientY};field.classList.add('drag')}});
field.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2&&pinch){const[a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt(d/pinch.d,(a.x+b.x)/2,(a.y+b.y)/2);pinch.d=d;moved=99}
  else if(last){const dx=e.clientX-last.x,dy=e.clientY-last.y;moved+=Math.abs(dx)+Math.abs(dy);tx+=dx;ty+=dy;x+=dx;y+=dy;clamp();last={x:e.clientX,y:e.clientY}}});
const up=e=>{pts.delete(e.pointerId);field.classList.remove('drag');if(pts.size<2)pinch=null;
  if(pts.size===0){if(moved<6&&e.type==='pointerup'){const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('figure');if(el)open(figs.indexOf(el))}last=null}
  else{const p=[...pts.values()][0];last={x:p.x,y:p.y}}};
field.addEventListener('pointerup',up);field.addEventListener('pointercancel',up);
// --- vizualizare cu tranziții ---
const stage=document.getElementById('stage'),hud=document.getElementById('hud'),cap=document.getElementById('cap'),ticks=document.getElementById('ticks');
let a=stage.querySelector('.cur'),b=stage.querySelector('.nxt'),c=0,busy=false;
ticks.innerHTML='<i></i>'.repeat(N);const tk=[...ticks.children];
const src=i=>figs[i].dataset.full,lab=i=>figs[i].querySelectorAll('span')[1].textContent;
const pre=i=>{const im=new Image();im.src=src((i+N)%N)};
function label(){cap.textContent=String(c+1).padStart(2,'0')+' / '+N+' — '+lab(c);tk.forEach((t,i)=>t.classList.toggle('on',i===c))}
let opened=0;
function open(i){opened=Date.now();c=i;a.className='cur';a.src=src(i);a.classList.add('pop');setTimeout(()=>a.classList.remove('pop'),700);
  document.body.className='view';stage.hidden=hud.hidden=false;label();pre(i+1);pre(i-1)}
function close(){document.body.className='field';stage.hidden=hud.hidden=true;
  const f=figs[c],r={x:f.offsetLeft+f.offsetWidth/2,y:f.offsetTop+f.offsetHeight/2};const z=Math.max(ts,Math.min(max,min*2.2));
  ts=z;tx=innerWidth/2-r.x*z;ty=innerHeight/2-r.y*z;clamp()}
function go(d){if(busy)return;const n=(c+d+N)%N;busy=true;
  b.src=src(n);b.className='nxt '+(d>0?'from-r':'from-l');
  const run=()=>{requestAnimationFrame(()=>{a.className='cur out-'+(d>0?'l':'r');b.className='nxt in'});
    setTimeout(()=>{[a,b]=[b,a];a.className='cur';b.className='nxt';b.removeAttribute('src');c=n;label();pre(c+1);pre(c-1);busy=false},900)};
  b.decode?b.decode().then(run,run):run()}
let acc=0,lock=0;
stage.addEventListener('wheel',e=>{e.preventDefault();const now=Date.now();if(now<lock)return;acc+=e.deltaY+e.deltaX;
  if(Math.abs(acc)>60){go(acc>0?1:-1);acc=0;lock=now+1000}},{passive:false});
let sx=null;stage.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
stage.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(dx<0?1:-1);sx=null});
stage.addEventListener('click',e=>Date.now()-opened>450&&go(e.clientX<innerWidth/3?-1:1));
addEventListener('keydown',e=>{const v=document.body.classList.contains('view');
  if(v&&['ArrowRight','ArrowDown',' '].includes(e.key)){e.preventDefault();go(1)}
  else if(v&&['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();go(-1)}
  else if(v&&e.key==='Escape')close();
  else if(!v&&(e.key==='+'||e.key==='='))zoomAt(1.25,innerWidth/2,innerHeight/2);
  else if(!v&&e.key==='-')zoomAt(.8,innerWidth/2,innerHeight/2)});
document.getElementById('back').onclick=e=>{e.preventDefault();close()};
document.getElementById('toField').onclick=e=>{e.preventDefault();if(document.body.classList.contains('view'))close();else fit()};
}
