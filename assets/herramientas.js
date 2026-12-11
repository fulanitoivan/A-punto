const search = document.querySelector(".find input");
const sections = [...document.querySelectorAll(".picker main section")];
const intents = [...document.querySelectorAll(".intents a")];
const matches = document.querySelector("#matches");
function normalize(value) {
  return value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
function show() {
  const query = normalize(search.value.trim());
  const selected =
    sections.find((section) => "#" + section.id === location.hash) ||
    sections[0];
  let total = 0;
  for (const section of sections) {
    let count = 0;
    for (const link of section.querySelectorAll(".choices a")) {
      link.hidden = !normalize(
        [section.querySelector("h2"), ...link.querySelectorAll("strong,span")]
          .map((node) => node.textContent)
          .join(" "),
      ).includes(query);
      if (!link.hidden) count++;
    }
    total += count;
    section.hidden = query ? !count : section !== selected;
  }
  for (const link of intents) {
    if (!query && link.hash === "#" + selected.id)
      link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  document.querySelectorAll(".volume").forEach((volume, i) => {
    volume.classList.toggle("chosen", !query && sections[i] === selected);
  });
  matches.textContent = query
    ? total
      ? total +
        (total === 1 ? " herramienta encontrada" : " herramientas encontradas")
      : "Sin resultados. Prueba con «apuntes», «tareas» o «examen»."
    : "";
}
for (const link of intents)
  link.onclick = (event) => {
    event.preventDefault();
    search.value = "";
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    show();
  };
window.addEventListener("popstate", show);
search.addEventListener("input", show);
show();
