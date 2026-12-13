import { mixer } from "./ambiente.js";
import { institutosOficiales } from "./institutos-oficiales.js?v=mas-centros";
import { asignaturas, institutos, suggest, universidades } from "./catalogo-estudio.js?v=mas-centros";
const $ = (s) => document.querySelector(s),
  root = $("#content"),
  status = $("#status"),
  page = document.body.dataset.page;
let state;
function el(parent, tag, text = "", cls = "") {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  parent.append(e);
  return e;
}
function link(parent, label, url) {
  const a = el(parent, "a", label, "pill");
  a.href = url;
  return a;
}
function button(parent, label, action) {
  const b = el(parent, "button", label, "pill");
  b.type = "button";
  b.onclick = async () => {
    b.disabled = true;
    try {
      await action();
    } catch (e) {
      status.textContent = e.message;
    } finally {
      b.disabled = false;
    }
  };
  return b;
}
async function api(path, body) {
  const r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: {
            "X-A-Punto": "1",
            "X-Cuenta": String(state.uid),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      : {},
  );
  if (r.status === 401) location.replace("registro.html?modo=entrar");
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "Vuelve a intentarlo.");
  return result;
}
function card(title, detail) {
  const row = el(root, "article");
  const copy = el(row, "div");
  el(copy, "h2", title);
  el(copy, "p", detail);
  return row;
}
function goals() {
  const done = state.counts.filter((v, i) => v >= state.targets[i]).length;
  $("#subtitle").textContent =
    done + " de 3 objetivos · " + done * 10 + " XP hoy";
  const labels = ["Concentración", "Entrega un examen", "Repasa tus fallos"];
  const urls = [
    "calendario.html?foco=1",
    "examen.html",
    "progreso.html#fallos",
  ];
  labels.forEach((label, i) => {
    const n = state.counts[i],
      goal = state.targets[i];
    const row = card(
      label,
      i === 0
        ? Math.floor(n / 60) + " de 15 minutos"
        : n + " de " + goal + (i === 2 ? " aciertos" : " entregados"),
    );
    const bar = el(row.firstChild, "progress");
    bar.max = goal;
    bar.value = n;
    bar.setAttribute("aria-label", label);
    if (n >= goal) {
      row.classList.add("done");
      el(row, "b", "✓ +10 XP");
    } else link(row, "Empezar ↗", urls[i]);
  });
  link(root, "Ver mi nivel · " + state.xp + " XP", "progreso.html");
}
function form(fields, label, submit) {
  const f = el(root, "form");
  f.innerHTML = fields;
  const b = el(f, "button", label, "cta");
  f.onsubmit = async (e) => {
    e.preventDefault();
    b.disabled = true;
    try {
      await submit(Object.fromEntries(new FormData(f)));
      await load();
    } catch (e) {
      status.textContent = e.message;
    } finally {
      b.disabled = false;
    }
  };
  return f;
}
let folderNavigation;
function subjects() {
  $("#subtitle").textContent =
    "Guarda tus apuntes, tareas y exámenes por asignatura.";
  const createFolder = form(
    '<input name="name" aria-label="Asignatura" maxlength="48" placeholder="Nombre de la asignatura" required>',
    "Crear carpeta",
    (d) => api("subject", d),
  );
  const items = [
    ...state.tasks.map((t) => ({ ...t, type: "task" })),
    ...state.packs.map((p) => ({ ...p, type: "pack" })),
  ];
  const browser = el(root, "section", "", "subject-browser");
  const folders = el(browser, "div", "", "folders");
  const list = el(browser, "div");
  function readFolder() {
    const params = new URLSearchParams(location.hash.slice(1));
    if (params.get("vista") === "sin-clasificar") return "";
    const name = params.get("carpeta");
    return state.subjects.includes(name) ? name : null;
  }
  let selected = readFolder();
  function openFolder(name) {
    const params = new URLSearchParams();
    if (name === "") params.set("vista", "sin-clasificar");
    else if (name !== null) params.set("carpeta", name);
    history.pushState(null, "", params.size ? "#" + params : location.pathname + location.search);
    syncFolder();
    browser.querySelector("h2")?.focus({preventScroll:true});
  }

  const lookup = document.createElement("section");
  lookup.className = "notes-lookup";
  browser.after(lookup);
  el(lookup, "h2", "Buscar apuntes");
  const unlocked = state.subjects.length > 0;
  if (!unlocked) {
    const gate = el(lookup, "div", "", "folder-gate");
    const art = el(gate, "div", "", "folder-gate-art");
    art.setAttribute("aria-hidden", "true");
    for (const piece of ["back", "paper", "front"]) el(art, "span", "", piece);
    const copy = el(gate, "div");
    el(copy, "h3", "Primero, crea una carpeta");
    el(copy, "p", "Así tendrás dónde guardar los apuntes que encuentres.");
    button(copy, "Crear mi primera carpeta", () => {
      createFolder.elements.name.focus();
    });
  }
  const searchPanel = el(lookup, "div");
  searchPanel.hidden = !unlocked;
  el(searchPanel, "p", "Encuentra apuntes publicados en Studocu y otras webs.");
  const search = el(searchPanel, "form");
  const subject = el(el(search, "label", "Asignatura"), "input");
  subject.required = true;
  subject.maxLength = 100;
  const school = el(el(search, "label", "Universidad o instituto (opcional)"), "input");
  school.maxLength = 120;
  suggest(subject, [...state.subjects, ...asignaturas], "apunto-subjects");
  suggest(school, [...universidades, ...institutos, ...institutosOficiales], "apunto-centers");
  const submit = el(search, "button", "Buscar apuntes", "pill");
  submit.type = "submit";
  const quota = el(searchPanel, "small");
  const paintQuota = () => {
    const {used, limit} = state.search_quota;
    quota.textContent = limit === null ? "Cada búsqueda usa 1 crédito." :
      `${Math.max(0, limit - used)} de ${limit} búsquedas disponibles este mes · 1 crédito por búsqueda`;
  };
  paintQuota();
  el(searchPanel, "small", "La asignatura y el centro se envían a Brave Search.");
  const searchStatus = el(searchPanel, "p");
  searchStatus.setAttribute("role", "status");
  const results = el(searchPanel, "div", "", "lookup-results");
  search.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = subject.value.trim();
    if (!unlocked || !name || submit.disabled) return;
    submit.disabled = true;
    searchStatus.textContent = "Buscando apuntes…";
    results.replaceChildren();
    try {
      const data = await api("study-search", { subject: name, center: school.value.trim() });
      state.search_quota = data.quota;
      paintQuota();
      searchStatus.textContent = data.results.length
        ? (data.fallback
          ? "No encontramos apuntes del centro. Estos son materiales generales de la asignatura."
          : "Resultados de la búsqueda")
        : "No encontramos apuntes. Prueba con otro nombre de asignatura o un tema concreto.";
      for (const result of data.results) {
        const card = el(results, "article");
        const copy = el(card, "div");
        const title = el(copy, "a", result.title);
        title.href = result.url;
        title.target = "_blank";
        title.rel = "noopener noreferrer";
        el(copy, "small", result.source);
        el(copy, "p", result.description);
        if (state.subjects.length) {
          const folder = folderSelect(card);
          button(card, "Guardar apunte", async () => {
            await saveNote({folder:folder.value, title:result.title, url:result.url});
            searchStatus.textContent = "Apunte guardado en " + folder.value + ".";
          });
        } else {
          el(card, "small", "Crea una carpeta para guardar este enlace.");
        }
      }
    } catch (error) {
      searchStatus.textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  });
  subject.value = selected || "";
  function syncFolder() {
    selected = readFolder();
    subject.value = selected || "";
    draw();
  }
  folderNavigation?.abort();
  folderNavigation = new AbortController();
  window.addEventListener("popstate", syncFolder, {signal:folderNavigation.signal});
  function folderSelect(parent) {
    const field = el(parent, "select");
    field.setAttribute("aria-label", "Carpeta para guardar");
    for (const name of state.subjects) field.add(new Option(name, name));
    if (selected) field.value = selected;
    return field;
  }
  async function saveNote(note) {
    const saved = await api("saved-note", note);
    state.saved_notes = state.saved_notes.filter(item => item.folder !== saved.folder || item.url !== saved.url);
    state.saved_notes.push(saved);
    draw();
  }
  function folderReview(parent, folder) {
    const details = el(parent, "details", "", "folder-add-note");
    el(details, "summary", "Repasar esta asignatura con IA");
    const review = el(details, "form", "", "folder-review-form");
    el(review, "p", "Genera 5 preguntas a partir de un fragmento o archivo. Puedes repetirlas cuando quieras.");
    el(review, "small", "Tests nuevos al día: Gratis 1 · Normal 3 · Plus 6. La generación usa créditos del tutor.");
    const fragment = el(el(review, "label", "Pega un fragmento de tus apuntes"), "textarea");
    fragment.rows = 4;
    fragment.maxLength = 20000;
    const upload = el(el(review, "label", "O sube un PDF o una foto"), "input");
    upload.type = "file";
    upload.accept = "application/pdf,image/jpeg,image/png,image/webp";
    const submit = el(review, "button", "Generar test", "pill");
    submit.type = "submit";
    const feedback = el(review, "p");
    feedback.setAttribute("role", "status");
    review.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      const text = fragment.value.trim();
      const file = upload.files[0];
      if ((!text && !file) || (text && file)) {
        feedback.textContent = "Elige un archivo o pega un fragmento.";
        return;
      }
      const source = file || new File([text], "Apuntes.txt", {type:"text/plain"});
      if (source.size > 25_000_000) {
        feedback.textContent = "El archivo debe ocupar como máximo 25 MB.";
        return;
      }
      submit.disabled = true;
      feedback.textContent = "Preparando tus cinco preguntas…";
      try {
        const encoded = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.onerror = reject;
          reader.readAsDataURL(source);
        });
        const pack = await api("notes", {
          review_folder:folder, subject:folder, title:"Repaso de " + folder,
          category:"Apuntes", depth:"Breve", outputs:["quiz"],
          file:encoded, file_name:source.name.slice(0,180), file_mime:source.type,
        });
        const item = {...pack, id:String(pack.id), type:"pack", subject:folder, folder_review:true};
        items.unshift(item);
        state.links["pack" + pack.id] = folder;
        if (selected === folder) {
          draw();
          status.textContent = "Test guardado. ";
          const action = link(status, "Empezar el test ↗", "apuntes.html?material=" + pack.id + "&repaso=1");
          action.focus();
        }
      } catch (error) {
        feedback.textContent = error.message || "No se pudo leer el archivo.";
      } finally {
        submit.disabled = false;
      }
    };
  }
  function draw() {
    folders.replaceChildren();
    list.replaceChildren();
    const owner = (t) =>
      state.links[t.type + t.id] ??
      (state.subjects.includes(t.subject) ? t.subject : "");
    folders.hidden = selected !== null;
    list.hidden = selected === null;
    if (selected === null) {
      const heading = el(folders, "h2", "Mis carpetas");
      heading.tabIndex = -1;
      for (const name of [...state.subjects, ""]) {
        const count = items.filter(item => owner(item) === name).length +
          state.saved_notes.filter(note => note.folder === name).length;
        const tile = button(folders, name || "Sin clasificar", () => openFolder(name));
        el(tile, "small", count + (count === 1 ? " material" : " materiales"));
      }
      return;
    }
    const bar = el(list, "div", "", "folder-heading");
    button(bar, "← Mis carpetas", () => openFolder(null));
    const heading = el(bar, "h2", selected || "Sin clasificar");
    heading.tabIndex = -1;
    if (selected) {
      folderReview(list, selected);
      const details = el(list, "details", "", "folder-add-note");
      el(details, "summary", "Añadir enlace");
      const add = el(details, "form", "", "save-note-form");
      const title = el(el(add, "label", "Título del apunte"), "input");
      title.required = true;
      title.maxLength = 220;
      const url = el(el(add, "label", "Enlace al apunte"), "input");
      url.type = "url";
      url.required = true;
      url.maxLength = 2048;
      const save = el(add, "button", "Añadir enlace", "pill");
      save.type = "submit";
      add.onsubmit = async event => {
        event.preventDefault();
        if (save.disabled) return;
        save.disabled = true;
        try {
          await saveNote({folder:selected, title:title.value, url:url.value});
          status.textContent = "Enlace guardado.";
        } catch (error) {
          status.textContent = error.message;
        } finally {
          save.disabled = false;
        }
      };
    }
    const saved = state.saved_notes.filter(note => note.folder === selected);
    for (const note of saved) {
      const row = el(list, "article", "", "saved-note");
      const copy = el(row, "div");
      el(copy, "small", "Apunte guardado");
      const anchor = el(copy, "a", note.title);
      anchor.href = note.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      button(row, "Quitar enlace", async () => {
        await api("saved-note", {...note, remove:true});
        state.saved_notes = state.saved_notes.filter(item => item !== note);
        draw();
      });
    }
    const current = items.filter((t) => owner(t) === selected);
    if (!current.length && !saved.length)
      el(
        list,
        "p",
        selected
          ? "Desde «Sin clasificar» puedes mover materiales a esta carpeta."
          : "Aquí aparecerán tus tareas y materiales pendientes de clasificar.",
      );
    for (const t of current) {
      const row = el(list, "article"),
        copy = el(row, "div");
      el(
        copy,
        "small",
        t.kind ? t.kind + " · " + t.date : t.exam ? "Examen" : "Apuntes",
      );
      el(copy, "h2", t.title);
      const select = el(row, "select");
      select.setAttribute("aria-label", "Carpeta de " + t.title);
      for (const name of ["", ...state.subjects])
        select.add(new Option(name || "Sin clasificar", name));
      select.value = selected;
      select.onchange = async () => {
        select.disabled = true;
        try {
          await api("link", {
            kind: t.type,
            item: t.id,
            subject: select.value,
          });
          state.links[t.type + t.id] = select.value;
          draw();
        } catch (e) {
          status.textContent = e.message;
          select.disabled = false;
          select.value = selected;
        }
      };
      link(
        row,
        t.kind ? "Concentración" : "Abrir",
        t.kind
          ? "calendario.html?foco=" + t.id
          : (t.exam ? "examen" : "apuntes") + ".html?material=" + t.id + (t.folder_review ? "&repaso=1" : ""),
      );
    }
  }
  draw();
}
function countdown() {
  $("#subtitle").textContent = "Tus próximos exámenes del calendario.";
  const f = form(
    '<input required maxlength="80" name="title" placeholder="Nombre del examen" aria-label="Nombre del examen"><input type="date" name="date" required aria-label="Fecha">',
    "Añadir al calendario",
    (d) => api("tasks", { ...d, kind: "Examen" }),
  );
  f.elements.date.min = state.today;
  const upcoming = state.tasks.filter(
    (t) => t.kind === "Examen" && !t.done && t.date >= state.today,
  );
  if (!upcoming.length)
    el(root, "p", "Añade un examen para iniciar la cuenta atrás.");
  for (const t of upcoming) {
    const days = (Date.parse(t.date) - Date.parse(state.today)) / 86400000;
    const row = card(
      t.title,
      t.date.split("-").reverse().join("/") + " " + t.time,
    );
    el(
      row,
      "strong",
      days === 0 ? "Hoy" : days === 1 ? "Mañana" : days + " días",
    );
    link(row, "Estudiar", "calendario.html?foco=" + t.id);
  }
  link(root, "Planificar por temas ↗", "progreso.html#plan");
}
function island() {
  const level = Math.min(6, 1 + Math.floor(state.xp / 100));
  $("#subtitle").textContent =
    "Nivel " +
    level +
    " · " +
    state.xp +
    " XP · " +
    Math.floor(state.seconds / 60) +
    " minutos de estudio";
  const pieces = [
    ["tree", "Pino", "Desde el inicio", true],
    ["flower", "Flores", "15 minutos de concentración", state.seconds >= 900],
    ["house", "Cabaña", "Aprueba un examen", state.passed > 0],
    ["tower", "Faro", "Alcanza el nivel 3", level >= 3],
  ];
  const layout = { tree: 0, flower: 1, house: 2, tower: 3, ...state.layout };
  const active = pieces.filter((p) => p[3]).map((p) => p[0]);
  const controls = el(root, "div", "", "rotate");
  let scene;
  button(controls, "↶ Girar", () => scene?.turn(-1));
  button(controls, "Girar ↷", () => scene?.turn(1));
  for (const [key, name, detail, ready] of pieces) {
    const row = card(name, detail);
    if (ready)
      button(row, "Mover ↻", async () => {
        if (!scene) return;
        const next = { ...layout };
        do {
          next[key] = (next[key] + 1) % 6;
        } while (active.some((k) => k !== key && layout[k] === next[key]));
        await api("island", { layout: next });
        Object.assign(layout, next);
        scene.place(layout);
      });
    else el(row, "b", "Por desbloquear");
  }
  return { level, layout, active, attach: (s) => (scene = s) };
}
async function load() {
  state = await api("studio");
  root.replaceChildren();
  let config = {};
  if (page === "objetivos") goals();
  if (page === "asignaturas") subjects();
  if (page === "cuenta-atras") countdown();
  if (page === "isla") config = island();
  if (page === "ambiente") {
    $("#subtitle").textContent =
      "Combina sonidos y ajusta cada volumen. Tu mezcla se guarda en este dispositivo.";
    mixer(el(root, "div", "", "sound"), state.uid);
    link(root, "Abrir Concentración ↗", "calendario.html?foco=1");
  }
  if (!$("#art canvas"))
    await import("./escenas.js")
      .then((m) => {
        $("#cover").hidden = false;
        const scene = m.mount($("#art"), page, config);
        config.attach?.(scene);
      })
      .catch(() => ($("#art").textContent = "✦"));
  status.textContent = "";
  $("#cover").hidden = false;
}
load().catch(error => {
  status.textContent = error.message;
}).finally(() => {
  status.classList.remove("study-loader");
  document.querySelector(".study-next").hidden = false;
});
