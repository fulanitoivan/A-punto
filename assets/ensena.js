const lesson = document.querySelector("#lesson");
const status = document.querySelector("#status");
const heading = document.querySelector(".notebook h2");
const pose = { asking: false };
import("./escenas.js")
  .then(({ mount }) => mount(document.querySelector("#art"), "ensena", pose))
  .catch(() => {
    document.querySelector("#art").hidden = true;
  });
let uid,
  packs,
  session = {},
  busy = false;
function save() {
  try {
    sessionStorage.setItem("clase-" + uid, JSON.stringify(session));
  } catch {}
}
function node(tag, text, parent = lesson) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}
function action(text, fn) {
  const button = node("button", text);
  button.className = "pill";
  button.onclick = fn;
  return button;
}
function topics(pack) {
  let material;
  try {
    material = JSON.parse(pack.answer);
  } catch {
    material = pack.answer;
  }
  for (const section of ["summary", "cards", "short", "quiz"]) {
    if (Array.isArray(material?.[section]) && material[section].length)
      return material[section].map((row, index) => ({
        section,
        index,
        title: row.title || row.q,
        source: row.body || row.a || row.why,
      }));
  }
  return [
    {
      section: "document",
      index: 0,
      title: pack.title,
      source: typeof material === "string" ? material : "",
    },
  ];
}
function select(label, values, index, change) {
  const field = node("select", "", node("label", label));
  values.forEach((value, i) => field.add(new Option(value, String(i))));
  field.selectedIndex = index;
  field.onchange = () => change(field.selectedIndex);
}
function input(label, key) {
  const field = node("textarea", "", node("label", label));
  field.maxLength = 2400;
  field.value = session[key] || "";
  field.oninput = () => {
    session[key] = field.value;
    save();
  };
  return field;
}
function start() {
  session = { pack: packs[0].id, index: 0, step: 0 };
  save();
  render();
}
function render() {
  const pack = packs.find((item) => item.id === session.pack);
  if (!pack) {
    start();
    return;
  }
  const choices = topics(pack),
    topic = choices[session.index] || choices[0];
  const step = session.step;
  pose.asking = step === 2;
  heading.textContent = [
    "Elige tu clase",
    "Explícaselo a Punto",
    "Punto levanta la mano",
    "La libreta de Punto",
  ][step];
  document.querySelector("progress").value = step + 1;
  lesson.replaceChildren();
  status.textContent = "";
  heading.focus({ preventScroll: true });
  if (step === 0) {
    select(
      "Tus apuntes",
      packs.map((p) => p.title),
      packs.indexOf(pack),
      (i) => {
        session.pack = packs[i].id;
        session.index = 0;
        save();
        render();
      },
    );
    select(
      "Tema de la clase",
      choices.map((t) => t.title),
      session.index,
      (i) => {
        session.index = i;
        save();
        render();
      },
    );
    node(
      "p",
      "La clase usa 2 créditos: uno para la pregunta y otro para la devolución.",
    );
    action("Empezar la clase →", () => {
      session.step = 1;
      save();
      render();
    });
    return;
  }
  node("p", topic.title);
  if (step === 3) {
    for (const [key, title] of [
      ["acierto", "Lo que has explicado bien"],
      ["repaso", "Para afinar"],
      ["practica", "Pruébalo tú"],
    ]) {
      node("h3", title);
      node("p", session.review[key]);
    }
    const transcript = node("details", "");
    node("summary", "Releer la conversación", transcript);
    for (const key of ["explanation", "question", "response"])
      node("p", session[key], transcript);
    action("Dar otra clase", start);
    return;
  }
  if (step === 2) node("blockquote", session.question);
  if (topic.source) {
    const source = node("details", "");
    node("summary", "Consultar mis apuntes", source);
    node("p", topic.source, source);
  }
  const field = input(
    step === 1
      ? "¿Cómo explicarías este tema con tus palabras?"
      : "Tu respuesta a Punto",
    step === 1 ? "explanation" : "response",
  );
  const button = action(
    step === 1 ? "Escuchar la duda de Punto →" : "Abrir la libreta →",
    async () => {
      if (busy) return;
      if (!field.value.trim()) {
        field.focus();
        status.textContent = "Escribe tu explicación para continuar.";
        return;
      }
      busy = true;
      button.disabled = true;
      field.readOnly = true;
      status.textContent =
        step === 1
          ? "Punto está pensando en tu explicación…"
          : "Punto está completando su libreta…";
      try {
        const response = await fetch("/api/teach", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-A-Punto": "1",
            "X-Cuenta": String(uid),
          },
          body: JSON.stringify({
            pack: pack.id,
            index: topic.index,
            section: topic.section,
            topic: topic.title.slice(0, 180),
            stage: step === 1 ? "question" : "review",
            explanation: session.explanation,
            question: session.question,
            response: session.response,
          }),
        });
        const data = await response.json();
        if (!response.ok)
          throw Error(data.error || "Reinténtalo en un momento.");
        if (step === 1) session.question = data.pregunta;
        else session.review = data;
        session.step++;
        save();
        render();
      } catch (error) {
        status.textContent = error.message;
      } finally {
        busy = false;
        button.disabled = false;
        field.readOnly = false;
      }
    },
  );
  if (step === 1)
    action("Cambiar de tema", () => {
      if (!busy) start();
    });
}
async function init() {
  const response = await fetch("/api/notes");
  if (response.status === 401) {
    location.replace("registro.html?modo=entrar");
    return;
  }
  if (!response.ok)
    throw Error(
      "No se pudo abrir la biblioteca. Recarga para volver a intentarlo.",
    );
  const data = await response.json();
  uid = data.user_id;
  packs = data.packs;
  if (!packs.length) {
    status.textContent = "Prepara tus primeros apuntes para dar una clase.";
    const link = document.createElement("a");
    link.href = "apuntes.html";
    link.className = "pill";
    link.textContent = "Preparar apuntes →";
    status.after(link);
    return;
  }
  try {
    session = JSON.parse(sessionStorage.getItem("clase-" + uid)) || {};
  } catch {}
  document.querySelector(".notebook").hidden = false;
  render();
}
init().catch((error) => {
  status.textContent = error.message;
}).finally(() => { document.querySelector(".study-next").hidden = false; });
