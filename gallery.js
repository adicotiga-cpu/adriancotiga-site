{
const g=document.querySelector('.grid'),figs=[...g.children];
for(let i=figs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[figs[i],figs[j]]=[figs[j],figs[i]]}
figs.forEach((el,i)=>{el.querySelector('span').textContent=String(i+1).padStart(2,'0');g.appendChild(el)});
const N=figs.length,stage=document.getElementById('stage'),cap=document.getElementById('cap'),ticks=document.getElementById('ticks');
let a=stage.querySelector('.cur'),b=stage.querySelector('.nxt'),c=0,busy=false;
ticks.innerHTML='<i></i>'.repeat(N);const tk=[...ticks.children];
const src=i=>figs[i].dataset.full,lab=i=>figs[i].querySelectorAll('span')[1].textContent;
function label(){cap.textContent=String(c+1).padStart(2,'0')+' / '+N+' — '+lab(c);tk.forEach((t,i)=>t.classList.toggle('on',i===c))}
function preload(i){const im=new Image();im.src=src((i+N)%N)}
function go(d,to){
  if(busy)return;const n=to??(c+d+N)%N;if(n===c)return;busy=true;
  const dir=to!=null?(n>c?1:-1):d;
  b.src=src(n);b.className='nxt '+(dir>0?'from-r':'from-l');
  const run=()=>{requestAnimationFrame(()=>{a.className='cur out-'+(dir>0?'l':'r');b.className='nxt in'});
    setTimeout(()=>{[a,b]=[b,a];a.className='cur';b.className='nxt';b.removeAttribute('src');c=n;label();preload(c+1);preload(c-1);busy=false},900)};
  b.decode?b.decode().then(run,run):run();
}
a.src=src(0);label();preload(1);preload(N-1);
let acc=0,lock=0;
addEventListener('wheel',e=>{if(!document.body.classList.contains('view'))return;e.preventDefault();
  const now=Date.now();if(now<lock)return;acc+=e.deltaY+e.deltaX;if(Math.abs(acc)>60){go(acc>0?1:-1);acc=0;lock=now+1000}},{passive:false});
let tx=null;stage.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
stage.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>40)go(dx<0?1:-1);tx=null});
stage.addEventListener('click',e=>go(e.clientX<innerWidth/3?-1:1));
addEventListener('keydown',e=>{if(!document.body.classList.contains('view'))return;
  if(['ArrowRight','ArrowDown',' ','PageDown'].includes(e.key)){e.preventDefault();go(1)}
  if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();go(-1)}});
const vBtn=document.getElementById('toView'),iBtn=document.getElementById('toIndex');
function mode(v){document.body.classList.toggle('view',v);g.hidden=v;vBtn.classList.toggle('on',v);iBtn.classList.toggle('on',!v);if(!v)scrollTo(0,0)}
vBtn.onclick=e=>{e.preventDefault();mode(true)};iBtn.onclick=e=>{e.preventDefault();mode(false)};
figs.forEach((f,i)=>f.onclick=()=>{mode(true);if(i!==c){a.src=src(i);c=i;label();preload(i+1);preload(i-1)}});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('shown');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
figs.forEach((f,i)=>{f.style.transitionDelay=(i%4)*70+'ms';io.observe(f)});
}
