import {catalog} from './biblioteca-catalogo.js';

const search = document.querySelector('#library-search');
const results = document.querySelector('#library-results');
const feature = document.querySelector('#library-feature');
const status = document.querySelector('#library-status');
const simplify = value => value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();

function renderCatalog() {
  const query = simplify(search.value.trim());
  feature.hidden = Boolean(query);
  results.replaceChildren();
  let total = 0;
  for (const [title, links] of catalog) {
    const matches = links.filter(([name, path]) => simplify(name + ' ' + path).includes(query));
    if (!matches.length) continue;
    total += matches.length;
    const section = document.createElement('section');
    const heading = document.createElement('h2');
    heading.textContent = title;
    const list = document.createElement('ul');
    for (const [name, path] of matches) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = new URL(path, 'https://www.examenesdepau.com/');
      link.textContent = name;
      row.append(link);
      list.append(row);
    }
    section.append(heading,list);
    results.append(section);
  }
  status.textContent = query ? (total ? total + ' rutas al archivo' : 'No encontramos esa búsqueda. Prueba con una materia, comunidad o año.') : '';
}
search.addEventListener('input',renderCatalog);
renderCatalog();

document.querySelector(".study-next").hidden = false;
