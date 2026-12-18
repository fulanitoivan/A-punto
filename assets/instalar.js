let installEvent;
const button=document.createElement('button');
button.type='button';
button.textContent='Instalar A Punto';
button.className='install-action';
button.hidden=true;
const target=document.querySelector('.desk-panel nav')||document.querySelector('footer');
target?.append(button);
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();installEvent=event;button.hidden=false;
});
button.onclick=async()=>{
  if(installEvent){await installEvent.prompt();installEvent=null;button.hidden=true;}
  else {
    const instructions=document.createElement('p');
    instructions.textContent='Abre Compartir en Safari y elige Añadir a pantalla de inicio.';
    button.replaceWith(instructions);
  }
};
if(/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone)button.hidden=false;
window.addEventListener('appinstalled',()=>{button.hidden=true;});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
