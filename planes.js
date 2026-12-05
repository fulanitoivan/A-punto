const dialog=document.querySelector('#coming-dialog');
for(const button of document.querySelectorAll('[data-coming]'))button.addEventListener('click',()=>{
  const plan=button.dataset.coming;
  document.querySelector('#coming-title').textContent=plan;
  document.querySelector('#coming-copy').textContent=`${plan} está en preparación. Aún no se puede contratar y no se realizará ningún cobro.`;
  dialog.showModal();
});
document.querySelector('#close-coming').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
