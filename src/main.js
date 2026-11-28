import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import './style.css';

const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const AU = 149597870700;
const G = 6.67430e-11;
const C = 299792458;
const SOLAR_MASS = 1.98847e30;
const EARTH_MASS = 5.9722e24;
const DAY = 86400;

const bodies = [
  {name:'Sun',type:'Star',radius:695700,mass:SOLAR_MASS,au:0,period:0,color:'#ffd36e',hex:0xffc65c,description:'The G-type main-sequence star at the centre of our Solar System.',stats:['695,700 km','1.989 × 10³⁰ kg','—','—']},
  {name:'Mercury',type:'Terrestrial planet',radius:2439.7,mass:3.3011e23,au:.3871,period:87.969,color:'#b8a28b',hex:0xa89580,description:'The smallest planet and the closest planet to the Sun.',stats:['2,439.7 km','3.30 × 10²³ kg','87.97 days','0.387 AU']},
  {name:'Venus',type:'Terrestrial planet',radius:6051.8,mass:4.8675e24,au:.7233,period:224.701,color:'#e5b77d',hex:0xd8a66e,description:'A rocky world with a dense carbon-dioxide atmosphere and extreme surface temperatures.',stats:['6,051.8 km','4.87 × 10²⁴ kg','224.70 days','0.723 AU']},
  {name:'Earth',type:'Terrestrial planet',radius:6371,mass:EARTH_MASS,au:1,period:365.256,color:'#4d9eff',hex:0x2877df,description:'Our home world: the only world currently known to host life.',stats:['6,371 km','5.97 × 10²⁴ kg','365.25 days','1.00 AU']},
  {name:'Mars',type:'Terrestrial planet',radius:3389.5,mass:6.4171e23,au:1.5237,period:686.98,color:'#d77b59',hex:0xc65f3e,description:'A cold desert world with ancient river valleys, volcanoes and polar ice.',stats:['3,389.5 km','6.42 × 10²³ kg','686.98 days','1.524 AU']},
  {name:'Jupiter',type:'Gas giant',radius:69911,mass:1.8982e27,au:5.2028,period:4332.59,color:'#d9b18a',hex:0xc99c73,description:'The largest planet, with powerful storms and a large system of moons.',stats:['69,911 km','1.90 × 10²⁷ kg','11.86 years','5.203 AU']},
  {name:'Saturn',type:'Gas giant',radius:58232,mass:5.6834e26,au:9.5388,period:10759.2,color:'#e4d0a1',hex:0xc9b27e,description:'A gas giant famous for its broad and complex ring system.',stats:['58,232 km','5.68 × 10²⁶ kg','29.45 years','9.539 AU']},
  {name:'Uranus',type:'Ice giant',radius:25362,mass:8.6810e25,au:19.191,period:30688.5,color:'#9bdde3',hex:0x79c6d0,description:'An ice giant with an extreme axial tilt and a faint ring system.',stats:['25,362 km','8.68 × 10²⁵ kg','84.0 years','19.19 AU']},
  {name:'Neptune',type:'Ice giant',radius:24622,mass:1.02413e26,au:30.07,period:60182,color:'#527fe8',hex:0x315ed2,description:'A distant ice giant with supersonic winds and a dynamic atmosphere.',stats:['24,622 km','1.02 × 10²⁶ kg','164.8 years','30.07 AU']},
  {name:'Sagittarius A*',type:'Supermassive black hole',radius:0,mass:4.15e6*SOLAR_MASS,au:0,period:0,color:'#ff9c58',hex:0xff9c58,description:'The compact radio source at the centre of the Milky Way, associated with a black hole of about 4.15 million solar masses.',stats:['Schwarzschild radius ≈ 12.3 million km','≈ 4.15 million solar masses','—','≈ 26,000 light-years from Earth']},
  {name:'Moon',type:'Natural satellite',radius:1737.4,mass:7.342e22,au:1,period:27.322,color:'#c4cbd6',hex:0xaeb8c8,description:'Earth’s natural satellite, tidally locked to our planet.',stats:['1,737.4 km','7.34 × 10²² kg','27.32 days','384,400 km from Earth']},
  {name:'Andromeda Galaxy',type:'Spiral galaxy',radius:110000,mass:1.5e12*SOLAR_MASS,au:0,period:0,color:'#b7a9ff',hex:0x9d8aff,description:'The nearest large spiral galaxy to the Milky Way, about 2.5 million light-years away.',stats:['≈ 220,000 light-years across','≈ 1.5 trillion solar masses','—','≈ 2.5 million light-years']},
  {name:'Triangulum Galaxy',type:'Spiral galaxy',radius:30000,mass:5e10*SOLAR_MASS,au:0,period:0,color:'#88cfff',hex:0x69b6ed,description:'A nearby spiral galaxy in the Local Group, also known as M33.',stats:['≈ 60,000 light-years across','Estimated mass','—','≈ 2.7 million light-years']},
];
const planetNames = ['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
const planetVisual = {
 Mercury:{dist:12,r:0.34,period:87.969,phase:.4,texture:'8k_mercury.jpg'},Venus:{dist:17,r:.57,period:224.701,phase:1.3,texture:'8k_venus_surface.jpg'},Earth:{dist:23,r:.62,period:365.256,phase:2.1,texture:'8k_earth_daymap.jpg'},Mars:{dist:31,r:.47,period:686.98,phase:2.8,texture:'8k_mars.jpg'},Jupiter:{dist:43,r:2.35,period:4332.59,phase:3.7,texture:'8k_jupiter.jpg'},Saturn:{dist:56,r:1.95,period:10759.2,phase:4.3,texture:'8k_saturn.jpg'},Uranus:{dist:69,r:1.25,period:30688.5,phase:5.1,texture:'2k_uranus.jpg'},Neptune:{dist:81,r:1.2,period:60182,phase:5.7,texture:'2k_neptune.jpg'}
};
const eventData = [
 {date:'13.8 billion years ago',title:'Early universe',detail:'The hot Big Bang model describes the expansion of the observable universe from an early hot, dense state.'},
 {date:'≈ 380,000 years after Big Bang',title:'Cosmic microwave background',detail:'The universe became transparent; photons now observed as the CMB began travelling freely.'},
 {date:'≈ 4.6 billion years ago',title:'Solar System forms',detail:'The Sun and planets formed from a collapsing cloud of gas and dust.'},
 {date:'≈ 4.54 billion years ago',title:'Earth forms',detail:'Earth accreted during the early history of the Solar System.'},
 {date:'Present epoch',title:'Modern astronomy',detail:'Space telescopes and observatories study planets, stars, galaxies and the early universe.'},
 {date:'≈ 1 billion years from now',title:'Increasing solar luminosity',detail:'The Sun gradually brightens over geological time; long-term climate consequences are model-dependent.'},
 {date:'≈ 5 billion years from now',title:'Sun becomes a red giant',detail:'The Sun is expected to leave the main sequence and expand into a red giant.'},
 {date:'Several billion years from now',title:'Milky Way–Andromeda encounter',detail:'The galaxies are expected to interact and merge; exact details and timing remain uncertain.'}
];

// Renderer and camera
const canvas = $('space-canvas');
const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030711);
const camera = new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,50000);
camera.position.set(0,48,115);
const controls = new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.055;controls.minDistance=5;controls.maxDistance=12000;controls.target.set(0,0,0);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(innerWidth,innerHeight), .72, .55, .13
);
composer.addPass(bloomPass);
composer.setSize(innerWidth,innerHeight);
scene.add(new THREE.AmbientLight(0x8199c5,.38));
const sunLight = new THREE.PointLight(0xffe2b0,2400,1500,1.5);sunLight.position.set(0,0,0);scene.add(sunLight);

