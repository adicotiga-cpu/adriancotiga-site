{
const B=document.body,g=document.querySelector('.grid'),heroSec=document.getElementById('hero'),heroImg=heroSec.querySelector('img');
let figs=[...g.children];
for(let i=figs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[figs[i],figs[j]]=[figs[j],figs[i]]}
// poza de deschidere e prima în grilă, ca să „intre” în locul ei
const hk=heroSec.dataset.key.slice(2).toLowerCase();const hi=figs.findIndex(f=>f.dataset.full.includes(hk));if(hi>0)figs.unshift(...figs.splice(hi,1));
figs.forEach((el,i)=>{el.querySelector('span').textContent=String(i+1).padStart(2,'0');el.style.transitionDelay=Math.min(i,24)*28+'ms';g.appendChild(el)});
const N=figs.length;let busyMode=false;
function fly(from,to,src,done){const f=document.createElement('img');f.id='fly';f.src=src;const set=r=>Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  set(from);document.body.appendChild(f);f.getBoundingClientRect();requestAnimationFrame(()=>set(to));setTimeout(()=>{f.remove();done&&done()},880)}
function toGrid(){if(busyMode||!B.classList.contains('hero'))return;busyMode=true;
  const from=heroSec.querySelector('.frame').getBoundingClientRect();scrollTo(0,0);B.className='is-grid';
  const t=figs[0];t.style.visibility='hidden';const to=t.getBoundingClientRect();
  fly(from,to,heroImg.src,()=>{t.style.visibility='';busyMode=false})}
function toHero(){if(busyMode||!B.classList.contains('is-grid'))return;busyMode=true;
  const t=figs[0],from=t.getBoundingClientRect();t.style.visibility='hidden';
  B.className='hero';const to=heroSec.querySelector('.frame').getBoundingClientRect();heroImg.style.opacity=0;
  fly(from,to,heroImg.src,()=>{heroImg.style.opacity='';t.style.visibility='';busyMode=false})}
// declanșatoare: scroll / swipe în sus pe poză; „pull back” sus pe grilă
addEventListener('wheel',e=>{if(B.classList.contains('hero')&&e.deltaY>8){e.preventDefault();toGrid()}
  else if(B.classList.contains('is-grid')&&scrollY<=0&&e.deltaY<-30)toHero()},{passive:false});
let ty=null;addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});
addEventListener('touchmove',e=>{if(B.classList.contains('hero'))e.preventDefault()},{passive:false});
addEventListener('touchend',e=>{if(ty==null)return;const dy=e.changedTouches[0].clientY-ty;ty=null;
  if(B.classList.contains('hero')&&dy<-40)toGrid();else if(B.classList.contains('is-grid')&&scrollY<=0&&dy>70)toHero()},{passive:true});
heroSec.addEventListener('click',toGrid);
addEventListener('keydown',e=>{if(B.classList.contains('hero')&&['ArrowDown',' ','PageDown','Enter'].includes(e.key)){e.preventDefault();toGrid()}});
document.getElementById('toGrid').onclick=e=>{e.preventDefault();if(B.classList.contains('view'))close();else if(B.classList.contains('hero'))toGrid();else scrollTo({top:0,behavior:'smooth'})};
// vizualizare cu tranziții
const stage=document.getElementById('stage'),hud=document.getElementById('hud'),cap=document.getElementById('cap'),ticks=document.getElementById('ticks');
let a=stage.querySelector('.cur'),b=stage.querySelector('.nxt'),c=0,busy=false,opened=0,keepY=0;
ticks.innerHTML='<i></i>'.repeat(N);const tks=[...ticks.children];
const src=i=>figs[i].dataset.full,lab=i=>figs[i].querySelectorAll('span')[1].textContent;
const pre=i=>{const im=new Image();im.src=src((i+N)%N)};
function label(){cap.textContent=String(c+1).padStart(2,'0')+' / '+N+' — '+lab(c);tks.forEach((t,i)=>t.classList.toggle('on',i===c))}
function open(i){opened=Date.now();keepY=scrollY;c=i;a.className='cur pop';a.src=src(i);setTimeout(()=>a.classList.remove('pop'),600);
  B.className='view';stage.hidden=hud.hidden=false;label();pre(i+1);pre(i-1)}
