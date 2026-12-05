const dialog=document.querySelector('#coming-dialog');
let billing={normal_enabled:false,plus_enabled:false,authenticated:false,user_id:null};
try{
  const response=await fetch('/api/billing/config');
  if(response.ok)billing=await response.json();
}catch{}
if(billing.normal_enabled||billing.plus_enabled){
  document.querySelector('.plans-lead').textContent='Empieza gratis y organiza el estudio a tu manera. Normal y Plus se contratan en el entorno de prueba de Stripe; no se realizan cargos reales.';
  document.querySelector('.plans-note p').innerHTML='<strong>Stripe en modo de prueba.</strong> No se realizan cargos reales. El plan gratuito funciona hoy con 5 mensajes diarios y 60 al mes con el tutor. Normal y Plus proponen 20/300 y 40/600 mensajes diarios/mensuales, además de extras en preparación.';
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
    button.firstChild.textContent='Continuar con Stripe (prueba) ';
    if(availability)availability.textContent='Stripe en modo de prueba';
  }
  button.addEventListener('click',async()=>{
    document.querySelector('#coming-title').textContent=button.dataset.coming;
    const action=document.querySelector('#coming-action');
    action.href='registro.html?modo=entrar';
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
      document.querySelector('#coming-copy').textContent='Inicia sesión con tu cuenta de A Punto para continuar al Checkout de Stripe en modo de prueba. No se aceptarán cargos reales.';
      action.textContent='Iniciar sesión ↗';
      dialog.showModal();return;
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
    }finally{button.disabled=false;button.textContent=hasSubscription?'Gestionar suscripción ↗':`Continuar con Stripe (prueba) ↗`;}
  });
}
document.querySelector('#close-coming').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
