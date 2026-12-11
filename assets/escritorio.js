import * as T from './vendor/three.js';

const canvas=document.querySelector('#desk-characters');
try {
  createDesk(new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'}));
} catch {
  canvas.parentElement.hidden=true;
}

function createDesk(renderer){
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-3,3,2,-2,.1,30);
  camera.position.set(1,2.1,8);
  camera.lookAt(0,1.08,0);
  scene.add(new T.HemisphereLight('#fff8e9','#b8baa3',2));
  const lamp=new T.DirectionalLight('#fff6de',2.4);
  lamp.position.set(-4,6,5);scene.add(lamp);
  const materials=new Map();
  function mesh(parent,geometry,color,x,y,z){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.82}));
    const m=new T.Mesh(geometry,materials.get(color));
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const sphere=new T.SphereGeometry(1,20,16);
  function oval(parent,color,x,y,z,w,h,d){
    const m=mesh(parent,sphere,color,x,y,z);m.scale.set(w,h,d);return m;
  }
  function body(x){
    const group=new T.Group();scene.add(group);group.position.x=x;return group;
  }
  function face(parent,y,z,gap){
    for(const dir of [-1,1]){
      oval(parent,'#392b32',dir*gap,y,z,.044,.061,.041);
      oval(parent,'#fff8ec',dir*gap-.012,y+.015,z+.035,.012,.014,.009);
    }
    const path=new T.CatmullRomCurve3([[-.055,y-.08,z],[0,y-.105,z+.01],[.055,y-.08,z]].map(v=>new T.Vector3(...v)));
    mesh(parent,new T.TubeGeometry(path,10,.012,6,false),'#392b32',0,0,0);
  }
  // Fluted stoneware cup, three sharpened pencils and a paper-wrapped eraser.
  const cup=body(-.48);
  mesh(cup,new T.CylinderGeometry(.52,.43,.98,48),'#8faaa0',0,.66,0);
  for(let i=0;i<32;i++){
    const a=2*Math.PI*i/32;
    oval(cup,'#9bb6a5',.468*Math.sin(a),.65,.468*Math.cos(a),.049,.47,.049);
  }
  mesh(cup,new T.CylinderGeometry(.54,.54,.10,48),'#afc8af',0,1.16,0);
  mesh(cup,new T.CylinderGeometry(.46,.46,.02,48),'#526c61',0,1.214,0);
  for(const [x,z,height,tilt,color] of [[-.25,0,.81,.19,'#ecae48'],[.02,-.13,1.12,-.07,'#b09ccb'],[.24,.05,.70,-.31,'#eb8b65']]){
    const pencil=new T.Group();cup.add(pencil);pencil.position.set(x,1.12,z);pencil.rotation.z=tilt;
    mesh(pencil,new T.CylinderGeometry(.085,.085,height,7),color,0,height/2,0);
    mesh(pencil,new T.ConeGeometry(.085,.2,7),'#e1ba86',0,height+.1,0);
    mesh(pencil,new T.ConeGeometry(.029,.075,7),'#484044',0,height+.165,0);
  }
  face(cup,.75,.49,.136);
  const rubber=body(.67);
  mesh(rubber,new T.RoundedBoxGeometry(.72,.92,.46,4,.13),'#eb929b',0,.68,0);
  mesh(rubber,new T.RoundedBoxGeometry(.74,.49,.48,4,.064),'#b2a1cf',0,.50,0);
  face(rubber,.54,.246,.13);
  const freeShadows=[];
  for(const obj of [cup,rubber]){
    for(const sign of [-1,1])oval(obj,'#a07e59',sign*.22,.15,.08,.14,.12,.19);
    freeShadows.push(oval(scene,'#c7cbb7',obj.position.x,.003,0,.58,.035,.43));
  }
  // Normal: a bound notebook with paper edges and a fabric bookmark.
  const notebook=body(0);
  mesh(notebook,new T.RoundedBoxGeometry(1.38,1.66,.35,4,.09),'#fff0d4',0,1.03,0);
  for(const z of [-.21,.21]){
    mesh(notebook,new T.RoundedBoxGeometry(1.49,1.77,.12,4,.055),'#a492cf',0,1.03,z);
  }
  mesh(notebook,new T.RoundedBoxGeometry(.18,1.77,.53,4,.065),'#7560a3',-.67,1.03,0);
  mesh(notebook,new T.RoundedBoxGeometry(.17,.43,.06,3,.025),'#eb986d',.43,.31,.29);
  for(const y of [1.50,1.62]){
    mesh(notebook,new T.RoundedBoxGeometry(.53,.04,.025,3,.012),'#d9c9ed',.11,y,.282);
  }
  face(notebook,1.02,.29,.15);

  // Plus: a beveled golden star on a violet display stand.
  const trophy=body(0);
  const outline=new T.Shape();
  for(let point=0;point<10;point++){
    const angle=Math.PI/2+point*Math.PI/5;
    const radius=point%2===0?.81:.40;
    const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
    if(point===0)outline.moveTo(x,y);else outline.lineTo(x,y);
  }
  outline.closePath();
  mesh(trophy,new T.ExtrudeGeometry(outline,{depth:.20,bevelEnabled:true,
    bevelThickness:.075,bevelSize:.065,bevelSegments:4}),'#f4b64d',0,1.38,-.1);
  mesh(trophy,new T.CylinderGeometry(.13,.21,.53,24),'#c98138',0,.52,0);
  mesh(trophy,new T.CylinderGeometry(.52,.63,.23,40),'#726197',0,.18,0);
  face(trophy,1.40,.19,.15);

  const names={
    free:'Gratuito · Portalápices y goma en 3D',
    normal:'Normal · Cuaderno en 3D',
    plus:'Plus · Trofeo de estrella en 3D'
  };
  function selectFigure(){
    const plan=canvas.dataset.plan;
    canvas.setAttribute('aria-label',names[plan]||names.free);
    notebook.visible=plan==='normal';
    trophy.visible=plan==='plus';
    cup.visible=rubber.visible=!notebook.visible&&!trophy.visible;
    for(const object of freeShadows)object.visible=cup.visible;
    sync();
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,frame=0,last=0;
  let targetTurn = 0;
  let deskTurn = 0;
  canvas.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType !== 'mouse') return;
    const bounds = canvas.getBoundingClientRect();
    targetTurn = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.52;
  });
  canvas.addEventListener('pointerleave', () => { targetTurn = 0; });
  function paint(time=0){
    deskTurn += (targetTurn - deskTurn) * 0.16;
    scene.rotation.y = motion.matches ? 0 : deskTurn;
    cup.rotation.z=-.055+Math.sin(time)*.036;
    rubber.rotation.z=-.13+Math.sin(time*1.35)*.065;
    rubber.position.y=Math.max(0,Math.sin(time*1.35))*.045;
    notebook.rotation.y=-.3+Math.sin(time*.85)*.18;
    trophy.rotation.y=.17+Math.sin(time*.8)*.25;
    renderer.render(scene,camera);
  }
  function tick(stamp){
    if(stamp-last>=42){paint(stamp/1000);last=stamp;}
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);paint();
    if(visible&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const half=Math.max(1.38,1.35*h/w);
    camera.top=half;camera.bottom=-half;camera.left=-half*w/h;camera.right=half*w/h;
    camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.setSize(w,h,false);paint();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  new MutationObserver(selectFigure).observe(canvas,{attributeFilter:['data-plan']});
  selectFigure();
  resize();
}