function close(){B.className='is-grid';stage.hidden=hud.hidden=true;const r=figs[c].getBoundingClientRect();scrollTo(0,keepY);
  const y=figs[c].getBoundingClientRect();if(y.top<0||y.bottom>innerHeight)figs[c].scrollIntoView({block:'center'})}
function go(d){if(busy)return;const n=(c+d+N)%N;busy=true;b.src=src(n);b.className='nxt '+(d>0?'from-r':'from-l');
  const run=()=>{requestAnimationFrame(()=>{a.className='cur out-'+(d>0?'l':'r');b.className='nxt in'});
    setTimeout(()=>{[a,b]=[b,a];a.className='cur';b.className='nxt';b.removeAttribute('src');c=n;label();pre(c+1);pre(c-1);busy=false},900)};
  b.decode?b.decode().then(run,run):run()}
figs.forEach((f,i)=>f.onclick=()=>open(i));
let acc=0,lock=0;
stage.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const now=Date.now();if(now<lock)return;acc+=e.deltaY+e.deltaX;
  if(Math.abs(acc)>60){go(acc>0?1:-1);acc=0;lock=now+1000}},{passive:false});
let sx=null,sy=null;stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
stage.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))go(dx<0?1:-1);else if(dy>80)close();sx=null});
stage.addEventListener('click',e=>Date.now()-opened>450&&go(e.clientX<innerWidth/3?-1:1));
addEventListener('keydown',e=>{if(!B.classList.contains('view'))return;
  if(['ArrowRight','ArrowDown',' '].includes(e.key)){e.preventDefault();go(1)}
  else if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();go(-1)}
  else if(e.key==='Escape')close()});
document.getElementById('back').onclick=e=>{e.preventDefault();close()};

// mobil: „dale” — rânduri cu o poză sau două, aliniate stânga/dreapta, alt aranjament la fiecare încărcare
const mq=matchMedia('(max-width:600px)'),GAP=10,rnd=(a,b)=>a+Math.random()*(b-a);
function layout(){
 if(!mq.matches){g.classList.remove('free');g.style.height='';figs.forEach(f=>{f.style.left=f.style.top=f.style.width=''});return}
 g.classList.add('free');const W=g.clientWidth,ar=f=>{const im=f.querySelector('img');return (+im.getAttribute('height'))/(+im.getAttribute('width'))||.67};
 let y=0,i=0,last='',singles=0;
 const put=(f,x,w)=>Object.assign(f.style,{left:Math.round(x)+'px',top:Math.round(y)+'px',width:Math.round(w)+'px'});
 while(i<figs.length){
  const pair=i>0&&i+1<figs.length&&(singles>=2||Math.random()<.55);
  let side=Math.random()<.5?'l':'r';if(side==last&&Math.random()<.7)side=side=='l'?'r':'l';if(i==0)side='l';
  if(pair){const a=figs[i],b=figs[i+1],T=Math.random()<.4?1:rnd(.78,.9),h=(T*W-GAP)/(1/ar(a)+1/ar(b)),wa=h/ar(a),wb=h/ar(b),x0=side=='l'?0:W-(wa+GAP+wb);
   put(a,x0,wa);put(b,x0+wa+GAP,wb);y+=h+GAP;i+=2;singles=0}
  else{const f=figs[i];let k=i==0?.72:rnd(.56,.76);if(ar(f)>1.1)k*=.66;const w=W*k;
   put(f,side=='l'?0:W-w,w);y+=w*ar(f)+GAP;i++;singles++}
  last=side}
 g.style.height=Math.round(y)+'px'}
layout();let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;layout()}});
}
