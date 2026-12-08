import {mixer} from "./ambiente.js";
export function setupFocus(tasks, request,uid) {
  const stopSound=mixer(document.querySelector("#mix"),uid);
  const panel = document.querySelector("#foco");
  const get = (id) => panel.querySelector("#" + id);
  const select = get("focus-task"),
    start = get("start-focus"),
    finish = get("finish-focus");
  const status = get("focus-status"),
    clock = get("clock");
  const originalTitle = document.title;
  let duration = 1500,
    elapsed = 0,
    since = null,
    timer,
    token,
    saving = false,
    mounted = false;
  const task = () => tasks.find((t) => t.id === select.value);
  function time(seconds) {
    return [Math.floor(seconds / 60), seconds % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
  }
  function total() {
    get("focus-total").textContent = task()
      ? "Tiempo acumulado · " + time(task().focus || 0) + " min"
      : "Añade una tarea al calendario para empezar.";
  }
  function render() {
    const remaining = Math.max(
      0,
      duration -
        Math.floor(
          (elapsed + (since === null ? 0 : Date.now() - since)) / 1000,
        ),
    );
    clock.textContent = time(remaining);
    clock.style.setProperty(
      "--progress",
      (1 - remaining / duration) * 360 + "deg",
    );
    document.title = time(remaining) + " · A Punto";
    if (!remaining && since !== null) save();
  }
  function pause() {
    if (since !== null) elapsed += Date.now() - since;
    since = null;
    clearInterval(timer);
    start.textContent = "Continuar";
    panel.classList.remove("running");
    render();
  }
  function reset() {
    elapsed = 0;
    token = null;
    select.disabled = false;
    get("durations").hidden = false;
    finish.hidden = true;
    start.hidden = false;
    start.textContent = "Empezar";
    render();
    total();
  }
  async function save() {
    if (saving) return;
    pause();
    const seconds = Math.min(duration, Math.floor(elapsed / 1000));
    if (!seconds) {
      reset();
      return;
    }
    saving = true;
    finish.disabled = true;
    start.hidden = true;
    status.textContent = "Guardando…";
    const result = await request(
      "focus",
      { id: select.value, token, seconds },
      (message) => (status.textContent = message),
    );
    saving = false;
    finish.disabled = false;
    if (!result) {
      finish.textContent = "Reintentar guardado";
      return;
    }
    task().focus = result.focus;
    reset();
    status.textContent = "Sesión guardada · " + time(seconds) + " min";
    panel.animate([{ opacity: 0.8 }, { opacity: 1 }], { duration: 350 });
  }
  start.onclick = () => {
    if (since !== null) {
      pause();
      status.textContent = "En pausa";
      return;
    }
    token ??= crypto.randomUUID();
    since = Date.now();
    select.disabled = true;
    get("durations").hidden = true;
    finish.hidden = false;
    finish.textContent = "Terminar y guardar";
    start.textContent = "Pausar";
    status.textContent = "";
    panel.classList.add("running");
    timer = setInterval(render, 250);
  };
  finish.onclick = save;
  select.onchange = () => {
    total();
    status.textContent = "";
  };
  const custom = get("minutes");
  const presets = get("durations").querySelectorAll("button");
  custom.oninput = () => {
    const valid = custom.value && custom.validity.valid;
    start.disabled = !valid || !task();
    status.textContent = valid ? "" : "Elige entre 1 y 180 minutos enteros.";
    for (const item of presets) item.setAttribute("aria-pressed", "false");
    if (valid) {
      duration = custom.valueAsNumber * 60;
      render();
    }
  };
  for (const button of presets)
    button.onclick = () => {
      duration = parseInt(button.textContent) * 60;
      custom.value = "";
      start.disabled = !task();
      for (const item of presets)
        item.setAttribute("aria-pressed", String(item === button));
      status.textContent = "";
      render();
    };
  get("expand").hidden = !document.fullscreenEnabled;
  get("expand").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      status.textContent = "El navegador ha bloqueado la pantalla completa.";
    }
  };
  document.addEventListener(
    "fullscreenchange",
    () =>
      (get("expand").textContent = document.fullscreenElement
        ? "Reducir ↙"
        : "Ampliar ↗"),
  );
  panel.oncancel = (e) => {
    e.preventDefault();
    get("leave").click();
  };
  get("leave").onclick = async () => {
    if (saving) return;
    if (token) await save();
    if (token) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    stopSound();
    panel.close();
    document.title = originalTitle;
  };
  function open(selected) {
    select.replaceChildren();
    for (const t of tasks)
      select.add(new Option(t.title + " · " + t.date, t.id));
    select.value =
      (selected || tasks.find((t) => !t.done) || tasks[0])?.id || "";
    start.disabled = !tasks.length;
    status.textContent = "";
    if (custom.value || custom.validity.badInput)
      custom.value = String(duration / 60);
    panel.showModal();
    reset();
    if (!mounted) {
      mounted = true;
      import("./personajes.js").then((m) =>
        m.mount(panel.querySelector(".focus-art"), true),
      );
    }
  }
  document.querySelector("#rail-focus").onclick = () => open();
  return open;
}
