import * as T from "./vendor/three.js";
import { knitSwatch } from "./lana.js";
export function draw(stage, level) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(420, 420, false);
  stage.replaceChildren(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 20);
  camera.position.z = 7;
  const light = new T.DirectionalLight(0xfff9e3, 3);
  light.position.set(-4, 5, 4);
  scene.add(light, new T.HemisphereLight(0xffffff, 0x966289, 1.8));
  const flower = new T.Group();
  scene.add(flower);
  const yarn = knitSwatch(6, 4),
    sphere = new T.SphereGeometry(1, 36, 26);
  function ball(color, x, y, z, w, h, d, fabric = true) {
    const m = new T.Mesh(
      sphere,
      new T.MeshStandardMaterial({
        color,
        ...(fabric ? { map: yarn, bumpMap: yarn, bumpScale: 0.02 } : {}),
      }),
    );
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    flower.add(m);
    return m;
  }
  const count = [2, 4, 6, 12, 5, 8][level];
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count;
    ball(
      [0x59bb64, 0x159975, 0xfc6399, 0xff9f14, 0xa77aff, 0x527bf9][level],
      Math.sin(a) * 0.87,
      Math.cos(a) * 0.87,
      0,
      0.43,
      0.72,
      0.38,
    ).rotation.z = -a;
  }
  ball(0xffcb47, 0, 0, 0.28, 0.8, 0.8, 0.55);
  for (const x of [-0.26, 0.26]) {
    ball(0x282029, x, 0.06, 0.81, 0.076, 0.13, 0.06, false);
    ball(0xffffff, x - 0.02, 0.11, 0.866, 0.02, 0.025, 0.02, false);
  }
  const smile = new T.CatmullRomCurve3([
    new T.Vector3(-0.14, -0.16, 0.81),
    new T.Vector3(0, -0.25, 0.81),
    new T.Vector3(0.14, -0.16, 0.81),
  ]);
  flower.add(
    new T.Mesh(
      new T.TubeGeometry(smile, 20, 0.025, 8, false),
      new T.MeshStandardMaterial({ color: 0x382222 }),
    ),
  );
  for (let i = 0; i <= level; i++) {
    const a = i * 2.4 + 0.9;
    ball(
      0xff613b,
      1.72 * Math.sin(a),
      1.72 * Math.cos(a),
      0.3,
      0.09,
      0.09,
      0.09,
    );
  }
  function frame(ms) {
    const t = ms / 1000;
    flower.rotation.set(0.13, 0.35 * Math.sin(t), 0.1 * Math.cos(t));
    renderer.render(scene, camera);
  }
  frame(0);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    new IntersectionObserver(([entry]) =>
      renderer.setAnimationLoop(entry.isIntersecting ? frame : null),
    ).observe(stage);
}
