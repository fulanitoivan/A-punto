const story = document.querySelector(".garden-story");
const frame = story.querySelector(".garden-frame");
const board = story.querySelector(".garden-board");
const bed = story.querySelector(".garden-stalks");
const svg = (name, attributes, parent) => {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, value);
  parent.append(element);
  return element;
};
const plants = [
  [16, 391, 125, -14, "#ead1e0"],
  [82, 397, 210, -28, "#fff9e6"],
  [155, 400, 132, 22, "#efb4a1"],
  [235, 409, 225, -12, "#c5afde"],
  [313, 407, 125, 18, "#ffd074"],
  [402, 400, 191, 21, "#fff7dd"],
  [475, 395, 118, -19, "#e8c1d9"],
  [551, 395, 249, 22, "#f8cb66"],
  [635, 391, 151, -9, "#d1bde7"],
].map(([x, y, height, bend, color]) => {
  const root = svg("g", { transform: `translate(${x} ${y})` }, bed);
  const stem = svg("g", {}, root);
  svg(
    "path",
    {
      d: `M0 0 Q${-bend} ${-height * 0.47} ${bend} ${-height}`,
      fill: "none",
      stroke: "#608058",
      "stroke-width": 5,
      "stroke-linecap": "round",
    },
    stem,
  );
  for (const [side, level] of [
    [-1, 0.32],
    [1, 0.54],
  ]) {
    const leaf = svg(
      "g",
      { transform: `translate(0 ${-height * level}) scale(${side} 1)` },
      stem,
    );
    svg(
      "path",
      { d: "M0 1 Q8 -37 45 -33 Q35 -5 0 1Z", fill: "url(#leaf)" },
      leaf,
    );
    svg(
      "path",
      {
        d: "M0 1 Q20 -12 39 -28",
        fill: "none",
        stroke: "#799564",
        "stroke-width": 1.5,
      },
      leaf,
    );
  }
  const flower = svg("use", { href: "#blossom", fill: color }, root);
  return { stem, flower, bend, height };
});
const captions = [...story.querySelectorAll(".garden-lines>div")];
const dots = [...story.querySelectorAll(".garden-dots i")];
const chat = story.querySelector(".garden-chat");
const bubbles = [...chat.querySelectorAll(".garden-question,.garden-answer")];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (n) => Math.min(1, Math.max(0, n));
const smooth = (n) => {
  const x = clamp(n);
  return x * x * (3 - 2 * x);
};
let scheduled = false;
function draw() {
  scheduled = false;
  const animate = !motion.matches && board.offsetHeight + 32 < innerHeight;
  story.classList.toggle("animated", animate);
  const p = animate
    ? clamp(
        -story.getBoundingClientRect().top /
          Math.max(1, story.offsetHeight - frame.offsetHeight),
      )
    : 1;
  plants.forEach(({ stem, flower, bend, height }, i) => {
    const growth = 0.08 + 0.92 * smooth((p - 0.025 * (i % 4)) / 0.7);
    stem.setAttribute("transform", `scale(${0.55 + 0.45 * growth} ${growth})`);
    flower.setAttribute(
      "transform",
      `translate(${bend * (0.55 + 0.45 * growth)} ${-height * growth}) scale(${smooth((p - 0.28 - 0.035 * (i % 4)) / 0.32)})`,
    );
  });
  const stage = p < 0.27 ? 0 : p < 0.66 ? 1 : 2;
  captions.forEach((caption, i) => {
    const active = !animate || i === stage;
    caption.style.opacity = active ? "1" : "0";
    caption.setAttribute("aria-hidden", String(!active));
    dots[i].classList.toggle("active", i === stage);
  });
  const reveal = smooth((p - 0.65) / 0.14);
  chat.style.opacity = reveal;
  chat.style.transform = `perspective(750px) translateY(${(1 - reveal) * 52}px) rotateX(${(1 - reveal) * 13}deg)`;
  chat.setAttribute("aria-hidden", String(!reveal));
  bubbles.forEach((bubble, i) => {
    const t = smooth((p - 0.76 - i * 0.09) / 0.09);
    bubble.style.opacity = t;
    bubble.style.transform = `translateY(${(1 - t) * 12}px)`;
  });
}
function schedule() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(draw);
  }
}
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
motion.addEventListener("change", schedule);
document.fonts.ready.then(schedule);
draw();
