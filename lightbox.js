const f=[...document.querySelectorAll('.grid figure')],lb=document.getElementById('lb'),im=lb.querySelector('img'),cap=document.getElementById('cap');let c=0;
function show(i){c=(i+f.length)%f.length;im.src=f[c].dataset.full;cap.textContent=(c+1)+' / '+f.length+' — '+f[c].querySelectorAll('span')[1].textContent;lb.classList.add('open')}
const close=()=>lb.classList.remove('open');
f.forEach((el,i)=>el.onclick=()=>show(i));
pv.onclick=()=>show(c-1);nx.onclick=()=>show(c+1);cl.onclick=close;im.onclick=()=>show(c+1);
document.onkeydown=e=>{if(!lb.classList.contains('open'))return;if(e.key==='ArrowLeft')show(c-1);if(e.key==='ArrowRight')show(c+1);if(e.key==='Escape')close()};
