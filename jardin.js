import * as T from './assets/vendor/three.js';

const canvas = document.querySelector('#garden');
const stage = canvas.parentElement;
const scene = new T.Scene();
const camera = new T.OrthographicCamera(-8, 8, 4, 0, .1, 80);
const renderer = createRenderer();

function createRenderer() {
  try {
    const gl = new T.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'});
    gl.setClearColor(0, 0);
    return gl;
  } catch {
    stage.hidden = true;
    return null;
  }
}

// A repeating swatch of crossed yarn loops supplies both colour and relief.
function knitSwatch() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const ctx = tile.getContext('2d');
  ctx.fillStyle = '#b7b7b7';
  ctx.fillRect(0,0,128,128);
  for (let row=-1; row<5; row++) for (let col=-1; col<5; col++) {
    const x=col*32, y=row*32;
    for (const sign of [-1,1]) {
      for (const [width,shade,offset] of [[13,'#989898',1],[10,'#dedede',0],[4,'#f9f9f9',-1]]) {
        ctx.beginPath();ctx.lineWidth=width;ctx.lineCap='round';ctx.strokeStyle=shade;
        ctx.moveTo(x+sign*10+offset,y-7);
        ctx.bezierCurveTo(x+sign*17+offset,y+5,x+sign*7+offset,y+18,x+offset,y+25);
        ctx.stroke();
      }
    }
  }
  const texture = new T.CanvasTexture(tile);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(6,5);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
