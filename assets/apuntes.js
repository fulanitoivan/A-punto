const form = document.querySelector('#notes-form');
const status = document.querySelector('#notes-status');
const list = document.querySelector('#notes-list');
const submit = form.querySelector('button');
const progress = form.querySelector('progress');
submit.disabled = true;

function showPack(pack, open = false) {
  const panel = document.createElement('details');
  const label = document.createElement('summary');
  label.textContent = pack.title;
  panel.append(label);
  for (const block of pack.answer.split(/\n+/)) {
    const heading = block.match(/^#{1,6}\s+(.+)/);
    const line = document.createElement(heading ? 'h3' : 'p');
    line.textContent = (heading ? heading[1] : block).replace(/\*\*/g, '');
    panel.append(line);
  }
  panel.open = open;
  list.append(panel);
  if (open) { list.prepend(panel); panel.scrollIntoView({block:'start'}); }
}

async function start() {
  const response = await fetch('/api/notes');
  if (response.status === 401) { location.replace('registro.html?modo=entrar'); return; }
  if (!response.ok) throw new Error('No se pudieron cargar tus repasos.');
  const state = await response.json();
  document.querySelector('#notes-limit').textContent =
    'Hasta ' + state.limit + ' repasos al día según tu plan. Cada generación usa créditos del tutor.';
  state.packs.forEach(pack => showPack(pack));
  submit.disabled = false;
  form.onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(form);
    const file = data.get('file');
    const outputs = data.getAll('outputs');
    if (!outputs.length || !file.size || file.size > 20000000) {
      status.textContent = 'Elige al menos un material y adjunta un archivo de hasta 20 MB.';
      return;
    }
    submit.disabled = true;
    progress.hidden = false;
    status.textContent = 'Leyendo el documento y preparando tu repaso…';
    try {
      const encoded = await new Promise((resolve,reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const result = await fetch('/api/notes', {method:'POST',
        headers:{'Content-Type':'application/json','X-A-Punto':'1','X-Cuenta':String(state.user_id)},
        body:JSON.stringify({file:encoded,file_mime:file.type,file_name:file.name.slice(0,180),
          title:file.name.slice(0,120),subject:data.get('subject'),category:data.get('category'),depth:data.get('depth'),outputs})});
      const pack = await result.json();
      if (!result.ok || pack.error) throw new Error(pack.error || 'No se pudo generar el repaso.');
      status.textContent = 'Repaso guardado.';
      showPack(pack,true);
    } catch (error) {
      status.textContent = error.message || 'No se pudo procesar el archivo.';
    } finally { progress.hidden = true; submit.disabled = false; }
  };
}
start().catch(error => { status.textContent = error.message; });
