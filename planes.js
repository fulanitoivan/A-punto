const selectedPlan=new URLSearchParams(location.search).get('plan');
const dialog=document.querySelector('#coming-dialog');
let billing={normal_enabled:false,plus_enabled:false,authenticated:false,user_id:null};
try{
  const response=await fetch('/api/billing/config');
  if(response.ok)billing=await response.json();
}catch{}
const checkoutLabel = billing.test_mode ? 'Simular suscripción en Stripe' : 'Suscribirme con Stripe';
if (billing.test_mode) {
  document.querySelector('.plans-note p').textContent = 'Entorno de prueba. Las suscripciones son simuladas y no cobran dinero.';
}
for(const button of document.querySelectorAll('[data-coming]')){
  const plan=button.dataset.coming.toLowerCase();
  const enabled=billing[`${plan}_enabled`];
  const availability=button.closest('.plan-card').querySelector('.plan-availability');
  const hasSubscription=billing.authenticated&&['normal','plus'].includes(billing.plan);
  if(hasSubscription){
    button.querySelector('span').textContent='↗';button.firstChild.textContent='Gestionar suscripción ';
    if(availability)availability.textContent='Plan activo · gestionar en Stripe';
  }else if(enabled){
    button.querySelector('span').textContent='↗';
    button.firstChild.textContent=checkoutLabel+' ';
    if(availability)availability.textContent='Suscripción mensual';
  }
  if(enabled && billing.authenticated && selectedPlan===plan){
    button.scrollIntoView({block:'center'});
    button.focus({preventScroll:true});
  }
  button.addEventListener('click',async()=>{
    document.querySelector('#coming-title').textContent=button.dataset.coming;
    const action=document.querySelector('#coming-action');
    action.onclick=null;
    action.href='registro.html?modo=entrar&plan='+plan;
    if(hasSubscription){
      try{
        const response=await fetch('/api/billing/portal',{method:'POST',headers:{'Content-Type':'application/json','X-A-Punto':'1','X-Cuenta':String(billing.user_id)},body:JSON.stringify({})});
        const result=await response.json();if(!response.ok)throw new Error(result.error||'No se pudo abrir Stripe.');location.assign(result.url);
      }catch(error){document.querySelector('#coming-copy').textContent=error.message;action.textContent='Cerrar';action.href='#';action.onclick=event=>{event.preventDefault();dialog.close();};dialog.showModal();}
      return;
    }
    if(!enabled){
      document.querySelector('#coming-copy').textContent='Stripe aún no está configurado para este plan. Los límites de mensajes de pago se activarán solo tras confirmar una suscripción. No se realizará ningún cobro.';
      action.textContent='Seguir con Gratuito ↗';action.href='registro.html';
      dialog.showModal();return;
    }
    if(!billing.authenticated){
      location.assign(action.href);
      return;
    }
    button.disabled=true;button.textContent='Conectando con Stripe…';
    try{
      const response=await fetch('/api/billing/checkout',{method:'POST',headers:{'Content-Type':'application/json','X-A-Punto':'1','X-Cuenta':String(billing.user_id)},body:JSON.stringify({plan})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'No se pudo iniciar Stripe.');
      location.assign(result.url);
    }catch(error){
      document.querySelector('#coming-copy').textContent=error.message;
      action.textContent='Seguir con Gratuito ↗';action.href='registro.html';dialog.showModal();
    }finally{button.disabled=false;button.textContent=hasSubscription?'Gestionar suscripción ↗':checkoutLabel+' ↗';}
  });
}
document.querySelector('#close-coming').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});

for (const control of document.querySelectorAll('.fabric-plan')) {
  let releaseFrame;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  function updateOutline(x, y, w, h, strength) {
    if (!reducedMotion.matches) {
      const radius = Math.min(28, h / 2, w / 2);
      const points = [];
      // Sample the rounded outline and bulge outward only near the cursor.
      const corners = [[w-radius,radius,-90],[w-radius,h-radius,0],
                       [radius,h-radius,90],[radius,radius,180]];
      const outline = [];
      for (const [cx, cy, start] of corners) {
        for (let step = 0; step <= 8; step++) {
          const angle = (start + step * 90 / 8) * Math.PI / 180;
          outline.push([cx + radius*Math.cos(angle), cy + radius*Math.sin(angle)]);
        }
      }
      outline.forEach(([ax, ay], index) => {
        const [bx, by] = outline[(index + 1) % outline.length];
        const dx = bx - ax, dy = by - ay, length = Math.hypot(dx, dy);
        const steps = Math.ceil(length / 5);
        for (let n = 0; n < steps; n++) {
          const px = ax + dx*n/steps, py = ay + dy*n/steps;
          const distance = Math.hypot(px - x*w, py - y*h);
          const bulge = 11 * strength * Math.max(0, 1 - (distance/26)**2)**2;
          points.push(`${px + 12 + dy/length*bulge}px ${py + 12 - dx/length*bulge}px`);
        }
      });
      control.style.setProperty('--local-outline', 'polygon(' + points.join(',') + ')');
    }
  }
  function trackPointer(event) {
    if (event.pointerType === 'touch') return;
    const rect = control.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    control.style.setProperty('--pointer-x', x * 100 + '%');
    control.style.setProperty('--pointer-y', y * 100 + '%');
    cancelAnimationFrame(releaseFrame);
    control.style.setProperty('--contact', 1);
    updateOutline(x, y, rect.width, rect.height, 1);
    control.classList.add('tracking');
  }
  control.addEventListener('pointerenter', trackPointer);
  control.addEventListener('pointermove', trackPointer);
  for (const type of ['pointerleave', 'pointercancel']) {
    control.addEventListener(type, () => {
      if (!control.classList.contains('tracking')) return;
      cancelAnimationFrame(releaseFrame);
      const rect = control.getBoundingClientRect();
      const x = parseFloat(control.style.getPropertyValue('--pointer-x')) / 100;
      const y = parseFloat(control.style.getPropertyValue('--pointer-y')) / 100;
      const start = performance.now();
      function settle(now) {
        const strength = Math.max(0, 1 - (now - start) / 280) ** 2;
        control.style.setProperty('--contact', strength);
        updateOutline(x, y, rect.width, rect.height, strength);
        if (strength > 0) releaseFrame = requestAnimationFrame(settle);
        else control.classList.remove('tracking');
      }
      releaseFrame = requestAnimationFrame(settle);
    });
  }
}
