const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
const escenas=$$('.escena');
let actual=-1;

/* ---------- girasol dibujado ---------- */
function girasol(caja){
  let p='',s='';
  const capa=(k,desfase,largo,color,base)=>{
    for(let i=0;i<k;i++){
      const a=(i/k*360+desfase).toFixed(1),l=largo+(i%3)*3;
      p+=`<path class="petalo" style="--a:${a}deg;--d:${(base+i*.028).toFixed(2)}s" d="M0 -26C-13 -48 -12 -${l-16} 0 -${l}C12 -${l-16} 13 -48 0 -26Z" fill="${color}" stroke="#d98a0b" stroke-width=".7"/>`;
    }
  };
  capa(19,9,94,'#eda01a',.35);
  capa(19,0,86,'#ffc72e',.6);
  for(let i=0;i<230;i++){
    const r=2.55*Math.sqrt(i),t=i*2.39996;
    s+=`<circle cx="${(r*Math.cos(t)).toFixed(1)}" cy="${(r*Math.sin(t)).toFixed(1)}" r="${(1+r/42).toFixed(2)}" fill="${r<15?'#8a6a1f':r<28?'#7a3f12':'#c27a1c'}"/>`;
  }
  caja.innerHTML=`<svg class="tallo" viewBox="0 0 160 330"><path d="M80 0C84 120 76 220 80 330V600" stroke="#4d7a2c" stroke-width="11" fill="none"/><path d="M80 215C30 215 8 185 0 152C45 148 75 175 80 215Z" fill="#5d9135"/><path d="M80 232C125 229 150 202 160 167C115 165 86 192 80 232Z" fill="#4d7a2c"/></svg>
  <svg class="cabeza" viewBox="-101 -101 202 202">${p}<g class="centro"><circle r="41" fill="#3c1d0b"/>${s}</g></svg>`;
}
$$('.girasol').forEach(girasol);

/* ---------- lluvia de pétalos y corazones ---------- */
const lienzo=$('#lluvia'),cx=lienzo.getContext('2d');
let cosas=[],modo='',marco=0,W=0,H=0;
function medir(){
  const d=Math.min(devicePixelRatio||1,2);
  W=innerWidth;H=innerHeight;lienzo.width=W*d;lienzo.height=H*d;cx.setTransform(d,0,0,d,0,0);
}
addEventListener('resize',medir);medir();
const corazon=new Path2D('M0 14C-10 6 -15 0 -15 -6C-15 -11 -11 -14 -7 -14C-4 -14 -1 -12 0 -10C1 -12 4 -14 7 -14C11 -14 15 -11 15 -6C15 0 10 6 0 14Z');
const petalo=new Path2D('M0 -14C9 -6 8 7 0 14C-8 7 -9 -6 0 -14Z');
const az=(a,b)=>a+Math.random()*(b-a), uno=l=>l[Math.random()*l.length|0];
function pieza(x,y,vx,vy,tipo){
  const c=tipo==='corazones'||(tipo!=='petalos'&&Math.random()<.5);
  return{x,y,vx,vy,c,t:az(.35,.95),r:az(0,6.3),g:az(-.04,.04),f:az(0,6.3),k:uno(c?['#e0b562','#f6dfa4','#c2405f']:['#ffc72e','#f0a51e','#f6dfa4'])};
}
function estallar(x,y,n,tipo=modo){
  if(calma)return;
  for(let i=0;i<n;i++){const a=az(0,6.3),v=az(2,10);cosas.push(pieza(x,y,Math.cos(a)*v,Math.sin(a)*v-4,tipo))}
  if(cosas.length>260)cosas.splice(0,cosas.length-260);
  if(!marco)marco=requestAnimationFrame(pintar);
}
function pintar(){
  cx.clearRect(0,0,W,H);
  if(modo&&cosas.length<34&&Math.random()<.25)cosas.push(pieza(az(0,W),-20,0,az(.6,1.6),modo));
  cosas=cosas.filter(p=>p.y<H+30);
  for(const p of cosas){
    p.vx*=.97;p.vy+=(1.7-p.vy)*.03;p.f+=.03;p.x+=p.vx+Math.sin(p.f)*.6;p.y+=p.vy;p.r+=p.g;
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.c?Math.sin(p.f)*.4:p.r);cx.scale(p.t,p.t);
    cx.fillStyle=p.k;cx.fill(p.c?corazon:petalo);cx.restore();
  }
  marco=modo||cosas.length?requestAnimationFrame(pintar):0;
}

/* ---------- pasar de escena ---------- */
let bloqueo=false;
function ir(i,directo){
  if(bloqueo||i===actual||!escenas[i])return;
  const antes=escenas[actual],e=escenas[i],rapido=directo||calma;
  actual=i;
  try{sessionStorage.escena=i}catch{}
  $$('video').forEach(v=>v.pause());
  escenas.forEach(s=>{s.inert=s!==e;s.classList.remove('saliendo','entrando')});
  if(antes){antes.classList.remove('activa');antes.classList.add('saliendo')}
  e.style.background=e.dataset.fondo;
  e.classList.add('activa');
  e.scrollTop=0;
  if(!rapido){bloqueo=true;e.classList.add('entrando')}
  setTimeout(()=>{
    bloqueo=false;
    document.body.style.backgroundColor=e.dataset.fondo;
    $('meta[name=theme-color]').content=e.dataset.fondo;
    if(antes)antes.classList.remove('saliendo');
    e.classList.remove('entrando');
  },rapido?0:960);
  modo=calma?'':e.dataset.fiesta||'';
  if(!modo)cosas=[];
  else{
    setTimeout(()=>{if(actual===i)estallar(W/2,H*.45,60)},500);
    if(!marco)marco=requestAnimationFrame(pintar);
  }
  if(e.id==='nota-sol')moverSol();
  if(e.id==='baul')corto.preload='auto';
  if(e.id==='cine')largo.preload='auto';
}
const sigue=()=>ir(actual+1);
$$('.seguir').forEach(b=>b.onclick=sigue);

