export function showReminders(tasks, uid) {
  const panel=document.querySelector('#reminder-panel');
  if(!panel)return;
  const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const today=new Date(), next=new Date(today);
  next.setDate(next.getDate()+3);
  const upcoming=tasks.filter(t=>!t.done&&t.date>=dateKey(today)&&t.date<=dateKey(next)).sort((a,b)=>a.date.localeCompare(b.date));
  panel.hidden=false;
  const title=document.createElement('h3');title.textContent='Recordatorios';
  panel.replaceChildren(title);
  if(!upcoming.length){const p=document.createElement('p');p.textContent='No hay entregas próximas en los siguientes tres días.';panel.append(p);}
  for(const task of upcoming.slice(0,5)){
    const a=document.createElement('a');a.href='calendario.html?task='+encodeURIComponent(task.id);
    a.textContent=(task.date===dateKey(today)?'Hoy':task.date.split('-').reverse().slice(0,2).join('/'))+' · '+task.title;
    panel.append(a);
  }
}
