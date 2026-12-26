/* GRAVEWAKE 3D · original procedural models · Three.js r170 MIT, vendored locally */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    vignette: { value: 0.48 }
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float vignette;
    varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      c.rgb = pow(max(c.rgb, 0.0), vec3(0.94));
      c.r *= 1.05; c.g *= 0.97; c.b *= 0.90;
      float d = distance(vUv, vec2(0.5, 0.46));
      c.rgb *= mix(1.0, smoothstep(0.96, 0.32, d), vignette);
      gl_FragColor = c;
    }`
};

const FXAAShader = {
  uniforms: {
    tDiffuse: { value: null },
    resolution: { value: new THREE.Vector2(1 / 780, 1 / 1688) }
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 resolution; varying vec2 vUv;
    void main(){
      vec2 r = resolution;
      vec3 rgbM = texture2D(tDiffuse, vUv).rgb;
      vec3 rgbNW = texture2D(tDiffuse, vUv + vec2(-1.0,-1.0)*r).rgb;
      vec3 rgbNE = texture2D(tDiffuse, vUv + vec2( 1.0,-1.0)*r).rgb;
      vec3 rgbSW = texture2D(tDiffuse, vUv + vec2(-1.0, 1.0)*r).rgb;
      vec3 rgbSE = texture2D(tDiffuse, vUv + vec2( 1.0, 1.0)*r).rgb;
      vec3 luma = vec3(0.299, 0.587, 0.114);
      float lM = dot(rgbM, luma);
      float lNW = dot(rgbNW, luma); float lNE = dot(rgbNE, luma);
      float lSW = dot(rgbSW, luma); float lSE = dot(rgbSE, luma);
      float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
      float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
      vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));
      float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
      float rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
      dir = clamp(dir * rcp, vec2(-8.0), vec2(8.0)) * r;
      vec3 a = 0.5 * (texture2D(tDiffuse, vUv + dir * (1.0/3.0 - 0.5)).rgb + texture2D(tDiffuse, vUv + dir * (2.0/3.0 - 0.5)).rgb);
      vec3 b = a * 0.5 + 0.25 * (texture2D(tDiffuse, vUv + dir * -0.5).rgb + texture2D(tDiffuse, vUv + dir * 0.5).rgb);
      float lB = dot(b, luma);
      gl_FragColor = vec4(((lB < lMin) || (lB > lMax)) ? a : b, 1.0);
    }`
};

const canvas = document.getElementById('c');
const overlay = document.getElementById('fx');
const fx = overlay.getContext('2d');

let renderer, scene, camera, composer, bloomPass, gradePass, fxaaPass;
let sun, hemi, amb, playerLight, spellLight, spellLight2, castLight;
const torchLights = [];
let floorMesh, cobbleMesh, wallMesh, capMesh, trunkMesh, crownMesh;
let lastRebuild = '';
let chunkCX = 9999, chunkCZ = 9999;
const actors = new Map();
const props = new Map();
const shots = new Map();
const mats = {};
const mobile = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 500;
let quality = 3;
let fpsEma = 60;
let qualityWait = 6.5;
let lastFrameAt = 0;
let W = 390, H = 844;
let ready = false;