const root = new THREE.Group();scene.add(root);
const solarGroup = new THREE.Group();root.add(solarGroup);
const textureLoader = new THREE.TextureLoader();
const textureCache = new Map();
function loadTexture(file){if(textureCache.has(file))return textureCache.get(file);const tex=textureLoader.load(`/textures/${file}`,undefined,undefined,(err)=>console.error('Texture failed:',file,err));tex.colorSpace=THREE.SRGBColorSpace;textureCache.set(file,tex);return tex;}

const milkyWayTexture = loadTexture('8k_stars_milky_way.jpg');
milkyWayTexture.mapping = THREE.EquirectangularReflectionMapping;
scene.background = milkyWayTexture;
function makeGlow(color,intensity=1){const mat=new THREE.SpriteMaterial({map:makeGlowTexture(),color,transparent:true,opacity:.5*intensity,depthWrite:false,blending:THREE.AdditiveBlending});return new THREE.Sprite(mat);}
let glowTexture;
function makeGlowTexture(){if(glowTexture)return glowTexture;const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');const g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.7)');g.addColorStop(.4,'rgba(255,255,255,.15)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);glowTexture=new THREE.CanvasTexture(c);return glowTexture;}

// Delayed backdrop: stars fade in after the scene has begun loading.
const starCount=9000, starPositions=new Float32Array(starCount*3), starColors=new Float32Array(starCount*3);
for(let i=0;i<starCount;i++){const radius=1800+Math.random()*6500,theta=Math.random()*TAU,phi=Math.acos(2*Math.random()-1);starPositions[i*3]=radius*Math.sin(phi)*Math.cos(theta);starPositions[i*3+1]=radius*Math.cos(phi);starPositions[i*3+2]=radius*Math.sin(phi)*Math.sin(theta);const v=.55+Math.random()*.45;starColors.set([v*.78,v*.88,v],i*3);}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(starPositions,3));starGeo.setAttribute('color',new THREE.BufferAttribute(starColors,3));
const starMat=new THREE.PointsMaterial({size:2.1,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,depthWrite:false});const stars=new THREE.Points(starGeo,starMat);scene.add(stars);

