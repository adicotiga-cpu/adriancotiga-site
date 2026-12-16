{
const g=document.getElementById('works'),figs=[...g.children];
for(let i=figs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[figs[i],figs[j]]=[figs[j],figs[i]]}
figs.forEach((el,i)=>{el.querySelector('span').textContent=String(i+1).padStart(2,'0');g.appendChild(el)});
const N=figs.length;
// poza mare se micșorează și se estompează ușor la scroll, iar grila urcă peste ea
const hero=document.querySelector('#hero img');
if(hero){let tk=false;addEventListener('scroll',()=>{if(tk)return;tk=true;requestAnimationFrame(()=>{const p=Math.min(1,scrollY/innerHeight);
  hero.style.animation='none';hero.style.transform=`scale(${1-p*.12}) translateY(${p*8}%)`;hero.style.opacity=1-p*.6;tk=false})},{passive:true})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
figs.forEach((f,i)=>{f.style.transitionDelay=(i%3)*90+'ms';io.observe(f)});
// vizualizare cu tranziții
const stage=document.getElementById('stage'),hud=document.getElementById('hud'),cap=document.getElementById('cap'),ticks=document.getElementById('ticks');
let a=stage.querySelector('.cur'),b=stage.querySelector('.nxt'),c=0,busy=false,opened=0;
ticks.innerHTML='<i></i>'.repeat(N);const tks=[...ticks.children];
const src=i=>figs[i].dataset.full,lab=i=>figs[i].querySelectorAll('span')[1].textContent;
const pre=i=>{const im=new Image();im.src=src((i+N)%N)};
function label(){cap.textContent=String(c+1).padStart(2,'0')+' / '+N+' — '+lab(c);tks.forEach((t,i)=>t.classList.toggle('on',i===c))}
function open(i){opened=Date.now();c=i;a.className='cur pop';a.src=src(i);setTimeout(()=>a.classList.remove('pop'),700);
  document.body.classList.add('view');stage.hidden=hud.hidden=false;label();pre(i+1);pre(i-1)}
function close(){document.body.classList.remove('view');stage.hidden=hud.hidden=true;figs[c].scrollIntoView({block:'center',behavior:'instant'})}
function go(d){if(busy)return;const n=(c+d+N)%N;busy=true;b.src=src(n);b.className='nxt '+(d>0?'from-r':'from-l');
  const run=()=>{requestAnimationFrame(()=>{a.className='cur out-'+(d>0?'l':'r');b.className='nxt in'});
    setTimeout(()=>{[a,b]=[b,a];a.className='cur';b.className='nxt';b.removeAttribute('src');c=n;label();pre(c+1);pre(c-1);busy=false},900)};
  b.decode?b.decode().then(run,run):run()}
figs.forEach((f,i)=>f.onclick=()=>open(i));
let acc=0,lock=0;
stage.addEventListener('wheel',e=>{e.preventDefault();const now=Date.now();if(now<lock)return;acc+=e.deltaY+e.deltaX;
  if(Math.abs(acc)>60){go(acc>0?1:-1);acc=0;lock=now+1000}},{passive:false});
let sx=null,sy=null;stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
stage.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))go(dx<0?1:-1);else if(dy>80)close();sx=null});
stage.addEventListener('click',e=>Date.now()-opened>450&&go(e.clientX<innerWidth/3?-1:1));
addEventListener('keydown',e=>{if(!document.body.classList.contains('view'))return;
  if(['ArrowRight','ArrowDown',' '].includes(e.key)){e.preventDefault();go(1)}
  else if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();go(-1)}
  else if(e.key==='Escape')close()});
document.getElementById('back').onclick=e=>{e.preventDefault();close()};
}