function canvasTex(draw, size, srgb){
  const c = document.createElement('canvas'); c.width = c.height = size || 256;
  const g = c.getContext('2d'); draw(g, c.width);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
function heightCanvas(draw, size){
  const s = size || 256;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'); draw(g, s);
  return { g, s, src: g.getImageData(0,0,s,s).data };
}
function normalFrom(draw, size){
  const { g, s, src } = heightCanvas(draw, size);
  const out = g.createImageData(s,s);
  const h = (x,y) => { x=(x+s)%s; y=(y+s)%s; return src[(y*s+x)*4]/255; };
  for(let y=0;y<s;y++) for(let x=0;x<s;x++){
    const dx = h(x+1,y)-h(x-1,y), dy = h(x,y+1)-h(x,y-1);
    const i=(y*s+x)*4;
    out.data[i] = Math.max(0, Math.min(255, (-dx*1.35)*127+128));
    out.data[i+1] = Math.max(0, Math.min(255, (-dy*1.35)*127+128));
    out.data[i+2] = 255; out.data[i+3] = 255;
  }
  g.putImageData(out,0,0);
  const t = new THREE.CanvasTexture(g.canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}
function roughFrom(draw, size, lo, hi){
  const { g, s, src } = heightCanvas(draw, size);
  const out = g.createImageData(s,s);
  for(let i=0;i<src.length;i+=4){
    const h = src[i]/255;
    const r = Math.round((lo + (1-h)*(hi-lo))*255);
    out.data[i]=out.data[i+1]=out.data[i+2]=r; out.data[i+3]=255;
  }
  g.putImageData(out,0,0);
  const t = new THREE.CanvasTexture(g.canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
  return t;
}
function stoneDraw(g, s, base, mortar){
  g.fillStyle = mortar; g.fillRect(0,0,s,s);
  for(let row=0; row<8; row++) for(let col=0; col<8; col++){
    const x = col*32 + ((row&1)?16:0) + ((col*13+row*7)%5)-2;
    const y = row*32 + ((row*11+col*3)%4);
    const shade = 78 + ((col*17+row*29)%46);
    g.fillStyle = 'rgb('+(base[0]+shade*0.42)+','+(base[1]+shade*0.34)+','+(base[2]+shade*0.24)+')';
    g.fillRect(x+2, y+2, 26, 24);
    g.fillStyle = 'rgba(255,230,190,.10)'; g.fillRect(x+3, y+3, 22, 3);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x+2, y+23, 26, 3);
    if((col+row)%5===0){ g.strokeStyle='rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(x+6,y+8); g.lineTo(x+18,y+20); g.stroke(); }
  }
  for(let i=0;i<36;i++){
    g.fillStyle = i%3 ? 'rgba(48,64,28,.16)' : 'rgba(70,16,12,.14)';
    g.beginPath(); g.ellipse((i*47)%s, (i*29)%s, 10, 4, 0.4, 0, Math.PI*2); g.fill();
  }
}
function stoneHeight(g, s){
  g.fillStyle = '#303030'; g.fillRect(0,0,s,s);
  for(let row=0; row<8; row++) for(let col=0; col<8; col++){
    const x = col*32 + ((row&1)?16:0);
    const y = row*32;
    const shade = 176 + ((col*17+row*29)%28);
    g.fillStyle = 'rgb('+shade+','+shade+','+shade+')';
    g.fillRect(x+2, y+2, 26, 24);
  }
}
function grassDraw(g, s){
  g.fillStyle = '#3e4c30'; g.fillRect(0,0,s,s);
  for(let i=0;i<900;i++){
    const x=(i*73)%s, y=(i*41)%s;
    g.strokeStyle = i%3 ? 'rgba(62,84,36,.7)' : 'rgba(28,38,20,.75)';
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+1, y-7); g.stroke();
  }
  for(let i=0;i<40;i++){
    g.fillStyle = 'rgba(70,58,32,.28)';
    g.beginPath(); g.ellipse((i*61)%s, (i*37)%s, 8, 3, 0.2, 0, Math.PI*2); g.fill();
  }
}
function brickDraw(g, s){
  g.fillStyle = '#241c18'; g.fillRect(0,0,s,s);
  for(let row=0; row<10; row++) for(let col=0; col<6; col++){
    const x = col*42 + ((row&1)?20:0);
    const y = row*26;
    const shade = 86 + ((col*9+row*5)%40);
    g.fillStyle = 'rgb('+(shade+28)+','+(shade+8)+','+(shade-10)+')';
    g.fillRect(x+2, y+2, 38, 22);
    g.fillStyle = 'rgba(255,220,180,.08)'; g.fillRect(x+3, y+3, 34, 3);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x+2, y+20, 38, 4);
  }
}
function brickHeight(g, s){
  g.fillStyle = '#2a2a2a'; g.fillRect(0,0,s,s);
  for(let row=0; row<10; row++) for(let col=0; col<6; col++){
    const x = col*42 + ((row&1)?20:0);
    const y = row*26;
    g.fillStyle = '#b4b4b4';
    g.fillRect(x+2, y+2, 38, 22);
  }
}
function std(opts){ return new THREE.MeshStandardMaterial(opts); }
function lam(opts){ return new THREE.MeshLambertMaterial(opts); }
function makeMats(){
  const stoneMap = canvasTex((g,s)=>stoneDraw(g,s,[92,80,64],'#2a241e'), 256, true);
  const stoneN = normalFrom(stoneHeight, 256);
  const stoneR = roughFrom(stoneHeight, 256, 0.74, 0.9);
  const cobbleMap = canvasTex((g,s)=>stoneDraw(g,s,[110,98,80],'#3a3228'), 256, true);
  const grassMap = canvasTex(grassDraw, 256, true);
  const grassN = normalFrom((g,s)=>{
    g.fillStyle = '#808080'; g.fillRect(0,0,s,s);
    for(let i=0;i<180;i++){
      const x=(i*73)%s, y=(i*41)%s;
      g.fillStyle = i%2 ? '#8a8a8a' : '#767676';
      g.fillRect(x, y, 2, 3);
    }
  }, 256);
  const brickMap = canvasTex(brickDraw, 256, true);
  const brickN = normalFrom(brickHeight, 256);
  const brickR = roughFrom(brickHeight, 256, 0.72, 0.88);
  mats.stone = std({ map: stoneMap, normalMap: stoneN, roughnessMap: stoneR, roughness: 1, metalness: 0.04 });
  mats.cobble = std({ map: cobbleMap, normalMap: stoneN, roughnessMap: stoneR, roughness: 1, metalness: 0.05 });
  mats.grass = std({ map: grassMap, normalMap: grassN, roughness: 0.96, metalness: 0.0 });
  mats.brick = std({ map: brickMap, normalMap: brickN, roughnessMap: brickR, roughness: 1, metalness: 0.03 });
  mats.dirt = std({ color: 0x3a2c20, roughness: 0.95 });
  mats.water = std({ color: 0x142028, roughness: 0.16, metalness: 0.42 });
  mats.bone = lam({ color: 0x6e6454 });
  mats.boneDark = lam({ color: 0x53483a });
  mats.cloth = lam({ color: 0x2a2430 });
  mats.cloak = lam({ color: 0x1c1622, side: THREE.DoubleSide });
  mats.robe = lam({ color: 0x3a3044 });
  mats.trim = lam({ color: 0x3a2a22 });
  mats.void = lam({ color: 0x050406 });
  mats.socket = lam({ color: 0x120e0a });
  mats.wood = lam({ color: 0x3e2a1c });
  mats.iron = lam({ color: 0x8a847c, emissive: 0x1a1814, emissiveIntensity: 0.15 });
  mats.darkIron = lam({ color: 0x5a5450 });
  mats.blood = lam({ color: 0x4a1010 });
  mats.flesh = lam({ color: 0x3d4a2c });
  mats.drowned = lam({ color: 0x2a4442 });
  mats.hag = lam({ color: 0x3a4030 });
  mats.armor = lam({ color: 0x7a5648 });
  mats.roof = std({ color: 0x3a241c, roughness: 0.82 });
  mats.plaster = std({ color: 0x6a5846, roughness: 0.9 });
  mats.timber = std({ color: 0x2c2018, roughness: 0.86 });
  mats.stoneProp = std({ color: 0x6a6258, roughness: 0.88, metalness: 0.04 });
  mats.foliage = std({ color: 0x142016, roughness: 0.95 });
  mats.eyeG = lam({ color: 0x102010, emissive: 0x6dff78, emissiveIntensity: 2.4 });
  mats.eyeR = lam({ color: 0x200808, emissive: 0xff4030, emissiveIntensity: 2.2 });
  mats.flame = lam({ color: 0xffc070, emissive: 0xff7a22, emissiveIntensity: 2.4 });
  mats.soul = lam({ color: 0xb8ffb0, emissive: 0x62ff6c, emissiveIntensity: 2.1 });
  mats.gold = lam({ color: 0xc8a050, emissive: 0x3a2a10, emissiveIntensity: 0.2 });
  mats.wraith = lam({ color: 0x6a8498, transparent: true, opacity: 0.62, emissive: 0x1a3040, emissiveIntensity: 0.55 });
  mats.golem = lam({ color: 0x5c5044 });
  mats.cape = lam({ color: 0x4a1010, side: THREE.DoubleSide });
  mats.fur = lam({ color: 0x2c241c });
  mats.skin = lam({ color: 0x8a7460 });
  mats.shadow = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false });
  mats.shotG = lam({ color: 0x9dff8a, emissive: 0x62ff6a, emissiveIntensity: 2.0 });
  mats.shotR = lam({ color: 0xff7050, emissive: 0xff4030, emissiveIntensity: 2.0 });
}

function mesh(geo, mat, x,y,z, sx,sy,sz){
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x||0,y||0,z||0);
  if(sx!=null) m.scale.set(sx, sy==null?sx:sy, sz==null?sx:sz);
  m.castShadow = false;
  m.receiveShadow = true;
  return m;
}
const box = new THREE.BoxGeometry(1,1,1);
const sph = new THREE.SphereGeometry(1, 10, 8);
const sphLo = new THREE.SphereGeometry(1, 7, 5);
const cap = new THREE.CapsuleGeometry(0.5, 1, 2, 6);
const cyl = new THREE.CylinderGeometry(1,1,1, 8);
const cyl6 = new THREE.CylinderGeometry(1,1,1, 6);
const cone = new THREE.ConeGeometry(1,1, 7);
const disc = new THREE.CircleGeometry(0.42, 10);

function limb(mat, len, rad){
  const g = new THREE.Group();
  const upper = mesh(cap, mat, 0, -len*0.28, 0);
  upper.scale.set(rad*2, len*0.52, rad*2);
  const joint = mesh(sphLo, mat, 0, -len*0.52, 0, rad*1.15);
  const lower = mesh(cap, mat, 0, -len*0.78, 0);
  lower.scale.set(rad*1.7, len*0.48, rad*1.7);
  g.add(upper, joint, lower);
  g.userData.lower = lower;
  return g;
}
function shadowBlob(scale){
  const m = mesh(disc, mats.shadow, 0, 0.02, 0, scale||1);
  m.rotation.x = -Math.PI/2;
  m.receiveShadow = false;
  return m;
}

