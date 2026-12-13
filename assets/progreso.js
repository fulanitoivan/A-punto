const $ = (s) => document.querySelector(s),
  view = $("#view");
let uid,
  state,
  week = 0,
  level = -1;
function add(parent, tag, text, cls = "") {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  parent.append(e);
  return e;
}
function button(parent, text, action) {
  const b = add(parent, "button", text);
  b.type = "button";
  b.onclick = async () => {
    b.disabled = true;
    try {
      await action();
    } catch (e) {
      $("#notice").textContent = e.message;
    } finally {
      b.disabled = false;
    }
  };
  return b;
}
async function api(path, body = {}) {
  const r = await fetch("/api/" + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-A-Punto": "1",
      "X-Cuenta": String(uid),
    },
    body: JSON.stringify(body),
  });
  if (r.status === 401) location.replace("registro.html?modo=entrar");
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "Vuelve a intentarlo.");
  return result;
}
function day(ts) {
  return new Date(ts * 1000).toLocaleDateString("sv-SE", {
    timeZone: "Europe/Madrid",
  });
}
function shift(date, n) {
  return new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
}
function pretty(date) {
  return date.split("-").reverse().join("/");
}
function minutes(s) {
  return Math.floor(s / 60) + " min " + (s % 60) + " s";
}
async function load() {
  state = await api("progress");
  state.errors = [];
  for (const exam of state.exams) {
    const data = JSON.parse(exam.answer),
      grade = JSON.parse(exam.result);
    let score = 0;
    [...data.quiz, ...data.short].forEach((q, i) => {
      const answer = grade.answers[i],
        points =
          i < 10 ? Number(q.correct === answer) : grade.grades[i - 10].score;
      score += points;
      if (points === 1) return;
      const days = state.reviews
        .filter((r) => r.pack === exam.id && r.question === i)
        .map((r) => r.day);
      state.errors.push({
        q,
        i,
        exam,
        days,
        answer: q.options ? q.options[answer] : answer,
        feedback: q.why || grade.grades[i - 10].feedback,
      });
    });
    exam.note = ((score * 10) / 14).toFixed(1);
  }
  state.seconds = state.sessions.reduce((n, s) => n + s.seconds, 0);
  const xp =
    Math.floor(state.seconds / 60) +
    20 * state.exams.length +
    5 * state.reviews.length + state.bonus;
  const names = [
    "Brote",
    "Trébol",
    "Flor",
    "Girasol",
    "Estrella",
    "Constelación",
  ];
  const next = Math.min(5, Math.floor(xp / 100));
  $("#rank").textContent = "NIVEL " + (next + 1) + " · " + xp + " XP";
  $("#name").textContent = names[next];
  $("#level progress").value = next === 5 ? 1 : (xp % 100) / 100;
  $("#points").textContent =
    next === 5
      ? "Nivel máximo alcanzado"
      : 100 - (xp % 100) + " XP para " + names[next + 1];
  if (level !== next) {
    level = next;
    $("#level").style.background = [
      "#daebcd",
      "#bce7d7",
      "#f2d4eb",
      "#ffe3aa",
      "#ded3fc",
      "#c9deff",
    ][level];
    import("./insignia.js")
      .then((m) => m.draw($("#medal"), level))
      .catch(() => ($("#medal").textContent = "✦"));
  }
  render();
  window.finishView?.();
}
function history() {
  add(view, "h2", "Historial de estudio");
  const row = add(view, "div", "", "row");
  button(row, "← Semana", () => {
    week--;
    render();
  });
  const start = shift(
    state.today,
    week * 7 - ((new Date(state.today).getUTCDay() + 6) % 7),
  );
  add(row, "b", pretty(start) + " – " + pretty(shift(start, 6)));
  if (week < 0)
    button(row, "Siguiente →", () => {
      week++;
      render();
    });
  const dates = Array.from({ length: 7 }, (_, i) => shift(start, i));
  const sessions = state.sessions.filter(
    (s) => s.finished && dates.includes(day(s.finished)),
  );
  const totals = dates.map((d) =>
    sessions
      .filter((s) => day(s.finished) === d)
      .reduce((n, s) => n + s.seconds, 0),
  );
  const graph = add(view, "div", "", "graph");
  totals.forEach((v, i) => {
    const col = add(graph, "div");
    add(col, "small", Math.floor(v / 60) + "′");
    add(col, "i").style.height = 4 + (110 * v) / Math.max(1, ...totals) + "px";
    add(col, "b", "LMXJVSD"[i]);
  });
  add(
    view,
    "p",
    "Esta semana · " +
      minutes(totals.reduce((a, b) => a + b, 0)) +
      "   /   Total histórico · " +
      minutes(state.seconds),
  );
  if (state.sessions.some((s) => !s.finished))
    add(view, "small", "El total incluye sesiones antiguas sin fecha.");
  const groups = new Map();
  for (const s of sessions)
    groups.set(s.title, (groups.get(s.title) || 0) + s.seconds);
  for (const [title, seconds] of groups)
    add(view, "p", title + " · " + minutes(seconds));
  for (const e of state.exams.filter((e) => dates.includes(day(e.started))))
    add(
      view,
      "h3",
      pretty(day(e.started)) + " · " + e.title + " · " + e.note + "/10",
    );
  add(
    view,
    "p",
    state.errors.filter((e) => e.days.length >= 2).length +
      " preguntas dominadas en total",
  );
  add(
    view,
    "small",
    "Sumas 1 XP por minuto de concentración, 20 por examen entregado y 5 por acierto de repaso en un día distinto.",
  );
}
function errors() {
  add(view, "h2", "Cuaderno de fallos");
  const pending = state.errors.filter((e) => e.days.length < 2);
  add(
    view,
    "p",
    pending.length +
      " pendientes · " +
      (state.errors.length - pending.length) +
      " dominadas. Acierta en dos días distintos para dominar una pregunta.",
  );
  const queue = pending.filter((e) => !e.days.includes(state.today));
  if (queue.length) button(view, "Repasar mis fallos →", () => practice(queue));
  else
    add(
      view,
      "p",
      pending.length
        ? "Vuelve mañana para el siguiente repaso."
        : "No tienes fallos pendientes.",
    );
  for (const e of state.errors) {
    const d = add(view, "details");
    add(d, "summary", e.q.q + " · " + e.days.length + "/2");
    add(
      d,
      "p",
      e.exam.title + " · Tu respuesta original · " + (e.answer || "En blanco"),
    );
    add(d, "b", e.q.a || e.q.options[e.q.correct]);
    add(d, "p", e.feedback);
  }
}
function practice(queue) {
  view.replaceChildren();
  const [e, ...rest] = queue;
  add(view, "p", e.exam.title);
  add(view, "h2", e.q.q);
  const panel = add(view, "article");
  async function answer(choice) {
    const correct = e.q.options ? choice === e.q.correct : choice;
    if (correct) {
      await api("review", { pack: e.exam.id, question: e.i, choice });
      await load();
      view.replaceChildren();
    } else panel.replaceChildren();
    add(view, "h3", correct ? "¡Acierto guardado!" : "Para volver a practicar");
    add(view, "p", e.q.a || e.q.options[e.q.correct]);
    add(view, "p", e.feedback);
    button(view, rest.length ? "Siguiente →" : "Volver al cuaderno", () =>
      rest.length ? practice(rest) : render(),
    );
  }
  if (e.q.options)
    e.q.options.forEach((option, i) => button(panel, option, () => answer(i)));
  else {
    const field = add(panel, "textarea");
    field.placeholder = "Escribe tu respuesta para compararla";
    button(panel, "Ver solución", () => {
      if (!field.value.trim()) {
        field.focus();
        return;
      }
      field.disabled = true;
      panel.querySelector("button").remove();
      add(panel, "p", e.q.a);
      button(panel, "He acertado", () => answer(true));
      button(panel, "Seguir practicando", () => answer(false));
    });
  }
}
function plan() {
  add(view, "h2", "Tengo examen");
  const form = add(view, "form");
  form.innerHTML =
    '<label>Asignatura<input name="subject" required maxlength="48"></label><label>Fecha del examen<input name="deadline" type="date" required></label><label>Minutos por día de estudio<input type="number" name="minutes" min="5" max="180" value="30" required></label><label>Temas, uno por línea<textarea name="topics" rows="5" required></textarea></label><button class="cta">Crear plan en el calendario</button>';
  form.elements.deadline.min = shift(state.today, 1);
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    const b = form.querySelector("button");
    b.disabled = true;
    const data = Object.fromEntries(new FormData(form));
    try {
      await api("plan", {
        ...data,
        minutes: Number(data.minutes),
        topics: data.topics
          .split("\n")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      await load();
      view.querySelector("article").scrollIntoView();
    } catch (e) {
      $("#notice").textContent = e.message;
      b.disabled = false;
    }
  };
  for (const id of new Set(state.plans.map((p) => p.exam))) {
    const rows = state.plans.filter((p) => p.exam === id),
      first = rows[0],
      card = add(view, "article");
    add(card, "h3", first.subject + " · " + pretty(first.deadline));
    for (const r of rows)
      add(card, "p", (r.done ? "✓ " : "") + pretty(r.date) + " · " + r.title);
    if (first.deadline > state.today && rows.some((r) => !r.done))
      button(card, "Repartir pendientes desde hoy", async () => {
        await api("plan", { exam: id });
        await load();
      });
  }
}
function render() {
  if (!state) return;
  $("#notice").textContent = "";
  view.replaceChildren();
  const tab = location.hash || "#historial";
  document
    .querySelectorAll("#tabs a")
    .forEach((a) => a.classList.toggle("active", a.hash === tab));
  if (tab === "#plan") plan();
  else if (tab === "#fallos") errors();
  else history();
}
window.onhashchange = render;
fetch("/api/billing/config")
  .then((r) => r.json())
  .then((data) => {
    if (!data.authenticated)
      return location.replace("registro.html?modo=entrar");
    uid = data.user_id;
    return load();
  })
  .catch((e) => ($("#notice").textContent = e.message)).finally(() => {
    window.finishView?.();
    document.querySelector(".study-next").hidden = false;
  });
