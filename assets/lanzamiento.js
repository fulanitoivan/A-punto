const $ = selector => document.querySelector(selector);
const status = $('#feedback-status');
async function api(path, body, uid) {
  const options = body ? {method:'POST', headers:{'Content-Type':'application/json','X-A-Punto':'1', ...(uid ? {'X-Cuenta':String(uid)} : {})},body:JSON.stringify(body)} : {};
  const response = await fetch('/api/'+path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}
function submit(form, action) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    status.textContent = 'Un momento…';
    try { await action(Object.fromEntries(new FormData(form))); }
    catch (error) { status.textContent = error.message || 'No se pudo conectar.'; }
    finally { button.disabled = false; }
  });
}
const reset = $('#reset-form');
if (reset) {
  const token = new URLSearchParams(location.hash.slice(1)).get('token');
  if (token) {
    reset.elements.email.disabled = true;
    reset.elements.email.parentElement.hidden = true;
    reset.elements.password.disabled = false;
    reset.elements.password.required = true;
    reset.elements.password.parentElement.hidden = false;
    reset.querySelector('button').textContent = 'Guardar contraseña';
    $('#intro').textContent = 'Elige una nueva contraseña.';
  }
  submit(reset, async data => {
    await api(token ? 'reset-password' : 'reset-request', token ? {...data,token} : data);
    status.textContent = token ? 'Contraseña guardada. Ya puedes iniciar sesión.' : 'Si existe una cuenta con ese correo, recibirás un enlace.';
    reset.hidden = true;
  });
}
const feedback = $('#feedback-form');
if (feedback) submit(feedback, async data => {
  const account = await api('billing/config');
  if (!account.authenticated) { location.href='/registro.html?modo=entrar'; return; }
  await api('feedback',data,account.user_id);
  feedback.reset();
  status.textContent = 'Gracias, tu comentario se ha enviado.';
});
if ($('#metrics')) {
  function row(parent, title, detail) {
    const card = document.createElement('article');
    const heading = document.createElement('strong');
    const copy = document.createElement('p');
    heading.textContent = title;
    copy.textContent = detail;
    card.append(heading,copy);
    parent.append(card);
  }
  try {
    const data = await api('admin');
    row($('#metrics'), 'Usuarios registrados', data.plans.reduce((sum,p)=>sum+p.total,0));
    row($('#metrics'), 'Activos · 7 días', data.active);
    for (const plan of data.plans) row($('#metrics'),plan.plan,plan.total);
    for (const day of data.usage) row($('#usage'), day.day, day.used+' créditos');
    for (const error of data.errors) row($('#errors'),error.day+' · HTTP '+error.status,error.total+' incidencias');
    for (const item of data.feedback) row($('#feedback-list'),item.category+' · '+new Date(item.created*1000).toLocaleDateString('es'),item.message);
    for (const id of ['usage','errors','feedback-list']) if (!$('#'+id).children.length) $('#'+id).textContent='Sin registros todavía.';
  } catch (error) { status.textContent=error.message; }
}
