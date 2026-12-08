export function mixer(root, uid) {
  const key = "apunto-mix-" + uid;
  const names = ["Lluvia", "Oleaje", "Bosque", "Chimenea"];
  let levels = [35, 0, 0, 0],
    ctx,
    timer;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.length === 4) levels = saved;
  } catch {}
  const gains = [];
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.textContent = "▶ Escuchar ambiente";
  root.append(toggle);
  const controls = document.createElement("details");
  controls.open = location.pathname.endsWith("ambiente.html");
  controls.innerHTML = "<summary>Mezclar sonidos</summary>";
  root.append(controls);
  names.forEach((name, i) => {
    const label = document.createElement("label");
    label.textContent = name;
    const input = document.createElement("input");
    input.type = "range";
    input.value = levels[i];
    input.oninput = () => {
      levels[i] = Number(input.value);
      if (ctx)
        gains[i].gain.setTargetAtTime(levels[i] / 100, ctx.currentTime, 0.08);
      try {
        localStorage.setItem(key, JSON.stringify(levels));
      } catch {}
    };
    label.append(input);
    controls.append(label);
  });
  function create() {
    ctx = new AudioContext();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 8, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    for (const [i, hz] of [4200, 480, 1000, 220].entries()) {
      const gain = ctx.createGain();
      gain.gain.value = levels[i] / 100;
      gain.connect(ctx.destination);
      gains.push(gain);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.frequency.value = hz;
      const volume = ctx.createGain();
      volume.gain.value = [0.21, 0.43, 0.22, 0.38][i];
      src.connect(filter).connect(volume).connect(gain);
      src.start(0, i);
      const lfo = ctx.createOscillator(),
        depth = ctx.createGain();
      lfo.frequency.value = [0.21, 0.115, 0.32, 0.6][i];
      depth.gain.value = [0.025, 0.32, 0.055, 0.07][i];
      lfo.connect(depth).connect(volume.gain);
      lfo.start();
    }
    timer = setInterval(() => {
      if (ctx.state !== "running") return;
      const bird = Math.random() < 0.14,
        t = ctx.currentTime;
      const sound = bird ? ctx.createOscillator() : ctx.createBufferSource();
      if (bird) {
        sound.frequency.setValueAtTime(1750, t);
        sound.frequency.exponentialRampToValueAtTime(2650, t + 0.13);
      } else sound.buffer = buffer;
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0, t);
      envelope.gain.linearRampToValueAtTime(bird ? 0.035 : 0.09, t + 0.005);
      envelope.gain.exponentialRampToValueAtTime(
        0.0001,
        t + (bird ? 0.24 : 0.042),
      );
      sound.connect(envelope).connect(gains[bird ? 2 : 3]);
      sound.start();
      sound.stop(t + 0.26);
    }, 330);
  }
  toggle.onclick = async () => {
    if (!ctx) {
      create();
      await ctx.resume();
    } else if (ctx.state === "running") await ctx.suspend();
    else await ctx.resume();
    toggle.textContent =
      ctx.state === "running" ? "Ⅱ Pausar ambiente" : "▶ Escuchar ambiente";
  };
  return () => {
    clearInterval(timer);
    ctx?.close();
    ctx = null;
    gains.length = 0;
    toggle.textContent = "▶ Escuchar ambiente";
  };
}
