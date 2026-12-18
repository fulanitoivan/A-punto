async function showCheckoutStatus() {
  const status = document.querySelector('#checkout-status');
  const params = new URLSearchParams(location.search);
  if (!status || params.get('checkout') !== 'ok') return;

  status.hidden = false;
  status.textContent = 'Estamos comprobando tu suscripción con Stripe…';
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const response = await fetch('/api/billing/config', {cache: 'no-store'});
      const billing = response.ok ? await response.json() : {};
      if (billing.authenticated && ['normal', 'plus'].includes(billing.plan)) {
        const name = billing.plan === 'normal' ? 'Normal' : 'Plus';
        status.textContent = billing.test_mode
          ? `Tu suscripción de prueba a ${name} está activa.`
          : `Tu suscripción a ${name} está activa.`;
        return;
      }
    } catch {
      // Retry while Stripe delivers the subscription event.
    }
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  status.textContent = 'Aún no podemos confirmar tu suscripción. Recarga esta página en unos segundos para comprobarla.';
}

void showCheckoutStatus();

import {node,key,monthName,firstOf,renderMonth} from './mes.js?v=day-add';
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
async function request(path,data,onError=showError){
  try{
    const options=data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','X-A-Punto':'1','X-Cuenta':String(state.user.id)},body:JSON.stringify(data)};
    const response=await fetch('/api/'+path,options);
    if(response.status===401){location.replace('registro.html?modo=entrar');return null;}
    const result=await response.json();
    if(!response.ok){onError(result.error,response.status);return null;}
    return result;
  }catch{onError('No se pudo conectar con tu cuenta. Inténtalo otra vez.');return null;}
}
const state=await request('state');
if(!state){window.finishView?.();throw new Error('Cuenta no disponible');}
const deskFigure=$('#desk-characters');
if(deskFigure)deskFigure.dataset.plan=state.user.plan||'free';
const tasks=state.tasks;
import { setupFocus } from './assets/foco.js';
const focusTask=setupFocus(tasks,request,state.user.id);
state.study_day=await request('study-day',{day:key(new Date())});
$('#profile-email').textContent=state.user.email;
$('#logout').onclick=async()=>{if(await request('logout',{}))location.replace('registro.html?modo=entrar');};
addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
function remainingPercent(used, limit) {
  return Math.max(0, Math.round(100 * (limit - used) / limit));
}
function paintMessageQuota(used=state.user.messages_used||0,limit=state.user.messages_limit||5,monthUsed=state.user.messages_month_used||0,monthLimit=state.user.messages_month_limit||60){
  state.user.messages_used=used;state.user.messages_limit=limit;state.user.messages_month_used=monthUsed;state.user.messages_month_limit=monthLimit;
  const plan={free:'Gratuito',normal:'Normal',plus:'Plus'}[state.user.plan]||'Gratuito';
  $('#message-quota-label').textContent=`Hoy: ${remainingPercent(used,limit)}% disponible · ${plan}`;
  $('#desk-usage-plan').textContent=plan;
  $('#desk-usage-day').textContent=remainingPercent(used,limit)+'%';
  $('#desk-usage-month').textContent=remainingPercent(monthUsed,monthLimit)+'%';
  $('#message-quota').max=limit;$('#message-quota').value=used;
  $('#message-quota').setAttribute('aria-valuetext',`${remainingPercent(used,limit)}% disponible hoy`);
  $('#message-month-label').textContent=`Mes: ${remainingPercent(monthUsed,monthLimit)}% disponible`;
  $('#message-month-quota').max=monthLimit;$('#message-month-quota').value=monthUsed;
  $('#message-month-quota').setAttribute('aria-valuetext',`${remainingPercent(monthUsed,monthLimit)}% disponible este mes`);
}
function paintStreak(){
  const count=state.study_day?.streak||0;
  $('#streak-count').textContent=count;
  $('#streak-copy').textContent=count===1?'día seguido':'días seguidos';
  $('#streak-badge').setAttribute('aria-label',`Racha: ${count} ${count===1?'día':'días'} seguidos`);
}
function paintWeek(){
  const active=new Set((state.study_day?.week||[]).filter(day=>day.active).map(day=>day.day));
  const host=$('#streak-week');host.replaceChildren();
  const today=new Date();
  for(let offset=6;offset>=0;offset--){
    const day=new Date(today.getFullYear(),today.getMonth(),today.getDate()-offset,12);
    const dayKey=key(day),cell=node('span',day.toLocaleDateString('es-ES',{weekday:'narrow'}),'streak-day');
    cell.classList.toggle('active',active.has(dayKey));cell.setAttribute('aria-label',day.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})+(active.has(dayKey)?', actividad registrada':''));
    host.append(cell);
  }
}
const STUDY_CHAT_TITLE = 'Dudas de estudio';
function updateProgress(){
  const plannedTasks = tasks.filter(task => task.title !== STUDY_CHAT_TITLE || task.kind !== 'Estudio');
  const upcoming=plannedTasks.filter(t=>!t.done && t.date>=key(new Date())).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
  const next=$('#next-up');
  next.replaceChildren();
  if(upcoming){
    const button=node('button',upcoming.title);
    button.onclick=()=>openTaskChat(upcoming.id);
    next.append(button,node('small',new Date(upcoming.date+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})+(upcoming.time?' · '+upcoming.time:'')));
  }else {
    const add = node('button','＋ Añadir una tarea');
    add.onclick = () => addTask(selected);
    next.append(node('p','Sin tareas próximas.'), add);
  }
  const visible=plannedTasks.filter(t=>t.date.startsWith(key(month).slice(0,7)));
  const done=visible.filter(t=>t.done).length;
  $('#counter').textContent=visible.length ? done+' de '+visible.length+' completadas' : 'Aún no hay tareas este mes';
  $('#progress').hidden=!visible.length;
  $('#progress').max=visible.length||1;
  $('#progress').value=done;
  paintStreak();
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
  const focus=node('button','◷ Concentración','focus-link');
  focus.onclick=()=>focusTask(t);
  card.append(node('small',(t.time?t.time+' · ':'')+t.kind),title,open,focus);
}
function displayDay(){
  const date=new Date(selected+'T12:00:00');
  $('#day-title').textContent=date.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
  const list=$('#day-items');list.replaceChildren();
  const entries=tasks.filter(t=>t.date===selected).sort((a,b)=>a.time.localeCompare(b.time));
  for(const t of entries){
    const card=node('article',undefined,'event'+(t.done?' done':''));
    card.dataset.kind=t.kind;
    renderTask(card,t);
    if(t.kind==='Examen'){
      const practice=node('a','Practicar con un simulacro ↗','exam-practice');
      practice.href='examen.html';
      card.append(practice);
    }
    list.append(card);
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
  showReminders(tasks, state.user.id);
  updateProgress();
  $('#period').textContent=monthName(month);
  renderMonth($('#month'),month,tasks,{renderTask,selectDay,addDay:addTask,selected,weekStart:state.user.week_start});
  displayDay();
}
const drafts=new Map();
function selectChat(id){
  if(activeId)drafts.set(activeId,$('#message').value);
  activeId=id;
  if(location.pathname==='/chat.html')history.replaceState(history.state,'',chatUrl(id));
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
const chatErrors=new Map();
let mathRenderer;
function appendAnswerText(target, text) {
  const pattern = /(?<!\\)(?:\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)|\$([^$\n]+?)\$)/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    target.append(document.createTextNode(text.slice(cursor, match.index)));
    const formula = match.slice(1).find(value => value !== undefined);
    const display = match[1] !== undefined || match[2] !== undefined;
    const element = node('span', formula, 'chat-math');
    target.append(element);
    mathRenderer ??= import('./assets/vendor/katex/katex.mjs').catch(() => null);
    mathRenderer.then(module => {
      if (!module) return;
      try {
        module.default.render(formula.replace(/\\_(?=[{a-zA-Z0-9])/g, '_'), element, {
          displayMode:display, trust:false, maxExpand:100, maxSize:12
        });
      } catch {
        element.textContent = formula;
      }
    });
    cursor = match.index + match[0].length;
  }
  target.append(document.createTextNode(text.slice(cursor)));
}
function assistantBubble(message){
  const bubble=node('div',undefined,'bubble assistant answer-copy');
  const clean=message.replace(/&(?:#x20|#32|nbsp);/gi,' ')
    .replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, formula => formula.replace(/\r?\n/g, ' '));
  let list;
  for(const raw of clean.split(/\r?\n/)){
    const line=raw.trim();
    if(!line){list=null;continue;}
    const bullet=line.match(/^(?:([•*-])|(\d+)[.)])\s+(.+)$/);
    const heading=line.match(/^#{1,6}\s+(.+)$/);
    let block, content;
    if(bullet){
      const tag=bullet[2]?'ol':'ul';
      if(list?.localName!==tag){list=node(tag);bubble.append(list);}
      block=node('li');
      list.append(block);
      content=bullet[3];
    }else{
      list=null;
      block=node(heading?'h3':'p');
      bubble.append(block);
      content=heading?heading[1]:line;
    }
    const term=content.match(/^([^:*]{2,75}\([^()]+\)):\s/);
    if(term)content='**'+term[1]+'**'+content.slice(term[1].length);
    content.split(/\*\*(.+?)\*\*/).forEach((part,index)=>{
      const target = index % 2 ? node('strong') : block;
      if (target !== block) block.append(target);
      appendAnswerText(target, part);
    });
  }
  return bubble;
}
function renderChat() {
  const task=tasks.find(t=>t.id===activeId);
  $('#context').textContent=task.title;
  $('#task-info').textContent=task.kind+' · '+new Date(task.date+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});
  $('.welcome').hidden=task.history.length>0;
  const messages=$('#messages');messages.replaceChildren();
  for(const [role,message,image,mime,fileName,fileText] of task.history){
    const line=node('div',undefined,'chat-line '+role);
    const author=node('small',undefined,'chat-author');
    if(role==='assistant'){
      const logo=node('img');logo.src='assets/punto.svg';logo.alt='';author.append(logo);
    }else{
      const userAvatar=node('span',avatar,'user-avatar');userAvatar.setAttribute('aria-hidden','true');author.append(userAvatar);
    }
    author.append(document.createTextNode(role==='user'?(state.user.alias||'Tú'):'A Punto'));
    line.append(author);
    if(image&&mime?.startsWith('image/')){const photo=node('img',undefined,'chat-photo');photo.src=`data:${mime};base64,${image}`;photo.alt='Imagen adjunta al mensaje';line.append(photo);}
    const shownFileName=fileName||(mime==='application/pdf'?'Documento PDF':mime?.startsWith('image/')?'Imagen adjunta':mime?.startsWith('text/')?'Documento de texto':null);
    if(shownFileName&&(!mime?.startsWith('image/')||!image)){const badge=node('div',undefined,'file-badge');badge.append(node('span',(mime==='application/pdf'?'📄 ':mime?.startsWith('text/')?'📝 ':mime?.startsWith('image/')?'🖼️ ':'📎 ')+shownFileName));line.append(badge);}
    if(fileText){const excerpt=fileText.length>1200?fileText.slice(0,1200)+'…':fileText;line.append(node('pre',excerpt,'file-excerpt'));}
    if(message)line.append(role==='assistant'?assistantBubble(message):node('p',message,'bubble '+role));
    messages.append(line);
  }
  const notice=$('#chat-send-status');
  notice.textContent=chatErrors.get(activeId)||'';
  notice.hidden=!notice.textContent;
  const scroll=$('.study-scroll');scroll.scrollTop=scroll.scrollHeight;
}
const book = document.querySelector('.desk-content .planner');
let finishTurn;
function paperCopy() {
  const sheet = book.cloneNode(true);
  sheet.classList.add('turn-sheet');
  sheet.querySelector('.binding').remove();
  sheet.querySelectorAll('[id]').forEach(item => item.removeAttribute('id'));
  sheet.inert = true;
  sheet.setAttribute('aria-hidden', 'true');
  sheet.style.height = book.offsetHeight + 'px';
  return sheet;
}

function turnPage(previous, forward) {
  const layer = node('div', undefined, 'page-turn');
  const moving = forward ? previous : paperCopy();
  const shade = node('div', undefined, 'page-shadow');
  const curl = node('div', undefined, 'page-curl');
  if (!forward) layer.append(previous);
  moving.append(curl);
  layer.append(shade, moving);
  book.append(layer);
  const duration = compact.matches ? 420 : 660;
  const timing = {duration, direction:forward ? 'normal' : 'reverse', fill:'both',
    easing:'cubic-bezier(.36,.04,.24,1)'};
  const flip = moving.animate([
    {transform:'rotateX(0deg)', offset:0},
    {transform:'rotateX(12deg) skewX(-.4deg)', offset:.22},
    {transform:'rotateX(48deg) skewX(-1deg)', offset:.54},
    {transform:'rotateX(91deg)', offset:.79},
    {transform:'rotateX(108deg)', offset:1}
  ], timing);
  shade.animate([{opacity:0},{opacity:.32,offset:.28},{opacity:0,offset:.8},{opacity:0}],timing);
  curl.animate([
    {transform:'translateY(100%)',opacity:0},
    {transform:'translateY(48%)',opacity:1,offset:.32},
    {transform:'translateY(-40%)',opacity:.85,offset:.72},
    {transform:'translateY(-100%)',opacity:0}
  ], timing);
  const clear = () => {
    layer.remove();
    if (finishTurn === clear) finishTurn = null;
  };
  finishTurn = clear;
  flip.onfinish = clear;
  layer.addEventListener('animationcancel',clear);
}

function move(date){
  finishTurn?.();
  const nextMonth = firstOf(date);
  const forward = nextMonth > month;
  const animate = nextMonth.getTime() !== month.getTime() && book.animate &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const previous = animate ? paperCopy() : null;
  month=nextMonth;
  selected=key(date);
  $('#day-detail').hidden=!compact.matches;
  render();
  if(previous)turnPage(previous, forward);
}
$('#prev').onclick=()=>move(firstOf(month,-1));
$('#next').onclick=()=>move(firstOf(month,1));
$('#today').onclick=()=>move(new Date());
const conversation=$('#conversation');
function chatUrl(id){
  return '/chat.html?'+new URLSearchParams({tarea:id});
}
function syncChatRoute(){
  if(location.pathname==='/chat.html'){
    const id=new URLSearchParams(location.search).get('tarea');
    if(tasks.some(task=>task.id===id)){
      if(!conversation.open)conversation.showModal();
      selectChat(id);
      document.title='Chat de estudio · A Punto';
      return;
    }
    history.replaceState(null,'','/calendario.html');
  }
  if(conversation.open)conversation.close();
  document.title='Mi calendario · A Punto';
}
function openTaskChat(id){
  history.pushState({fromCalendar:true},'',chatUrl(id));
  syncChatRoute();
}
function closeTaskChat(){
  if(location.pathname!=='/chat.html')return;
  if(history.state?.fromCalendar)history.back();
  else{
    history.replaceState(null,'','/calendario.html');
    syncChatRoute();
  }
}
window.addEventListener('popstate',syncChatRoute);
conversation.addEventListener('cancel',event=>{
  event.preventDefault();
  closeTaskChat();
});
const chatShortcut = $('#rail-chat');
chatShortcut.onclick = async () => {
  const title = STUDY_CHAT_TITLE;
  let task = tasks.find(item => item.title === title && item.kind === 'Estudio');
  if (!task) {
    const status = $('#chat-shortcut-status');
    status.hidden = true;
    chatShortcut.disabled = true;
    try {
      task = await request('tasks', {title, date:key(new Date()), kind:'Estudio', time:''}, message => {
        status.textContent = message;
        status.hidden = false;
      });
      if (!task) return;
      tasks.push(task);
      render();
    } finally {
      chatShortcut.disabled = false;
    }
  }
  openTaskChat(task.id);
};
function addTask(date){
  $('#task-feedback').textContent='';
  const f=$('#taskform');f.reset();f.elements.date.value=date;
  f.elements.time.value='';
  f.elements.kind.value=state.user.kind;
  $('#taskdialog').showModal();f.elements.title.focus();
}
$('#add').onclick=()=>addTask(selected);
$('#new-day').onclick=()=>addTask(selected);
$('#close-chat').onclick=closeTaskChat;
$('#cancel').onclick=()=>$('#taskdialog').close();
$('#taskform').onsubmit=async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  const invalid=Array.from(e.target.elements).find(el=>el.willValidate&&!el.validity.valid);
  if(!data.title.trim()||invalid){
    $('#task-feedback').textContent=!data.title.trim()?'Escribe el nombre de la tarea.':'Revisa el día de la tarea.';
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
  tasks.push(task);$('#day-detail').hidden=false;$('#taskdialog').close();render();
};
let selectedFile=null;
const fileInput=$('#photo-input'),filePreview=$('#photo-preview');
const ACCEPTED=new Set(['image/jpeg','image/png','image/webp','application/pdf','text/plain','text/markdown','text/csv']);
function clearFile(){if(selectedFile?.preview)URL.revokeObjectURL(selectedFile.preview);selectedFile=null;fileInput.value='';filePreview.hidden=true;$('#photo-thumb').removeAttribute('src');$('#photo-name').textContent='';}
let preparingAttachment = false;
fileInput.onchange = () => {
  const file = fileInput.files?.[0];
  if (file) void attachFile(file);
};
conversation.addEventListener('paste', event => {
  if (!event.target.closest('.study-main')) return;
  const image = [...(event.clipboardData?.files ?? [])].find(file => file.type.startsWith('image/'));
  if (!image) return;
  event.preventDefault();
  void attachFile(image, 'Imagen pegada');
});
async function attachFile(file, name = file.name){
  if (preparingAttachment || fileInput.disabled) return;
  if(!ACCEPTED.has(file.type)&&!(/\.(pdf|txt|md|csv)$/i.test(file.name))){showError('Adjunta una imagen, PDF o documento de texto.');clearFile();return;}
  if(file.size>20*1024*1024&&!file.type.startsWith('image/')){showError('Los documentos pueden ocupar hasta 20 MB.');clearFile();return;}
  if(file.size>30*1024*1024&&file.type.startsWith('image/')){showError('La imagen original debe ocupar menos de 30 MB.');clearFile();return;}
  const mime=ACCEPTED.has(file.type)?file.type:({pdf:'application/pdf',txt:'text/plain',md:'text/markdown',csv:'text/csv'}[file.name.split('.').pop().toLowerCase()]||file.type);
  preparingAttachment = true;
  try{
    let blob=file;
    if(mime.startsWith('image/')){
      const bitmap=await createImageBitmap(file);const scale=Math.min(1,1500/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d',{alpha:false}).drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.78));if(!blob||blob.size>2_000_000)throw new Error('size');
    }
    const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob);});
    if (selectedFile?.preview) URL.revokeObjectURL(selectedFile.preview);
    selectedFile={data,mime:mime.startsWith('image/')?'image/jpeg':mime,preview:mime.startsWith('image/')?URL.createObjectURL(blob):null,name,text:mime.startsWith('text/')?await file.text():null};
    if(selectedFile.text&&selectedFile.text.length>60000)selectedFile.text=selectedFile.text.slice(0,60000);
    if(selectedFile.text){const textBytes=new TextEncoder().encode(selectedFile.text);let binary='';for(const byte of textBytes)binary+=String.fromCharCode(byte);selectedFile.data=btoa(binary);}
    if(selectedFile.preview)$('#photo-thumb').src=selectedFile.preview;else $('#photo-thumb').removeAttribute('src');
    $('#photo-name').textContent=name;filePreview.hidden=false;
  }catch{clearFile();showError('No se pudo preparar ese archivo. Prueba con otro.');}
  finally { preparingAttachment = false; }
}
$('#remove-photo').onclick=clearFile;
function makeChatLine(role,text,file){
  const line=node('div',undefined,'chat-line '+role);
  const author=node('small',undefined,'chat-author');
  if(role==='assistant'){const logo=node('img');logo.src='assets/punto.svg';logo.alt='';author.append(logo,document.createTextNode('A Punto'));}
  else{const icon=node('span',avatar,'user-avatar');icon.setAttribute('aria-hidden','true');author.append(icon,document.createTextNode(state.user.alias||'Tú'));}
  line.append(author);
  if(file?.preview){const image=node('img',undefined,'chat-photo');image.src=file.preview;image.alt='Imagen adjunta al mensaje';line.append(image);}
  if(file?.name&& !file?.preview){const badge=node('div',undefined,'file-badge');badge.append(node('span',(file.mime==='application/pdf'?'📄 ':file.mime?.startsWith('text/')?'📝 ':'📎 ')+file.name));line.append(badge);}
  if(file?.text){line.append(node('pre',file.text.slice(0,1200)+(file.text.length>1200?'…':''),'file-excerpt'));}
  if(text)line.append(node('p',text,'bubble '+role));
  return line;
}
async function send(message,file=selectedFile){
  const task=tasks.find(t=>t.id===activeId),question=message.trim();
  if(!task||(!question&&!file))return false;
  const taskId=task.id,scroll=$('.study-scroll'),button=$('#sendform button'),field=$('#message');
  const fileCopy=file?{...file}:null;
  const userEntry=['user',question||`Adjunto: ${fileCopy.name}`,fileCopy?.data||null,fileCopy?.mime||null,fileCopy?.name||null,fileCopy?.text||null];
  // Añade y pinta el mensaje en el historial antes de esperar la respuesta del servidor.
  if(preparingAttachment || $('#sendform button').disabled)return false;
  chatErrors.delete(taskId);
  task.history.push(userEntry);if(activeId===taskId)renderChat();
  button.disabled=true;field.disabled=true;fileInput.disabled=true;
  const thinking=node('div',undefined,'chat-line assistant pending-answer');
  const author=node('small',undefined,'chat-author'),logo=node('img');logo.src='assets/punto.svg';logo.alt='';author.append(logo,document.createTextNode('A Punto'));
  thinking.append(author,node('p','Pensando…','bubble assistant'));$('#messages').append(thinking);scroll.scrollTop=scroll.scrollHeight;
  let failure='';
  const result=await request('ask',{id:taskId,question,file:file?.data,file_mime:file?.mime,file_name:file?.name},message=>{failure=message;});
  thinking.remove();button.disabled=false;field.disabled=false;fileInput.disabled=false;
  if(!result || result.error){
    const index=task.history.indexOf(userEntry);
    if(index>=0)task.history.splice(index,1);
    if(result?.error || failure)chatErrors.set(taskId,result?.error || failure);
    if(activeId===taskId)renderChat();
    return false;
  }
  if(result.usage)paintMessageQuota(result.usage.used,result.usage.limit,result.usage.month_used,result.usage.month_limit);
  task.history.push(['assistant',result.answer,null,null,null,null]);
  if(activeId===taskId)renderChat();
  if(selectedFile===file&&file)clearFile();
  return true;
}
$('#sendform').onsubmit=async e=>{
  e.preventDefault();const field=$('#message'),text=field.value;
  if($('#sendform button').disabled||(!text.trim()&&!selectedFile))return;
  const taskId=activeId;
  field.value='';
  if(!await send(text)){
    if(activeId===taskId)field.value=text;
    else drafts.set(taskId,text);
  }
};
let avatar=state.user.avatar;
render();
syncChatRoute();
if(new URLSearchParams(location.search).get("abrir")==="chat") $('#rail-chat').click();
const focusId=new URLSearchParams(location.search).get("foco");
if(focusId&&!conversation.open)focusTask(tasks.find(t=>t.id===focusId));
window.finishView?.();
const streakDialog=$('#streak-show');
function showStreak(){
  const days=state.study_day?.streak||0;
  $('#streak-heading').textContent=days===1?'1 día de racha':`${days} días de racha`;
  streakDialog.showModal();
  import('./assets/streak-flame.js').then(({playFlame})=>playFlame(streakDialog)).catch(()=>{});
}
$('#streak-badge').onclick=showStreak;
if(state.study_day?.new_day && !conversation.open && matchMedia("(min-width: 701px)").matches)showStreak();

