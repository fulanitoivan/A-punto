const root = document.querySelector("main"),
  input = document.querySelector("#upload");
let state, file, category, depth, subject, outputs, format, voice, language;
const languages = {
  auto: "Detectar automáticamente",
  es: "Español",
  ca: "Català",
  en: "English",
  fr: "Français",
  gl: "Galego",
  eu: "Euskara",
};
const names = { summary: "Apuntes", cards: "Tarjetas", quiz: "Test" };
function el(parent, tag, text = "", cls = "") {
  const n = document.createElement(tag);
  n.className = cls;
  n.textContent = text;
  parent.append(n);
  return n;
}
function btn(parent, label, action, cls = "") {
  const b = el(parent, "button", label, cls);
  b.onclick = action;
  return b;
}
function page(label, title, back, ratio) {
  window.speechSynthesis?.cancel();
  root.replaceChildren();
  root.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  const box = el(root, "section"),
    row = el(box, "div", "", "row");
  if (back) btn(row, "← Volver", back);
  el(row, "strong", label);
  if (ratio != null) {
    const bar = el(box, "progress");
    bar.value = ratio;
    bar.setAttribute("aria-label", label);
  }
  el(box, "h1", title);
  return box;
}
function book(parent, label, i) {
  const art = el(parent, "span", "", "book");
  art.setAttribute("aria-hidden", "true");
  art.style.setProperty(
    "--cover",
    ["#fa5147", "#9272ed", "#ffb932", "#459c88"][i % 4],
  );
  el(art, "i", label);
}
function home() {
  input.value = "";
  const box = page("Biblioteca privada", "Mis apuntes.");
  const exhausted = state.used >= state.limit;
  const drop = btn(box, "", () => input.click(), "drop");
  drop.disabled = exhausted;
  book(drop, "✱", 0);
  const copy = el(drop, "span");
  el(copy, "b", "Sube apuntes o fotos");
  el(copy, "small", "PDF, JPG, PNG o WebP · Hasta 25 MB");
  el(drop, "span", "＋ Subir", "cta");
  drop.ondragover = (e) => e.preventDefault();
  drop.ondrop = (e) => {
    e.preventDefault();
    if (!exhausted) choose(e.dataTransfer.files[0]);
  };
  el(
    box,
    "p",
    "Hasta " +
      state.limit +
      " generaciones al día con tu plan. Crear consume créditos del tutor. Repasar es gratis.",
  );
  const warning = el(
    box,
    "p",
    exhausted
      ? "Has usado todos tus repasos de hoy. Podrás subir otro archivo mañana."
      : "Te quedan " +
          (state.limit - state.used) +
          " de " +
          state.limit +
          " generaciones hoy.",
    exhausted ? "error" : "",
  );
  warning.id = "warning";
  if (exhausted) box.insertBefore(warning, drop);
  if (state.packs.length) el(box, "h2", "Seguir estudiando");
  const shelf = el(box, "div", "", "grid");
  state.packs.forEach((p, i) => {
    const b = btn(shelf, "", () => openPack(p), "tile");
    book(b, "✱", i);
    el(b, "b", p.title);
    el(b, "small", "Abrir repaso ↗");
  });
}
input.onchange = () => choose(input.files[0]);
function choose(f) {
  if (!f) return;
  if (
    !f.size ||
    f.size > 25000000 ||
    !["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(
      f.type,
    )
  ) {
    document.querySelector("#warning").textContent =
      "Selecciona un PDF o una imagen compatible de hasta 25 MB.";
    input.value = "";
    return;
  }
  file = f;
  category = "";
  depth = "Bien explicado";
  outputs = new Set(Object.keys(names));
  subject = "";
  format = "Leer";
  voice = null;
  language = "auto";
  types();
}
function step(n, title, back) {
  const box = page(n + " / 5 · " + file.name, title, back, n / 5);
  return box;
}
function tiles(box, items, select, active) {
  const grid = el(box, "div", "", "grid");
  items.forEach(([label, desc, icon], i) => {
    const b = btn(grid, "", () => select(label, i), "tile");
    book(b, icon, i);
    el(b, "b", label);
    el(b, "small", desc);
    b.setAttribute("aria-pressed", active(label, i));
  });
}
function types() {
  const box = step(1, "¿Qué vas a estudiar?", home);
  tiles(
    box,
    [
      ["Apuntes", "Temas y esquemas", "Aa"],
      ["Examen", "Convocatorias anteriores", "10"],
      ["Ejercicios", "Problemas y soluciones", "∑"],
      ["Diapositivas", "Presentaciones", "▶"],
      ["Prácticas", "Taller y laboratorio", "Δ"],
      ["Libro o manual", "Capítulos", "§"],
      ["Artículo", "Investigación", "¶"],
      ["Otro", "Más materiales", "✱"],
    ],
    (v) => {
      category = v;
      formats();
    },
    (v) => category === v,
  );
}
function formats() {
  const box = step(2, "¿Cómo prefieres repasar?", types);
  tiles(
    box,
    [
      ["Leer", "A tu ritmo", "Aa"],
      ["Diapositivas", "Un tema por pantalla", "▶"],
      ["Escuchar", "Con voz del dispositivo", "♫"],
    ],
    (v) => {
      format = v;
      if (v !== "Leer") outputs.add("summary");
      formats();
    },
    (v) => format === v,
  );
  const label = el(box, "label", "Idioma del documento");
  const languageSelect = el(label, "select");
  for (const [code, name] of Object.entries(languages))
    languageSelect.add(new Option(name, code));
  languageSelect.value = language;
  languageSelect.onchange = () => {
    language = languageSelect.value;
    voice = null;
    formats();
  };
  if (format === "Escuchar") {
    const synth = window.speechSynthesis;
    if (!synth) {
      el(box, "p", "Este navegador no admite narración. Elige otro formato.");
      return;
    }
    const select = el(box, "select");
    select.setAttribute("aria-label", "Voz");
    function fill() {
      select.replaceChildren(new Option("Voz automática para el idioma", ""));
      for (const v of synth
        .getVoices()
        .filter(
          (v) => language !== "auto" && v.lang.split("-")[0] === language,
        ))
        select.add(new Option(v.name + " · " + v.lang, v.voiceURI));
      select.value = voice || "";
    }
    fill();
    synth.onvoiceschanged = fill;
    select.onchange = () => (voice = select.value);
  }
  btn(box, "Continuar →", levels, "cta");
}
function levels() {
  const box = step(3, "¿Cuánto detalle quieres?", formats);
  tiles(
    box,
    [
      ["Solo el documento", "Sin información externa", "I"],
      ["Bien explicado", "Con aclaraciones breves", "II"],
      ["Ampliado con ejemplos", "Más contexto y casos prácticos", "III"],
    ],
    (v) => {
      depth = v;
      materials();
    },
    (v) => depth === v,
  );
}
function materials() {
  const box = step(4, "Prepara tu sesión.", levels);
  el(box, "p", "Elige uno o varios materiales.");
  const keys = Object.keys(names);
  tiles(
    box,
    [
      ["Apuntes", "Temas e ideas clave", "Aa"],
      ["Tarjetas", "Gira y comprueba", "↻"],
      ["Test", "Preguntas con corrección", "✓"],
    ],
    (_, i) => {
      const key = keys[i];
      if (outputs.has(key)) {
        outputs.delete(key);
        if (key === "summary") format = "Leer";
      } else outputs.add(key);
      materials();
    },
    (_, i) => outputs.has(keys[i]),
  );
  btn(box, "Continuar →", subjects, "cta").disabled = !outputs.size;
}
function subjects() {
  const box = step(5, "¿De qué asignatura es?", materials);
  el(
    box,
    "p",
    [category, depth, ...Array.from(outputs, (k) => names[k])].join(" · "),
  );
  const field = el(box, "input");
  field.placeholder = "Busca o escribe tu asignatura";
  field.maxLength = 80;
  field.value = subject;
  field.setAttribute("aria-label", "Asignatura");
  const grid = el(box, "div", "", "row");
  const go = btn(box, "Subir y generar →", generate, "cta");
  field.oninput = () => {
    subject = field.value.trim();
    go.disabled = !subject;
    grid.replaceChildren();
    for (const s of [
      "Matemáticas I",
      "Matemáticas II",
      "Historia de España",
      "Lengua y literatura",
      "Català",
      "Filosofía",
      "Inglés",
      "Biología",
      "Física",
      "Química",
      "Economía",
      "Geografía",
    ]) {
      if (
        s
          .toLowerCase()
          .normalize("NFD")
          .replace(/\p{M}/gu, "")
          .includes(
            subject.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""),
          )
      )
        btn(grid, s, () => {
          field.value = s;
          field.oninput();
        });
    }
  };
  field.oninput();
}
async function generate() {
  const box = page("A Punto · " + subject, "Preparando tu repaso…");
  book(box, "✱", 0);
  el(box, "progress").setAttribute("aria-label", "Generando");
  el(
    box,
    "p",
    "Estamos leyendo " + file.name + ". Mantén esta ventana abierta.",
  );
  try {
    const encoded = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-A-Punto": "1",
        "X-Cuenta": String(state.user_id),
      },
      body: JSON.stringify({
        file: encoded,
        file_mime: file.type,
        file_name: file.name.slice(0, 180),
        title: file.name.slice(0, 120),
        category,
        depth,
        subject,
        language,
        outputs: [...outputs],
      }),
    });
    const p = await res.json();
    if (!res.ok || p.error)
      throw Error(p.error || "No se pudo generar el repaso.");
    state.used += 1;
    state.packs.unshift(p);
    openPack(p, format);
  } catch (e) {
    subjects();
    el(
      root.firstChild,
      "p",
      e.message || "No se pudo leer el archivo.",
      "error",
    );
  }
}
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function openPack(p, mode = "Leer") {
  let data;
  try {
    data = JSON.parse(p.answer);
  } catch {}
  if (data?.version !== 2) {
    const box = page("Archivo anterior", p.title, home);
    for (const line of p.answer.split(/\n+/))
      el(box, line.startsWith("#") ? "h3" : "p", line.replace(/^#+|\*\*/g, ""));
    return;
  }
  let playbackLanguage =
    typeof data.language === "string" && /^[a-z]{2}$/i.test(data.language)
      ? data.language.toLowerCase()
      : document.documentElement.lang;
  function playbackSelector(parent) {
    const label = el(parent, "label", "Idioma de narración");
    const selector = el(label, "select");
    for (const [code, name] of Object.entries(languages)) {
      if (code !== "auto") selector.add(new Option(name, code));
    }
    if (!languages[playbackLanguage])
      selector.add(new Option(playbackLanguage, playbackLanguage));
    selector.value = playbackLanguage;
    selector.onchange = () => {
      playbackLanguage = selector.value;
    };
  }
  const menu = () => openPack(p);
  function read(i = 0, audio = false) {
    const rows = data.summary,
      t = rows[i];
    const box = page(
      "Tema " + (i + 1) + " de " + rows.length,
      t.title,
      menu,
      (i + 1) / rows.length,
    );
    const sheet = el(box, "article");
    el(sheet, "p", t.body);
    el(sheet, "strong", t.key);
    const row = el(box, "div", "", "row");
    if (i) btn(row, "← Anterior", () => read(i - 1));
    if (window.speechSynthesis) {
      const play = btn(row, "▶ Escuchar", () => {
        const synth = window.speechSynthesis;
        if (synth.speaking) {
          synth.cancel();
          play.textContent = "▶ Escuchar";
          return;
        }
        const u = new SpeechSynthesisUtterance(
          [t.title, t.body, t.key].join(". "),
        );
        const lang = playbackLanguage;
        const matchingVoices = synth
          .getVoices()
          .filter((v) => v.lang.split("-")[0] === lang);
        u.voice =
          matchingVoices.find((v) => v.voiceURI === voice) ||
          matchingVoices[0] ||
          null;
        u.lang = u.voice?.lang || lang;
        play.textContent = "■ Detener";
        u.onend = () => {
          play.textContent = "▶ Escuchar";
          if (
            audio &&
            box.isConnected &&
            i + 1 < rows.length &&
            play.dataset.stop !== "1"
          )
            read(i + 1, true);
        };
        u.onerror = () => (play.textContent = "Reintentar audio");
        play.dataset.stop = "";
        synth.speak(u);
      });
      play.addEventListener(
        "click",
        () => {
          if (window.speechSynthesis.speaking) play.dataset.stop = "1";
        },
        true,
      );
      if (audio) play.click();
    }
    btn(
      row,
      i + 1 < rows.length ? "Siguiente →" : "Terminar",
      () => (i + 1 < rows.length ? read(i + 1) : menu()),
      "cta",
    );
  }
  function run(key, items = shuffle(data[key])) {
    const cards = key === "cards",
      miss = [];
    let i = 0;
    function next(ok) {
      if (!ok) miss.push(items[i]);
      if (++i < items.length) return draw();
      const end = page(
        "Sesión completada",
        items.length - miss.length + " de " + items.length,
        menu,
        1,
      );
      book(end, "✓", 3);
      el(end, "p", cards ? "Tarjetas dominadas" : "Respuestas correctas");
      if (miss.length)
        btn(
          end,
          "Repasar pendientes (" + miss.length + ")",
          () => run(key, shuffle(miss)),
          "cta",
        );
      btn(end, "Mezclar y repetir", () => run(key));
    }
    function draw() {
      const t = items[i],
        box = page(
          names[key] + " · " + (i + 1) + " / " + items.length,
          cards ? data.subject : t.q,
          menu,
          i / items.length,
        );
      box.className = "practice";
      if (cards) {
        const card = btn(
          box,
          "",
          () => {
            const flipped = card.classList.toggle("turned");
            controls.hidden = !flipped;
            show.hidden = flipped;
          },
          "flip",
        );
        for (const [side, text] of [
          ["Pregunta", t.q],
          ["Respuesta", t.a],
        ]) {
          const face = el(card, "span", "", "face");
          el(face, "small", side);
          el(face, "b", text);
          el(face, "small", "Toca para girar ↻");
        }
        const show = btn(box, "Mostrar respuesta", () => card.click(), "cta");
        const controls = el(box, "div", "", "row");
        controls.hidden = true;
        btn(controls, "Volver a practicar", () => next(false));
        btn(controls, "Me la sé ✓", () => next(true), "cta");
      } else {
        const answers = el(box, "div", "", "answers");
        const order = shuffle([0, 1, 2, 3]);
        order.forEach((idx, k) =>
          btn(answers, "ABCD"[k] + "   " + t.options[idx], () => {
            const ok = idx === t.correct;
            Array.from(answers.children).forEach((b, j) => {
              b.disabled = true;
              if (order[j] === t.correct) b.className = "right";
              else if (j === k) b.className = "wrong";
            });
            const feedback = el(box, "article");
            el(
              feedback,
              "b",
              ok
                ? "¡Correcto!"
                : "Revisa la opción " + "ABCD"[order.indexOf(t.correct)],
            );
            el(feedback, "p", t.why);
            btn(
              box,
              i + 1 === items.length ? "Ver resultado" : "Siguiente →",
              () => next(ok),
              "cta",
            ).focus();
          }),
        );
      }
    }
    draw();
  }
  if (mode !== "Leer" && data.summary) return read(0, mode === "Escuchar");
  const box = page(data.subject, p.title, home),
    row = el(box, "div", "", "row");
  if (data.summary) {
    if (window.speechSynthesis) playbackSelector(row);
    btn(row, "Diapositivas", () => read());
    if (window.speechSynthesis) btn(row, "Escuchar", () => read(0, true));
  }
  for (const key of ["cards", "quiz"])
    if (data[key])
      btn(row, names[key] + " · " + data[key].length, () => run(key), "cta");
  data.summary?.forEach((t, i) => {
    const sheet = el(box, "article");
    el(sheet, "small", "TEMA " + String(i + 1).padStart(2, "0"));
    el(sheet, "h2", t.title);
    el(sheet, "p", t.body);
    el(sheet, "strong", t.key);
  });
}
fetch("/api/notes")
  .then(async (res) => {
    if (res.status === 401)
      return location.replace("registro.html?modo=entrar");
    if (!res.ok) throw Error();
    state = await res.json();
    state.used ??= 0;
    home();
  })
  .catch(() => {
    root.textContent = "No se pudieron cargar tus apuntes.";
    btn(root, "Reintentar", () => location.reload());
  });