function makeNecro(){
  const g = new THREE.Group();
  const robe = mesh(cyl, mats.robe, 0, 0.62, 0); robe.scale.set(0.34, 1.05, 0.28);
  const hem = mesh(cyl, mats.cloak, 0, 0.16, 0); hem.scale.set(0.4, 0.22, 0.34);
  const cloak = mesh(cone, mats.cloak, 0, 0.95, -0.16, 0.62, 1.35, 0.28);
  cloak.rotation.x = 0.18;
  const chest = mesh(box, mats.cloth, 0, 1.18, 0.02); chest.scale.set(0.42, 0.38, 0.26);
  const pauldronL = mesh(sphLo, mats.trim, -0.26, 1.32, 0, 0.13, 0.08, 0.12);
  const pauldronR = mesh(sphLo, mats.trim, 0.26, 1.32, 0, 0.13, 0.08, 0.12);
  const hood = mesh(sph, mats.cloth, 0, 1.62, -0.02, 0.24, 0.26, 0.24);
  const cowl = mesh(cone, mats.cloak, 0, 1.86, -0.04, 0.2, 0.34, 0.2);
  const face = mesh(sphLo, mats.void, 0, 1.56, 0.12, 0.13, 0.14, 0.1);
  const e1 = mesh(sphLo, mats.eyeG, -0.045, 1.58, 0.2, 0.028);
  const e2 = mesh(sphLo, mats.eyeG, 0.045, 1.58, 0.2, 0.028);
  const legL = limb(mats.cloth, 0.62, 0.07); legL.position.set(-0.11, 0.64, 0.02);
  const legR = limb(mats.cloth, 0.62, 0.07); legR.position.set(0.11, 0.64, 0.02);
  const armL = limb(mats.robe, 0.58, 0.055); armL.position.set(-0.28, 1.28, 0.02);
  const armR = limb(mats.robe, 0.58, 0.055); armR.position.set(0.28, 1.28, 0.02);
  const staff = mesh(cyl6, mats.wood, 0.4, 1.12, 0.1); staff.scale.set(0.028, 2.05, 0.028);
  const skull = mesh(sphLo, mats.bone, 0.4, 2.16, 0.1, 0.09, 0.1, 0.08);
  const jaw = mesh(box, mats.boneDark, 0.4, 2.08, 0.14); jaw.scale.set(0.08, 0.03, 0.05);
  const flame = mesh(sphLo, mats.soul, 0.4, 2.3, 0.1, 0.07, 0.1, 0.07);
  g.add(shadowBlob(1.05), robe, hem, cloak, chest, pauldronL, pauldronR, hood, cowl, face, e1, e2, legL, legR, armL, armR, staff, skull, jaw, flame);
  g.scale.setScalar(1.28);
  g.userData = { legL, legR, armL, armR, flame, kind:'necro' };
  return g;
}
function makeSkeleton(archer, knight){
  const g = new THREE.Group();
  const bone = knight ? mats.boneDark : mats.bone;
  const pelvis = mesh(box, bone, 0, 0.78, 0); pelvis.scale.set(0.28, 0.1, 0.16);
  const spine = mesh(cyl6, bone, 0, 1.02, -0.01); spine.scale.set(0.035, 0.4, 0.035);
  for(let i=0;i<5;i++){
    const rib = mesh(box, bone, 0, 1.08+i*0.055, 0.02);
    rib.scale.set(0.3 - i*0.012, 0.016, 0.12);
    g.add(rib);
  }
  const sternum = mesh(box, mats.boneDark, 0, 1.18, 0.08); sternum.scale.set(0.04, 0.22, 0.03);
  const skull = mesh(sph, bone, 0, 1.58, 0.02, 0.145, 0.16, 0.14);
  const brow = mesh(box, bone, 0, 1.64, 0.1); brow.scale.set(0.2, 0.035, 0.06);
  const jaw = mesh(box, bone, 0, 1.46, 0.05); jaw.scale.set(0.12, 0.045, 0.1);
  const s1 = mesh(sphLo, mats.socket, -0.05, 1.59, 0.12, 0.038);
  const s2 = mesh(sphLo, mats.socket, 0.05, 1.59, 0.12, 0.038);
  const e1 = mesh(sphLo, mats.eyeG, -0.05, 1.59, 0.145, 0.018);
  const e2 = mesh(sphLo, mats.eyeG, 0.05, 1.59, 0.145, 0.018);
  const legL = limb(bone, 0.7, 0.038); legL.position.set(-0.09, 0.74, 0);
  const legR = limb(bone, 0.7, 0.038); legR.position.set(0.09, 0.74, 0);
  const armL = limb(bone, 0.58, 0.032); armL.position.set(-0.24, 1.32, 0);
  const armR = limb(bone, 0.58, 0.032); armR.position.set(0.24, 1.32, 0);
  g.add(shadowBlob(0.85), pelvis, spine, sternum, skull, brow, jaw, s1, s2, e1, e2, legL, legR, armL, armR);
  if(archer){
    const bow = mesh(new THREE.TorusGeometry(0.26, 0.016, 5, 10, Math.PI), mats.wood, 0.34, 1.12, 0.08);
    bow.rotation.y = Math.PI/2;
    const string = mesh(box, mats.boneDark, 0.34, 1.12, 0.08); string.scale.set(0.01, 0.48, 0.01);
    g.add(bow, string);
  } else {
    const sword = mesh(box, mats.iron, 0.36, 1.02, 0.1); sword.scale.set(0.035, 0.78, 0.012);
    const hilt = mesh(box, mats.wood, 0.36, 0.62, 0.1); hilt.scale.set(0.14, 0.03, 0.03);
    g.add(sword, hilt);
  }
  if(knight){
    const helm = mesh(sph, mats.darkIron, 0, 1.64, 0, 0.17, 0.15, 0.16);
    const visor = mesh(box, mats.void, 0, 1.6, 0.12); visor.scale.set(0.16, 0.04, 0.04);
    const plate = mesh(box, mats.darkIron, 0, 1.16, 0.02); plate.scale.set(0.4, 0.28, 0.22);
    const tasset = mesh(box, mats.darkIron, 0, 0.86, 0.02); tasset.scale.set(0.32, 0.16, 0.18);
    g.add(helm, visor, plate, tasset);
  } else {
    const rag = mesh(box, mats.cloth, 0, 0.84, 0.02); rag.scale.set(0.26, 0.14, 0.16);
    g.add(rag);
  }
  g.scale.setScalar(knight ? 1.18 : 1.08);
  g.userData = { legL, legR, armL, armR, kind:'skeleton' };
  return g;
}
function makeGhoul(kind){
  const g = new THREE.Group();
  const mat = kind==='drowned' ? mats.drowned : kind==='hag' ? mats.hag : mats.flesh;
  const body = mesh(sph, mat, 0, 0.62, 0.08, 0.32, 0.26, 0.26);
  const hump = mesh(sphLo, mat, 0, 0.78, -0.08, 0.22, 0.16, 0.18);
  const head = mesh(sph, mat, 0.02, 1.02, 0.18, 0.16, 0.14, 0.16);
  const jaw = mesh(box, mat, 0.02, 0.94, 0.28); jaw.scale.set(0.12, 0.05, 0.08);
  const e1 = mesh(sphLo, mats.eyeG, -0.05, 1.04, 0.3, 0.026);
  const e2 = mesh(sphLo, mats.eyeG, 0.06, 1.03, 0.3, 0.026);
  const armL = limb(mat, 0.72, 0.055); armL.position.set(-0.28, 0.86, 0.08); armL.rotation.z = 0.55;
  const armR = limb(mat, 0.72, 0.055); armR.position.set(0.3, 0.84, 0.1); armR.rotation.z = -0.6;
  const legL = limb(mat, 0.46, 0.065); legL.position.set(-0.12, 0.46, 0);
  const legR = limb(mat, 0.46, 0.065); legR.position.set(0.13, 0.46, 0);
  g.add(shadowBlob(0.95), body, hump, head, jaw, e1, e2, armL, armR, legL, legR);
  if(kind==='hag'){
    const hood = mesh(cone, mats.cloak, 0.02, 1.18, 0.06, 0.22, 0.36, 0.22);
    g.add(hood);
  }
  if(kind==='drowned'){
    const weed = mesh(box, mats.drowned, 0.1, 0.7, 0.2); weed.scale.set(0.04, 0.28, 0.02); weed.rotation.z = 0.4;
    g.add(weed);
  }
  g.userData = { legL, legR, armL, armR, kind:'ghoul' };
  return g;
}
function makeWraith(){
  const g = new THREE.Group();
  const body = mesh(cone, mats.wraith, 0, 0.78, 0, 0.34, 1.45, 0.34);
  const shroud = mesh(cone, mats.wraith, 0, 1.15, -0.04, 0.42, 0.9, 0.28);
  const head = mesh(sph, mats.wraith, 0, 1.48, 0.02, 0.15, 0.17, 0.15);
  const hood = mesh(cone, mats.cloak, 0, 1.66, -0.02, 0.18, 0.28, 0.18);
  const e1 = mesh(sphLo, mats.eyeG, -0.045, 1.5, 0.12, 0.026);
  const e2 = mesh(sphLo, mats.eyeG, 0.045, 1.5, 0.12, 0.026);
  g.add(body, shroud, head, hood, e1, e2);
  g.userData = { kind:'wraith' };
  return g;
}
function makeGolem(){
  const g = new THREE.Group();
  const stone = mats.golem;
  const body = mesh(box, stone, 0, 0.82, 0); body.scale.set(0.78, 0.72, 0.52);
  const belly = mesh(box, stone, 0, 0.52, 0.02); belly.scale.set(0.62, 0.28, 0.46);
  const head = mesh(box, stone, 0, 1.38, 0.04); head.scale.set(0.42, 0.34, 0.38);
  const brow = mesh(box, stone, 0, 1.5, 0.16); brow.scale.set(0.4, 0.08, 0.1);
  const e1 = mesh(sphLo, mats.eyeR, -0.1, 1.4, 0.22, 0.04);
  const e2 = mesh(sphLo, mats.eyeR, 0.1, 1.4, 0.22, 0.04);
  const armL = mesh(box, stone, -0.56, 0.82, 0); armL.scale.set(0.24, 0.7, 0.24);
  const armR = mesh(box, stone, 0.56, 0.82, 0); armR.scale.set(0.24, 0.7, 0.24);
  const legL = mesh(box, stone, -0.2, 0.26, 0); legL.scale.set(0.24, 0.5, 0.26);
  const legR = mesh(box, stone, 0.2, 0.26, 0); legR.scale.set(0.24, 0.5, 0.26);
  const crack = mesh(box, mats.soul, 0.02, 0.86, 0.27); crack.scale.set(0.035, 0.46, 0.02);
  g.add(shadowBlob(1.2), body, belly, head, brow, e1, e2, armL, armR, legL, legR, crack);
  g.userData = { legL, legR, armL, armR, kind:'golem' };
  return g;
}
function makeBoss(){
  const g = new THREE.Group();
  const cape = mesh(cone, mats.cape, 0, 1.15, -0.22, 0.7, 1.7, 0.22);
  cape.rotation.x = 0.12;
  const greaveL = mesh(box, mats.darkIron, -0.16, 0.42, 0); greaveL.scale.set(0.18, 0.7, 0.2);
  const greaveR = mesh(box, mats.darkIron, 0.16, 0.42, 0); greaveR.scale.set(0.18, 0.7, 0.2);
  const skirt = mesh(box, mats.armor, 0, 0.86, 0); skirt.scale.set(0.52, 0.28, 0.34);
  const body = mesh(box, mats.armor, 0, 1.28, 0); body.scale.set(0.62, 0.62, 0.38);
  const belt = mesh(box, mats.gold, 0, 1.0, 0.02); belt.scale.set(0.56, 0.06, 0.36);
  const pauldronL = mesh(sph, mats.darkIron, -0.4, 1.52, 0, 0.2, 0.12, 0.18);
  const pauldronR = mesh(sph, mats.darkIron, 0.4, 1.52, 0, 0.2, 0.12, 0.18);
  const helm = mesh(box, mats.darkIron, 0, 1.86, 0.02); helm.scale.set(0.32, 0.3, 0.32);
  const crest = mesh(box, mats.darkIron, 0, 2.06, -0.02); crest.scale.set(0.06, 0.16, 0.22);
  const hornL = mesh(cone, mats.boneDark, -0.2, 2.08, -0.02, 0.06, 0.38, 0.06); hornL.rotation.z = 0.55;
  const hornR = mesh(cone, mats.boneDark, 0.2, 2.08, -0.02, 0.06, 0.38, 0.06); hornR.rotation.z = -0.55;
  const slit = mesh(box, mats.void, 0, 1.86, 0.17); slit.scale.set(0.22, 0.045, 0.04);
  const e1 = mesh(sphLo, mats.eyeR, -0.06, 1.86, 0.18, 0.028);
  const e2 = mesh(sphLo, mats.eyeR, 0.06, 1.86, 0.18, 0.028);
  const armL = limb(mats.armor, 0.78, 0.09); armL.position.set(-0.42, 1.5, 0);
  const armR = limb(mats.armor, 0.78, 0.09); armR.position.set(0.42, 1.5, 0);
  const sword = mesh(box, mats.iron, 0.58, 1.05, 0.12); sword.scale.set(0.07, 1.55, 0.018);
  const guard = mesh(box, mats.gold, 0.58, 0.32, 0.12); guard.scale.set(0.28, 0.04, 0.05);
  g.add(shadowBlob(1.35), cape, greaveL, greaveR, skirt, body, belt, pauldronL, pauldronR, helm, crest, hornL, hornR, slit, e1, e2, armL, armR, sword, guard);
  g.scale.setScalar(1.5);
  g.userData = { legL: greaveL, legR: greaveR, armL, armR, kind:'boss' };
  return g;
}
function makeHuman(kind){
  const g = new THREE.Group();
  const cloth = kind==='cultist' ? mats.cloak : kind==='paladin' ? mats.iron : kind==='vendor' ? mats.timber : mats.cloth;
  const robe = mesh(cyl, cloth, 0, 0.62, 0); robe.scale.set(0.3, 1.02, 0.26);
  const chest = mesh(box, cloth, 0, 1.16, 0); chest.scale.set(0.38, 0.34, 0.24);
  const head = mesh(sph, mats.skin, 0, 1.54, 0.02, 0.15, 0.16, 0.14);
  const legL = limb(cloth, 0.6, 0.06); legL.position.set(-0.1, 0.62, 0);
  const legR = limb(cloth, 0.6, 0.06); legR.position.set(0.1, 0.62, 0);
  const armL = limb(cloth, 0.54, 0.05); armL.position.set(-0.24, 1.26, 0);
  const armR = limb(cloth, 0.54, 0.05); armR.position.set(0.24, 1.26, 0);
  g.add(shadowBlob(0.95), robe, chest, head, legL, legR, armL, armR);
  if(kind!=='npc' && kind!=='vendor' && kind!=='marrow'){
    const blade = mesh(box, mats.iron, 0.36, 1.0, 0.08); blade.scale.set(0.03, 0.72, 0.012);
    g.add(blade);
  }
  if(kind==='cultist' || kind==='marrow'){
    const hood = mesh(cone, mats.cloak, 0, 1.7, -0.02, 0.2, 0.36, 0.2); g.add(hood);
    const face = mesh(sphLo, mats.void, 0, 1.52, 0.1, 0.1, 0.1, 0.08); g.add(face);
    if(kind==='cultist') g.add(mesh(sphLo, mats.eyeG, -0.04, 1.54, 0.16, 0.022), mesh(sphLo, mats.eyeG, 0.04, 1.54, 0.16, 0.022));
  }
  if(kind==='inquisitor' || kind==='paladin'){
    const helm = mesh(box, mats.darkIron, 0, 1.6, 0); helm.scale.set(0.28, 0.2, 0.28); g.add(helm);
    const plate = mesh(box, mats.darkIron, 0, 1.16, 0.02); plate.scale.set(0.42, 0.3, 0.26); g.add(plate);
  }
  if(kind==='robber'){
    const band = mesh(box, mats.cloth, 0, 1.64, 0); band.scale.set(0.28, 0.06, 0.26); g.add(band);
  }
  if(kind==='vendor'){
    const apron = mesh(box, mats.trim, 0, 0.7, 0.12); apron.scale.set(0.28, 0.4, 0.04); g.add(apron);
  }
  g.userData = { legL, legR, armL, armR, kind };
  return g;
}
function makeHound(){
  const g = new THREE.Group();
  const fur = mats.fur;
  const body = mesh(sph, fur, 0, 0.4, 0, 0.38, 0.18, 0.2);
  const chest = mesh(sphLo, fur, 0, 0.42, 0.16, 0.16, 0.14, 0.14);
  const head = mesh(sph, fur, 0, 0.48, 0.36, 0.13, 0.11, 0.16);
  const snout = mesh(box, fur, 0, 0.44, 0.5); snout.scale.set(0.08, 0.06, 0.12);
  const earL = mesh(cone, fur, -0.07, 0.6, 0.32, 0.04, 0.1, 0.03);
  const earR = mesh(cone, fur, 0.07, 0.6, 0.32, 0.04, 0.1, 0.03);
  const legL = limb(fur, 0.32, 0.04); legL.position.set(-0.12, 0.32, 0.12);
  const legR = limb(fur, 0.32, 0.04); legR.position.set(0.12, 0.32, 0.12);
  const legL2 = limb(fur, 0.32, 0.04); legL2.position.set(-0.12, 0.32, -0.14);
  const legR2 = limb(fur, 0.32, 0.04); legR2.position.set(0.12, 0.32, -0.14);
  g.add(shadowBlob(0.9), body, chest, head, snout, earL, earR, legL, legR, legL2, legR2, mesh(sphLo, mats.eyeR, 0.04, 0.5, 0.48, 0.02));
  g.userData = { legL, legR, kind:'hound' };
  return g;
}
function makeActor(kind){
  if(kind==='necro') return makeNecro();
  if(kind==='skeleton' || kind==='archer' || kind==='boneknight') return makeSkeleton(kind==='archer', kind==='boneknight');
  if(kind==='ghoul' || kind==='hag' || kind==='drowned') return makeGhoul(kind);
  if(kind==='wraith' || kind==='wraithling') return makeWraith();
  if(kind==='golem') return makeGolem();
  if(kind==='boss') return makeBoss();
  if(kind==='hound' || kind==='wolf') return makeHound();
  return makeHuman(kind);
}

