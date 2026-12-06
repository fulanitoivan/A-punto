const $ = selector => document.querySelector(selector);
const menu=$('.menu'), panel=$('#panel');
function setMenu(open){panel.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');}
menu.onclick=()=>setMenu(panel.hidden);
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('header a'))setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setMenu(false);menu.focus();}});
if('IntersectionObserver' in window) {
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('revealed');observer.unobserve(entry.target);
    }
  },{threshold:.08});
  document.querySelectorAll('.reveal,.landscape').forEach(el=>observer.observe(el));
}

import {firstOf,monthName,renderMonth} from './mes.js';
const sampleMonth=firstOf(new Date());
$('#sample-month').textContent=monthName(sampleMonth);
renderMonth($('#sample-grid'),sampleMonth,[]);

const model=$('.model'), stage=$('.model-stage');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pending=false;
function tilt(){
  pending=false;
  if(reduced.matches){model.style.transform='none';return;}
  const rect=stage.getBoundingClientRect();
  const progress=Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight+rect.height)));
  const amplitude=innerWidth<640?.48:1;
  model.style.transform='rotateX('+((21-30*progress)*amplitude)+'deg) rotateY('+((-17+30*progress)*amplitude)+'deg) rotateZ('+((-3+5*progress)*amplitude)+'deg)';
}
function queueTilt(){
  if(!pending){pending=true;requestAnimationFrame(tilt);}
}
addEventListener('scroll',queueTilt,{passive:true});
addEventListener('resize',queueTilt);
reduced.addEventListener('change',queueTilt);
tilt();

const filmDialog=$('#film-dialog');
const film=$('#intro-film');
$('#watch-film').onclick=()=>{
  filmDialog.showModal();
  film.currentTime=0;
  film.play().catch(()=>{ /* The native play control remains available. */ });
};
$('#close-film').onclick=()=>filmDialog.close();
filmDialog.addEventListener('close',()=>film.pause());

const plushMotion = matchMedia('(prefers-reduced-motion: reduce)');
for (const button of document.querySelectorAll('.plush-signup')) {
  button.addEventListener('pointermove', event => {
    if (plushMotion.matches || event.pointerType === 'touch') return;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 2 - 1;
    const y = (event.clientY - rect.top) / rect.height * 2 - 1;
    const pressure = Math.min(1, Math.hypot(x, y));
    button.style.setProperty('--plush-width', 1 + pressure * .055);
    button.style.setProperty('--plush-height', 1 - pressure * .045);
    button.style.setProperty('--plush-x', `${x * 7}px`);
    button.style.setProperty('--plush-y', `${3 + y * 3}px`);
    button.style.setProperty('--plush-skew', `${x * -8}deg`);
    button.style.setProperty('--plush-light', `${50 + x * 50}%`);
    button.style.setProperty('--plush-light-y', `${50 + y * 50}%`);
    const vertical = Math.sign(y) * Math.pow(Math.abs(y), 1.5);
    button.style.setProperty('--plush-edge-top', `${50 - vertical * 28}%`);
    button.style.setProperty('--plush-edge-bottom', `${50 + vertical * 28}%`);
    button.style.setProperty('--plush-radius', `${40 - x * 13}px ${40 + x * 13}px ${40 - y * 13}px ${40 + y * 13}px`);
  });
  button.addEventListener('pointerleave', () => {
    for (const name of ['x', 'y', 'skew', 'light', 'light-y', 'radius', 'width', 'height', 'edge-top', 'edge-bottom']) {
      button.style.removeProperty('--plush-' + name);
    }
  });
}
