import * as T from './vendor/three.js';

export function playFlame(dialog) {
  if (!dialog.open) return;
  const canvas = dialog.querySelector('canvas');
  let renderer;
  try { renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true}); }
  catch { return; }
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, .1, 50);
  camera.position.set(0, .35, 7);
  camera.lookAt(0, .2, 0);
  scene.add(new T.HemisphereLight('#fff0d4','#a12c3b',2.2));
  const key = new T.DirectionalLight('#fff6de',3);
  key.position.set(-3,4,5);
  scene.add(key);
  const sculpture = new T.Group();
  scene.add(sculpture);
  const shape = new T.Shape();
  shape.moveTo(0,-.9);
  shape.bezierCurveTo(-1.5,-.9,-1.03,.22,-.58,.65);
  shape.bezierCurveTo(-.63,.19,-.22,.25,-.25,1.37);
  shape.bezierCurveTo(.72,1.04,1.34,.04,.86,-.57);
  shape.bezierCurveTo(.6,-.87,.29,-.9,0,-.9);
  const geometry = new T.ExtrudeGeometry(shape,{depth:.29,bevelSize:.13,bevelThickness:.14,bevelSegments:6});
  const material = new T.MeshStandardMaterial({color:'#ff5629',roughness:.43});
  const flame = new T.Mesh(geometry,material);
  sculpture.add(flame);
  const coreMaterial = new T.MeshStandardMaterial({color:'#ffbd41',roughness:.42});
  const core = new T.Mesh(geometry,coreMaterial);
  core.scale.set(.49,.54,.42);
  core.position.set(.03,-.33,.36);
  sculpture.add(core);
  const sparkGeometry = new T.IcosahedronGeometry(.075,1);
  const sparks = Array.from({length:12},()=>{
    const spark = new T.Mesh(sparkGeometry,coreMaterial);
    scene.add(spark);
    return spark;
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const size = canvas.clientWidth || 260;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(size,size,false);
  canvas.parentElement.classList.add('has-flame');
  let frame;
  const start = performance.now();
  function draw(now){
    const t = motion.matches ? 1 : (now-start)/1000;
    sculpture.rotation.y = Math.sin(t*2)*.43;
    sculpture.rotation.z = Math.sin(t*2.7)*.09;
    sculpture.position.y = Math.sin(t*3)*.10;
    sculpture.scale.setScalar(motion.matches ? 1 : Math.min(1, .2+t*2.5));
    sparks.forEach((spark,i)=>{
      const phase = i/12;
      const angle = i*2.4+t*.6;
      spark.position.set(Math.cos(angle)*1.48,((t*.48+phase)%1)*2.65-1,Math.sin(angle)*.8);
      spark.scale.setScalar(.45+.45*Math.sin(Math.PI*((t*.48+phase)%1)));
    });
    renderer.render(scene,camera);
    if(!motion.matches && dialog.open)frame=requestAnimationFrame(draw);
  }
  dialog.addEventListener('close',()=>{
    cancelAnimationFrame(frame);
    geometry.dispose();sparkGeometry.dispose();material.dispose();coreMaterial.dispose();
    renderer.dispose();
    canvas.parentElement.classList.remove('has-flame');
  },{once:true});
  draw(start);
}