const calendarMenu=$('.calendar-menu');
calendarMenu.querySelector('summary').addEventListener('click',event=>{
  if(!calendarMenu.open || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  event.preventDefault();
  if(calendarMenu.classList.contains('closing'))return;
  calendarMenu.classList.add('closing');
  const panel=calendarMenu.querySelector('nav');
  panel.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-13px)'}],
    {duration:190,easing:'ease-in',fill:'forwards'}).finished.then(()=>{
      calendarMenu.open=false;
      calendarMenu.classList.remove('closing');
      panel.getAnimations().forEach(animation=>animation.cancel());
    });
});

$('#message').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
    e.preventDefault();$('#sendform').requestSubmit();
  }
});
const avatars=[['📚','Libros'],['✏️','Lápiz'],['⏰','Reloj'],['⭐','Estrella'],['🎒','Mochila']];
function paintAvatar(){
  document.querySelectorAll('[data-avatar]').forEach(el=>el.textContent=avatar);
  for(const el of $('#avatars').children)el.setAttribute('aria-pressed',String(el.textContent===avatar));
}
for(const [symbol,name] of avatars){
  const button=node('button',symbol);button.setAttribute('aria-label',name);
  button.onclick=async()=>{
    if(await request('avatar',{avatar:symbol})){
      avatar=symbol;paintAvatar();$('#profile-status').textContent='Avatar guardado.';
      if($('#conversation').open)renderChat();
    }
  };
  $('#avatars').append(button);
}
paintAvatar();
paintMessageQuota();
document.querySelectorAll('[data-profile]').forEach(button=>button.onclick=()=>{
  for(const name of ['alias','week_start','kind','study_time'])$('#preferences').elements[name].value=state.user[name];
  $('#profile-count').textContent=tasks.length;
  $('#profile-done').textContent=tasks.filter(t=>t.done).length;
  const planNames={free:'Gratuito',normal:'Normal',plus:'Plus'};
  $('#profile-plan').textContent=planNames[state.user.plan]||'Gratuito';
  $('#profile-messages-left').textContent=`${remainingPercent(state.user.messages_used||0,state.user.messages_limit||5)}% hoy · ${remainingPercent(state.user.messages_month_used||0,state.user.messages_month_limit||60)}% este mes`;
  $('#billing-manage').hidden=!state.user.stripe_customer;
  paintMessageQuota();
  $('#profile-streak-count').textContent=state.study_day?.streak||0;
  paintWeek();
  $('#profile-status').textContent='';
  $('#profile').showModal();
});
$('#close-profile').onclick=()=>$('#profile').close();
$('#billing-manage').onclick=async()=>{const result=await request('billing/portal',{});if(result?.url)location.assign(result.url);};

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