// Solar System visual scale is intentionally compressed for navigation.
const sunMesh=new THREE.Mesh(new THREE.SphereGeometry(4.2,96,64),new THREE.MeshBasicMaterial({map:loadTexture('8k_sun.jpg'),color:0xffffff}));solarGroup.add(sunMesh);const sunGlow=makeGlow(0xffa83d,2.2);sunGlow.scale.set(30,30,1);sunMesh.add(sunGlow);
const sunCorona=makeGlow(0xff702b,1.15);sunCorona.scale.set(52,52,1);sunMesh.add(sunCorona);
const sunLabel=makeLabel('SUN');sunLabel.position.set(0,6,0);solarGroup.add(sunLabel);
const planetMeshes=new Map(),orbitLines=new Map(),labels=new Map();
function makeLabel(text){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='500 25px monospace';x.fillStyle='rgba(205,230,255,.95)';x.textAlign='center';x.fillText(text.toUpperCase(),128,39);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(12,3,1);return s;}
function makeOrbit(radius){const pts=[];for(let i=0;i<=256;i++){const a=i/256*TAU;pts.push(new THREE.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius));}const geo=new THREE.BufferGeometry().setFromPoints(pts);return new THREE.LineLoop(geo,new THREE.LineBasicMaterial({color:0x42638b,transparent:true,opacity:.34}));}
const loadingText=$('loading-text');let loaded=0;const loadingTotal=planetNames.length+2;function progress(msg){loaded++;$('loading-bar').style.width=`${Math.min(100,loaded/loadingTotal*100)}%`;loadingText.textContent=msg;}
for(const name of planetNames){const d=planetVisual[name];const body=bodies.find(b=>b.name===name);const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0});const texture=d.texture?loadTexture(d.texture):null;if(texture)material.map=texture;const mesh=new THREE.Mesh(new THREE.SphereGeometry(d.r,96,64),material);mesh.userData.bodyName=name;solarGroup.add(mesh);planetMeshes.set(name,mesh);

if(name==='Earth'){
  const cloudMat=new THREE.MeshStandardMaterial({
    map:loadTexture('8k_earth_clouds.jpg'),
    transparent:true,opacity:.48,depthWrite:false,
    roughness:1
  });
  const clouds=new THREE.Mesh(
    new THREE.SphereGeometry(d.r*1.012,96,64),cloudMat
  );
  clouds.userData.isCloudLayer=true;
  mesh.add(clouds);

  const atmosphere=new THREE.Mesh(
    new THREE.SphereGeometry(d.r*1.045,64,48),
    new THREE.MeshBasicMaterial({
      color:0x329cff,transparent:true,opacity:.075,
      side:THREE.BackSide,blending:THREE.AdditiveBlending
    })
  );
  mesh.add(atmosphere);
}

