{
const B=document.body,g=document.querySelector('.grid'),heroSec=document.getElementById('hero'),heroImg=heroSec.querySelector('img');
let figs=[...g.children];
for(let i=figs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[figs[i],figs[j]]=[figs[j],figs[i]]}
// poza de deschidere e prima în grilă, ca să „intre” în locul ei
const hk=heroSec.dataset.key.slice(2).toLowerCase();const hi=figs.findIndex(f=>f.dataset.full.includes(hk));if(hi>0)figs.unshift(...figs.splice(hi,1));
figs.forEach((el,i)=>{el.querySelector('span').textContent=String(i+1).padStart(2,'0');g.appendChild(el)});
const N=figs.length;let busyMode=false;
// zbor poză mare <-> prima poză din grilă: scalare uniformă + decupaj (fără deformare)
function fly(hr,tr,src,done,back){const f=document.createElement('img');f.id='fly';f.src=src;
  const R=(heroImg.naturalHeight/heroImg.naturalWidth)||tr.height/tr.width;
  const bw=Math.max(hr.width,hr.height/R),bh=bw*R,bx=hr.left+(hr.width-bw)/2,by=hr.top+(hr.height-bh)/2,k=tr.width/bw;
  const crop=`inset(${hr.top-by}px ${bx+bw-hr.right}px ${by+bh-hr.bottom}px ${hr.left-bx}px)`,full='inset(0px 0px 0px 0px)';
  const T=`translate(${tr.left-bx}px,${tr.top-by}px) scale(${k})`;
  const A={transform:'none',clipPath:crop},Z={transform:T,clipPath:full};
  Object.assign(f.style,{left:bx+'px',top:by+'px',width:bw+'px',height:bh+'px'},back?Z:A);document.body.appendChild(f);
  const go=()=>{f.getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>Object.assign(f.style,back?A:Z)))};
  (f.decode?f.decode().then(go,go):go());setTimeout(()=>{f.remove();done&&done()},900)}
function toGrid(){if(busyMode||!B.classList.contains('hero'))return;busyMode=true;
  const hr=heroSec.querySelector('.frame').getBoundingClientRect();scrollTo(0,0);B.className='is-grid';startReveal();
  const t=figs[0];t.style.visibility='hidden';const tr=t.querySelector('img').getBoundingClientRect();
  fly(hr,tr,heroImg.src,()=>{t.style.visibility='';busyMode=false})}
function toHero(){if(busyMode||!B.classList.contains('is-grid'))return;busyMode=true;
  const t=figs[0],tr=t.querySelector('img').getBoundingClientRect();t.style.visibility='hidden';
  B.className='hero';const hr=heroSec.querySelector('.frame').getBoundingClientRect();heroImg.style.opacity=0;
  fly(hr,tr,heroImg.src,()=>{heroImg.style.opacity='';t.style.visibility='';busyMode=false},true)}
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
const pre=i=>{const im=new Image();im.src=src((i+N)%N);im.decode&&im.decode().catch(()=>{})};
function label(){cap.textContent=String(c+1).padStart(2,'0')+' / '+N+' — '+lab(c);tks.forEach((t,i)=>t.classList.toggle('on',i===c))}
function open(i){opened=Date.now();keepY=scrollY;c=i;a.src=figs[i].querySelector('img').currentSrc;a.className='cur pop';setTimeout(()=>a.classList.remove('pop'),600);
  const hi=new Image();hi.src=src(i);(hi.decode?hi.decode():Promise.resolve()).then(()=>{if(c===i)a.src=hi.src},()=>{});
  B.className='view';stage.hidden=hud.hidden=false;label();pre(i+1);pre(i-1)}
function close(){B.className='is-grid';stage.hidden=hud.hidden=true;const r=figs[c].getBoundingClientRect();scrollTo(0,keepY);
  const y=figs[c].getBoundingClientRect();if(y.top<0||y.bottom>innerHeight)figs[c].scrollIntoView({block:'center'})}
function go(d){if(busy)return;const n=(c+d+N)%N;busy=true;b.src=src(n);b.className='nxt '+(d>0?'from-r':'from-l');
  const run=()=>{requestAnimationFrame(()=>{a.className='cur out-'+(d>0?'l':'r');b.className='nxt in'});
    setTimeout(()=>{[a,b]=[b,a];a.className='cur';b.className='nxt';b.removeAttribute('src');c=n;label();pre(c+1);pre(c-1);busy=false},820)};
  b.decode?b.decode().then(run,run):run()}
figs.forEach(f=>f.onclick=()=>open(figs.indexOf(f)));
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

// ritm editorial fix (mobil și desktop): rând plin, pereche/trio, poză decalată dreapta, pereche, decalată stânga, pereche/trio…
const mq=matchMedia('(max-width:600px)');
function layout(){
 const M=mq.matches,GAP=M?10:16,ROW=M?34:72,CAP=22;
 const SEQ=M?['full','pair','right','pair','left','pair']:['full','trio','right','pair','left','trio'];
 g.classList.add('free');const W=g.clientWidth,ar=f=>{const im=f.querySelector('img');return (+im.getAttribute('height'))/(+im.getAttribute('width'))||.67};
 const q=figs.slice(),land=f=>ar(f)<1;
 const take=pred=>{let k=q.slice(0,8).findIndex(pred);if(k<0)k=0;return q.splice(k,1)[0]};
 let y=0,s=0;const out=[];const put=(f,x,w)=>out.push(f)&&Object.assign(f.style,{left:Math.round(x)+'px',top:Math.round(y)+'px',width:Math.round(w)+'px'});
 const HM=M?1e9:Math.min(innerHeight*.62,540);let ri=0;
 const row=fs=>{let h=(W-GAP*(fs.length-1))/fs.reduce((a,f)=>a+1/ar(f),0),x=0;if(h>HM){h=HM;const tw=fs.reduce((a,f)=>a+h/ar(f),0)+GAP*(fs.length-1);x=[0,(W-tw)/2,W-tw][ri++%3]}fs.forEach(f=>{const w=h/ar(f);put(f,x,w);x+=w+GAP});y+=h+CAP+ROW};
 while(q.length){let t=SEQ[s++%SEQ.length];if(t=='trio'&&q.length<3)t='pair';if(t=='pair'&&q.length<2)t='full';
  if(t=='pair'){const a=take(f=>!land(f)),b=take(f=>land(a)?land(f):!land(f));row([a,b])}
  else if(t=='trio'){const a=take(f=>!land(f)),b=take(f=>!land(f)),c=take(f=>!land(f));row([a,b,c])}
  else{const f=(s==1)?q.shift():take(land);
   const w=M?(land(f)?(t=='full'?W:W*.66):W*(t=='full'?.6:.5)):(land(f)?(t=='full'?W*.78:W*.56):W*(t=='full'?.42:.36));
   const w2=Math.min(w,HM/ar(f));put(f,t=='right'?W-w2:0,w2);y+=w2*ar(f)+CAP+ROW}}
 g.style.height=Math.round(y-ROW)+'px';
 figs=out;figs.forEach((f,i)=>{f.querySelector('span').textContent=String(i+1).padStart(2,'0')})}
layout();let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;layout()}});
// apariție la scroll: doar pozele care intră în ecran, câte un mic decalaj pe rând
const io=new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(e.isIntersecting){const f=e.target;f.style.transitionDelay=(k++*70)+'ms';f.classList.add('in');io.unobserve(f)}})},{rootMargin:'0px 0px -6% 0px'});
let revealOn=false;function startReveal(){if(revealOn)return;revealOn=true;figs[0].classList.add('in');figs.forEach(f=>io.observe(f))}
}