const viewport = window.visualViewport;
if (viewport) {
  const mobileChat = matchMedia('(max-width: 700px)');
  const chatScroll = conversation.querySelector('.study-scroll');
  let viewportFrame = 0;
  function fitChatToViewport() {
    cancelAnimationFrame(viewportFrame);
    viewportFrame = requestAnimationFrame(() => {
      if (!conversation.open || !mobileChat.matches) return;
      const atEnd = chatScroll.scrollHeight - chatScroll.scrollTop - chatScroll.clientHeight < 48;
      const keyboardOpen = document.activeElement === $('#message') &&
        document.documentElement.clientHeight - viewport.height > 100 && viewport.scale === 1;
      conversation.style.setProperty('--chat-height', Math.floor(viewport.height) + 'px');
      conversation.style.setProperty('--chat-top', Math.max(0, viewport.offsetTop) + 'px');
      conversation.classList.toggle('keyboard-open', keyboardOpen);
      if (atEnd) chatScroll.scrollTop = chatScroll.scrollHeight;
    });
  }
  viewport.addEventListener('resize', fitChatToViewport);
  viewport.addEventListener('scroll', fitChatToViewport);
  conversation.addEventListener('focusin', fitChatToViewport);
  conversation.addEventListener('focusout', fitChatToViewport);
  new MutationObserver(fitChatToViewport).observe(conversation, {
    attributes:true, attributeFilter:['open']
  });
  mobileChat.addEventListener('change', fitChatToViewport);
  fitChatToViewport();
}

import { welcome } from './assets/bienvenida.js';
welcome();

import { showReminders } from './assets/recordatorios.js';
const requestedTask = new URLSearchParams(location.search).get("task");
if(requestedTask && tasks.some(task=>task.id===requestedTask)) openTaskChat(requestedTask);