if(name==='Venus'){
  const venusAtmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(d.r*1.018,96,64),
    new THREE.MeshStandardMaterial({
      map:loadTexture('4k_venus_atmosphere.jpg'),
      color:0xffffff,
      transparent:true,
      opacity:.30,
      depthWrite:false,
      roughness:1,
      side:THREE.DoubleSide
    })
  );
  venusAtmosphere.userData.isVenusAtmosphere=true;
  mesh.add(venusAtmosphere);

  const venusGlow=new THREE.Mesh(
    new THREE.SphereGeometry(d.r*1.055,64,48),
    new THREE.MeshBasicMaterial({
      color:0xffbd80,transparent:true,opacity:.12,
      side:THREE.BackSide,blending:THREE.AdditiveBlending
    })
  );
  mesh.add(venusGlow);
}

const orbit=makeOrbit(d.dist);solarGroup.add(orbit);orbitLines.set(name,orbit);const label=makeLabel(name);solarGroup.add(label);labels.set(name,label);if(name==='Saturn'){const ring=new THREE.Mesh(new THREE.RingGeometry(d.r*1.45,d.r*2.45,96),new THREE.MeshBasicMaterial({
  map:loadTexture('8k_saturn_ring_alpha.png'),
  color:0xffffff,side:THREE.DoubleSide,
  transparent:true,opacity:.92,depthWrite:false
}));ring.rotation.x=-Math.PI/2;mesh.add(ring);}if(name==='Earth'){const moon=new THREE.Mesh(new THREE.SphereGeometry(.16,20,16),new THREE.MeshStandardMaterial({map:loadTexture('8k_moon.jpg'),color:0xffffff,roughness:1,metalness:0}));moon.userData.isMoon=true;mesh.add(moon);moon.position.set(1.5,0,0);}progress(`LOADING ${name.toUpperCase()}…`);}

// A procedural black-hole display. It is a cinematic lensing-inspired visual, not a GR ray tracer.
const bhGroup=new THREE.Group();scene.add(bhGroup);bhGroup.visible=false;
const hole=new THREE.Mesh(new THREE.SphereGeometry(5.4,48,48),new THREE.MeshBasicMaterial({color:0x000000}));bhGroup.add(hole);
const diskMat=new THREE.MeshBasicMaterial({color:0xff9b47,side:THREE.DoubleSide,transparent:true,opacity:.86,blending:THREE.AdditiveBlending,depthWrite:false});
const disk=new THREE.Mesh(new THREE.RingGeometry(7.2,20,160,8),diskMat);disk.rotation.x=Math.PI/2.18;bhGroup.add(disk);
const diskInner=new THREE.Mesh(new THREE.RingGeometry(6.2,9.5,128),new THREE.MeshBasicMaterial({color:0xffe0a0,side:THREE.DoubleSide,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));diskInner.rotation.x=Math.PI/2.18;bhGroup.add(diskInner);
const photonRing=new THREE.Mesh(new THREE.TorusGeometry(6.05,.24,12,128),new THREE.MeshBasicMaterial({color:0xffd39b,transparent:true,opacity:.9,blending:THREE.AdditiveBlending}));photonRing.rotation.x=Math.PI/2.18;bhGroup.add(photonRing);
const bhGlow=makeGlow(0xff7c32,2.5);bhGlow.scale.set(54,54,1);bhGroup.add(bhGlow);bhGroup.position.set(0,0,-35);

// Schematic nearby galaxies and cosmic-web points.
const galaxyGroup=new THREE.Group();scene.add(galaxyGroup);galaxyGroup.visible=false;
function makeGalaxy(color,arms=3){const g=new THREE.Group();const count=1800,pos=new Float32Array(count*3),cols=new Float32Array(count*3);for(let i=0;i<count;i++){const arm=i%arms,rad=Math.pow(Math.random(),.65)*22,angle=arm/arms*TAU+rad*.24+(Math.random()-.5)*.42;pos[i*3]=Math.cos(angle)*rad;pos[i*3+1]=(Math.random()-.5)*2.4*(1-rad/25);pos[i*3+2]=Math.sin(angle)*rad;const c=new THREE.Color(color).multiplyScalar(.5+Math.random()*.7);cols.set([c.r,c.g,c.b],i*3);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(cols,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:1.1,vertexColors:true,transparent:true,opacity:.8,depthWrite:false}));g.add(pts);const core=new THREE.Mesh(new THREE.SphereGeometry(1.8,16,16),new THREE.MeshBasicMaterial({color}));g.add(core);return g;}
const milkyWay=makeGalaxy(0x8eacff,4);galaxyGroup.add(milkyWay);const andromeda=makeGalaxy(0xffc99b,3);andromeda.position.set(95,15,-80);andromeda.rotation.z=.5;andromeda.scale.set(1.3,.55,1.3);galaxyGroup.add(andromeda);const triangulum=makeGalaxy(0x7bd6ff,3);triangulum.position.set(-85,-10,-55);triangulum.scale.set(.55,.3,.55);galaxyGroup.add(triangulum);
const cosmicPointsCount=7000, cosmicPos=new Float32Array(cosmicPointsCount*3);for(let i=0;i<cosmicPointsCount;i++){const t=Math.random()*TAU,r=140+Math.random()*380,fil=Math.sin(t*4)*28;cosmicPos[i*3]=Math.cos(t)*r+fil;cosmicPos[i*3+1]=(Math.random()-.5)*r*.35;cosmicPos[i*3+2]=Math.sin(t)*r;}const cosmicGeo=new THREE.BufferGeometry();cosmicGeo.setAttribute('position',new THREE.BufferAttribute(cosmicPos,3));const cosmicWeb=new THREE.Points(cosmicGeo,new THREE.PointsMaterial({color:0x7b9cff,size:1.4,transparent:true,opacity:.55}));cosmicWeb.visible=false;scene.add(cosmicWeb);

