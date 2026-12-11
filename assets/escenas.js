import * as T from "./vendor/three.js";
import { knitSwatch } from "./lana.js";
export function mount(stage, page, config) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(800, 600, false);
  stage.replaceChildren(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3.2, 3.2, 2.4, -2.4, 0.1, 40);
  const island = page === "isla";
  camera.position.set(0, island ? 5 : 1, 10);
  camera.lookAt(0, 0, 0);
  const lamp = new T.DirectionalLight(0xfff1dc, 2.9);
  lamp.position.set(-4, 6, 5);
  scene.add(lamp, new T.HemisphereLight(0xfffaff, 0x947b92, 1.9));
  const yarn = knitSwatch(8, 6),
    ball = new T.SphereGeometry(1, 36, 24);
  const red = 0xff493d,
    cream = 0xfff3cf,
    ink = 0x2a2335,
    lilac = 0x9274ea,
    gold = 0xffb529,
    green = 0x43ac76;
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  const world = group(scene);
  function part(parent, geometry, color, x, y, z, fabric = true) {
    const m = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({
        color,
        ...(fabric
          ? { map: yarn, bumpMap: yarn, bumpScale: 0.025, roughness: 0.94 }
          : {}),
      }),
    );
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function oval(p, c, x, y, z, w, h, d, f = true) {
    const m = part(p, ball, c, x, y, z, f);
    m.scale.set(w, h, d);
    return m;
  }
  function block(p, c, x, y, z, w, h, d) {
    return part(p, new T.RoundedBoxGeometry(w, h, d, 4, 0.09), c, x, y, z);
  }
  function arc(p, c, points, width) {
    return part(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a))),
        48,
        width,
        12,
        false,
      ),
      c,
      0,
      0,
      0,
      false,
    );
  }
  function smile(p, y, z) {
    for (const x of [-0.32, 0.32]) {
      oval(p, ink, x, y, z, 0.1, 0.152, 0.08, false);
      oval(
        p,
        0xffffff,
        x - 0.02,
        y + 0.05,
        z + 0.073,
        0.027,
        0.03,
        0.02,
        false,
      );
    }
    arc(
      p,
      ink,
      [
        [-0.14, y - 0.21, z],
        [0, y - 0.3, z],
        [0.14, y - 0.21, z],
      ],
      0.024,
    );
  }
  const pieces = {};
  function place(layout) {
    for (const [key, g] of Object.entries(pieces)) {
      const angle = (layout[key] * Math.PI) / 3;
      g.position.set(Math.sin(angle) * 1.46, -0.04, Math.cos(angle) * 1.15);
    }
  }
  let moving;
  if (page === "ensena") {
    // A red knitted pupil with a spiral notebook on a small wooden desk.
    oval(world, lilac, 0, -0.62, 0, 0.85, 0.92, 0.64);
    oval(world, red, 0, 0.58, 0, 1.05, 0.94, 0.72);
    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI) / 4;
      oval(
        world,
        red,
        Math.cos(angle) * 0.85,
        0.58 + Math.sin(angle) * 0.76,
        -0.1,
        0.34,
        0.38,
        0.38,
      );
    }
    smile(world, 0.68, 0.69);
    moving = group(world, -0.76, -0.28, 0);
    oval(moving, lilac, -0.25, 0.25, 0.1, 0.24, 0.49, 0.25).rotation.z = 0.5;
    oval(moving, red, -0.46, 0.63, 0.1, 0.23, 0.23, 0.22);
    oval(world, lilac, 0.82, -0.41, 0.4, 0.24, 0.52, 0.24).rotation.z = 0.7;
    block(world, 0xbc845c, 0, -0.96, 0.6, 3.35, 0.2, 1.52);
    for (const x of [-1.34, 1.34])
      block(world, 0x79543f, x, -1.34, 0.7, 0.21, 0.76, 0.22);
    const book = group(world, 0, -0.76, 0.86);
    book.rotation.x = 0.22;
    block(book, ink, 0, 0, 0, 1.64, 0.12, 0.87);
    for (const x of [-0.39, 0.39])
      block(book, cream, x, 0.08, 0, 0.76, 0.1, 0.81);
    for (let i = 0; i < 4; i++)
      block(book, lilac, 0, 0.15, -0.27 + i * 0.17, 0.14, 0.05, 0.05);
  } else if (island) {
    const size = 1 + 0.025 * (config.level - 1);
    oval(world, 0xb27755, 0, -0.8, 0, 2.36 * size, 0.99, 1.9 * size);
    oval(world, 0x80c772, 0, -0.38, 0, 2.46 * size, 0.51, 2 * size);
    oval(world, 0x65c9f3, 0, 0.115, 0, 0.79, 0.06, 0.46, false);
    for (let i = 0; i < config.level * 3; i++) {
      const a = i * 2.4;
      oval(
        world,
        [gold, cream, red][i % 3],
        Math.sin(a) * 2,
        -0.08,
        Math.cos(a) * 1.52,
        0.1,
        0.1,
        0.1,
      );
    }
    for (const key of config.active) {
      const g = (pieces[key] = group(world));
      if (key === "tree") {
        block(g, 0x975334, 0, 0.36, 0, 0.18, 0.84, 0.18);
        for (let i = 0; i < 3; i++)
          part(
            g,
            new T.ConeGeometry(0.54 - i * 0.09, 0.86, 24),
            green,
            0,
            0.68 + i * 0.33,
            0,
          );
      } else if (key === "flower") {
        for (let i = 0; i < 7; i++) {
          const a = (i * 2 * Math.PI) / 7;
          oval(
            g,
            red,
            0.26 * Math.cos(a),
            0.52 + 0.26 * Math.sin(a),
            0,
            0.15,
            0.15,
            0.15,
          );
        }
        oval(g, gold, 0, 0.52, 0.06, 0.21, 0.21, 0.21);
        block(g, green, 0, 0.23, 0, 0.09, 0.55, 0.09);
      } else if (key === "house") {
        block(g, cream, 0, 0.37, 0, 0.96, 0.8, 0.82);
        part(g, new T.ConeGeometry(0.87, 0.64, 4), red, 0, 1.05, 0).rotation.y =
          Math.PI / 4;
        block(g, 0x784c38, 0, 0.27, 0.42, 0.29, 0.55, 0.08);
      } else {
        for (let i = 0; i < 4; i++)
          part(
            g,
            new T.CylinderGeometry(0.31 - i * 0.03, 0.34 - i * 0.03, 0.36, 24),
            i % 2 ? cream : red,
            0,
            0.18 + i * 0.36,
            0,
          );
        oval(g, gold, 0, 1.57, 0, 0.26, 0.25, 0.26, false);
        part(g, new T.ConeGeometry(0.42, 0.36, 24), ink, 0, 1.92, 0);
      }
    }
    place(config.layout);
    moving = group(world, -1.7, 1.45, -0.75);
    for (let i = -1; i <= 1; i++)
      oval(moving, 0xffffff, i * 0.38, 0, 0, 0.46, i ? 0.23 : 0.41, 0.34);
  } else if (page === "ambiente") {
    arc(
      world,
      lilac,
      [
        [-1.28, -0.45, 0],
        [-1.26, 0.84, 0],
        [0, 1.62, 0],
        [1.26, 0.84, 0],
        [1.28, -0.45, 0],
      ],
      0.2,
    );
    for (const sign of [-1, 1]) {
      oval(world, ink, sign * 1.14, -0.47, 0, 0.37, 0.87, 0.7);
      oval(world, lilac, sign * 1.46, -0.47, 0, 0.38, 0.76, 0.58);
    }
    moving = group(world);
    for (let i = -2; i <= 2; i++)
      block(
        moving,
        gold,
        0.29 * i,
        -0.37,
        0.13,
        0.16,
        1.17 - 0.31 * Math.abs(i),
        0.18,
      );
  } else if (page === "asignaturas") {
    for (let i = 0; i < 3; i++) {
      const folder = group(world, 0, 0.43 - i * 0.45, -0.5 + i * 0.48);
      folder.rotation.z = 0.14 - i * 0.1;
      block(folder, [lilac, green, gold][i], 0, 0, 0, 3.15, 1.98, 0.32);
      block(folder, [lilac, green, gold][i], -0.86, 1, 0, 1.31, 0.45, 0.31);
      if (i === 2) smile(folder, 0.12, 0.17);
    }
  } else if (page === "objetivos") {
    for (let i = 0; i < 5; i++)
      oval(
        world,
        i % 2 ? cream : red,
        0,
        0,
        i * 0.085,
        1.65 - i * 0.33,
        1.65 - i * 0.33,
        0.28,
      );
    moving = group(world, 0.03, 0.09, 0.63);
    arc(
      moving,
      ink,
      [
        [0, 0, 0],
        [0.75, 0.71, 0.4],
        [1.5, 1.42, 0.8],
      ],
      0.055,
    );
    for (let i = 0; i < 3; i++)
      block(
        moving,
        gold,
        1.24 + i * 0.16,
        1.18 + i * 0.16,
        0.67 + i * 0.08,
        0.16,
        0.72,
        0.15,
      ).rotation.z = 0.76;
  } else {
    oval(world, red, 0, 0, 0, 1.61, 1.61, 0.62);
    oval(world, cream, 0, 0, 0.42, 1.37, 1.37, 0.3);
    for (const sign of [-1, 1]) {
      oval(world, gold, sign * 1.15, 1.33, 0, 0.65, 0.36, 0.46).rotation.z =
        -sign * 0.69;
      block(world, ink, sign * 0.91, -1.4, 0, 0.28, 0.7, 0.29).rotation.z =
        sign * 0.5;
    }
    moving = group(world, 0, 0, 0.78);
    block(moving, ink, 0, 0.48, 0, 0.12, 1, 0.1);
    block(world, ink, 0.31, 0.16, 0.77, 0.76, 0.14, 0.12).rotation.z = 0.48;
    oval(world, gold, 0, 0, 0.9, 0.14, 0.14, 0.09);
  }
  let rotation = -0.26;
  function frame(ms) {
    const t = ms / 1000;
    world.position.y = 0.075 * Math.sin(t * 1.7);
    world.rotation.y = rotation + 0.14 * Math.sin(t);
    if (page === "ensena")
      moving.rotation.z = config.asking
        ? -0.35 + 0.13 * Math.sin(t * 4)
        : 0.65 + 0.06 * Math.sin(t * 2);
    if (island) moving.position.x = -1.52 + 0.4 * Math.sin(t * 0.6);
    if (page === "ambiente")
      moving.children.forEach(
        (v, i) => (v.scale.y = 0.8 + 0.42 * Math.sin(t * 4 + i)),
      );
    if (page === "cuenta-atras") moving.rotation.z = -t * 0.55;
    if (page === "objetivos") moving.position.z = 0.72 + 0.08 * Math.sin(t * 3);
    renderer.render(scene, camera);
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  frame(0);
  if (!reduced)
    new IntersectionObserver(([e]) =>
      renderer.setAnimationLoop(e.isIntersecting ? frame : null),
    ).observe(stage);
  return {
    turn(dir) {
      rotation += (dir * Math.PI) / 3;
      frame(0);
    },
    place(layout) {
      place(layout);
      frame(0);
    },
  };
}