function pitchedRoof(mat, w, d, h){
  const g = new THREE.Group();
  const a = mesh(box, mat, 0, 0, 0); a.scale.set(w, 0.08, d*0.72); a.rotation.x = 0.62; a.position.set(0, h*0.35, d*0.22);
  const b = mesh(box, mat, 0, 0, 0); b.scale.set(w, 0.08, d*0.72); b.rotation.x = -0.62; b.position.set(0, h*0.35, -d*0.22);
  g.add(a, b);
  return g;
}
function makeProp(kind){
  const g = new THREE.Group();
  if(kind==='house' || kind==='chapel'){
    const chapel = kind==='chapel';
    const found = mesh(box, mats.stoneProp, 0, 0.16, 0); found.scale.set(chapel?2.5:2.3, 0.32, chapel?2.3:2.05);
    const wall = mesh(box, chapel? mats.brick : mats.plaster, 0, chapel?1.15:0.95, 0);
    wall.scale.set(chapel?2.3:2.1, chapel?1.7:1.35, chapel?2.1:1.85);
    const beam = mesh(box, mats.timber, 0, chapel?1.15:0.95, chapel?1.06:0.94); beam.scale.set(chapel?2.32:2.12, 0.08, 0.06);
    const roof = pitchedRoof(chapel? mats.darkIron : mats.roof, chapel?2.7:2.5, chapel?2.5:2.25, 1.1);
    roof.position.y = chapel?2.05:1.62;
    const door = mesh(box, mats.wood, 0, 0.52, chapel?1.08:0.94); door.scale.set(0.46, 0.95, 0.08);
    const winL = mesh(box, mats.flame, -0.62, 1.05, chapel?1.08:0.94); winL.scale.set(0.28, 0.34, 0.04);
    const winR = mesh(box, mats.flame, 0.62, 1.05, chapel?1.08:0.94); winR.scale.set(0.28, 0.34, 0.04);
    g.add(found, wall, beam, roof, door, winL, winR);
    if(!chapel){
      const chim = mesh(box, mats.brick, 0.7, 2.15, -0.4); chim.scale.set(0.28, 0.7, 0.28);
      g.add(chim);
    } else {
      const steeple = mesh(box, mats.brick, 0, 2.7, 0); steeple.scale.set(0.55, 0.9, 0.55);
      const spire = mesh(cone, mats.darkIron, 0, 3.4, 0, 0.42, 0.7, 0.42);
      const cross = mesh(box, mats.gold, 0, 3.85, 0); cross.scale.set(0.06, 0.36, 0.06);
      const arm = mesh(box, mats.gold, 0, 3.9, 0); arm.scale.set(0.22, 0.05, 0.05);
      g.add(steeple, spire, cross, arm);
    }
  } else if(kind==='tree'){
    const trunk = mesh(cyl6, mats.wood, 0, 0.7, 0); trunk.scale.set(0.12, 1.4, 0.12);
    const crown = mesh(sph, mats.foliage, 0, 1.7, 0, 0.8, 0.65, 0.8);
    g.add(trunk, crown);
  } else if(kind==='brazier' || kind==='torch'){
    const stand = mesh(cyl6, mats.darkIron, 0, 0.55, 0); stand.scale.set(0.06, 1.1, 0.06);
    const bowl = mesh(cyl, mats.iron, 0, 1.12, 0); bowl.scale.set(0.2, 0.08, 0.2);
    const flame = mesh(sphLo, mats.flame, 0, 1.32, 0, 0.12, 0.2, 0.12);
    const core = mesh(sphLo, mats.soul, 0, 1.3, 0, 0.05, 0.08, 0.05);
    core.material = mats.flame;
    g.add(stand, bowl, flame); g.userData.flame = flame;
  } else if(kind==='grave'){
    const stone = mesh(box, mats.stoneProp, 0, 0.52, 0); stone.scale.set(0.5, 0.95, 0.14);
    const top = mesh(sphLo, mats.stoneProp, 0, 1.0, 0, 0.25, 0.16, 0.08);
    const base = mesh(box, mats.dirt, 0, 0.06, 0.1); base.scale.set(0.7, 0.1, 0.4);
    g.add(stone, top, base);
  } else if(kind==='pillar'){
    const base = mesh(box, mats.stoneProp, 0, 0.1, 0); base.scale.set(0.7, 0.2, 0.7);
    const shaft = mesh(cyl, mats.brick, 0, 1.25, 0); shaft.scale.set(0.24, 2.3, 0.24);
    const capm = mesh(box, mats.stoneProp, 0, 2.46, 0); capm.scale.set(0.62, 0.16, 0.62);
    g.add(base, shaft, capm);
  } else if(kind==='well'){
    const ring = mesh(cyl, mats.stoneProp, 0, 0.32, 0); ring.scale.set(0.62, 0.64, 0.62);
    const water = mesh(cyl, mats.water, 0, 0.58, 0); water.scale.set(0.46, 0.04, 0.46);
    const postL = mesh(box, mats.wood, -0.5, 0.9, 0); postL.scale.set(0.08, 1.1, 0.08);
    const postR = mesh(box, mats.wood, 0.5, 0.9, 0); postR.scale.set(0.08, 1.1, 0.08);
    const roof = pitchedRoof(mats.roof, 1.3, 1.1, 0.5); roof.position.y = 1.4;
    g.add(ring, water, postL, postR, roof);
  } else if(kind==='chest'){
    const boxm = mesh(box, mats.wood, 0, 0.26, 0); boxm.scale.set(0.66, 0.4, 0.44);
    const lid = mesh(box, mats.wood, 0, 0.5, 0); lid.scale.set(0.68, 0.1, 0.46);
    g.add(boxm, lid, mesh(box, mats.gold, 0, 0.3, 0.23, 0.1, 0.1, 0.04));
  } else if(kind==='statue'){
    const plinth = mesh(box, mats.stoneProp, 0, 0.18, 0); plinth.scale.set(0.7, 0.36, 0.7);
    const body = mesh(cyl, mats.stoneProp, 0, 0.9, 0); body.scale.set(0.22, 1.05, 0.18);
    const head = mesh(sphLo, mats.stoneProp, 0, 1.52, 0, 0.16);
    const arm = mesh(box, mats.stoneProp, 0.22, 1.05, 0); arm.scale.set(0.28, 0.08, 0.08);
    g.add(plinth, body, head, arm);
  } else if(kind==='way'){
    g.add(mesh(box, mats.stoneProp, 0, 0.12, 0, 0.7, 0.24, 0.7), mesh(box, mats.stoneProp, 0, 0.95, 0, 0.36, 1.5, 0.24), mesh(sphLo, mats.eyeR, 0, 1.2, 0.14, 0.08));
  } else if(kind==='door'){
    const frame = mesh(box, mats.stoneProp, 0, 1.05, 0); frame.scale.set(1.3, 2.1, 0.28);
    const leaf = mesh(box, mats.wood, 0, 0.95, 0.08); leaf.scale.set(0.95, 1.8, 0.1);
    g.add(frame, leaf);
  } else if(kind==='stair'){
    g.add(mesh(box, mats.stoneProp, 0, 0.1, 0.2, 1.15, 0.2, 0.4), mesh(box, mats.stoneProp, 0, 0.26, 0, 1.15, 0.2, 0.4), mesh(box, mats.stoneProp, 0, 0.42, -0.2, 1.15, 0.2, 0.4));
  } else if(kind==='rubble'){
    g.add(mesh(box, mats.stoneProp, 0, 0.1, 0, 0.46, 0.18, 0.34), mesh(box, mats.brick, 0.22, 0.08, 0.1, 0.26, 0.14, 0.22), mesh(box, mats.stoneProp, -0.16, 0.07, 0.12, 0.2, 0.12, 0.18));
  } else if(kind==='bones'){
    const rib = mesh(cyl6, mats.bone, 0, 0.05, 0, 0.03, 0.46, 0.03); rib.rotation.z = Math.PI/2;
    g.add(rib, mesh(sphLo, mats.bone, 0.28, 0.08, 0.04, 0.09), mesh(box, mats.boneDark, 0.28, 0.04, 0.1, 0.08, 0.03, 0.06));
  } else if(kind==='web'){
    const web = mesh(new THREE.CircleGeometry(0.62, 7), new THREE.MeshStandardMaterial({ color: 0xc8c4b8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, roughness: 1 }), 0, 1.15, 0);
    g.add(web);
  } else if(kind==='corpse'){
    const body = mesh(cap, mats.cloth, 0, 0.14, 0); body.rotation.z = Math.PI/2; body.scale.set(0.22, 0.62, 0.18);
    g.add(body, mesh(sphLo, mats.bone, 0.4, 0.12, 0, 0.1));
  }
  return g;
}