// Interaction: raycast planet meshes and selectable directory.
const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let selected='Earth';let view='solar';let paused=false;let simDays=0;let speed=1;let gravityMultiplier=1;let toastTimer;
function showToast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400);}
function selectBody(name){selected=name;const b=bodies.find(x=>x.name===name);if(!b)return;$('info-title').textContent=name;$('info-subtitle').textContent=`${b.type} · ${name==='Earth'?'Solar System':name==='Andromeda Galaxy'||name==='Triangulum Galaxy'?'Local Group':'Milky Way / Solar System'}`;$('hero-name').textContent=name.toUpperCase();$('hero-type').textContent=b.type.toUpperCase();$('object-stats').innerHTML=b.stats.map((v,i)=>`<div class="stat-card"><small>${['MEAN RADIUS / SIZE','MASS','ORBITAL PERIOD','MEAN DISTANCE'][i]}</small><b>${v}</b></div>`).join('');$('info-subtitle').title=b.description;document.querySelectorAll('.object-row').forEach(el=>el.classList.toggle('selected',el.dataset.name===name));document.querySelectorAll('.object-hero').forEach(el=>el.style.setProperty('--object-color',b.color));showToast(`${name.toUpperCase()} SELECTED`);}
function buildDirectory(filter=''){const list=$('object-list');list.innerHTML='';const q=filter.toLowerCase();bodies.filter(b=>b.name.toLowerCase().includes(q)||b.type.toLowerCase().includes(q)).forEach(b=>{const row=document.createElement('button');row.className='object-row'+(b.name===selected?' selected':'');row.dataset.name=b.name;row.innerHTML=`<span class="object-dot" style="background:${b.color};color:${b.color}"></span><span>${b.name}</span><small>${b.type.split(' ')[0].toUpperCase()}</small>`;row.addEventListener('click',()=>{selectBody(b.name);focusObject(b.name);});list.appendChild(row);});}
function focusObject(name){if(planetMeshes.has(name)){const p=planetMeshes.get(name);const world=new THREE.Vector3();p.getWorldPosition(world);controls.target.copy(world);camera.position.copy(world).add(new THREE.Vector3(0,9,18));}else if(name==='Sun'){controls.target.set(0,0,0);camera.position.set(0,20,48);}else if(name==='Sagittarius A*'){setView('blackhole');}else if(name.includes('Galaxy')){setView('galaxy');}controls.update();}
buildDirectory();selectBody('Earth');
$('object-search').addEventListener('input',e=>buildDirectory(e.target.value));
canvas.addEventListener('pointerdown',e=>{pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects([...planetMeshes.values(),sunMesh],false);if(hits.length){const n=hits[0].object.userData.bodyName||'Sun';selectBody(n);focusObject(n);}});

