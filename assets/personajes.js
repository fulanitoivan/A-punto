import { knitSwatch } from "./lana.js";
import * as T from "./vendor/three.js";

export function mount(stage, companions = false) {
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return;
  }
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.45, 2.45, 2.45, -2.45, 0.1, 30);
  camera.position.set(0, 1.25, 9);
  camera.lookAt(0, 0, 0);
  scene.add(new T.HemisphereLight(0xfffaff, 0xc19cce, 1.65));
  function light(x, y, z, power) {
    const lamp = new T.DirectionalLight(0xfff7ec, power);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  light(-4, 6, 4, 2.4);
  light(3, 4, -4, 3);
  const sphere = new T.SphereGeometry(1, 48, 32);
  function knit(obj, across, down) {
    const yarn = knitSwatch(across, down);
    Object.assign(obj.material, {
      map: yarn,
      bumpMap: yarn,
      bumpScale: 0.022,
      roughness: 0.97,
    });
  }
  function group(parent, x, y, z = 0) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function mesh(parent, geometry, color, x, y, z) {
    const obj = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color, roughness: 0.42 }),
    );
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function oval(parent, color, x, y, z, w, h, d) {
    const obj = mesh(parent, sphere, color, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  const eyes = [];
  function face(parent, y, z, size) {
    const head = group(parent, 0, y, z);
    head.scale.setScalar(size);
    for (const sign of [-1, 1]) {
      const eye = group(head, sign * 0.225, 0, 0);
      oval(eye, 0xfffdf3, 0, 0, 0, 0.156, 0.204, 0.102);
      const pupil = group(eye, 0, 0, 0.097);
      oval(pupil, 0x201925, 0, 0, 0, 0.084, 0.114, 0.04);
      oval(pupil, 0xffffff, -0.025, 0.047, 0.039, 0.022, 0.022, 0.012);
      eyes.push({ eye, pupil });
    }
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(-0.125, -0.23, 0),
      new T.Vector3(0, -0.33, 0.025),
      new T.Vector3(0.125, -0.23, 0),
    ]);
    mesh(
      head,
      new T.TubeGeometry(curve, 28, 0.021, 10, false),
      0x35192a,
      0,
      0,
      0,
    );
  }
  let star, pencil;
  if (companions) {
    // Conejo con auriculares y pollito con alas.
    function plush(parent, color, x, y, z, w, h, d) {
      const part = oval(parent, color, x, y, z, w, h, d);
      knit(part, Math.max(3, 12 * w), Math.max(2, 7 * h));
      return part;
    }
    star = group(scene, -0.62, -0.38);
    plush(star, 0xb6a2ff, 0, 0, 0, 1.04, 1.13, 0.84);
    for (const sign of [-1, 1]) {
      const ear = group(star, sign * 0.41, 1.06);
      ear.rotation.z = -sign * 0.18;
      plush(ear, 0xb6a2ff, 0, 0.24, 0, 0.28, 0.8, 0.25);
      oval(ear, 0xffacbf, 0, 0.3, 0.2, 0.14, 0.53, 0.065);
      plush(star, 0xff783b, sign * 0.98, 0.08, 0, 0.22, 0.46, 0.39);
      plush(star, 0xb6a2ff, sign * 0.49, -0.99, 0.32, 0.4, 0.24, 0.46);
    }
    const arch = new T.CatmullRomCurve3(
      [-1, -0.8, 0, 0.8, 1].map(
        (x) => new T.Vector3(x, 1.14 * Math.sqrt(1 - x * x) + 0.15, 0.22),
      ),
    );
    mesh(
      star,
      new T.TubeGeometry(arch, 48, 0.081, 12, false),
      0xff7432,
      0,
      0,
      0,
    );
    face(star, 0.1, 0.818, 1.18);
    pencil = group(scene, 1.06, -0.95);
    plush(pencil, 0xffc634, 0, 0, 0, 0.72, 0.72, 0.62);
    for (const sign of [-1, 1]) {
      plush(
        pencil,
        0xff9434,
        sign * 0.63,
        -0.09,
        0,
        0.21,
        0.33,
        0.31,
      ).rotation.z = sign * 0.5;
      oval(pencil, 0xf57b26, sign * 0.29, -0.65, 0.18, 0.23, 0.105, 0.27);
    }
    plush(pencil, 0xff8a30, 0, 0.7, 0, 0.12, 0.28, 0.11).rotation.z = -0.42;
    face(pencil, 0.07, 0.61, 0.92);
  } else {
    star = group(scene, -0.62, 0.58);
    const body = new T.SphereGeometry(1, 144, 72);
    const pos = body.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const r =
        0.99 - 0.245 * Math.cos(6 * Math.atan2(y, x)) * (x * x + y * y) ** 2;
      pos.setXYZ(i, x * r, y * r, z * 0.56);
    }
    body.computeVertexNormals();
    knit(mesh(star, body, 0xff392c, 0, 0, 0), 16, 8);
    face(star, 0.015, 0.544, 1);
    pencil = group(scene, 1.37, -0.03);
    function cylinder(top, bottom, height, color, y) {
      return mesh(
        pencil,
        new T.CylinderGeometry(top, bottom, height, 40),
        color,
        0,
        y,
        0,
      );
    }
    knit(cylinder(0.335, 0.335, 2.04, 0xffb514, 0), 6, 6);
    cylinder(0.335, 0.075, 0.51, 0xf3bf83, -1.275);
    cylinder(0.076, 0.008, 0.16, 0x282537, -1.61);
    knit(cylinder(0.32, 0.32, 0.32, 0xff7591, 1.31), 6, 1);
    oval(pencil, 0xff7591, 0, 1.465, 0, 0.32, 0.09, 0.32);
    cylinder(0.346, 0.346, 0.22, 0xbcbac9, 1.08);
    for (const y of [1, 1.15]) cylinder(0.355, 0.355, 0.024, 0xe9e6eb, y);
    face(pencil, 0.335, 0.319, 0.68);
    function book(y, angle, color) {
      const stack = group(scene, -0.59, y);
      stack.rotation.y = angle;
      for (const offset of [-0.145, 0.145]) {
        const shape = new T.Shape();
        shape.moveTo(-1.29, -0.56);
        shape.lineTo(1.29, -0.56);
        shape.lineTo(1.29, 0.56);
        shape.lineTo(-1.29, 0.56);
        shape.closePath();
        const cover = mesh(
          stack,
          new T.ExtrudeGeometry(shape, {
            depth: 0.012,
            bevelSize: 0.04,
            bevelThickness: 0.034,
            bevelSegments: 5,
          }),
          color,
          0,
          offset,
          0,
        );
        knit(cover, 3, 3);
        cover.rotation.x = -Math.PI / 2;
      }
      mesh(stack, new T.BoxGeometry(2.52, 0.24, 1.06), 0xfff1ce, 0, 0, 0);
      const spine = mesh(
        stack,
        new T.CylinderGeometry(0.18, 0.18, 1.18, 32),
        color,
        -1.26,
        0,
        0,
      );
      knit(spine, 3, 3);
      spine.rotation.x = Math.PI / 2;
    }
    book(-1.52, -0.19, 0x6849dd);
    book(-1.16, 0.22, 0x239e79);
  }
  const shade = document.createElement("canvas");
  shade.width = shade.height = 128;
  const ctx = shade.getContext("2d");
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "#321a4688");
  fade.addColorStop(1, "#321a4600");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshStandardMaterial({
      map: new T.CanvasTexture(shade),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.position.set(0, -1.75, -0.7);
  shadow.scale.set(4.8, 0.58, 1);
  scene.add(shadow);
  stage.append(renderer.domElement);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new T.Vector3();
  const center = new T.Vector3();
  let tracking = false;
  document.addEventListener("pointermove", (e) => {
    tracking = true;
    pointer.set(e.clientX, e.clientY);
  });
  document.documentElement.addEventListener(
    "pointerleave",
    () => (tracking = false),
  );
  camera.updateMatrixWorld();
  function draw(ms) {
    const t = reduced.matches ? 0 : ms * 0.001;
    star.position.y = (companions ? -0.38 : 0.56) + 0.09 * Math.sin(t * 1.8);
    star.rotation.set(
      0.05 * Math.sin(t),
      0.18 * Math.sin(t * 1.3),
      -0.1 + 0.08 * Math.cos(t),
    );
    pencil.rotation.set(
      0,
      -0.14 + 0.12 * Math.sin(t),
      -0.15 + 0.045 * Math.cos(t * 1.6),
    );
    if (companions)
      pencil.position.y = -0.95 + 0.19 * Math.max(0, Math.sin(t * 2.7));
    const rect = stage.getBoundingClientRect();
    for (const { eye, pupil } of eyes) {
      eye.getWorldPosition(center).project(camera);
      const dx = pointer.x - rect.left - ((center.x + 1) * rect.width) / 2;
      const dy = rect.top + ((1 - center.y) * rect.height) / 2 - pointer.y;
      const amount =
        tracking && !reduced.matches ? 1 / Math.max(50, Math.hypot(dx, dy)) : 0;
      pupil.position.x += (dx * amount * 0.056 - pupil.position.x) * 0.18;
      pupil.position.y += (dy * amount * 0.068 - pupil.position.y) * 0.18;
    }
    renderer.render(scene, camera);
  }
  const resize = new ResizeObserver(() => {
    if (!stage.clientWidth || !stage.clientHeight) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    draw(performance.now());
  });
  resize.observe(stage);
  new IntersectionObserver(animate).observe(stage);
  function animate() {
    renderer.setAnimationLoop(
      reduced.matches || document.hidden || !stage.clientWidth ? null : draw,
    );
    draw(0);
  }
  reduced.addEventListener("change", animate);
  document.addEventListener("visibilitychange", animate);
  animate();
}