/* ---------- preguntas: el NO se escapa ---------- */
$$('.pregunta').forEach(q=>{
  const si=$('.si',q),no=$('.no',q),arena=$('.arena',q),dice=$('.veredicto',q);
  let n=0,ultimo=-999;
  const escapar=ev=>{
    ev.preventDefault();
    if(performance.now()-ultimo<250)return;
    ultimo=performance.now();n++;
    const g=[1,1.35,1.7,2.1,2.6,3.2][Math.min(n,5)];
    si.style.setProperty('--x','0px');si.style.setProperty('--g',g);
    dice.textContent='RESPUESTA INCORRECTA';
    q.classList.remove('niega');void q.offsetWidth;q.classList.add('niega');
    if(n>=5){no.style.opacity=0;no.style.pointerEvents='none';no.tabIndex=-1;return}
    // arriba o abajo del SÍ, nunca encima
    const k=1-n*.09,mx=arena.clientWidth/2-62*k,tope=arena.clientHeight/2-34*k,libre=Math.min(33*g+34*k+8,tope);
    no.style.setProperty('--g',k);
    no.style.setProperty('--x',(n%4<2?-1:1)*az(.4,1)*mx+'px');
    no.style.setProperty('--y',(n%2?-1:1)*az(libre,tope)+'px');
  };
  no.addEventListener('pointerdown',escapar);
  no.addEventListener('click',escapar);
  si.onclick=()=>{if(performance.now()-ultimo>400)sigue()};
  q.reiniciar=()=>{n=0;dice.textContent='';q.classList.remove('niega');si.removeAttribute('style');no.removeAttribute('style');no.tabIndex=0};
});

/* ---------- carta ---------- */
$('button.sobre').onclick=()=>{
  const s=$('#sobre');
  if(s.classList.contains('abierto'))return;
  s.classList.add('abierto');
  setTimeout(sigue,calma?400:1900);
};

/* ---------- el girasol mira al sol (o al dedo) ---------- */
const cielo=$('.cielo'),sol=$('.sol');
let dedo=null,solX=0,solY=0,girando=0;
function moverSol(){
  girando=0;
  if(escenas[actual].id!=='nota-sol')return;
  const w=cielo.clientWidth,h=cielo.clientHeight;
  const a=Math.PI*(.5+(calma?.25:.42*Math.sin(performance.now()/2600)));
  const mx=dedo?dedo.x:w/2-Math.cos(a)*(w/2-30),my=dedo?dedo.y:h*.5-Math.sin(a)*(h*.5-34);
  if(!solX||calma){solX=mx;solY=my}
  solX+=(mx-solX)*.12;solY+=(my-solY)*.12;
  sol.style.transform=`translate(${solX}px,${solY}px)`;
  const c=$('.cabeza',cielo),tope=(v,m)=>Math.max(-m,Math.min(m,v))+'deg';
  c.style.setProperty('--ry',tope((solX-w/2)/w*105,48));
  c.style.setProperty('--rx',tope((h*.62-solY)/h*50,34));
  if(!calma||dedo)girando=requestAnimationFrame(moverSol);
}
const apunta=ev=>{const r=cielo.getBoundingClientRect();dedo={x:ev.clientX-r.left,y:ev.clientY-r.top}};
cielo.addEventListener('pointerdown',ev=>{apunta(ev);if(!girando)moverSol()});
cielo.addEventListener('pointermove',ev=>{if(dedo)apunta(ev)});
['pointerup','pointercancel','pointerleave'].forEach(t=>cielo.addEventListener(t,()=>dedo=null));

/* ---------- baúl ---------- */
const baul=$('#baul'),corto=$('#baul video'),marcoCorto=$('.r2');
$('.cofre').onclick=()=>{
  if(baul.classList.contains('abierto'))return;
  baul.classList.add('abierto');
  $('.pista',baul).textContent='Toca el video para verlo';
  estallar(W/2,H*.62,50,'todo');
  setTimeout(()=>baul.classList.add('listo'),2200);
};
$('.play').onclick=()=>{corto.paused?corto.play().catch(()=>{}):corto.pause()};
corto.onplay=()=>marcoCorto.classList.add('sonando');
corto.onpause=()=>marcoCorto.classList.remove('sonando');

/* ---------- cine ---------- */
const cine=$('#cine'),largo=$('#cine video');
$('.telon').onclick=()=>{
  if(cine.classList.contains('abierto'))return;
  cine.classList.add('abierto');
  largo.controls=true;
  largo.play().catch(()=>{});
  setTimeout(()=>cine.classList.add('listo'),5000);
};
largo.onended=()=>{if(escenas[actual]===cine)estallar(W/2,H/2,80,'todo')};

/* ---------- final ---------- */
$('#final').addEventListener('pointerdown',ev=>{if(!ev.target.closest('.otra'))estallar(ev.clientX,ev.clientY,22)});
$('.otra').onclick=()=>{
  $$('.abierto,.listo').forEach(e=>e.classList.remove('abierto','listo'));
  $$('.pregunta').forEach(q=>q.reiniciar());
  $('.pista',baul).textContent='Toca el baúl para abrirlo';
  corto.currentTime=0;largo.currentTime=0;largo.controls=false;
  ir(0);
};

/* si el iPhone recarga la pestaña, sigue donde iba */
let guardada=0;
try{guardada=+sessionStorage.escena||0}catch{}
ir(Math.min(guardada,escenas.length-1),true);
