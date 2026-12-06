// The planner and its home-page model share the same month layout and paper styling.
export const node = (tag, text, cls) => {
  const item=document.createElement(tag);
  if(text!==undefined)item.textContent=text;
  if(cls)item.className=cls;
  return item;
};
export const key = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const monthName = d => d.toLocaleDateString('es-ES',{month:'long',year:'numeric'}).replace(' de ',' ');
export const firstOf = (d,offset=0) => new Date(d.getFullYear(),d.getMonth()+offset,1,12);
export function renderMonth(grid,month,tasks,{renderTask,selectDay,addDay,selected,weekStart=1}={}){
  const first=firstOf(month);
  const offset=(first.getDay()-weekStart+7)%7;
  const length=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  const total=7*Math.ceil((length+offset)/7);
  const today=key(new Date());
  grid.replaceChildren();
  const names=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  for(let i=0;i<7;i++)grid.append(node('div',names[(i+weekStart)%7],'weekday'));
  for(let i=0;i<total;i++){
    const date=new Date(month.getFullYear(),month.getMonth(),i-offset+1,12);
    const dateKey=key(date);
    const current=date.getMonth()===month.getMonth();
    const cell=node('div',undefined,'monthday');
    cell.classList.toggle('outside',!current);
    cell.classList.toggle('weekend',date.getDay()===0||date.getDay()===6);
    cell.classList.toggle('today',dateKey===today);
    cell.classList.toggle('chosen',dateKey===selected);
    const entries=current?tasks.filter(t=>t.date===dateKey).sort((a,b)=>a.time.localeCompare(b.time)):[];
    const label=date.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
    const num=node(selectDay&&current?'button':'span',date.getDate(),'daynum');
    if(selectDay&&current){
      num.setAttribute('aria-label',label+' · '+entries.length+' tareas');
      num.setAttribute('aria-pressed',String(dateKey===selected));
      num.onclick=()=>selectDay(dateKey);
      cell.onclick=e=>{if(e.target!==num&&!e.target.closest('.event')&&matchMedia('(max-width:640px)').matches)selectDay(dateKey);};
    }
    if(addDay){
      const header=node('div',undefined,'monthday-header');
      const add=node('button','+','day-add');
      add.type='button';
      add.setAttribute('aria-label','Añadir tarea el '+label);
      add.title='Añadir tarea';
      add.onclick=event=>{event.stopPropagation();addDay(dateKey);};
      header.append(num,add);
      cell.append(header);
    }else{
      cell.append(num);
    }
    const dots=node('div',undefined,'dots');
    for(const t of entries){
      const event=node('article',undefined,'event'+(t.done?' done':''));
      event.dataset.kind=t.kind;
      if(renderTask)renderTask(event,t);
      else event.append(node('small',t.time),node('strong',t.title));
      cell.append(event);
      const dot=node('i');dot.dataset.kind=t.kind;dots.append(dot);
    }
    cell.append(dots);grid.append(cell);
  }
}