function tileColor(t, T){
  if(t===T.WATER) return [0.16, 0.24, 0.28];
  if(t===T.PATH || t===T.COBBLE) return [1.0, 0.94, 0.84];
  if(t===T.FLOOR || t===T.DOOR || t===T.STAIR || t===T.CHEST) return [1.0, 0.94, 0.84];
  if(t===T.SWAMP) return [0.28, 0.36, 0.26];
  if(t===T.BONE || t===T.ASH) return [0.62, 0.56, 0.46];
  if(t===T.RUIN) return [0.52, 0.48, 0.42];
  if(t===T.GRAVE || t===T.SHRINE) return [0.42, 0.46, 0.36];
  if(t===T.WALL) return [0.28, 0.24, 0.2];
  return [0.95, 0.98, 0.88];
}

function rebuildWorld(api){
  const S = api.S, T = api.T, TILE = api.TILE;
  const cx = (S.px/TILE)|0, cz = (S.py/TILE)|0;
  const stamp = S.dungeon ? S.dungeon.id+':'+S.floor : 'over';
  if(stamp===lastRebuild && Math.abs(cx-chunkCX)<5 && Math.abs(cz-chunkCZ)<5) return;
  if(stamp!==lastRebuild){
    for(const obj of props.values()) scene.remove(obj);
    props.clear();
  }
  lastRebuild = stamp; chunkCX = cx; chunkCZ = cz;
  if(floorMesh){ scene.remove(floorMesh); floorMesh.geometry.dispose(); }
  if(cobbleMesh){ scene.remove(cobbleMesh); cobbleMesh.geometry.dispose(); cobbleMesh = null; }
  if(wallMesh) scene.remove(wallMesh);
  if(capMesh) scene.remove(capMesh);
  if(trunkMesh) scene.remove(trunkMesh);
  if(crownMesh) scene.remove(crownMesh);

  const rad = S.dungeon ? 15 : 13;
  const w = api.mapW, h = api.mapH;
  const positions = [], normals = [], uvs = [], colors = [];
  const cPos = [], cNrm = [], cUv = [], cCol = [];
  const wallMats = [], capMats = [], trunkMats = [], crownMats = [];
  const dummy = new THREE.Object3D();
  const wallH = S.dungeon ? 2.55 : 1.85;
  for(let z=cz-rad; z<=cz+rad; z++) for(let x=cx-rad; x<=cx+rad; x++){
    if(x<0||z<0||x>=w||z>=h) continue;
    const t = api.tileAt(x,z);
    const y = t===T.WATER ? -0.06 : 0;
    const quad = [[x,y,z],[x+1,y,z],[x+1,y,z+1],[x,y,z],[x+1,y,z+1],[x,y,z+1]];
    const col = tileColor(t, T);
    const paved = !S.dungeon && (t===T.PATH || t===T.COBBLE || t===T.RUIN);
    const P = paved ? cPos : positions, N = paved ? cNrm : normals, U = paved ? cUv : uvs, C = paved ? cCol : colors;
    for(const p of quad){
      P.push(p[0], p[1], p[2]);
      N.push(0,1,0);
      U.push(p[0]*0.55, p[2]*0.55);
      C.push(col[0], col[1], col[2]);
    }
    if(t===T.WALL){
      dummy.position.set(x+0.5, wallH*0.5, z+0.5);
      dummy.scale.set(1.02, wallH, 1.02);
      dummy.rotation.set(0,0,0); dummy.updateMatrix();
      wallMats.push(dummy.matrix.clone());
      dummy.position.set(x+0.5, wallH+0.05, z+0.5);
      dummy.scale.set(1.08, 0.1, 1.08);
      dummy.updateMatrix();
      capMats.push(dummy.matrix.clone());
    }
    if(t===T.TREE){
      const spin = api.hash2(x,z,3)*6.28;
      dummy.position.set(x+0.5, 0.72, z+0.5);
      dummy.scale.set(0.13, 1.44, 0.13);
      dummy.rotation.set(0, spin, 0); dummy.updateMatrix();
      trunkMats.push(dummy.matrix.clone());
      dummy.position.set(x+0.5, 1.85, z+0.5);
      dummy.scale.set(0.85, 0.7, 0.85);
      dummy.updateMatrix();
      crownMats.push(dummy.matrix.clone());
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const floorMat = (S.dungeon ? mats.stone : mats.grass).clone();
  floorMat.vertexColors = true;
  floorMesh = new THREE.Mesh(geo, floorMat);
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);
  if(cPos.length){
    const cgeo = new THREE.BufferGeometry();
    cgeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
    cgeo.setAttribute('normal', new THREE.Float32BufferAttribute(cNrm, 3));
    cgeo.setAttribute('uv', new THREE.Float32BufferAttribute(cUv, 2));
    cgeo.setAttribute('color', new THREE.Float32BufferAttribute(cCol, 3));
    const cobbleMat = mats.cobble.clone();
    cobbleMat.vertexColors = true;
    cobbleMesh = new THREE.Mesh(cgeo, cobbleMat);
    cobbleMesh.receiveShadow = true;
    scene.add(cobbleMesh);
  }

  const fill = (mesh, list) => {
    list.forEach((m,i)=>mesh.setMatrixAt(i, m));
    mesh.count = list.length;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = quality>=2;
    mesh.receiveShadow = true;
    scene.add(mesh);
  };
  wallMesh = new THREE.InstancedMesh(box, mats.brick, Math.max(1, wallMats.length));
  fill(wallMesh, wallMats);
  capMesh = new THREE.InstancedMesh(box, mats.stoneProp, Math.max(1, capMats.length));
  fill(capMesh, capMats);
  trunkMesh = new THREE.InstancedMesh(cyl6, mats.wood, Math.max(1, trunkMats.length));
  fill(trunkMesh, trunkMats);
  crownMesh = new THREE.InstancedMesh(sph, mats.foliage, Math.max(1, crownMats.length));
  fill(crownMesh, crownMats);

  const want = new Set();
  const place = (id, kind, x, z) => {
    want.add(id);
    let p = props.get(id);
    if(!p){ p = makeProp(kind); props.set(id, p); scene.add(p); }
    p.position.set(x, 0, z);
  };
  (S.props||[]).forEach((pr,i)=>place('p'+i+pr.kind, pr.kind, pr.x/TILE, pr.y/TILE));
  (S.torches||[]).forEach((tr,i)=>place('t'+i, 'brazier', tr.x/TILE, tr.y/TILE));
  for(const [id, obj] of props){ if(!want.has(id)){ scene.remove(obj); props.delete(id); } }

  scene.fog.color.set(S.dungeon ? 0x080706 : 0x12100e);
  scene.fog.density = S.dungeon ? 0.016 : 0.014;
  scene.background = new THREE.Color(S.dungeon ? 0x080706 : 0x12100e);
  renderer.setClearColor(S.dungeon ? 0x080706 : 0x12100e, 1);
  amb.intensity = S.dungeon ? 0.62 : 0.82;
  hemi.intensity = S.dungeon ? 0.4 : 0.48;
  sun.intensity = S.dungeon ? 0.42 : 0.7;
}

function actorKey(prefix, ent, i){ return prefix + (ent.id || i); }

function syncActors(api){
  const S = api.S, TILE = api.TILE, t = S.time;
  const seen = new Set();
  const put = (key, kind, ent, x, z) => {
    seen.add(key);
    let a = actors.get(key);
    if(!a || a.userData.kindKey !== kind){
      if(a) scene.remove(a);
      a = makeActor(kind);
      a.userData.kindKey = kind;
      actors.set(key, a); scene.add(a);
    }
    if(kind!=='necro' && ent.x!=null && Math.hypot(ent.x-S.px, ent.y-S.py) > 380){ a.visible = false; return; }
    const moving = !!ent.moving;
    if(a.userData.lx!=null){
      const dx = x - a.userData.lx, dz = z - a.userData.lz;
      if(dx*dx+dz*dz > 0.00001) a.rotation.y = Math.atan2(dx, dz);
    }
    a.userData.lx = x; a.userData.lz = z;
    const bob = moving ? Math.abs(Math.sin(t*9 + x))*0.03 : Math.sin(t*2)*0.008;
    a.position.set(x, bob, z);
    const u = a.userData;
    const swing = moving ? Math.sin(t*9 + x) : Math.sin(t*1.6)*0.04;
    if(u.legL && u.legL.rotation){ u.legL.rotation.x = swing*0.55; u.legR.rotation.x = -swing*0.55; }
    if(u.armL){ u.armL.rotation.x = -swing*0.42; u.armR.rotation.x = swing*0.36; }
    if(ent.atk>0.1 && u.armR) u.armR.rotation.x = -1.35;
    if(ent.cast && u.armR) u.armR.rotation.x = -1.7;
    if(u.flame){
      const pulse = 0.07 + Math.sin(t*8)*0.015;
      u.flame.scale.set(pulse, pulse*1.35, pulse);
    }
    if(u.kind==='wraith') a.position.y = 0.12 + Math.sin(t*2.4 + x)*0.06;
    if(ent.dying){ a.rotation.z = (1-ent.dying/0.45)*1.25; a.position.y = -0.08; }
    else a.rotation.z = 0;
    a.visible = true;
  };
  put('player', 'necro', { moving:S.moving, atk:S.castT, cast:S.castT>0.15 }, S.px/TILE, S.py/TILE);
  S.minions.forEach((m,i)=>put(actorKey('m', m, i), m.kind, m, m.x/TILE, m.y/TILE));
  S.enemies.forEach((e,i)=>put(actorKey('e', e, i), e.boss?'boss':e.kind, e, e.x/TILE, e.y/TILE));
  if(!S.dungeon) S.npcs.forEach((n,i)=>put('n'+n.id, n.id==='marrow'?'marrow':n.id==='vendor'?'vendor':'npc', { moving:false }, n.x/TILE, n.y/TILE));
  S.corpses.forEach((c,i)=>{
    const key='c'+i+((c.x)|0);
    seen.add(key);
    let a = actors.get(key);
    if(!a){ a = makeProp('corpse'); actors.set(key, a); scene.add(a); }
    a.position.set(c.x/TILE, 0, c.y/TILE);
  });
  S.drops.forEach((d,i)=>{
    const key='d'+i;
    seen.add(key);
    let a = actors.get(key);
    if(!a){ a = mesh(d.gold?sphLo:box, d.gold?mats.gold:mats.iron, 0,0,0, d.gold?0.08:0.1); actors.set(key, a); scene.add(a); }
    a.position.set(d.x/TILE, 0.18+d.z*0.01, d.y/TILE);
    a.rotation.y = t*1.4;
  });
  for(const [key, obj] of actors){ if(!seen.has(key)){ scene.remove(obj); actors.delete(key); } }

  const shotSeen = new Set();
  S.shots.forEach((s,i)=>{
    const key='s'+i; shotSeen.add(key);
    let m = shots.get(key);
    if(!m){
      m = mesh(sphLo, s.from==='e' ? mats.shotR : mats.shotG, 0,0,0, s.pierce ? 0.13 : 0.1);
      shots.set(key, m); scene.add(m);
    }
    m.position.set(s.x/TILE, 0.95, s.y/TILE);
  });
  for(const [key, obj] of shots){ if(!shotSeen.has(key)){ scene.remove(obj); shots.delete(key); } }
}

function syncLights(api){
  const S = api.S, TILE = api.TILE;
  const px = S.px/TILE, pz = S.py/TILE;
  playerLight.position.set(px, 1.7, pz);
  playerLight.intensity = S.dungeon ? 14 : 11;
  playerLight.distance = S.dungeon ? 12 : 10;
  playerLight.color.set(S.dungeon ? 0xffc090 : 0xffd2a4);
  const flick = 0.82 + Math.sin(S.time*13)*0.12 + Math.sin(S.time*7.3)*0.07;
  const near = (S.torches||[]).map(tr => ({ tr, d: Math.hypot(tr.x-S.px, tr.y-S.py) })).sort((a,b)=>a.d-b.d);
  const nLights = quality>=2 ? 3 : quality===1 ? 2 : 1;
  for(let i=0;i<torchLights.length;i++){
    const L = torchLights[i];
    if(i<nLights && near[i] && near[i].d < 380){
      L.visible = true;
      L.position.set(near[i].tr.x/TILE, 1.45, near[i].tr.y/TILE);
      L.intensity = (S.dungeon?8:5.5) * flick;
      L.distance = 9;
    } else L.visible = false;
  }
  for(const p of props.values()){
    if(p.userData.flame){
      const s = 0.11 + Math.sin(S.time*11 + p.position.x)*0.025;
      p.userData.flame.scale.set(s, s*1.6, s);
    }
  }
  if(S.castT>0){
    castLight.visible = true;
    castLight.position.set(px, 1.4, pz);
    castLight.intensity = 6;
  } else castLight.visible = false;
  if(S.shots.length){
    const s = S.shots[0];
    spellLight.visible = true;
    spellLight.position.set(s.x/TILE, 1.05, s.y/TILE);
    const hostile = s.from==='e';
    spellLight.color.set(hostile ? 0xff4030 : 0x6dff78);
    spellLight.intensity = 7;
  } else spellLight.visible = false;
  if(S.boss){
    spellLight2.visible = true;
    spellLight2.position.set(S.boss.x/TILE, 1.8, S.boss.y/TILE);
    spellLight2.color.set(0xff3020);
    spellLight2.intensity = 8;
  } else spellLight2.visible = false;

  sun.position.set(px+7, 14, pz+4);
  sun.target.position.set(px, 0, pz);
  sun.target.updateMatrixWorld();
  const sh = quality>=2;
  renderer.shadowMap.enabled = sh;
  sun.castShadow = sh;
}

function syncCamera(api){
  const S = api.S, TILE = api.TILE;
  const px = S.px/TILE, pz = S.py/TILE;
  const shx = S.shake ? (Math.random()-0.5)*S.shake*0.015 : 0;
  const shy = S.shake ? (Math.random()-0.5)*S.shake*0.015 : 0;
  camera.position.set(px + 11.6 + shx, 14.2, pz + 11.6 + shy);
  camera.lookAt(px, 0.55, pz);
}

function drawOverlay(api){
  const S = api.S;
  fx.setTransform(1,0,0,1,0,0);
  fx.clearRect(0,0,overlay.width, overlay.height);
  const dpr = overlay.width / W;
  fx.setTransform(dpr,0,0,dpr,0,0);
  const project = (x,y,h) => {
    const v = new THREE.Vector3(x/api.TILE, h, y/api.TILE);
    v.project(camera);
    return { x:(v.x*0.5+0.5)*W, y:(-v.y*0.5+0.5)*H, ok: v.z<1 };
  };
  for(const e of S.enemies){
    const p = project(e.x, e.y, e.boss?2.8:1.85);
    if(!p.ok) continue;
    fx.fillStyle = '#1a100c'; fx.fillRect(p.x-16, p.y, 32, 3);
    fx.fillStyle = '#8a2820'; fx.fillRect(p.x-16, p.y, 32*Math.max(0,e.hp/e.mhp), 3);
    if(e.boss || e.champ){ fx.fillStyle = e.champ?'#c8a860':'#c45a4a'; fx.font='700 11px Cinzel, Georgia, serif'; fx.textAlign='center'; fx.fillText(e.name||'Elite', p.x, p.y-4); }
  }
  for(const f of S.floats){
    const p = project(f.x, f.y, 1.55);
    fx.globalAlpha = Math.max(0, Math.min(1, f.l/0.3));
    fx.fillStyle = f.col; fx.font='700 13px Cinzel, Georgia, serif'; fx.textAlign='center';
    fx.fillText(f.txt, p.x, p.y);
  }
  fx.globalAlpha = 1;
  if(S.flash>0){ fx.fillStyle='rgba(180,40,30,'+(S.flash*0.28)+')'; fx.fillRect(0,0,W,H); }
}

function nativePixelRatio(){
  return Math.min(window.devicePixelRatio || 1, 2);
}
function activePixelRatio(){
  const full = nativePixelRatio();
  if(quality > 0) return full;
  if(mobile) return Math.min(full, 1.5);
  return Math.max(1, Math.min(full, 1.5));
}
function applyQuality(){
  if(!renderer) return;
  const pr = activePixelRatio();
  renderer.setPixelRatio(pr);
  renderer.setSize(W, H, false);
  if(composer){
    composer.setPixelRatio(pr);
    composer.setSize(W, H);
    composer.renderTarget1.samples = 4;
    composer.renderTarget2.samples = 4;
  }
  if(bloomPass) bloomPass.enabled = quality>=2;
  if(fxaaPass){
    fxaaPass.enabled = true;
    fxaaPass.uniforms.resolution.value.set(1 / Math.max(1, W * pr), 1 / Math.max(1, H * pr));
  }
  if(gradePass) gradePass.enabled = true;
  sun.castShadow = quality>=3;
  renderer.shadowMap.enabled = quality>=3;
}

function resize(){
  W = window.innerWidth; H = window.innerHeight;
  overlay.width = Math.round(W * nativePixelRatio());
  overlay.height = Math.round(H * nativePixelRatio());
  overlay.style.width = W+'px'; overlay.style.height = H+'px';
  applyQuality();
}

function init(){
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0c0a08, 0.024);
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 90);
  makeMats();
  amb = new THREE.AmbientLight(0x8a7460, 0.66); scene.add(amb);
  hemi = new THREE.HemisphereLight(0xb09a80, 0x2a2018, 0.44); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xd8c4a0, 0.62);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 36;
  sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
  sun.shadow.bias = -0.001;
  scene.add(sun); scene.add(sun.target);
  playerLight = new THREE.PointLight(0xffc090, 5, 9, 2); scene.add(playerLight);
  spellLight = new THREE.PointLight(0x6dff78, 0, 6, 2); scene.add(spellLight);
  spellLight2 = new THREE.PointLight(0xff3020, 0, 7, 2); scene.add(spellLight2);
  castLight = new THREE.PointLight(0x6dff78, 0, 6, 2); scene.add(castLight);
  for(let i=0;i<3;i++){ const L = new THREE.PointLight(0xff8a30, 0, 7.5, 2); torchLights.push(L); scene.add(L); }

  renderer.setPixelRatio(nativePixelRatio());
  composer = new EffectComposer(renderer);
  composer.renderTarget1.samples = 4;
  composer.renderTarget2.samples = 4;
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(Math.round(W), Math.round(H)), 0.42, 0.5, 0.78);
  composer.addPass(bloomPass);
  fxaaPass = new ShaderPass(FXAAShader);
  composer.addPass(fxaaPass);
  gradePass = new ShaderPass(GradeShader);
  composer.addPass(gradePass);
  composer.addPass(new OutputPass());
  resize();
  addEventListener('resize', resize);
  ready = true;
  window.dispatchEvent(new Event('grave3d-ready'));
}