const yarn = knitSwatch();
const materials = new Map();
function material(color, fabric=false) {
  const key=color+fabric;
  if (!materials.has(key)) materials.set(key,new T.MeshStandardMaterial({
    color, roughness:fabric?.97:.72, map:fabric?yarn:null, bumpMap:fabric?yarn:null, bumpScale:.022
  }));
  return materials.get(key);
}
const sphere = new T.SphereGeometry(1,28,20);
function mesh(parent,geometry,color,x,y,z,fabric=false) {
  const obj=new T.Mesh(geometry,material(color,fabric));
  parent.add(obj);obj.position.set(x,y,z);return obj;
}
function oval(parent,color,x,y,z,w,h,d,fabric=false) {
  const obj=mesh(parent,sphere,color,x,y,z,fabric);obj.scale.set(w,h,d);return obj;
}
function box(parent,color,x,y,z,w,h,d,r=.12,fabric=true) {
  return mesh(parent,new T.RoundedBoxGeometry(w,h,d,4,r),color,x,y,z,fabric);
}
function tube(parent,color,points,radius=.027) {
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return mesh(parent,new T.TubeGeometry(path,16,radius,7,false),color,0,0,0);
}
function group(parent,x=0,y=0,z=0) {
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
const ink='#201d25', cream='#fff1cc', gold='#ffc448', plum='#a085da', red='#ef5042', sage='#7ca481';
const cast=[];
function actor(x,angle,lean) {
  const root=group(scene,x,.05,0), body=group(root);
  cast.push({root,body,x,angle,lean,eyes:[],arms:[],greeting:-10});
  return body;
}
function face(parent,y,z,gap,smile=true) {
  for(const sign of [-1,1]){
    const eye=group(parent,sign*gap,y,z);
    oval(eye,ink,0,0,0,.079,.102,.056);
    oval(eye,'#fff6df',-.023,.034,.048,.019,.019,.012);
    cast.at(-1).eyes.push(eye);
  }
  if(smile) tube(parent,ink,[[-.085,y-.135,z],[0,y-.178,z+.015],[.085,y-.135,z]],.022);
}
function limbs(parent,color,width,height,feet=.38) {
  for(const sign of [-1,1]){
    const arm=group(parent,sign*width,height,0);
    const hand=oval(arm,color,sign*.09,-.13,.05,.115,.245,.13,true);
    hand.rotation.z=sign*.5;cast.at(-1).arms.push(arm);
    oval(parent,color,sign*feet,.19,.12,.19,.18,.28,true);
  }
}
function makePencil(){
  const p=actor(-5.65,-.13,-.14);
  const wood='#e4bb83';
  mesh(p,new T.CylinderGeometry(.45,.45,1.67,10),gold,0,1.54,0,true);
  mesh(p,new T.ConeGeometry(.451,.69,10),wood,0,2.715,0,true);
  mesh(p,new T.ConeGeometry(.153,.25,10),ink,0,2.95,0);
  mesh(p,new T.CylinderGeometry(.455,.455,.28,32),'#b2c4ac',0,.66,0,true);
  oval(p,'#ee91aa',0,.41,0,.442,.29,.444,true);
  limbs(p,gold,.42,1.35,.24);face(p,1.72,.429,.173);
}
function makeBook(){
  const p=actor(-3.13,-.23,-.08);
  box(p,plum,0,1.39,-.2,1.79,2.13,.22);
  box(p,cream,.055,1.39,.015,1.62,1.94,.39,.09,false);
  for(let n=0;n<4;n++)box(p,'#d7c8a9',.858,1.39,-.12+n*.066,.017,1.72,.016,.006,false);
  box(p,plum,0,1.39,.235,1.79,2.13,.18);
  box(p,'#8468b6',-.74,1.39,.09,.28,2.12,.51);
  box(p,'#f09568',.50,2.34,.35,.165,.29,.033,.016);
  limbs(p,plum,.83,1.25,.48);face(p,1.39,.345,.248);
}
function makeClock(){
  const p=actor(-.28,.03,.045);
  oval(p,red,0,1.38,0,1.045,1.07,.51,true);
  oval(p,cream,0,1.39,.316,.87,.88,.24,true);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const mark=oval(p,'#9b795a',Math.sin(a)*.717,1.39+Math.cos(a)*.725,.463,.026,.057,.019);
    mark.rotation.z=-a;
  }
  tube(p,'#52434a',[[0,1.63,.559],[-.145,1.76,.55],[-.27,1.89,.525]],.039);
  tube(p,'#52434a',[[0,1.63,.561],[.12,1.79,.546],[.24,2.01,.50]],.041);
  oval(p,red,0,1.63,.58,.071,.071,.036);
  tube(p,'#904b41',[[-.49,2.28,0],[0,2.69,0],[.49,2.28,0]],.057);
  for(const s of [-1,1])oval(p,red,s*.67,2.32,0,.41,.26,.34,true).rotation.z=-s*.48;
  limbs(p,red,.95,1.24,.54);face(p,1.28,.55,.217);
}
function makeStar(){
  const p=actor(2.56,.14,.13);
  const vertices=[];
  for(let i=0;i<10;i++){
    const a=Math.PI/2+i*Math.PI/5,r=i%2?.54:1.04;
    vertices.push({x:Math.cos(a)*r,y:Math.sin(a)*r});
  }
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const v=vertices[i], next=vertices[(i+1)%10],prev=vertices[(i+9)%10];
    const x=v.x*.73+prev.x*.27,y=v.y*.73+prev.y*.27;
    if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
    shape.quadraticCurveTo(v.x,v.y,v.x*.73+next.x*.27,v.y*.73+next.y*.27);
  }
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:.30,bevelEnabled:true,bevelThickness:.19,bevelSize:.14,bevelSegments:6,curveSegments:12});
  mesh(p,geometry,'#f9bc49',0,1.17,-.16,true);
  limbs(p,'#e7a537',.84,1.13,.43);face(p,1.28,.343,.215);
}
function makePack(){
  const p=actor(5.42,.24,-.09);
  tube(p,'#53795b',[[-.34,2.3,0],[-.27,2.64,0],[.25,2.64,0],[.34,2.3,0]],.106);
  box(p,sage,0,1.32,-.05,1.72,2.20,.95,.41);
  box(p,'#597b60',0,1.36,-.30,1.75,2.11,.47,.23);
  box(p,'#91b18f',0,.90,.48,1.31,.76,.32,.15);
  box(p,'#d79655',0,1.10,.65,1.16,.065,.037,.026,false);
  box(p,'#ebb65f',.41,1.015,.681,.09,.19,.049,.03,false);
  limbs(p,sage,.81,1.35,.45);face(p,1.68,.434,.24);
}
makePencil();makeBook();makeClock();makeStar();makePack();
scene.add(new T.HemisphereLight('#fff8e9','#b2aa90',2.2));
const sun=new T.DirectionalLight('#fff4df',2.7);sun.position.set(-5,9,7);scene.add(sun);
const rim=new T.DirectionalLight('#dddfff',1.0);rim.position.set(6,4,-3);scene.add(rim);