function setView(next){view=next;document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.view===next));solarGroup.visible=next==='solar';bhGroup.visible=next==='blackhole';galaxyGroup.visible=next==='galaxy';cosmicWeb.visible=next==='deep';stars.visible=next!=='solar'||$('toggle-stars').checked;$('telemetry-scene').textContent=({solar:'SOLAR SYSTEM',blackhole:'BLACK HOLE LAB',galaxy:'GALACTIC VIEW',deep:'DEEP UNIVERSE'})[next];if(next==='solar'){camera.position.set(0,48,115);controls.target.set(0,0,0);}if(next==='blackhole'){camera.position.set(0,27,65);controls.target.copy(bhGroup.position);}if(next==='galaxy'){camera.position.set(0,60,155);controls.target.set(0,0,0);}if(next==='deep'){camera.position.set(0,100,360);controls.target.set(0,0,0);}controls.update();showToast(`${next.toUpperCase()} VIEW`);}
document.querySelectorAll('.nav-item').forEach(el=>el.addEventListener('click',()=>setView(el.dataset.view)));

// Instrument controls
document.querySelectorAll('.switch input').forEach(input=>input.addEventListener('change',()=>{if(input.id==='toggle-orbits')orbitLines.forEach(o=>o.visible=input.checked);if(input.id==='toggle-labels'){labels.forEach(o=>o.visible=input.checked);sunLabel.visible=input.checked;}if(input.id==='toggle-stars')stars.visible=input.checked||view!=='solar';}));
$('gravity-slider').addEventListener('input',e=>{gravityMultiplier=Number(e.target.value);$('gravity-value').textContent=gravityMultiplier.toFixed(2)+'×';updateGravityTab();});
$('time-slider').addEventListener('input',e=>{speed=Number(e.target.value)/10;$('time-value').textContent=speed.toFixed(1)+'×';});
$('pause-btn').addEventListener('click',()=>{paused=!paused;$('pause-btn').textContent=paused?'▶  RESUME':'Ⅱ  PAUSE';showToast(paused?'SIMULATION PAUSED':'SIMULATION RESUMED');});
$('reset-view').addEventListener('click',()=>{simDays=0;speed=1;$('time-slider').value=10;$('time-value').textContent='1.0×';setView('solar');selectBody('Earth');paused=false;$('pause-btn').textContent='Ⅱ  PAUSE';showToast('CAMERA AND SIMULATION RESET');});
$('clear-selection').addEventListener('click',()=>selectBody('Earth'));
$('help-btn').addEventListener('click',()=>$('help-modal').classList.add('open'));
document.querySelectorAll('.modal-close').forEach(b=>b.addEventListener('click',()=>$('help-modal').classList.remove('open')));
$('drawer-toggle').addEventListener('click',()=>$('lab-drawer').classList.toggle('collapsed'));