function frame(api){
  if(!ready || !api.S.tiles) {
    if(renderer){ renderer.setClearColor(0x070504,1); renderer.clear(); }
    return;
  }
  const now = performance.now();
  const realDt = lastFrameAt ? Math.min(0.25, (now - lastFrameAt) / 1000) : 1/60;
  lastFrameAt = now;
  fpsEma = fpsEma*0.85 + (1/Math.max(realDt, 0.001))*0.15;
  qualityWait -= realDt;
  const maxQ = 3;
  if(qualityWait<=0){
    if(fpsEma < 45 && quality>0){ quality--; applyQuality(); qualityWait = 2.2; }
    else if(fpsEma > 56 && quality<maxQ){ quality++; applyQuality(); qualityWait = 3.0; }
  }
  camera.aspect = W/H; camera.updateProjectionMatrix();
  rebuildWorld(api);
  syncActors(api);
  syncLights(api);
  syncCamera(api);
  composer.render();
  drawOverlay(api);
}

function screenToGround(sx, sy){
  if(!camera) return null;
  const ndc = new THREE.Vector2((sx / W) * 2 - 1, -(sy / H) * 2 + 1);
  const ray = new THREE.Raycaster();
  ray.setFromCamera(ndc, camera);
  const hit = new THREE.Vector3();
  const ok = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit);
  if(!ok) return null;
  return { x: hit.x * 32, y: hit.z * 32 };
}

function moveAxes(mx, my){
  if(!camera) return { x: mx, y: my };
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0; forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0,1,0)).normalize();
  const x = right.x * mx + forward.x * (-my);
  const z = right.z * mx + forward.z * (-my);
  const len = Math.hypot(x,z) || 1;
  return { x: x/len * Math.min(1, Math.hypot(mx,my)), y: z/len * Math.min(1, Math.hypot(mx,my)) };
}

init();
window.Grave3D = { frame, moveAxes, screenToGround, resize, get quality(){ return quality; } };