// Batch the meadow into a single instanced mesh, including leaves, flower petals and moss.
let seed=123456;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
const meadow=[], transform=new T.Object3D();
function plant(color,x,y,z,w,h,d,rx=0,rz=0){
  transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.set(rx,0,rz);
  transform.updateMatrix();meadow.push([transform.matrix.clone(),new T.Color(color)]);
}
const greens=['#7b9756','#a2ad68','#78905e','#adb976','#617e50'];
for(let i=0;i<165;i++){
  const x=rand()*19-9.5,z=rand()*1.9-.94;
  plant(greens[i%5],x,-.15+rand()*.05,z,.3+rand()*.43,.14+rand()*.10,.27+rand()*.40);
}
for(let i=0;i<580;i++){
  const x=rand()*19-9.5,z=rand()*2.2-1.1;
  plant(greens[i%5],x,.05,z,.035+rand()*.03,.10+rand()*.16,.036,rand()*.5,rand()*.95-.47);
}
const petals=['#fff5de','#ecd0dc','#f9c453','#d3b5f0','#fffaf1'];
for(let i=0;i<93;i++){
  const x=rand()*18-9,z=rand()*1.85-.92,h=.14+rand()*.23,r=.055+rand()*.044;
  plant('#76915a',x,h*.5,z,.014,h*.5,.014);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    plant(petals[i%5],x+Math.sin(a)*r,h+Math.cos(a)*r*.77,z+Math.cos(a)*r*.4,r*.61,r*.89,r*.36,.35,-a);
  }
  plant('#dca53b',x,h,z+.026,r*.58,r*.55,r*.46);
}
for(const {x} of cast)plant('#61764b',x,.029,.035,.83,.035,.52);
const garden=new T.InstancedMesh(new T.SphereGeometry(1,9,7),material('#ffffff'),meadow.length);
meadow.forEach(([matrix,color],i)=>{garden.setMatrixAt(i,matrix);garden.setColorAt(i,color);});
scene.add(garden);

const motion=matchMedia('(prefers-reduced-motion: reduce)');
let small=false, visible=true, frame=0, pointer=0, scroll=0, time=0, previous=0;
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h||!renderer)return;
  small=w<640;
  const width=small?8.35:14.5;
  const height=width*h/w;
  camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;
  const center=small?1.57:1.41;
  camera.position.set(0,center+2.55,14);camera.lookAt(0,center,0);camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.4:1.8));
  renderer.setSize(w,h,false);
  cast.forEach(({root,x},i)=>{
    const mobile=[[-2.8,-.25,-.30],[-1.52,0,.05],[0,.32,-.9],[1.44,.02,.28],[2.76,-.09,-.32]][i];
    root.position.set(small?mobile[0]:x,small?mobile[1]:.04,small?mobile[2]:0);
    root.scale.setScalar(small?.79:1);
  });
  draw();
}
function draw(){
  if(!renderer)return;
  const t=motion.matches?0:time, depth=motion.matches?0:scroll;
  cast.forEach(({body,angle,lean,eyes,arms,greeting},i)=>{
    const beat=t*(1.15+i*.08)+i*1.72;
    const arrival=motion.matches?0:Math.pow(1-Math.min(1,Math.max(0,(t-i*.075)/.8)),3);
    const elapsed=t-greeting;
    const wave=motion.matches||elapsed<0||elapsed>1.3?0:Math.sin(elapsed*Math.PI/1.3);
    body.rotation.set(Math.sin(beat)*.025,angle+Math.sin(beat*.65)*.115+pointer*.11+depth*.24,lean+Math.sin(beat)*.043+arrival*.15+wave*.07);
    body.position.y=.045+Math.sin(beat)*.044+depth*(.09+i*.017)-arrival*.52+wave*.13;
    const blink=(t+i*.81)%4.8;
    eyes.forEach(e=>e.scale.y=blink>4.57?Math.max(.09,Math.abs(blink-4.68)*9):1);
    arms.forEach((a,n)=>a.rotation.z=Math.sin(beat+n*2)*.16+(n===0?-wave*(.88+.20*Math.sin(elapsed*18)):0));
  });
  renderer.render(scene,camera);
}
function tick(stamp){
  frame=0;if(!visible||document.hidden||motion.matches)return;
  if(!previous||stamp-previous>=(small?40:28)){
    time+=Math.min((stamp-(previous||stamp))/1000,.065);previous=stamp;draw();
  }
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);frame=0;previous=0;
  if(!renderer)return;
  if(visible&&!document.hidden){draw();if(!motion.matches)frame=requestAnimationFrame(tick);}
}
if(renderer){
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(stage);
  let lastGreeting=-1;
  function greet(event,force=false){
    if(motion.matches)return;
    const rect=stage.getBoundingClientRect();
    const relative=(event.clientX-rect.left)/rect.width;
    const worldX=(relative-.5)*(camera.right-camera.left);
    const index=cast.reduce((best,c,i)=>Math.abs(c.root.position.x-worldX)<Math.abs(cast[best].root.position.x-worldX)?i:best,0);
    if(force||lastGreeting!==index)cast[index].greeting=time;
    lastGreeting=index;
    pointer=relative*2-1;
  }
  stage.addEventListener('pointermove',e=>{if(!small)greet(e);});
  stage.addEventListener('pointerdown',e=>greet(e,true));
  stage.addEventListener('pointerleave',()=>{pointer=0;lastGreeting=-1;});
  window.addEventListener('scroll',()=>{scroll=Math.min(window.scrollY/innerHeight,1);},{passive:true});
  motion.addEventListener('change',()=>{pointer=0;sync();});
  document.addEventListener('visibilitychange',sync);
  resize();sync();
}