const tabs=document.querySelectorAll('.tab');tabs.forEach(t=>t.addEventListener('click',()=>{tabs.forEach(x=>x.classList.toggle('active',x===t));renderTab(t.dataset.tab);}));
function updateGravityTab(){if(document.querySelector('.tab.active')?.dataset.tab==='gravity')renderTab('gravity');}
function renderTab(tab){const el=$('tab-content');if(tab==='gravity'){const m=EARTH_MASS,r=6.371e6,g=G*m/(r*r)*gravityMultiplier,vesc=Math.sqrt(2*G*m/r);el.innerHTML=`<p><strong>Surface gravity estimate · Earth</strong></p><div class="formula">g = G × M / r² &nbsp; → &nbsp; ${(g).toFixed(3)} m/s²</div><p>Escape velocity (Earth reference): <strong>${(vesc/1000).toFixed(2)} km/s</strong>.</p><p class="warning">The multiplier is an educational what-if setting. It does not alter the real value of the universal gravitational constant.</p>`;}else if(tab==='blackhole'){const mass=4.15e6*SOLAR_MASS,rs=2*G*mass/(C*C),rAU=rs/AU;el.innerHTML=`<p><strong>Sagittarius A* · Schwarzschild reference</strong></p><div class="formula">rₛ = 2GM / c² &nbsp; → &nbsp; ${(rs/1e9).toFixed(2)} million km</div><p>Reference mass: <strong>≈ 4.15 million solar masses</strong>. Schwarzschild radius: <strong>${rAU.toFixed(5)} AU</strong>.</p><p class="warning">This is a non-rotating black-hole reference calculation. The rendered accretion disk and lensing are artistic approximations, not a Kerr spacetime solution.</p><button class="outline-button" id="bh-focus">FOCUS BLACK HOLE</button><button class="outline-button" id="bh-sandbox">HYPOTHETICAL NEAR-EARTH SCENARIO</button>`;setTimeout(()=>{$('bh-focus')?.addEventListener('click',()=>setView('blackhole'));$('bh-sandbox')?.addEventListener('click',()=>showToast('SANDBOX ONLY · NO REAL OBJECT IS MOVED'));},0);}else if(tab==='relativity'){const mass=4.15e6*SOLAR_MASS,rs=2*G*mass/(C*C);el.innerHTML=`<p><strong>Gravitational clock-rate illustration</strong></p><p>For a static observer outside an ideal Schwarzschild black hole:</p><div class="formula">dτ / dt = √(1 − rₛ / r)</div><p>Move the hypothetical observer radius with the slider in a future lab module. This panel presents the governing relation, not a complete observer-orbit simulation.</p><p class="warning">The expression does not describe a freely falling observer or a rotating Kerr black hole.</p>`;}else{el.innerHTML=`<p><strong>Cosmic history · selected milestones</strong></p>${eventData.map(e=>`<p><span style="color:#83cfff;font-family:var(--mono)">${e.date}</span><br><strong>${e.title}</strong> — ${e.detail}</p>`).join('')}`;}}
renderTab('gravity');

// Keyboard shortcuts
window.addEventListener('keydown',e=>{if(e.key==='Escape')$('help-modal').classList.remove('open');if(e.key.toLowerCase()==='p'){$('pause-btn').click();}if(e.key==='1')setView('solar');if(e.key==='2')setView('blackhole');if(e.key==='3')setView('galaxy');if(e.key==='4')setView('deep');});

const clock=new THREE.Clock();let elapsed=0;function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;if(!paused){simDays+=dt*speed*7;}const years=2026+simDays/365.256;$('year-readout').textContent=years.toFixed(1);$('time-readout').textContent=`${simDays.toFixed(0)} simulated days elapsed`;$('sim-clock').textContent=`SIM TIME · ${Math.floor(elapsed/3600).toString().padStart(2,'0')}:${Math.floor(elapsed/60%60).toString().padStart(2,'0')}:${Math.floor(elapsed%60).toString().padStart(2,'0')}`;
 for(const name of planetNames){const d=planetVisual[name],mesh=planetMeshes.get(name);const angle=d.phase+simDays/d.period*TAU;mesh.position.set(Math.cos(angle)*d.dist,0,Math.sin(angle)*d.dist);mesh.rotation.y+=dt*.12;
    for(const child of mesh.children){
      if(child.userData.isCloudLayer)child.rotation.y+=dt*.025;
      if(child.userData.isVenusAtmosphere)child.rotation.y+=dt*.035;
    }const label=labels.get(name);label.position.set(mesh.position.x,d.r+2.2,mesh.position.z);}
 disk.rotation.z+=dt*.12;diskInner.rotation.z-=dt*.07;photonRing.rotation.z+=dt*.025;milkyWay.rotation.y+=dt*.012;andromeda.rotation.y-=dt*.006;stars.material.opacity=Math.min(.9,stars.material.opacity+dt*.08);controls.update();composer.render();}

// Load the background after the initial scene setup so the interface appears immediately.
progress('PREPARING STAR FIELD…');setTimeout(()=>{stars.material.opacity=.9;progress('STAR FIELD READY…');setTimeout(()=>{$('loading-screen').classList.add('done');$('engine-status').textContent='ENGINE ONLINE';showToast('SPACE LAB READY · SELECT A DESTINATION');},650);},850);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));composer.setSize(innerWidth,innerHeight);});
$('telemetry-bodies').textContent=String(bodies.length);animate();
