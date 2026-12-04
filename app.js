import {node,key,monthName,firstOf,renderMonth} from './mes.js';
const $=selector=>document.querySelector(selector);
let month=firstOf(new Date());
let selected=key(new Date());
let activeId=null;
const compact=matchMedia('(max-width:640px)');
compact.addEventListener('change',()=>{$('#day-detail').hidden=!compact.matches;});
$('#day-detail').hidden=!compact.matches;
function showError(message){
  const area=document.querySelector('dialog[open]:last-of-type')||Array.from(document.querySelectorAll('dialog[open]')).pop()||$('.appintro');
  let error=area.querySelector('.account-error');
  if(!error){error=node('p',undefined,'account-error');error.setAttribute('role','alert');area.append(error);}
  error.textContent=message;
}
async function request(path,data){
  try{
    const options=data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','X-A-Punto':'1','X-Cuenta':String(state.user.id)},body:JSON.stringify(data)};
    const response=await fetch('/api/'+path,options);
    if(response.status===401){location.replace('registro.html?modo=entrar');return null;}
    const result=await response.json();
    if(!response.ok){showError(result.error);return null;}
    return result;
  }catch{showError('No se pudo conectar con tu cuenta. Inténtalo otra vez.');return null;}
}
const state=await request('state');
if(!state)throw new Error('Cuenta no disponible');
const tasks=state.tasks;
$('#profile-email').textContent=state.user.email;
$('#logout').onclick=async()=>{if(await request('logout',{}))location.replace('registro.html?modo=entrar');};
addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
function updateProgress(){
  const upcoming=tasks.filter(t=>!t.done && t.date>=key(new Date())).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
  const next=$('#next-up');
  next.replaceChildren();
  if(upcoming){
    const button=node('button',upcoming.title);
    button.onclick=()=>openTaskChat(upcoming.id);
    next.append(button,node('small',new Date(upcoming.date+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})+' · '+upcoming.time));
  }else next.append(node('p','Sin tareas próximas.'));
  const visible=tasks.filter(t=>t.date.startsWith(key(month).slice(0,7)));
  const done=visible.filter(t=>t.done).length;
  $('#counter').textContent=done+' de '+visible.length+' completadas';
  $('#progress').max=visible.length||1;
  $('#progress').value=done;
}
function renderTask(card,t){
  const check=node('input');check.type='checkbox';check.checked=t.done;
  check.setAttribute('aria-label','Marcar como completada: '+t.title);
  check.onchange=async()=>{
    check.disabled=true;
    const updated=await request('complete',{id:t.id,done:check.checked});
    check.disabled=false;
    if(!updated){check.checked=t.done;return;}
    t.done=check.checked;updateProgress();
    for(const entry of document.querySelectorAll('.event')){
      if(entry.dataset.id!==t.id)continue;
      entry.classList.toggle('done',t.done);entry.querySelector('input').checked=t.done;
    }
  };
  card.dataset.id=t.id;
  const title=node('label',undefined,'task-title');
  title.append(check,node('strong',t.title));
  const open=node('button','Abrir chat','open-chat');
  open.setAttribute('aria-label','Abrir chat de '+t.title);
  open.onclick=()=>openTaskChat(t.id);
  card.append(node('small',t.time+' · '+t.kind),title,open);
}
function displayDay(){
  const date=new Date(selected+'T12:00:00');
  $('#day-title').textContent=date.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
  const list=$('#day-items');list.replaceChildren();
  const entries=tasks.filter(t=>t.date===selected).sort((a,b)=>a.time.localeCompare(b.time));
  for(const t of entries){
    const card=node('article',undefined,'event'+(t.done?' done':''));
    card.dataset.kind=t.kind;renderTask(card,t);list.append(card);
  }
  if(!entries.length)list.append(node('p','Tienes este día libre.'));
}
function selectDay(date){
  selected=date;
  $('#day-detail').hidden=false;
  render();
  $('#day-detail').scrollIntoView({block:'nearest'});
  $('#day-title').tabIndex=-1;$('#day-title').focus({preventScroll:true});
}
function render(){
  updateProgress();
  $('#period').textContent=monthName(month);
  renderMonth($('#month'),month,tasks,{renderTask,selectDay,selected,weekStart:state.user.week_start});
  displayDay();
}
const drafts=new Map();
function selectChat(id){
  if(activeId)drafts.set(activeId,$('#message').value);
  activeId=id;
  $('#message').value=drafts.get(id)||'';
  const list=$('#thread-list'),picker=$('#mobile-task');
  list.replaceChildren();picker.replaceChildren();
  for(const task of tasks){
    const button=node('button',task.title,'thread');
    button.dataset.kind=task.kind;
    button.setAttribute('aria-current',String(task.id===id));
    button.onclick=()=>selectChat(task.id);
    list.append(button);
    const option=node('option',task.title);
    option.value=task.id;picker.append(option);
  }
  picker.value=id;
  renderChat();
  $('#context').focus({preventScroll:true});
}
$('#mobile-task').onchange=e=>selectChat(e.target.value);
function renderChat() {
  const task=tasks.find(t=>t.id===activeId);
  $('#context').textContent=task.title;
  $('#task-info').textContent=task.kind+' · '+new Date(task.date+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});
  $('.welcome').hidden=task.history.length>0;
  const messages=$('#messages');messages.replaceChildren();
  for(const [role,message] of task.history){
    const line=node('div',undefined,'chat-line '+role);
    line.append(node('small',role==='user'?(state.user.alias||'Tú'):'A Punto'),node('p',message,'bubble '+role));
    messages.append(line);
  }
  const scroll=$('.study-scroll');scroll.scrollTop=scroll.scrollHeight;
}
function move(date){
  month=firstOf(date);selected=key(date);
  $('#day-detail').hidden=!compact.matches;render();
}
$('#prev').onclick=()=>move(firstOf(month,-1));
$('#next').onclick=()=>move(firstOf(month,1));
$('#today').onclick=()=>move(new Date());
function openTaskChat(id){
  $('#conversation').showModal();selectChat(id);
}
$('#rail-chat').onclick=()=>{
  const task=tasks.find(t=>t.id===activeId)||tasks.find(t=>t.history.length)||tasks[0];
  if(task)openTaskChat(task.id);
  else $('#start-chat').showModal();
};
$('#rail-calendar').onclick=()=>{$('#period').tabIndex=-1;$('#period').focus();};
$('#rail-add').onclick=()=>addTask(selected);
$('#dismiss-start').onclick=()=>$('#start-chat').close();
$('#start-task').onclick=()=>{$('#start-chat').close();addTask(selected,true);};
let chatAfterSave=false;
function addTask(date,fromChat=false){
  chatAfterSave=fromChat;
  $('#task-feedback').textContent='';
  const f=$('#taskform');f.reset();f.elements.date.value=date;
  f.elements.time.value=state.user.study_time;
  f.elements.kind.value=state.user.kind;
  $('#taskdialog').showModal();f.elements.title.focus();
}
$('#add').onclick=()=>addTask(selected);
$('#new-day').onclick=()=>addTask(selected);
$('#close-chat').onclick=()=>$('#conversation').close();
$('#cancel').onclick=()=>$('#taskdialog').close();
$('#taskform').onsubmit=async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  const invalid=Array.from(e.target.elements).find(el=>el.willValidate&&!el.validity.valid);
  if(!data.title.trim()||invalid){
    $('#task-feedback').textContent=!data.title.trim()?'Escribe el nombre de la tarea.':'Revisa el día y la hora.';
    (invalid||e.target.elements.title).focus();return;
  }
  const date=new Date(data.date+'T12:00:00');
  const submit=e.target.querySelector('button.cta');
  if(submit.disabled)return;
  submit.disabled=true;
  const task=await request('tasks',data);
  submit.disabled=false;
  if(!task)return;
  month=firstOf(date);selected=data.date;
  tasks.push(task);$('#day-detail').hidden=false;$('#taskdialog').close();render();if(chatAfterSave)openTaskChat(task.id);
};
const lessons=[
  {match:/fracci/i,explain:'El denominador indica en cuántas partes iguales se divide la unidad. Para sumar, expresa las dos fracciones en partes del mismo tamaño.',ask:'¿Cuánto suman 1/2 y 1/4? Empieza convirtiendo la mitad en cuartos.',answer:/3\s*\/\s*4|tres cuartos/i,review:'Una mitad equivale a dos cuartos. Al añadir otro cuarto, ¿cuántos tienes?'},
  {match:/célula|celula/i,explain:'La célula vegetal tiene orgánulos con funciones distintas. Los cloroplastos captan luz para la fotosíntesis y la pared celular le da soporte.',ask:'¿Qué orgánulo capta la luz en una célula vegetal? Explica cómo ayuda a la planta.',answer:/cloroplast/i,review:'Busca el orgánulo que contiene clorofila. ¿Recuerdas su nombre?'},
  {match:/revoluci[oó]n francesa/i,explain:'Antes de la Revolución francesa, los estamentos tenían derechos y cargas diferentes. La desigualdad fiscal y la crisis financiera aumentaron la tensión.',ask:'¿Cómo pudo influir el reparto de impuestos entre los estamentos en el descontento?',answer:/privilegi|desigual|tercer estado/i,review:'Piensa en el tercer estado. ¿Qué ocurría cuando una parte de la población soportaba más impuestos?'},
  {match:/comentario|lectura/i,explain:'Un comentario conecta una interpretación con palabras concretas del texto. Empieza por la idea central y busca una frase que la apoye.',ask:'Elige una frase de tu lectura. ¿Qué idea transmite y qué palabra te da la pista?',review:'Revisa tu interpretación buscando una cita breve. ¿Qué palabra de esa cita respalda tu idea?'}
];
function reply(t, message) {
  const lesson=lessons.find(x=>x.match.test(t.title));
  if(message==='Ayúdame a dividirlo en pasos')return '1. Dedica 5 minutos a anotar qué necesitas saber sobre «'+t.title+'».\n2. Practica durante 15 minutos con un ejemplo.\n3. Reserva 5 minutos para revisar qué entendiste y apuntar una duda.';
  if(message==='Explícame el tema')return lesson?.explain || 'Para trabajar «'+t.title+'», localiza el concepto principal en tus apuntes. Intenta definirlo con tus palabras y busca un ejemplo que encaje con esa definición.';
  if(message==='Hazme preguntas para practicar')return lesson?.ask || 'Sobre «'+t.title+'», ¿cómo explicarías la idea central a un compañero? Incluye un ejemplo y justifica por qué funciona.';
  if(lesson?.answer?.test(message))return 'Tu intento recoge una idea clave. Ahora justifica ese paso con tus palabras y prueba a aplicarlo a otro ejemplo.';
  return lesson?.review || 'Para revisar tu intento sobre «'+t.title+'», contrástalo con la definición de tus apuntes. ¿Qué detalle apoya tu explicación y qué cambiarías?';
}
async function send(message){
  const t=tasks.find(t=>t.id===activeId);
  const question=message.trim();
  if(!t||!question)return false;
  const answer=reply(t,question);
  if(!await request('message',{id:t.id,question,answer}))return false;
  t.history.push(['user',question],['assistant',answer]);
  if(activeId===t.id)renderChat();
  return true;
}
$('.prompts').onclick=e=>{if(e.target.tagName==='BUTTON')send(e.target.textContent);};
$('#sendform').onsubmit=async e=>{
  e.preventDefault();
  const field=$('#message'),text=field.value,id=activeId,button=e.target.querySelector('button');
  if(button.disabled)return;
  button.disabled=true;
  if(await send(text)&&activeId===id&&field.value===text)field.value='';
  button.disabled=false;
};
render();

