export function welcome() {
  const steps = [
    ['Organiza tu semana','Añade exámenes y tareas en el calendario para saber qué tienes pendiente.','📅','calendario.html'],
    ['Practica con tus apuntes','Crea una carpeta y prepara preguntas con tus propios materiales.','📚','asignaturas.html'],
    ['Encuentra tu ritmo','Descubre el modo examen, la concentración y otras herramientas.','✦','herramientas.html']
  ];
  const dialog = document.createElement('dialog');
  dialog.className = 'welcome-dialog';
  dialog.innerHTML = '<button type="button" class="welcome-close" aria-label="Cerrar">×</button><div class="welcome-art" aria-hidden="true"></div><small></small><h2></h2><p></p><div class="welcome-actions"><button type="button" data-back>Anterior</button><a data-link>Explorar ↗</a><button type="button" data-next>Continuar</button></div>';
  document.body.append(dialog);
  let index = 0;
  function paint() {
    const [title,copy,icon,url] = steps[index];
    dialog.querySelector('.welcome-art').textContent=icon;
    dialog.querySelector('small').textContent=(index+1)+' de '+steps.length;
    dialog.querySelector('h2').textContent=title;
    dialog.querySelector('p').textContent=copy;
    dialog.querySelector('[data-link]').href=url;
    dialog.querySelector('[data-back]').disabled=index===0;
    dialog.querySelector('[data-next]').textContent=index===steps.length-1?'Empezar':'Continuar';
  }
  function open() { index=0; paint(); dialog.showModal(); }
  dialog.querySelector('[data-back]').onclick=()=>{index--;paint();};
  dialog.querySelector('[data-next]').onclick=()=>{if(index===steps.length-1)dialog.close();else{index++;paint();}};
  dialog.querySelector('.welcome-close').onclick=()=>dialog.close();
  document.querySelector('#show-intro')?.addEventListener('click',()=>{document.querySelector('#profile')?.close();open();});
  if(new URLSearchParams(location.search).get('bienvenida')==='1'){
    const url=new URL(location.href);url.searchParams.delete('bienvenida');history.replaceState(null,'',url);
    open();
  }
}