$('#message').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
    e.preventDefault();$('#sendform').requestSubmit();
  }
});
const avatars=[['📚','Libros'],['✏️','Lápiz'],['⏰','Reloj'],['⭐','Estrella'],['🎒','Mochila']];
let avatar=state.user.avatar;
function paintAvatar(){
  document.querySelectorAll('[data-avatar]').forEach(el=>el.textContent=avatar);
  for(const el of $('#avatars').children)el.setAttribute('aria-pressed',String(el.textContent===avatar));
}
for(const [symbol,name] of avatars){
  const button=node('button',symbol);button.setAttribute('aria-label',name);
  button.onclick=async()=>{
    if(await request('avatar',{avatar:symbol})){
      avatar=symbol;paintAvatar();$('#profile-status').textContent='Avatar guardado.';
    }
  };
  $('#avatars').append(button);
}
paintAvatar();
document.querySelectorAll('[data-profile]').forEach(button=>button.onclick=()=>{
  for(const name of ['alias','week_start','kind','study_time'])$('#preferences').elements[name].value=state.user[name];
  $('#profile-count').textContent=tasks.length;
  $('#profile-done').textContent=tasks.filter(t=>t.done).length;
  $('#profile-status').textContent='';
  $('#profile').showModal();
});
$('#close-profile').onclick=()=>$('#profile').close();

function displayAlias(){
  $('#profile-title').textContent=state.user.alias||'Mi perfil';
  for(const button of document.querySelectorAll('[data-profile]')){
    button.lastChild.textContent=' '+(state.user.alias||'Mi perfil');
    button.setAttribute('aria-label','Mi perfil');
  }
}
displayAlias();
$('#preferences').onsubmit=async e=>{
  e.preventDefault();
  const form=e.target;
  const settings=Object.fromEntries(new FormData(form));
  settings.alias=settings.alias.trim();
  settings.week_start=Number(settings.week_start);
  if(!form.elements.study_time.validity.valid){
    $('#profile-status').textContent='Elige una hora para tus tareas.';
    form.elements.study_time.focus();return;
  }
  const button=form.querySelector('button[type=submit]');
  button.disabled=true;
  const result=await request('preferences',settings);
  button.disabled=false;
  if(!result)return;
  Object.assign(state.user,settings);
  displayAlias();render();
  if($('#conversation').open)renderChat();
  $('#profile-status').textContent='Ajustes guardados.';
};
