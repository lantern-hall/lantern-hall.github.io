/* GRAVEWAKE · Rise of the Unburied · Lantern Hall · v5 */
(() => {
'use strict';

const SAVE_KEY = 'lh_gravewake_save';
const MUTE_KEY = 'lh_gravewake_mute';
const VER = 2;
const TILE = 32;
const MW = 148, MH = 148;
const TAU = Math.PI * 2;
const ISOX = 1.02, ISOY = 0.51;

const T = { GRASS:0, DIRT:1, PATH:2, WATER:3, TREE:4, WALL:5, GRAVE:6, FLOOR:7, SWAMP:8, BONE:9, RUIN:10, COBBLE:11, SHRINE:12, DOOR:13, ASH:14, STAIR:15, CHEST:16 };
const WALK = new Set([0,1,2,6,7,8,9,10,11,12,13,14,15,16]);

const SPELLS = [
  { id:'dart', name:'Bone Dart', lv:1, mp:0, cd:0.5 },
  { id:'drain', name:'Drain', lv:1, mp:9, cd:1.5 },
  { id:'spear', name:'Spear', lv:2, mp:11, cd:1.9 },
  { id:'curse', name:'Curse', lv:4, mp:12, cd:4.4 },
  { id:'boom', name:'Burst', lv:6, mp:15, cd:2.8 },
  { id:'nova', name:'Nova', lv:10, mp:24, cd:8 }
];

const TALENTS = {
  bone: [
    { id:'b_hp', name:'Hardened Bones', max:3, desc:'Minions gain 18% life per rank.' },
    { id:'b_cap', name:'Legion', max:4, desc:'Army cap +1 per rank.' },
    { id:'b_arc', name:'Bone Archers', max:1, desc:'Raised dead may carry bows.' },
    { id:'b_gol', name:'Golem Rite', max:1, desc:'Elite corpses can rise as golems.' },
    { id:'b_rev', name:'Unyielding', max:1, desc:'A fallen minion rises once more.' }
  ],
  soul: [
    { id:'s_mp', name:'Deep Well', max:3, desc:'+12 maximum soul per rank.' },
    { id:'s_dr', name:'Thirst', max:3, desc:'Drain Life restores more.' },
    { id:'s_sh', name:'Graveward', max:1, desc:'A soul ward drinks the first blow.' },
    { id:'s_arm', name:'Army of Night', max:1, desc:'Raise every nearby corpse.' },
    { id:'s_nv', name:'Death Nova', max:1, desc:'Unlock Death Nova.' }
  ],
  curse: [
    { id:'c_fr', name:'Frailty', max:3, desc:'Cursed foes take more damage.' },
    { id:'c_pl', name:'Plague', max:2, desc:'Curses rot flesh over time.' },
    { id:'c_ex', name:'Ossuary Burst', max:1, desc:'Unlock Corpse Explosion.' },
    { id:'c_fe', name:'Dread', max:2, desc:'Cursed foes falter.' },
    { id:'c_ct', name:'Cataclysm', max:1, desc:'Explosions chain through the dead.' }
  ]
};

const RARITY = [
  { id:0, name:'Common', col:'#c8c0b4' },
  { id:1, name:'Magic', col:'#6d86d6' },
  { id:2, name:'Rare', col:'#d4c05a' },
  { id:3, name:'Legendary', col:'#c87830' },
  { id:4, name:'Set', col:'#4aaa58' }
];

const SLOTS = ['helm','armor','weapon','amulet','ring','boots'];

const POIS = [
  { id:'barrow', x:74, y:128, name:'Ashen Barrow', kind:'dungeon' },
  { id:'town', x:62, y:114, name:'Hearthfall', kind:'town' },
  { id:'graves', x:88, y:120, name:'Old Graves', kind:'yard' },
  { id:'wp1', x:74, y:116, name:'Barrow Waystone', kind:'way' },
  { id:'warden', x:104, y:104, name:'Warden Crypt', kind:'dungeon' },
  { id:'whisper', x:36, y:88, name:'Whisper Shrine', kind:'way' },
  { id:'bell', x:24, y:64, name:'Silent Bell', kind:'dungeon' },
  { id:'mire', x:76, y:62, name:'Lament Hamlet', kind:'town' },
  { id:'chapel', x:108, y:52, name:'Chapel of Tears', kind:'dungeon' },
  { id:'wp2', x:90, y:60, name:'Mire Waystone', kind:'way' },
  { id:'ossuary', x:46, y:28, name:'Ossuary Gate', kind:'dungeon' },
  { id:'wp3', x:60, y:34, name:'Bone Waystone', kind:'way' },
  { id:'cath', x:120, y:20, name:'Cathedral of Night', kind:'dungeon' },
  { id:'throne', x:74, y:74, name:'Hollow Throne', kind:'dungeon' }
];

const QUESTS = [
  { id:'q0', title:'The Rope Broke', text:'Raise the fallen in the barrow and walk into the night.' },
  { id:'q1', title:'Hearthfall', text:'Find Sister Marrow in Hearthfall and drive the ghouls from the lanes.' },
  { id:'q2', title:'The Gravewarden', text:'Descend the Warden Crypt and unmake its keeper.' },
  { id:'q3', title:'Whisperwood', text:'Reach the Whisper Shrine beyond the sealed wood.' },
  { id:'q4', title:'The Silent Bell', text:'Climb the Silent Bell and still the Bellringer.' },
  { id:'q5', title:'Lament', text:'Cross the mire and end the Mother of Laments.' },
  { id:'q6', title:'Ossuary King', text:'Break the Ossuary Gate and dethrone the Bone King.' },
  { id:'q7', title:'Cathedral of Night', text:'Silence the High Cantor.' },
  { id:'q8', title:'The Hollow Crown', text:'Enter the Hollow Throne and take the crown.' },
  { id:'q9', title:'The Unquiet Peace', text:'Vespermoor is yours. Walk, raise, and remember.' }
];

const BOSSES = {
  warden: { name:'The Gravewarden', hp:520, dmg:18, spd:48, r:20, phases:2, xp:200, gold:55 },
  bell: { name:'The Bellringer', hp:780, dmg:22, spd:54, r:22, phases:3, xp:300, gold:80 },
  mother: { name:'Mother of Laments', hp:1040, dmg:26, spd:46, r:24, phases:3, xp:400, gold:110 },
  king: { name:'The Ossuary King', hp:1380, dmg:30, spd:44, r:26, phases:3, xp:540, gold:150 },
  cantor: { name:'High Cantor', hp:1680, dmg:34, spd:50, r:24, phases:3, xp:680, gold:190 },
  crown: { name:'The Hollow Crown', hp:2300, dmg:38, spd:56, r:28, phases:4, xp:980, gold:280 }
};

const MOB = {
  robber: { hp:30, dmg:7, spd:56, r:11, xp:12, gold:4 },
  ghoul: { hp:38, dmg:9, spd:62, r:12, xp:16, gold:4 },
  hound: { hp:24, dmg:8, spd:84, r:10, xp:12, gold:3 },
  wolf: { hp:42, dmg:11, spd:88, r:11, xp:20, gold:5 },
  cultist: { hp:36, dmg:12, spd:54, r:11, xp:22, gold:6 },
  wraithling: { hp:32, dmg:13, spd:68, r:12, xp:24, gold:5 },
  drowned: { hp:54, dmg:14, spd:46, r:13, xp:28, gold:7 },
  hag: { hp:50, dmg:16, spd:52, r:12, xp:30, gold:7 },
  boneknight: { hp:74, dmg:18, spd:48, r:13, xp:36, gold:9 },
  inquisitor: { hp:68, dmg:19, spd:56, r:12, xp:40, gold:10 },
  paladin: { hp:84, dmg:21, spd:50, r:13, xp:44, gold:11 },
  boss: { hp:500, dmg:18, spd:48, r:22, xp:120, gold:40 }
};

const canvas = document.getElementById('c');
const overlay = document.getElementById('fx');
const ctx = overlay.getContext('2d');
const HINT_KEY = 'lh_gravewake_move_hint';
let mm = null, mmx = null;
const lightCv = document.createElement('canvas');
const lightCx = lightCv.getContext('2d');
const bloomCv = document.createElement('canvas');
const bloomCx = bloomCv.getContext('2d');

let W = 390, H = 844, DPR = 1;
let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}

const S = {
  scene:'title', paused:false, seed:1,
  tiles:null, biome:null, explored:null, flags:{},
  px:0, py:0, face:1, hp:90, mhp:90, mp:42, mmp:42,
  xp:0, lv:1, gold:0, souls:0, talents:{}, tp:0,
  gear:{}, bag:[], stash:[], quest:'q0',
  shrine:{ x:74, y:116 }, ways:{},
  minions:[], enemies:[], corpses:[], shots:[], parts:[], floats:[], drops:[], npcs:[],
  cmd:'follow', cds:{}, dartT:0, iframe:0, shield:0, hitstop:0,
  shake:0, flash:0, time:0, playT:0, saveT:0, spawnT:0, toastT:0,
  dungeon:null, floor:1, overTiles:null, overBiome:null,
  boss:null, nearCorpse:null, nearPoi:null, coach:'', introI:0, dlg:null, won:false,
  tip:null, mist:[], blood:[], torches:[], props:[], wisps:[],
  moving:false, castT:0, quality:1, fps:60
};

function rng(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hash2(x,y,s){ let n=Math.imul(x,374761393)+Math.imul(y,668265263)+s; n=Math.imul(n^n>>>13,1274126177); return ((n^n>>>16)>>>0)/4294967296; }
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function dist(ax,ay,bx,by){ return Math.hypot(ax-bx,ay-by); }
function nid(){ return (S._id=(S._id||1)+1); }
function talent(id){ return S.talents[id]||0; }
function armyCap(){ return 3+Math.floor((S.lv-1)/2)+talent('b_cap'); }
function xpNeed(lv){ return Math.round(46+lv*30+lv*lv*7); }
function iso(x,y){ return { x:(x-y)*ISOX, y:(x+y)*ISOY }; }

function gearStat(stat){
  let n=0;
  for (const k of SLOTS){ const g=S.gear[k]; if(g&&g[stat]) n+=g[stat]; }
  return n;
}
function power(){ return 9+S.lv*1.7+gearStat('dmg'); }
function minionMul(){ return 1+talent('b_hp')*0.18+gearStat('min')*0.03; }

function resize(){
  DPR=Math.min(1.15, window.devicePixelRatio||1);
  W=window.innerWidth; H=window.innerHeight;
  overlay.width=Math.round(W*DPR); overlay.height=Math.round(H*DPR);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(window.Grave3D) window.Grave3D.resize();
  lightCv.width=Math.round(W*0.55); lightCv.height=Math.round(H*0.55);
  bloomCv.width=Math.max(2, Math.round(W*0.28)); bloomCv.height=Math.max(2, Math.round(H*0.28));
}
addEventListener('resize', resize);
resize();

/* audio */
let actx=null, master=null, drone=null;
function audio(){
  if(actx) return;
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
  actx=new AC(); master=actx.createGain(); master.gain.value=muted?0:0.2; master.connect(actx.destination);
  const g=actx.createGain(); g.gain.value=0.16; g.connect(master);
  const o1=actx.createOscillator(); o1.type='sine'; o1.frequency.value=46;
  const o2=actx.createOscillator(); o2.type='triangle'; o2.frequency.value=69;
  const f=actx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=220;
  o1.connect(f); o2.connect(f); f.connect(g); o1.start(); o2.start(); drone={g};
}
function beep(freq,dur,type,vol,slide){
  if(!actx||muted) return;
  const o=actx.createOscillator(), g=actx.createGain();
  o.type=type||'sine'; o.frequency.value=freq;
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,slide), actx.currentTime+dur);
  g.gain.value=vol||0.1; g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime+dur);
  o.connect(g); g.connect(master); o.start(); o.stop(actx.currentTime+dur+0.02);
}
function noiseBurst(dur,vol){
  if(!actx||muted) return;
  const n=actx.createBuffer(1, actx.sampleRate*dur, actx.sampleRate);
  const d=n.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
  const src=actx.createBufferSource(); src.buffer=n;
  const g=actx.createGain(); g.gain.value=vol||0.08;
  const f=actx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=420;
  src.connect(f); f.connect(g); g.connect(master); src.start();
}
function sfx(k){
  if(k==='hit'){ beep(140,0.09,'square',0.05,70); noiseBurst(0.07,0.06); }
  else if(k==='cast') beep(280,0.18,'sine',0.07,120);
  else if(k==='raise'){ beep(90,0.45,'sine',0.09,240); }
  else if(k==='boom'){ noiseBurst(0.3,0.14); beep(60,0.32,'sawtooth',0.07,36); }
  else if(k==='loot') beep(520,0.12,'triangle',0.05,740);
  else if(k==='lv'){ beep(330,0.16,'sine',0.08); setTimeout(()=>beep(440,0.2,'sine',0.08),80); }
  else if(k==='ui') beep(240,0.06,'triangle',0.04);
  else if(k==='die') beep(70,0.55,'sine',0.1,32);
}

/* baked art */
let TEX = {};
let SPR = {};
let PROP = {};
let ICON = {};
let ITEM = {};
let WALL = { dungeon:[], town:[] };
let GRAIN = null;
const CHUNK = 12;
const floorCache = new Map();
let floorStamp = '';
let dust = [];
function bakeTiles(){
  const kinds = ['grass','dirt','path','water','floor','swamp','bone','ruin','cobble','ash','grave','wall'];
  for (const k of kinds){
    TILES[k]=[];
    for (let v=0; v<6; v++) TILES[k].push(makeDiamond(k,v));
  }
}
function makeDiamond(kind, v){
  const c=document.createElement('canvas'); c.width=96; c.height=52;
  const g=c.getContext('2d');
  g.beginPath(); g.moveTo(48,1); g.lineTo(95,26); g.lineTo(48,51); g.lineTo(1,26); g.closePath(); g.clip();
  const pal = {
    grass:['#1c2618','#24301c','#182214','#202a18'],
    dirt:['#2e2418','#382c1e','#261e14','#32281c'],
    path:['#3a2e22','#463828','#32281c','#403224'],
    water:['#101820','#142028','#0c141c','#182430'],
    floor:['#3a3236','#463c40','#322a2e','#3e363a'],
    swamp:['#1a2820','#223228','#16241c','#1e2c24'],
    bone:['#3a3224','#463c2c','#322a1e','#403628'],
    ruin:['#2c282c','#363034','#242024','#302c30'],
    cobble:['#3a342e','#464038','#322c28','#3e3832'],
    ash:['#2c2822','#363028','#24201c','#302c26'],
    grave:['#242820','#2c3028','#1e221c','#282c24'],
    wall:['#221c18','#2a241e','#1a1612','#26201a']
  }[kind];
  g.fillStyle=pal[v%4]; g.fillRect(0,0,96,52);
  const img=g.getImageData(0,0,96,52), d=img.data;
  for(let y=0;y<52;y++) for(let x=0;x<96;x++){
    const n=hash2(x+v*17,y+v*9,kind.length*13);
    const i=(y*96+x)*4;
    const k=(n-0.5)*28;
    d[i]=clamp(d[i]+k,0,255); d[i+1]=clamp(d[i+1]+k*0.9,0,255); d[i+2]=clamp(d[i+2]+k*0.7,0,255);
  }
  g.putImageData(img,0,0);
  if(kind==='cobble'||kind==='floor'||kind==='ruin'||kind==='path'){
    g.strokeStyle='rgba(0,0,0,.38)'; g.lineWidth=1;
    for(let row=0;row<6;row++){
      const y=6+row*8;
      g.beginPath(); g.moveTo(6,y); g.lineTo(90,y+((row+v)%2)); g.stroke();
      for(let col=0;col<5;col++){
        const x=10+col*16+((row+v)%2)*8;
        g.beginPath(); g.moveTo(x,y-6); g.lineTo(x+1,y+2); g.stroke();
        if(hash2(col,row,v+kind.length)>0.72){
          g.fillStyle='rgba(90,70,40,.12)'; g.fillRect(x+2,y-4,7,3);
        }
      }
    }
  }
  if(kind==='grass'||kind==='grave'){
    for(let i=0;i<18;i++){
      const x=12+hash2(i,v,3)*72, y=16+hash2(i,v,8)*24;
      g.strokeStyle= hash2(i,v,2)>0.5 ? 'rgba(70,90,40,.35)' : 'rgba(40,50,28,.4)';
      g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+1,y-6,x+2,y-10); g.stroke();
    }
    if(hash2(v,2,9)>0.4){ g.fillStyle='rgba(80,30,24,.18)'; g.beginPath(); g.ellipse(40+v*4,28,8,3,0.3,0,TAU); g.fill(); }
  }
  if(kind==='swamp'){
    g.fillStyle='rgba(20,40,28,.35)'; g.beginPath(); g.ellipse(48,28,22,8,0,0,TAU); g.fill();
    g.strokeStyle='rgba(70,100,60,.28)'; g.beginPath(); g.moveTo(18,24); g.quadraticCurveTo(48,18,78,26); g.stroke();
    for(let i=0;i<8;i++){ g.fillStyle='rgba(40,70,40,.3)'; g.fillRect(20+i*8,30,2,6); }
  }
  if(kind==='water'){
    g.strokeStyle='rgba(90,120,130,.22)';
    g.beginPath(); g.moveTo(14,22); g.quadraticCurveTo(48,16,82,24); g.stroke();
    g.beginPath(); g.moveTo(18,32); g.quadraticCurveTo(50,28,78,34); g.stroke();
    g.fillStyle='rgba(180,200,190,.06)'; g.beginPath(); g.ellipse(40,24,16,4,0,0,TAU); g.fill();
  }
  if(kind==='bone'||kind==='ash'){
    g.fillStyle='rgba(190,176,148,.22)';
    g.fillRect(30,24,16,2); g.fillRect(36,20,2,10);
    g.beginPath(); g.arc(52,30,2.2,0,TAU); g.fill();
    g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(22,34,10,2);
  }
  if(kind==='dirt'||kind==='ash'){
    g.fillStyle='rgba(0,0,0,.18)';
    for(let i=0;i<6;i++) g.fillRect(16+hash2(i,v,1)*60, 18+hash2(i,v,4)*20, 4, 2);
  }
  g.strokeStyle='rgba(0,0,0,.42)'; g.lineWidth=1.2;
  g.beginPath(); g.moveTo(48,1); g.lineTo(95,26); g.lineTo(48,51); g.lineTo(1,26); g.closePath(); g.stroke();
  g.strokeStyle='rgba(255,230,190,.05)';
  g.beginPath(); g.moveTo(48,3); g.lineTo(90,26); g.stroke();
  return c;
}
function bakeProps(){
  PROP.tree=makeTree();
  PROP.grave=makeGraveProp();
  PROP.torch=makeTorchProp();
  PROP.house=makeHouseProp(false);
  PROP.chapel=makeHouseProp(true);
  PROP.well=makeWellProp();
  PROP.chest=makeChestProp();
  PROP.way=makeWayProp();
  PROP.door=makeDoorProp();
  PROP.stair=makeStairProp();
  PROP.pillar=makePillarProp();
  PROP.corpse=makeCorpseProp();
}
function makeTree(){
  const c=document.createElement('canvas'); c.width=72; c.height=96;
  const g=c.getContext('2d');
  g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(36,90,16,5,0,0,TAU); g.fill();
  g.fillStyle='#1a120c'; g.fillRect(33,58,7,32);
  g.fillStyle='#2a1c12'; g.fillRect(34,58,3,32);
  const canopy=(x,y,r,col)=>{ g.fillStyle=col; g.beginPath(); g.ellipse(x,y,r,r*0.72,0,0,TAU); g.fill(); };
  canopy(36,48,26,'#10180e'); canopy(28,42,16,'#162214'); canopy(46,40,15,'#1a2816');
  canopy(36,32,18,'#1c2c18'); canopy(32,28,10,'#243420');
  g.fillStyle='rgba(80,40,30,.25)'; g.beginPath(); g.ellipse(42,50,6,3,0.4,0,TAU); g.fill();
  return c;
}
function makeGraveProp(){
  const c=document.createElement('canvas'); c.width=36; c.height=44;
  const g=c.getContext('2d');
  g.fillStyle='rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(18,40,12,4,0,0,TAU); g.fill();
  g.fillStyle='#4a463c'; g.fillRect(10,16,16,22);
  g.fillStyle='#5a564c'; g.beginPath(); g.moveTo(10,16); g.quadraticCurveTo(18,6,26,16); g.fill();
  g.fillStyle='#2a2824'; g.fillRect(16,20,4,12); g.fillRect(13,24,10,3);
  g.fillStyle='rgba(90,110,70,.25)'; g.fillRect(12,34,12,3);
  return c;
}
function makeTorchProp(){
  const c=document.createElement('canvas'); c.width=28; c.height=52;
  const g=c.getContext('2d');
  g.fillStyle='#2a2018'; g.fillRect(12,18,4,32);
  g.fillStyle='#4a3828'; g.fillRect(10,16,8,5);
  const flame=g.createRadialGradient(14,12,1,14,14,10);
  flame.addColorStop(0,'#f0d090'); flame.addColorStop(0.4,'#d07028'); flame.addColorStop(1,'rgba(80,20,8,0)');
  g.fillStyle=flame; g.beginPath(); g.ellipse(14,12,7,11,0,0,TAU); g.fill();
  return c;
}
function makeHouseProp(chapel){
  const c=document.createElement('canvas'); c.width=110; c.height=96;
  const g=c.getContext('2d');
  g.fillStyle='rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(55,88,40,8,0,0,TAU); g.fill();
  g.fillStyle='#3a3028';
  g.beginPath(); g.moveTo(18,58); g.lineTo(55,76); g.lineTo(55,48); g.lineTo(18,32); g.fill();
  g.fillStyle='#4a3c30';
  g.beginPath(); g.moveTo(92,58); g.lineTo(55,76); g.lineTo(55,48); g.lineTo(92,32); g.fill();
  g.strokeStyle='rgba(0,0,0,.35)';
  g.beginPath(); g.moveTo(28,40); g.lineTo(28,62); g.moveTo(40,46); g.lineTo(40,68); g.stroke();
  g.fillStyle=chapel?'#3a2420':'#4a3024';
  g.beginPath(); g.moveTo(55,8); g.lineTo(98,30); g.lineTo(55,50); g.lineTo(12,30); g.fill();
  g.fillStyle=chapel?'#2a1816':'#3a241c';
  g.beginPath(); g.moveTo(55,8); g.lineTo(98,30); g.lineTo(55,38); g.lineTo(12,30); g.fill();
  g.fillStyle='#1a120e'; g.fillRect(48,58,14,16);
  g.fillStyle='#c8a060'; g.fillRect(68,46,7,8); g.fillRect(32,46,7,8);
  if(chapel){
    g.fillStyle='#8a7048'; g.fillRect(53,4,4,12); g.fillRect(49,8,12,3);
    g.fillStyle='rgba(180,60,40,.55)'; g.beginPath(); g.arc(55,22,4,0,TAU); g.fill();
  }
  return c;
}
function makeWellProp(){
  const c=document.createElement('canvas'); c.width=48; c.height=40;
  const g=c.getContext('2d');
  g.fillStyle='#3a342c'; g.beginPath(); g.ellipse(24,26,16,8,0,0,TAU); g.fill();
  g.fillStyle='#1a1814'; g.beginPath(); g.ellipse(24,24,10,5,0,0,TAU); g.fill();
  g.strokeStyle='#5a4a38'; g.lineWidth=2; g.beginPath(); g.moveTo(12,24); g.lineTo(12,10); g.lineTo(36,10); g.lineTo(36,24); g.stroke();
  g.fillStyle='#6a3030'; g.beginPath(); g.arc(24,8,3,0,TAU); g.fill();
  return c;
}
function makeChestProp(){
  const c=document.createElement('canvas'); c.width=36; c.height=28;
  const g=c.getContext('2d');
  g.fillStyle='#3a2818'; g.fillRect(6,10,24,14);
  g.fillStyle='#5a3c22'; g.fillRect(6,8,24,6);
  g.fillStyle='#c8a060'; g.fillRect(16,14,4,4);
  g.strokeStyle='#1a100c'; g.strokeRect(6,8,24,16);
  return c;
}
function makeWayProp(){
  const c=document.createElement('canvas'); c.width=40; c.height=64;
  const g=c.getContext('2d');
  g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(20,58,12,4,0,0,TAU); g.fill();
  g.fillStyle='#3a342c'; g.fillRect(14,18,12,38);
  g.fillStyle='#4a4438'; g.beginPath(); g.moveTo(10,20); g.lineTo(20,6); g.lineTo(30,20); g.fill();
  g.fillStyle='#8a3030'; g.beginPath(); g.arc(20,28,4,0,TAU); g.fill();
  g.fillStyle='rgba(180,80,50,.35)'; g.beginPath(); g.arc(20,28,8,0,TAU); g.fill();
  return c;
}
function makeDoorProp(){
  const c=document.createElement('canvas'); c.width=48; c.height=56;
  const g=c.getContext('2d');
  g.fillStyle='#2a2018'; g.fillRect(10,10,28,42);
  g.fillStyle='#1a120e'; g.fillRect(14,16,20,36);
  g.fillStyle='#8a7048'; g.beginPath(); g.arc(30,34,2,0,TAU); g.fill();
  g.strokeStyle='#5a4630'; g.strokeRect(10,10,28,42);
  return c;
}
function makeStairProp(){
  const c=document.createElement('canvas'); c.width=48; c.height=36;
  const g=c.getContext('2d');
  g.fillStyle='#2a2420'; g.fillRect(8,20,32,10);
  g.fillStyle='#3a322c'; g.fillRect(12,14,24,8);
  g.fillStyle='#4a4038'; g.fillRect(16,8,16,8);
  g.fillStyle='#1a1410'; g.fillRect(18,10,12,18);
  return c;
}
function makePillarProp(){
  const c=document.createElement('canvas'); c.width=28; c.height=64;
  const g=c.getContext('2d');
  g.fillStyle='#2e2824'; g.fillRect(8,12,12,46);
  g.fillStyle='#3a342e'; g.fillRect(6,8,16,6); g.fillRect(6,54,16,6);
  g.fillStyle='rgba(255,230,190,.06)'; g.fillRect(10,14,3,40);
  return c;
}
function makeCorpseProp(){
  const c=document.createElement('canvas'); c.width=48; c.height=24;
  const g=c.getContext('2d');
  g.fillStyle='rgba(70,16,14,.45)'; g.beginPath(); g.ellipse(24,16,18,6,0.2,0,TAU); g.fill();
  g.fillStyle='#3a3028'; g.beginPath(); g.ellipse(22,14,14,5,0.3,0,TAU); g.fill();
  g.fillStyle='#8a8070'; g.beginPath(); g.arc(34,12,4,0,TAU); g.fill();
  g.fillStyle='#2a2018'; g.fillRect(32,11,2,2);
  g.strokeStyle='rgba(110,140,90,.4)'; g.beginPath(); g.ellipse(24,14,18,7,0,0,TAU); g.stroke();
  return c;
}
function bakeSprites(){
  const kinds=['necro','skeleton','archer','ghoul','wraith','golem','robber','cultist','hound','wolf','drowned','hag','boneknight','inquisitor','paladin','wraithling','boss','npc','marrow','vendor'];
  for(const k of kinds){ SPR[k]=[makeSprite(k,1), makeSprite(k,-1)]; }
  for(const sp of SPELLS) ICON[sp.id]=makeSpellIcon(sp.id);
}
function makeSpellIcon(id){
  const c=document.createElement('canvas'); c.width=32; c.height=32;
  const g=c.getContext('2d');
  g.fillStyle='#120e0c'; g.fillRect(0,0,32,32);
  if(id==='dart'){ g.strokeStyle='#d8d0b8'; g.lineWidth=2; g.beginPath(); g.moveTo(8,24); g.lineTo(24,8); g.stroke(); g.fillStyle='#c8c0a8'; g.beginPath(); g.arc(24,8,3,0,TAU); g.fill(); }
  if(id==='drain'){ g.strokeStyle='#8a2820'; g.lineWidth=2; g.beginPath(); g.moveTo(16,6); g.quadraticCurveTo(26,16,16,26); g.quadraticCurveTo(6,16,16,6); g.stroke(); g.fillStyle='#6a1818'; g.beginPath(); g.arc(16,18,4,0,TAU); g.fill(); }
  if(id==='spear'){ g.strokeStyle='#e0d4b8'; g.lineWidth=2; g.beginPath(); g.moveTo(6,26); g.lineTo(26,6); g.stroke(); g.fillStyle='#c8b890'; g.beginPath(); g.moveTo(26,6); g.lineTo(20,8); g.lineTo(24,12); g.fill(); }
  if(id==='curse'){ g.strokeStyle='#7a6a88'; g.lineWidth=2; g.beginPath(); g.arc(16,16,9,0,TAU); g.stroke(); g.fillStyle='#9a8aaa'; g.fillRect(14,10,4,12); }
  if(id==='boom'){ g.fillStyle='#8a4030'; g.beginPath(); g.arc(16,16,8,0,TAU); g.fill(); g.strokeStyle='#e0c090'; g.beginPath(); g.moveTo(16,4); g.lineTo(16,10); g.moveTo(16,22); g.lineTo(16,28); g.moveTo(4,16); g.lineTo(10,16); g.moveTo(22,16); g.lineTo(28,16); g.stroke(); }
  if(id==='nova'){ g.strokeStyle='#9aaa78'; g.lineWidth=2; g.beginPath(); g.arc(16,16,10,0,TAU); g.stroke(); g.beginPath(); g.arc(16,16,5,0,TAU); g.stroke(); }
  return c;
}
function makeSprite(kind, face){
  const c=document.createElement('canvas'); c.width=96; c.height=128;
  const g=c.getContext('2d');
  g.translate(48,116); g.scale(face,1);
  g.fillStyle='rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(0,4,16,5,0,0,TAU); g.fill();
  const eye=(x,y,col)=>{ g.fillStyle=col||'#8dff9a'; g.fillRect(x,y,2.2,2.2); };
  if(kind==='necro'){
    g.fillStyle='#140e16'; g.beginPath(); g.moveTo(-16,2); g.quadraticCurveTo(-22,-28,-10,-52); g.lineTo(8,-50); g.quadraticCurveTo(20,-24,14,2); g.closePath(); g.fill();
    const robe=g.createLinearGradient(-12,-50,14,0); robe.addColorStop(0,'#2a1c30'); robe.addColorStop(1,'#120c14');
    g.fillStyle=robe; g.beginPath(); g.moveTo(-11,0); g.quadraticCurveTo(-14,-26,-7,-48); g.lineTo(8,-46); g.quadraticCurveTo(14,-22,10,0); g.fill();
    g.fillStyle='#1c1420'; g.beginPath(); g.moveTo(-4,-2); g.lineTo(-1,-36); g.lineTo(5,-2); g.fill();
    g.fillStyle='#c8b8a0'; g.beginPath(); g.arc(0,-54,7.5,0,TAU); g.fill();
    g.fillStyle='#1a1218'; g.beginPath(); g.moveTo(-11,-50); g.quadraticCurveTo(0,-74,12,-50); g.lineTo(9,-46); g.quadraticCurveTo(0,-58,-8,-46); g.fill();
    g.fillStyle='#0c0a0e'; g.beginPath(); g.ellipse(0,-54,6.5,5,0,0,TAU); g.fill();
    g.fillStyle='#2a2030'; g.beginPath(); g.moveTo(-10,-48); g.quadraticCurveTo(-16,-30,-8,-18); g.lineTo(-4,-46); g.fill();
    eye(-3,-55,'#9dffb0'); eye(2,-55,'#9dffb0');
    g.fillStyle='#3a2a22'; g.fillRect(-8,-8,5,8); g.fillRect(3,-8,5,8);
    g.strokeStyle='#6a5840'; g.lineWidth=2.4; g.beginPath(); g.moveTo(12,-2); g.lineTo(16,-62); g.stroke();
    g.fillStyle='#c8b890'; g.beginPath(); g.arc(16,-66,4.2,0,TAU); g.fill();
    g.fillStyle='#2a2418'; g.fillRect(14,-67,2,2); g.fillRect(17,-67,2,2);
    const glow=g.createRadialGradient(16,-70,1,16,-70,10); glow.addColorStop(0,'rgba(140,220,120,.85)'); glow.addColorStop(1,'rgba(60,120,50,0)');
    g.fillStyle=glow; g.beginPath(); g.arc(16,-70,10,0,TAU); g.fill();
    g.fillStyle='#8a7048'; g.fillRect(-7,-28,14,2);
  } else if(kind==='skeleton'||kind==='archer'||kind==='boneknight'){
    const bone=kind==='boneknight'?'#b8b09a':'#d0c8b0';
    g.strokeStyle=bone; g.lineWidth=2.4; g.lineCap='round';
    g.beginPath(); g.moveTo(-6,-2); g.lineTo(-8,-22); g.moveTo(6,-2); g.lineTo(8,-22); g.stroke();
    g.fillStyle=bone; g.beginPath(); g.ellipse(0,-30,9,12,0,0,TAU); g.fill();
    g.strokeStyle='#2a2418'; g.lineWidth=1.2;
    g.beginPath(); g.moveTo(-6,-34); g.lineTo(6,-34); g.moveTo(-6,-30); g.lineTo(6,-30); g.moveTo(-5,-26); g.lineTo(5,-26); g.stroke();
    g.fillStyle=bone; g.beginPath(); g.arc(0,-48,8,0,TAU); g.fill();
    g.fillStyle='#1a140e'; g.fillRect(-4,-50,3,3); g.fillRect(2,-50,3,3);
    eye(-3.4,-49.2,'#7dff8a'); eye(2.4,-49.2,'#7dff8a');
    g.strokeStyle=bone; g.lineWidth=2; g.beginPath(); g.moveTo(-8,-36); g.lineTo(-14,-22); g.moveTo(8,-36); g.lineTo(15,-24); g.stroke();
    if(kind==='archer'){
      g.strokeStyle='#6a5438'; g.lineWidth=2; g.beginPath(); g.arc(16,-30,12,-1.3,1.3); g.stroke();
      g.strokeStyle='#c8c0a8'; g.beginPath(); g.moveTo(16,-42); g.lineTo(16,-18); g.stroke();
    } else {
      g.strokeStyle='#8a8070'; g.lineWidth=2.2; g.beginPath(); g.moveTo(14,-20); g.lineTo(20,-48); g.stroke();
      g.fillStyle='#6a6050'; g.fillRect(17,-50,6,3);
    }
    if(kind==='boneknight'){
      g.fillStyle='#3a3834'; g.beginPath(); g.moveTo(-10,-54); g.lineTo(0,-64); g.lineTo(10,-54); g.lineTo(8,-46); g.lineTo(-8,-46); g.fill();
      g.fillStyle='#2a2824'; g.fillRect(-11,-40,22,8);
      g.fillStyle='#8a2820'; g.fillRect(-3,-58,6,3);
    } else {
      g.fillStyle='#3a3024'; g.fillRect(-7,-20,14,8);
    }
  } else if(kind==='ghoul'||kind==='hag'||kind==='drowned'){
    const flesh= kind==='drowned'?'#2a4444': kind==='hag'?'#3a4a28':'#3e4a30';
    g.fillStyle=flesh; g.beginPath(); g.ellipse(1,-16,14,12, -0.2,0,TAU); g.fill();
    g.beginPath(); g.ellipse(4,-34,9,8,0.2,0,TAU); g.fill();
    g.fillStyle='#2a2018'; g.fillRect(-1,-36,3,3); g.fillRect(6,-35,3,3);
    eye(0,-35,'#c8e070'); eye(7,-34,'#c8e070');
    g.fillStyle='#6a2020'; g.fillRect(1,-28,8,2);
    g.strokeStyle=flesh; g.lineWidth=3; g.beginPath(); g.moveTo(-8,-18); g.lineTo(-16,-8); g.moveTo(10,-16); g.lineTo(18,-6); g.stroke();
    g.fillStyle='#1a140e'; g.fillRect(-4,-4,5,6); g.fillRect(4,-4,5,6);
    if(kind==='hag'){ g.fillStyle='#2a2018'; g.beginPath(); g.moveTo(-8,-40); g.quadraticCurveTo(4,-56,14,-38); g.lineTo(8,-34); g.fill(); }
  } else if(kind==='wraith'||kind==='wraithling'){
    g.globalAlpha=.82;
    const col=kind==='wraith'?'#6a7c8c':'#546474';
    const grd=g.createLinearGradient(0,-70,0,0); grd.addColorStop(0,col); grd.addColorStop(1,'rgba(20,28,36,0)');
    g.fillStyle=grd; g.beginPath(); g.moveTo(0,-68); g.quadraticCurveTo(16,-40,12,-4); g.quadraticCurveTo(0,-16,-12,-4); g.quadraticCurveTo(-16,-40,0,-68); g.fill();
    g.fillStyle='#d8e4ec'; g.fillRect(-4,-48,3,4); g.fillRect(3,-48,3,4);
    g.globalAlpha=1;
  } else if(kind==='golem'){
    g.fillStyle='#4a4030'; g.fillRect(-16,-28,32,26);
    g.fillStyle='#5a4c38'; g.fillRect(-12,-50,24,24);
    g.fillStyle='#3a3224'; g.fillRect(-18,-8,12,10); g.fillRect(6,-8,12,10);
    g.fillStyle='#6a5a40'; g.fillRect(-20,-36,8,16); g.fillRect(12,-36,8,16);
    g.fillStyle='#8a2820'; g.fillRect(-6,-44,4,4); g.fillRect(4,-44,4,4);
    g.strokeStyle='rgba(120,180,90,.45)'; g.beginPath(); g.moveTo(-8,-40); g.lineTo(-2,-24); g.lineTo(6,-36); g.stroke();
    g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(-16,-20,32,3);
  } else if(kind==='boss'){
    g.fillStyle='#3a1814'; g.beginPath(); g.moveTo(-20,2); g.quadraticCurveTo(-26,-30,-12,-58); g.lineTo(14,-56); g.quadraticCurveTo(26,-26,18,2); g.fill();
    g.fillStyle='#6a3028'; g.beginPath(); g.moveTo(-14,0); g.lineTo(-12,-48); g.lineTo(12,-46); g.lineTo(14,0); g.fill();
    g.fillStyle='#4a2820'; g.beginPath(); g.arc(0,-62,12,0,TAU); g.fill();
    g.fillStyle='#2a1410'; g.beginPath(); g.moveTo(-16,-60); g.lineTo(-8,-78); g.lineTo(0,-64); g.lineTo(10,-80); g.lineTo(16,-58); g.fill();
    g.fillStyle='#ff4030'; g.fillRect(-6,-64,4,4); g.fillRect(3,-64,4,4);
    g.strokeStyle='#6a5040'; g.lineWidth=3; g.beginPath(); g.moveTo(16,-8); g.lineTo(24,-70); g.stroke();
    g.fillStyle='#8a8070'; g.fillRect(20,-74,10,6);
    g.fillStyle='#4a2018'; g.beginPath(); g.moveTo(-18,-20); g.lineTo(-28,-8); g.lineTo(-16,-4); g.fill();
    const aura=g.createRadialGradient(0,-40,4,0,-40,28); aura.addColorStop(0,'rgba(140,30,24,.28)'); aura.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=aura; g.beginPath(); g.arc(0,-40,28,0,TAU); g.fill();
  } else if(kind==='npc'||kind==='marrow'||kind==='vendor'){
    const robe= kind==='marrow'?'#2a2428': kind==='vendor'?'#3a2c20':'#3a3028';
    g.fillStyle=robe; g.beginPath(); g.moveTo(-10,0); g.lineTo(-8,-36); g.lineTo(8,-36); g.lineTo(10,0); g.fill();
    g.fillStyle='#8a7058'; g.beginPath(); g.arc(0,-44,7,0,TAU); g.fill();
    g.fillStyle='#1a140e'; g.fillRect(-3,-45,2,2); g.fillRect(2,-45,2,2);
    if(kind==='marrow'){
      g.fillStyle='#1a1618'; g.beginPath(); g.moveTo(-10,-42); g.quadraticCurveTo(0,-60,10,-42); g.lineTo(8,-36); g.lineTo(-8,-36); g.fill();
      g.fillStyle='#8a7048'; g.fillRect(-2,-30,4,10);
    } else if(kind==='vendor'){
      g.fillStyle='#4a3020'; g.fillRect(-12,-38,24,6);
      g.fillStyle='#6a4a28'; g.fillRect(8,-28,8,12);
    } else {
      g.fillStyle='#2a2018'; g.fillRect(-9,-52,18,8);
    }
  } else if(kind==='hound'||kind==='wolf'){
    g.fillStyle= kind==='wolf'?'#3a3834':'#3a2c24';
    g.beginPath(); g.ellipse(-2,-14,18,9,0,0,TAU); g.fill();
    g.beginPath(); g.ellipse(14,-20,8,6,0.2,0,TAU); g.fill();
    g.fillStyle='#1a100c'; g.fillRect(18,-22,2,2);
    g.fillStyle='#2a2018'; g.fillRect(-16,-8,4,8); g.fillRect(-6,-8,4,8); g.fillRect(4,-8,4,8);
    g.fillStyle='#6a2020'; g.fillRect(16,-16,4,2);
  } else {
    const col = { robber:'#4a3828', cultist:'#32243c', drowned:'#2a4040', hag:'#3a4a28', inquisitor:'#5a4a30', paladin:'#4a5460' }[kind]||'#4a4038';
    g.fillStyle=col; g.beginPath(); g.moveTo(-11,0); g.lineTo(-8,-38); g.lineTo(8,-38); g.lineTo(11,0); g.fill();
    g.fillStyle='#6a5848'; g.beginPath(); g.arc(0,-46,7.5,0,TAU); g.fill();
    g.fillStyle='#1a100c'; g.fillRect(-3,-47,2,2); g.fillRect(2,-47,2,2);
    g.strokeStyle='#8a8070'; g.lineWidth=2; g.beginPath(); g.moveTo(10,-8); g.lineTo(16,-36); g.stroke();
    if(kind==='cultist'){ g.fillStyle='#1a1018'; g.beginPath(); g.moveTo(-10,-44); g.quadraticCurveTo(0,-62,10,-44); g.fill(); eye(-2,-47,'#c070d0'); eye(2,-47,'#c070d0'); }
    if(kind==='inquisitor'||kind==='paladin'){
      g.fillStyle= kind==='paladin'?'#6a7080':'#4a4030';
      g.fillRect(-10,-56,20,8);
      g.fillStyle='#2a2824'; g.fillRect(-12,-36,24,10);
    }
    if(kind==='robber'){ g.fillStyle='#2a2018'; g.fillRect(-8,-52,16,6); }
  }
  return c;
}

/* world */
function biomeAt(x,y){
  if(S.dungeon) return S.dungeon.biome;
  return S.biome[y*MW+x]||'ashen';
}
function mapW(){ return S.dungeon?S.dungeon.w:MW; }
function mapH(){ return S.dungeon?S.dungeon.h:MH; }
function tileAt(x,y){
  const w=mapW(), h=mapH();
  if(x<0||y<0||x>=w||y>=h) return T.WALL;
  return S.tiles[y*w+x];
}
function walkablePx(px,py,r){
  const pts=[[px,py],[px-r,py],[px+r,py],[px,py-r],[px,py+r]];
  for(const [x,y] of pts){ if(!WALK.has(tileAt(Math.floor(x/TILE), Math.floor(y/TILE)))) return false; }
  return true;
}
function dungeonStep(sx,sy,tx,ty){
  const w=mapW(), h=mapH();
  const x0=clamp((sx/TILE)|0,0,w-1), y0=clamp((sy/TILE)|0,0,h-1);
  const x1=clamp((tx/TILE)|0,0,w-1), y1=clamp((ty/TILE)|0,0,h-1);
  if(x0===x1 && y0===y1) return {x:tx,y:ty};
  const key=(x,y)=>y*w+x;
  const prev=new Int16Array(w*h); prev.fill(-1);
  const q=[key(x0,y0)]; prev[q[0]]=q[0];
  let found=-1, qi=0;
  while(qi<q.length && qi<2800){
    const cur=q[qi++]; const cx=cur%w, cy=(cur/w)|0;
    if(cx===x1 && cy===y1){ found=cur; break; }
    const nbs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(const [ox,oy] of nbs){
      const nx=cx+ox, ny=cy+oy;
      if(nx<0||ny<0||nx>=w||ny>=h) continue;
      const k=key(nx,ny); if(prev[k]!==-1) continue;
      if(!WALK.has(tileAt(nx,ny))) continue;
      prev[k]=cur; q.push(k);
    }
  }
  if(found<0) return null;
  let cur=found;
  while(prev[cur]!==q[0] && prev[cur]!==cur) cur=prev[cur];
  return { x:((cur%w)+0.5)*TILE, y:(((cur/w)|0)+0.5)*TILE };
}
function cachedStep(ent, sx, sy, tx, ty){
  ent._pt=(ent._pt||0)-0.016;
  if(ent._step && ent._pt>0 && dist(sx,sy,ent._step.x,ent._step.y)>6) return ent._step;
  ent._step=dungeonStep(sx,sy,tx,ty);
  ent._pt=0.28;
  return ent._step;
}
function genOverworld(seed){
  const tiles=new Uint8Array(MW*MH), biome=new Array(MW*MH), R=rng(seed);
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){
    const n=hash2(x,y,seed)*0.55+hash2(x>>1,y>>1,seed+9)*0.45;
    let b='ashen';
    if(y<38 && x<68) b='waste';
    else if(y<36 && x>=104) b='cath';
    else if(y<76 && y>=42 && x>52 && x<128) b='mire';
    else if(x<52 && y<100 && y>46) b='wood';
    else if(dist(x,y,74,74)<10) b='throne';
    biome[y*MW+x]=b;
    let t=T.GRASS;
    if(b==='mire') t=n>0.6?T.SWAMP:T.GRASS;
    if(b==='waste') t=n>0.4?T.BONE:T.ASH;
    if(b==='cath') t=n>0.5?T.RUIN:T.ASH;
    if(b==='throne') t=T.RUIN;
    if(n>0.8 && b!=='waste' && b!=='throne') t=T.TREE;
    if(n<0.07) t=T.WATER;
    if(x<2||y<2||x>MW-3||y>MH-3) t=T.WALL;
    tiles[y*MW+x]=t;
  }
  const carve=(x0,y0,x1,y1)=>{
    let x=x0,y=y0;
    while(x!==x1||y!==y1){
      for(let oy=-1;oy<=1;oy++) for(let ox=-1;ox<=1;ox++){
        const xx=x+ox, yy=y+oy;
        if(xx>1&&yy>1&&xx<MW-2&&yy<MH-2){
          const cur=tiles[yy*MW+xx];
          if(cur===T.TREE||cur===T.WATER||cur===T.WALL) tiles[yy*MW+xx]=T.PATH;
          else if(cur!==T.SHRINE&&cur!==T.DOOR) tiles[yy*MW+xx]=T.PATH;
        }
      }
      if(x!==x1 && (y===y1 || R()<0.55)) x+=x<x1?1:-1;
      else if(y!==y1) y+=y<y1?1:-1;
    }
  };
  [[74,128,74,116],[74,116,62,114],[74,116,88,120],[74,116,104,104],[62,114,36,88],[36,88,24,64],[36,88,76,62],[76,62,108,52],[76,62,90,60],[76,62,46,28],[46,28,60,34],[108,52,120,20],[74,116,74,74]].forEach(r=>carve(...r));
  const stamp=(cx,cy,rad,t)=>{ for(let y=cy-rad;y<=cy+rad;y++) for(let x=cx-rad;x<=cx+rad;x++){ if(x>1&&y>1&&x<MW-2&&y<MH-2 && dist(x,y,cx,cy)<=rad) tiles[y*MW+x]=t; } };
  stamp(62,114,7,T.COBBLE);
  stamp(76,62,5,T.SWAMP);
  stamp(88,120,6,T.GRAVE);
  stamp(74,128,3,T.FLOOR);
  stamp(74,74,6,T.RUIN);
  // town walls
  for(let i=-6;i<=6;i++){ tiles[(114-6)*MW+62+i]=T.WALL; tiles[(114+6)*MW+62+i]=T.WALL; tiles[(114+i)*MW+62-6]=T.WALL; tiles[(114+i)*MW+62+6]=T.WALL; }
  tiles[114*MW+62]=T.COBBLE; tiles[120*MW+62]=T.PATH; tiles[119*MW+62]=T.PATH; tiles[108*MW+62]=T.PATH;
  // keep the square walkable; buildings sit on the rim
  tiles[110*MW+59]=T.WALL; tiles[110*MW+60]=T.WALL; tiles[111*MW+59]=T.WALL;
  tiles[110*MW+64]=T.WALL; tiles[110*MW+65]=T.WALL; tiles[111*MW+65]=T.WALL;
  tiles[117*MW+58]=T.WALL; tiles[117*MW+59]=T.WALL;
  tiles[117*MW+65]=T.WALL; tiles[117*MW+66]=T.WALL;
  for(const p of POIS){
    if(p.kind==='way') tiles[p.y*MW+p.x]=T.SHRINE;
    if(p.kind==='dungeon') tiles[p.y*MW+p.x]=T.DOOR;
  }
  S.overTiles=tiles; S.overBiome=biome; S.tiles=tiles; S.biome=biome;
  collectWorldBits();
}
function collectWorldBits(){
  S.torches=[]; S.props=[];
  if(S.dungeon){
    const d=S.dungeon, w=d.w, h=d.h;
    for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){
      if(d.tiles[y*w+x]!==T.FLOOR) continue;
      const wallN=d.tiles[(y-1)*w+x]===T.WALL, wallW=d.tiles[y*w+x-1]===T.WALL;
      if((wallN||wallW) && hash2(x,y,d.floor+9)>0.78) S.torches.push({x:(x+0.5)*TILE, y:(y+0.35)*TILE});
      if(hash2(x,y,4)>0.93 && dist(x,y,d.start.cx,d.start.cy)>4) S.props.push({kind:'pillar', x:(x+0.5)*TILE, y:(y+0.5)*TILE});
      if(hash2(x,y,11)>0.9) S.props.push({kind:'rubble', x:(x+0.4)*TILE, y:(y+0.55)*TILE});
      if(hash2(x,y,15)>0.92) S.props.push({kind:'bones', x:(x+0.6)*TILE, y:(y+0.4)*TILE});
      if((wallN||wallW) && hash2(x,y,19)>0.88) S.props.push({kind:'web', x:(x+0.5)*TILE, y:(y+0.2)*TILE});
      if(hash2(x,y,23)>0.965) S.props.push({kind:'statue', x:(x+0.5)*TILE, y:(y+0.5)*TILE});
      if(hash2(x,y,29)>0.955) S.props.push({kind:'grave', x:(x+0.45)*TILE, y:(y+0.5)*TILE});
    }
    S.props.push({kind:'stair', x:(d.start.cx+0.5)*TILE, y:(d.start.cy+0.5)*TILE});
    if(!d.last) S.props.push({kind:'stair', x:(d.bossR.cx+0.5)*TILE, y:(d.bossR.cy+0.5)*TILE});
    return;
  }
  S.props.push({kind:'chapel', x:59.6*TILE, y:110.4*TILE});
  S.props.push({kind:'house', x:65.2*TILE, y:110.6*TILE});
  S.props.push({kind:'house', x:58.6*TILE, y:117.2*TILE});
  S.props.push({kind:'house', x:65.8*TILE, y:117.1*TILE});
  S.props.push({kind:'well', x:62.5*TILE, y:114.4*TILE});
  S.torches.push({x:57.2*TILE,y:109.2*TILE},{x:67.2*TILE,y:109.2*TILE},{x:57.2*TILE,y:119.2*TILE},{x:67.2*TILE,y:119.2*TILE},{x:62.5*TILE,y:114.2*TILE});
  S.props.push({kind:'rubble', x:60.2*TILE, y:116.4*TILE},{kind:'bones', x:64.6*TILE, y:112.6*TILE},{kind:'statue', x:62.5*TILE, y:110.2*TILE});
  S.torches.push({x:76.5*TILE,y:62.2*TILE},{x:74.5*TILE,y:116.2*TILE});
  for(const p of POIS){
    if(p.kind==='way') S.props.push({kind:'way', x:(p.x+0.5)*TILE, y:(p.y+0.5)*TILE});
    if(p.kind==='dungeon') S.props.push({kind:'door', x:(p.x+0.5)*TILE, y:(p.y+0.5)*TILE});
  }
}
function genDungeon(id, floor){
  const w=52,h=52, tiles=new Uint8Array(w*h); tiles.fill(T.WALL);
  const R=rng(S.seed+id.length*91+floor*17+id.charCodeAt(0)*7);
  const rooms=[];
  const carve=(rx,ry,rw,rh)=>{ rooms.push({x:rx,y:ry,w:rw,h:rh,cx:rx+(rw>>1),cy:ry+(rh>>1)}); for(let y=ry;y<ry+rh;y++) for(let x=rx;x<rx+rw;x++) tiles[y*w+x]=T.FLOOR; };
  carve(4,38,14,10);
  const start=rooms[0];
  for(let i=0;i<10;i++){
    const rw=9+(R()*6)|0, rh=9+(R()*6)|0;
    carve(2+(R()*(w-rw-4))|0, 2+(R()*(h-rh-8))|0, rw, rh);
  }
  // enlarge the farthest chamber so the keeper has room to fight
  let far=rooms[0];
  for(const r of rooms) if(dist(r.cx,r.cy,start.cx,start.cy)>dist(far.cx,far.cy,start.cx,start.cy)) far=r;
  carve(Math.max(2,far.x-1), Math.max(2,far.y-1), Math.min(16,far.w+3), Math.min(16,far.h+3));
  rooms.sort((a,b)=>a.cy-b.cy);
  for(let i=1;i<rooms.length;i++){
    let x=rooms[i-1].cx, y=rooms[i-1].cy, x1=rooms[i].cx, y1=rooms[i].cy;
    const hall=(xx,yy)=>{ for(let oy=-1;oy<=1;oy++) for(let ox=-1;ox<=1;ox++){ const tx=xx+ox,ty=yy+oy; if(tx>0&&ty>0&&tx<w-1&&ty<h-1) tiles[ty*w+tx]=T.FLOOR; } };
    while(x!==x1){ hall(x,y); x+=x<x1?1:-1; }
    while(y!==y1){ hall(x,y); y+=y<y1?1:-1; }
  }
  let bossR=rooms[0];
  for(const r of rooms) if(dist(r.cx,r.cy,start.cx,start.cy)>dist(bossR.cx,bossR.cy,start.cx,start.cy)) bossR=r;
  tiles[start.cy*w+start.cx]= floor===1 ? T.DOOR : T.STAIR;
  const last = floor>=floorsFor(id);
  if(last){
    let x=start.cx, y=start.cy;
    const hall=(xx,yy)=>{ for(let oy=-1;oy<=1;oy++) for(let ox=-1;ox<=1;ox++){ const tx=xx+ox,ty=yy+oy; if(tx>0&&ty>0&&tx<w-1&&ty<h-1) tiles[ty*w+tx]=T.FLOOR; } };
    while(x!==bossR.cx){ hall(x,y); x+=x<bossR.cx?1:-1; }
    while(y!==bossR.cy){ hall(x,y); y+=y<bossR.cy?1:-1; }
  }
  if(!last) tiles[bossR.cy*w+bossR.cx]=T.STAIR;
    if(R()>0.3) tiles[(start.cy-2)*w+start.cx+2]=T.CHEST;
  // a pack waits just beyond the entrance so the first hall is never empty
  const near=rooms.find(r=>r!==start) || start;
  tiles[near.cy*w+near.cx]=T.FLOOR;
  const biome = id==='barrow'?'ashen':id==='bell'?'wood':id==='chapel'?'mire':id==='ossuary'?'waste':id==='cath'?'cath':'throne';
  return { id, floor, w, h, tiles, biome, start, bossR, rooms, last };
}
function floorsFor(id){ return id==='barrow'?1:3; }
function bossIdFor(id){ return { warden:'warden', bell:'bell', chapel:'mother', ossuary:'king', cath:'cantor', throne:'crown' }[id]; }

function enterDungeon(id, floor){
  floor=floor||1;
  if(!S.dungeon){ S._ox=S.px; S._oy=S.py; S.overTiles=S.tiles; S.overBiome=S.biome; }
  const d=genDungeon(id, floor);
  S.dungeon=d; S.floor=floor; S.tiles=d.tiles;
  collectWorldBits();
  S.px=(d.start.cx+0.5)*TILE; S.py=(d.start.cy+1.2)*TILE;
  S.minions.forEach((m,i)=>{ m.x=S.px+((i%3)-1)*16; m.y=S.py+18+((i/3)|0)*14; m.hx=m.hy=0; });
  S.enemies=[]; S.shots=[]; S.drops=[]; S.blood=[];
  spawnDungeon(d);
  toast(POIS.find(p=>p.id===id)?.name||'Crypt', 'Floor '+floor+' of '+floorsFor(id));
  sfx('cast'); saveGame();
}
function leaveDungeon(){
  const id=S.dungeon.id, poi=POIS.find(p=>p.id===id);
  S.dungeon=null; S.tiles=S.overTiles; S.biome=S.overBiome;
  collectWorldBits();
  S.px=(poi.x+0.5)*TILE; S.py=(poi.y+1.5)*TILE;
  S.minions.forEach((m,i)=>{ m.x=S.px+((i%3)-1)*16; m.y=S.py+16; m.hx=m.hy=0; });
  S.enemies=[]; S.shots=[]; S.boss=null; S.drops=[]; S.blood=[];
  if(id==='barrow' && S.quest==='q0' && (S.flags.raised||0)>=1) advanceQuest('q1');
  S.coach = id==='barrow' ? 'Hearthfall lies west. Sister Marrow keeps the last lantern.' : '';
  saveGame();
}
function spawnDungeon(d){
  const R=rng(S.seed+d.id.length*13+d.floor*3), lv=regionLevel();
  for(const room of d.rooms){
    if(room===d.start) continue;
    if(d.last && room===d.bossR) continue;
    const n=2+(R()*3)|0;
    for(let i=0;i<n;i++){
      const x=(room.x+1+R()*(room.w-2))*TILE, y=(room.y+1+R()*(room.h-2))*TILE;
      S.enemies.push(makeEnemy(pickMob(d.biome), x, y, lv));
    }
    if(R()<0.22){
      const e=makeEnemy(pickMob(d.biome), (room.cx+0.5)*TILE, (room.cy+0.5)*TILE, lv+1);
      e.elite=true; e.champ=true; e.hp=e.mhp=Math.round(e.mhp*2.1); e.name='Champion';
      S.enemies.push(e);
    }
  }
  if(d.last && bossIdFor(d.id) && !S.flags['boss_'+bossIdFor(d.id)]) spawnBoss(d, bossIdFor(d.id));
  // keep a pack near the entrance hall
  const hx=(d.start.cx+0.5)*TILE, hy=(d.start.cy-3.2)*TILE;
  if(walkablePx(hx,hy,10)){
    S.enemies.push(makeEnemy(pickMob(d.biome), hx+18, hy, regionLevel()));
    S.enemies.push(makeEnemy(pickMob(d.biome), hx-22, hy+10, regionLevel()));
  }
}
function spawnBoss(d, bid){
  const b=BOSSES[bid];
  const e=makeEnemy('boss', (d.bossR.cx+0.5)*TILE, (d.bossR.cy+0.5)*TILE, regionLevel()+2);
  e.boss=bid; e.name=b.name; e.hp=e.mhp=b.hp+S.lv*20; e.dmg=b.dmg; e.spd=Math.max(b.spd, 72); e.r=b.r; e.phases=b.phases; e.phase=1; e.xp=b.xp; e.gold=b.gold;
  S.enemies.push(e); S.boss=e;
  document.getElementById('bossHud').classList.add('on');
  document.getElementById('bossNm').textContent=b.name;
  document.getElementById('bossPh').textContent='I';
}
function regionLevel(){
  if(S.dungeon) return ({barrow:1,warden:4,bell:7,chapel:10,ossuary:13,cath:16,throne:18}[S.dungeon.id]||3)+ (S.floor-1);
  const b=biomeAt((S.px/TILE)|0,(S.py/TILE)|0);
  return {ashen:2, wood:6, mire:9, waste:13, cath:16, throne:18}[b]||2;
}
function pickMob(biome){
  const r=Math.random();
  if(biome==='ashen') return r<0.45?'robber':r<0.75?'ghoul':'hound';
  if(biome==='wood') return r<0.35?'wolf':r<0.65?'cultist':r<0.85?'wraithling':'ghoul';
  if(biome==='mire') return r<0.45?'drowned':'hag';
  if(biome==='waste') return r<0.5?'boneknight':'cultist';
  if(biome==='cath') return r<0.5?'inquisitor':'paladin';
  return r<0.5?'boneknight':'paladin';
}
function makeEnemy(kind,x,y,lv){
  const m=MOB[kind]||MOB.robber, sc=1+(lv-1)*0.12;
  return { id:nid(), kind, x, y, hp:Math.round(m.hp*sc), mhp:Math.round(m.hp*sc), dmg:Math.round(m.dmg*sc), spd:m.spd, r:m.r, xp:Math.round(m.xp*sc), gold:m.gold+(lv>>2), lv, t:Math.random()*8, atk:0, curse:0, plague:0, fear:0, elite:Math.random()<0.07, flash:0, wander:Math.random()*TAU, dying:0, face:1 };
}
function makeMinion(kind,x,y){
  const base={ skeleton:{hp:36,dmg:8,spd:76,r:10}, archer:{hp:28,dmg:7,spd:70,r:10}, ghoul:{hp:50,dmg:11,spd:82,r:11}, wraith:{hp:32,dmg:13,spd:90,r:11}, golem:{hp:124,dmg:18,spd:46,r:16} }[kind]||{hp:36,dmg:8,spd:76,r:10};
  const mul=minionMul();
  return { id:nid(), kind, x, y, hp:Math.round((base.hp+S.lv*4)*mul), mhp:Math.round((base.hp+S.lv*4)*mul), dmg:Math.round((base.dmg+S.lv*1.15)*(1+gearStat('dmg')*0.02)), spd:base.spd, r:base.r, atk:0, flash:0, revived:false, face:1 };
}
function corpseKind(e){
  if(e.kind==='ghoul'||e.kind==='hag'||e.kind==='drowned') return 'ghoul';
  if(e.kind==='wraithling') return 'wraith';
  if(e.elite||e.champ||e.kind==='boneknight'||e.kind==='paladin'||e.boss) return talent('b_gol')?'golem':(talent('b_arc')?'archer':'skeleton');
  if((e.kind==='cultist'||e.kind==='robber') && talent('b_arc') && Math.random()<0.45) return 'archer';
  return 'skeleton';
}

/* loot */
function rollItem(lv, luck){
  const r=Math.random()+luck;
  let rar=0;
  if(r>1.18) rar=4; else if(r>1.05) rar=3; else if(r>0.82) rar=2; else if(r>0.5) rar=1;
  const slot=SLOTS[(Math.random()*SLOTS.length)|0];
  const bases={ helm:['Hood','Casque','Grave Helm'], armor:['Shroud','Mail','Vestment'], weapon:['Rod','Sickle','Staff'], amulet:['Charm','Reliquary','Bead'], ring:['Band','Loop','Signet'], boots:['Wraps','Greaves','Treads'] };
  const base=bases[slot][(Math.random()*3)|0];
  const prefixes=['Ashen','Mourning','Pale','Hollow','Widow','Crypt'];
  const suffixes=['of the Grave','of Thirst','of the Legion','of Night','of Spite'];
  let name=base;
  if(rar>=1) name=prefixes[(Math.random()*prefixes.length)|0]+' '+base;
  if(rar>=2) name+=' '+suffixes[(Math.random()*suffixes.length)|0];
  if(rar===3) name=['Widowmaker','Lantern of Marrow','Crownspine','Unburied Vow'][(Math.random()*4)|0];
  if(rar===4) name=['Marrow Set '+base, 'Night Set '+base][(Math.random()*2)|0];
  const scale=1+lv*0.15+rar*0.8;
  const item={ id:nid(), slot, name, rar, dmg:0, life:0, soul:0, min:0, armor:0 };
  if(slot==='weapon') item.dmg=Math.round(2*scale);
  if(slot==='armor'||slot==='helm'||slot==='boots'){ item.armor=Math.round(1.4*scale); item.life=Math.round(4*scale); }
  if(slot==='amulet') item.soul=Math.round(3*scale);
  if(slot==='ring') item.min=Math.round(2*scale);
  if(rar>=1){ const extra=['dmg','life','soul','min','armor'][(Math.random()*5)|0]; item[extra]+=Math.round(1+rar+lv*0.1); }
  if(rar>=2){ const extra=['dmg','life','soul'][(Math.random()*3)|0]; item[extra]+=Math.round(2+rar); }
  if(rar>=3){ item.dmg+=3; item.life+=8; }
  return item;
}
function itemLine(g){
  const bits=[];
  if(g.dmg) bits.push('+'+g.dmg+' damage');
  if(g.life) bits.push('+'+g.life+' life');
  if(g.soul) bits.push('+'+g.soul+' soul');
  if(g.min) bits.push('+'+g.min+' legion');
  if(g.armor) bits.push('+'+g.armor+' armor');
  return bits.join(' · ');
}
function dropLoot(x,y,lv,boss,champ){
  const n = boss?3:champ?2:1;
  for(let i=0;i<n;i++){
    if(!boss && !champ && Math.random()>0.38) continue;
    const g=rollItem(lv, boss?0.7:champ?0.4:0);
    S.drops.push({ x:x+(Math.random()-0.5)*28, y:y+(Math.random()-0.5)*18, g, gold:0, t:50, vz:6+Math.random()*4, z:10 });
  }
  const gold= (boss?30:champ?12:4) + ((Math.random()*6)|0);
  S.drops.push({ x:x+8, y:y-4, g:null, gold, t:40, vz:5, z:8 });
}
function recalc(){
  S.mhp=90+S.lv*11+gearStat('life');
  S.mmp=42+S.lv*6+talent('s_mp')*12+gearStat('soul');
  S.hp=Math.min(S.hp,S.mhp); S.mp=Math.min(S.mp,S.mmp);
}

/* combat */
function burst(x,y,col,n,spd){
  for(let i=0;i<n;i++){
    if(S.parts.length>110) S.parts.shift();
    const a=Math.random()*TAU, s=(spd||40)*(0.4+Math.random());
    S.parts.push({ x,y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, l:0.3+Math.random()*0.45, col, r:1.4+Math.random()*2.4 });
  }
}
function floater(x,y,txt,col){ S.floats.push({ x,y,txt,col,l:0.75 }); }
function hurtEnemy(e,dmg){
  if(e.hp<=0||e.dying) return;
  let d=dmg; if(e.curse>0) d*=1.16+talent('c_fr')*0.08;
  e.hp-=d; e.flash=0.12; S.hitstop=0.035;
  floater(e.x,e.y-10, Math.round(d), '#e8d8b0');
  burst(e.x,e.y, Math.random()<0.5?'#6a1818':'#c8c0a8', 5, 55);
  sfx('hit');
  if(e.hp<=0) killEnemy(e);
}
function killEnemy(e){
  e.hp=0; e.dying=0.45;
  S.corpses.push({ x:e.x, y:e.y, kind:corpseKind(e), t:70, elite:e.elite||e.champ||!!e.boss });
  gainXp(e.xp); S.gold += e.gold;
  dropLoot(e.x,e.y,e.lv,!!e.boss,!!e.champ);
  burst(e.x,e.y,'#8a2020', e.boss?26:12, 80);
  if(S.blood.length>48) S.blood.shift();
  S.blood.push({x:e.x,y:e.y,r:8+Math.random()*10,a:0.45+Math.random()*0.25});
  if(e.boss) onBossDead(e);
  if(S.quest==='q1' && !S.dungeon){ S.flags.ghouls=(S.flags.ghouls||0)+1; if(S.flags.ghouls>=6 && S.flags.metMarrow) advanceQuest('q2'); }
}
function onBossDead(e){
  S.flags['boss_'+e.boss]=1; S.boss=null;
  document.getElementById('bossHud').classList.remove('on');
  S.shake=10; S.flash=0.35;
  if(e.boss==='warden'){ S.flags.gateWood=1; advanceQuest('q3'); }
  if(e.boss==='bell'){ S.flags.gateMire=1; advanceQuest('q5'); }
  if(e.boss==='mother'){ S.flags.gateWaste=1; advanceQuest('q6'); }
  if(e.boss==='king'){ S.flags.gateCath=1; advanceQuest('q7'); }
  if(e.boss==='cantor'){ S.flags.gateThrone=1; advanceQuest('q8'); }
  if(e.boss==='crown'){ S.won=true; advanceQuest('q9'); showWin(); }
  saveGame();
}
function hurtPlayer(dmg){
  if(S.iframe>0||S.scene!=='play') return;
  if(S.shield>0){ S.shield=0; floater(S.px,S.py-16,'WARD','#9aaa78'); S.iframe=0.4; return; }
  const d=Math.max(1, dmg-gearStat('armor')*0.45);
  S.hp-=d; S.iframe=0.5; S.shake=Math.max(S.shake,4); S.hitstop=0.04;
  floater(S.px,S.py-16, Math.round(d), '#c45a4a'); sfx('hit');
  if(S.hp<=0) die();
}
function die(){ S.hp=0; S.scene='dead'; sfx('die'); document.getElementById('dead').classList.add('show'); syncChrome(); }
function respawn(){
  S.gold=Math.max(0, S.gold-10-S.lv); S.hp=S.mhp; S.mp=S.mmp;
  if(S.dungeon) leaveDungeon();
  S.px=(S.shrine.x+0.5)*TILE; S.py=(S.shrine.y+1.2)*TILE;
  S.enemies=[]; S.scene='play'; document.getElementById('dead').classList.remove('show');
  toast('Risen','The sanctuary still burns'); saveGame(); syncChrome();
}
function gainXp(n){
  S.xp+=n;
  while(S.xp>=xpNeed(S.lv)){
    S.xp-=xpNeed(S.lv); S.lv++; S.tp++; recalc(); S.hp=S.mhp; S.mp=S.mmp; sfx('lv');
    toast('Level '+S.lv, 'A rite may be bound from the hero sheet');
  }
}

/* spells */
function nearestEnemy(x,y,range){ let best=null,bd=range; for(const e of S.enemies){ if(e.hp<=0||e.dying) continue; const d=dist(x,y,e.x,e.y); if(d<bd){bd=d;best=e;} } return best; }
function nearestCorpse(x,y,range){ let best=null,bd=range; for(const c of S.corpses){ const d=dist(x,y,c.x,c.y); if(d<bd){bd=d;best=c;} } return best; }
function canCast(sp){
  if(S.lv<sp.lv) return false;
  if(sp.id==='boom' && S.lv<6) return false;
  if(sp.id==='nova' && S.lv<10) return false;
  if((S.cds[sp.id]||0)>0) return false;
  if(S.mp<sp.mp) return false;
  return true;
}
function cast(id){
  const sp=SPELLS.find(s=>s.id===id);
  if(!sp||!canCast(sp)||S.scene!=='play'||S.paused) return;
  S.mp-=sp.mp; S.cds[id]=sp.cd; S.castT=0.28; sfx(id==='boom'||id==='nova'?'boom':'cast');
  if(id==='dart') spellDart();
  if(id==='drain') spellDrain();
  if(id==='spear') spellSpear();
  if(id==='curse') spellCurse();
  if(id==='boom') spellBoom();
  if(id==='nova') spellNova();
}
function spellDart(){
  const e=nearestEnemy(S.px,S.py,210);
  const ang=e?Math.atan2(e.y-S.py,e.x-S.px):(S.face>0?0:Math.PI);
  S.shots.push({ x:S.px,y:S.py, vx:Math.cos(ang)*270, vy:Math.sin(ang)*270, dmg:power()*0.72, life:0.7, col:'#c8c0a0', r:3.5, from:'p' });
}
function spellDrain(){
  const e=nearestEnemy(S.px,S.py,150);
  if(!e){ S.mp+=9; S.cds.drain=0.2; return; }
  const dmg=power()*(1.15+talent('s_dr')*0.2); hurtEnemy(e,dmg);
  const heal=dmg*(0.42+talent('s_dr')*0.08); S.hp=Math.min(S.mhp,S.hp+heal);
  floater(S.px,S.py-20,'+'+Math.round(heal),'#9aaa78'); burst(e.x,e.y,'#6a1818',10,40);
}
function spellSpear(){
  const e=nearestEnemy(S.px,S.py,260);
  const ang=e?Math.atan2(e.y-S.py,e.x-S.px):(S.face>0?0:Math.PI);
  S.shots.push({ x:S.px,y:S.py, vx:Math.cos(ang)*330, vy:Math.sin(ang)*330, dmg:power()*1.75, life:0.8, col:'#d8ccb0', r:5, from:'p', pierce:2 });
  S.shake=3;
}
function spellCurse(){
  let n=0;
  for(const e of S.enemies){ if(e.hp<=0) continue; if(dist(S.px,S.py,e.x,e.y)<130){ e.curse=6+talent('c_fr'); if(talent('c_pl')) e.plague=5; if(talent('c_fe')) e.fear=1.5; burst(e.x,e.y,'#6a5a78',7,28); n++; } }
  if(!n){ S.mp+=12; S.cds.curse=0.3; }
}
function spellBoom(){
  const c=nearestCorpse(S.px,S.py,160);
  if(!c){ S.mp+=15; S.cds.boom=0.3; toast('No corpse','The dead must fall first'); return; }
  explodeCorpse(c);
}
function explodeCorpse(c){
  burst(c.x,c.y,'#8a4030',20,110); S.shake=8; S.flash=0.16;
  for(const e of S.enemies){ if(e.hp>0 && dist(c.x,c.y,e.x,e.y)<72) hurtEnemy(e, power()*2.2); }
  const i=S.corpses.indexOf(c); if(i>=0) S.corpses.splice(i,1);
  if(talent('c_ct')){ const c2=nearestCorpse(c.x,c.y,90); if(c2) setTimeout(()=>{ if(S.corpses.includes(c2)) explodeCorpse(c2); },120); }
}
function spellNova(){
  S.shake=11; S.flash=0.28; burst(S.px,S.py,'#8a9a70',32,140);
  for(const e of S.enemies){ if(e.hp>0 && dist(S.px,S.py,e.x,e.y)<150) hurtEnemy(e, power()*2.6); }
}
function raiseOne(c){
  if(!c) return false;
  if(S.minions.length>=armyCap()){ toast('Legion full','Bind a Legion rite'); return false; }
  let kind=c.kind;
  if(kind==='golem'&&!talent('b_gol')) kind='skeleton';
  if(kind==='archer'&&!talent('b_arc')) kind='skeleton';
  S.minions.push(makeMinion(kind,c.x,c.y));
  const i=S.corpses.indexOf(c); if(i>=0) S.corpses.splice(i,1);
  burst(c.x,c.y,'#6a8a58',16,50); sfx('raise'); S.souls++;
  for(let i=0;i<7;i++) S.wisps.push({ x:c.x, y:c.y, vx:(Math.random()-0.5)*30, vy:-20-Math.random()*30, l:0.7+Math.random()*0.4 });
  if(S.quest==='q0'){ S.flags.raised=(S.flags.raised||0)+1; S.coach='Leave the barrow. Hearthfall waits west.'; }
  return true;
}
function raiseAction(){
  if(talent('s_arm')){
    const near=S.corpses.filter(c=>dist(S.px,S.py,c.x,c.y)<90).slice();
    let n=0; for(const c of near) if(raiseOne(c)) n++;
    if(n) return;
  }
  raiseOne(S.nearCorpse||nearestCorpse(S.px,S.py,54));
}

/* quests */
function advanceQuest(id){ S.quest=id; const q=QUESTS.find(x=>x.id===id); if(q) toast(q.title,q.text); saveGame(); }
function talk(npc){
  const lines=npc.lines();
  S.dlg={ who:npc.name, lines, i:0 };
  document.getElementById('dlgWho').textContent=npc.name;
  document.getElementById('dlgTxt').textContent=lines[0];
  document.getElementById('dlg').classList.add('show');
  S.scene='dlg'; syncChrome();
}
function dlgNext(){
  if(!S.dlg) return;
  S.dlg.i++;
  if(S.dlg.i>=S.dlg.lines.length){ document.getElementById('dlg').classList.remove('show'); S.dlg=null; S.scene='play'; syncChrome(); return; }
  document.getElementById('dlgTxt').textContent=S.dlg.lines[S.dlg.i];
}
function spawnNpcs(){
  S.npcs=[
    { id:'marrow', name:'Sister Marrow', x:62.5*TILE, y:113.2*TILE, lines:()=>{
      if(!S.flags.metMarrow){ S.flags.metMarrow=1; if(S.quest==='q0'||S.quest==='q1') advanceQuest('q1');
        return ['You wear the rope-burn still. Good. The living thought death would silence us.','Ghouls foul these lanes. Thin them, and I will name the crypt that keeps the wood sealed.','Raise what they kill. We answer with a legion.']; }
      if((S.flags.ghouls||0)<6) return ['The lanes are not yet quiet.'];
      if(!S.flags.boss_warden) return ['The Warden Crypt lies east. Take the keeper. Open the wood.'];
      return ['The dead walk farther each night. I almost remember hope.'];
    }},
    { id:'vendor', name:'Ossuary Peddler', x:60.2*TILE, y:115.4*TILE, shop:true, lines:()=>['Bone, cloth, and a fair price. The dead do not haggle. The living do.'] },
    { id:'stash', name:'Town Stash', x:64.4*TILE, y:115.2*TILE, stash:true, lines:()=>['A locked chest. What you leave here stays.'] },
    { id:'widow', name:'Mire Widow', x:76.5*TILE, y:62.5*TILE, lines:()=>{
      if(!S.flags.metWidow){ S.flags.metWidow=1; return ['The chapel drinks our names. End the Mother, and the waste-road will open.']; }
      return ['The water still tastes of bells.'];
    }}
  ];
}

/* update */
const keys={};
const stick={ on:false, id:null, dx:0, dy:0, ox:0, oy:0 };
const tap={ id:null, x:0, y:0, moved:false };
function update(dt){
  S.time+=dt;
  if(S.scene!=='play'||S.paused) return;
  if(S.hitstop>0){ S.hitstop-=dt; return; }
  S.playT+=dt;
  S.iframe=Math.max(0,S.iframe-dt);
  S.shake=Math.max(0,S.shake-dt*16);
  S.flash=Math.max(0,S.flash-dt);
  for(const k of Object.keys(S.cds)) S.cds[k]=Math.max(0,S.cds[k]-dt);
  let mx=stick.dx, my=stick.dy;
  if(keys.a||keys.ArrowLeft) mx-=1; if(keys.d||keys.ArrowRight) mx+=1;
  if(keys.w||keys.ArrowUp) my-=1; if(keys.s||keys.ArrowDown) my+=1;
  const mag=Math.hypot(mx,my); if(mag>1){ mx/=mag; my/=mag; }
  let wx=0, wy=0;
  if(mag>0.08){
    S.goto=null;
    if(window.Grave3D && window.Grave3D.moveAxes){
      const ax = window.Grave3D.moveAxes(mx, my);
      wx = ax.x; wy = ax.y;
    } else {
      wx = 0.5 * (mx / ISOX + my / ISOY);
      wy = 0.5 * (my / ISOY - mx / ISOX);
    }
  } else if(S.goto){
    const dx=S.goto.x-S.px, dy=S.goto.y-S.py, d=Math.hypot(dx,dy);
    if(d<10) S.goto=null;
    else { wx=dx/d; wy=dy/d; }
  }
  const spd=96+gearStat('dmg')*0.3;
  const nx=S.px+wx*spd*dt, ny=S.py+wy*spd*dt;
  const movedX=walkablePx(nx,S.py,9), movedY=walkablePx(S.px,ny,9);
  if(movedX) S.px=nx;
  if(movedY) S.py=ny;
  if(S.goto && !movedX && !movedY) S.goto=null;
  S.moving = !!(mx||my);
  if(mx||my) S.face = (wx>=0)?1:-1;
  S.mp=Math.min(S.mmp, S.mp+(5+S.lv*0.22)*dt);
  if(talent('s_sh')&&S.shield<=0){ S._shT=(S._shT||0)+dt; if(S._shT>12){ S.shield=1; S._shT=0; } }
  S.dartT=Math.max(0,S.dartT-dt);
  const eNear=nearestEnemy(S.px,S.py,200);
  if(eNear && S.dartT<=0){ cast('dart'); S.dartT=0.52; }
  updateMinions(dt); updateEnemies(dt); updateShots(dt); updateBits(dt); spawnWild(dt); checkInteract(); reveal();
  if(S.toastT>0){ S.toastT-=dt; if(S.toastT<=0) document.getElementById('toast').classList.remove('on'); }
  if(S.hintT>0){ S.hintT-=dt; if(S.hintT<=0){ const h=document.getElementById('hint'); if(h) h.classList.remove('on'); } }
  S.saveT+=dt; if(S.saveT>12){ S.saveT=0; saveGame(); }
  if(S.boss && S.boss.hp>0){
    const pct=S.boss.hp/S.boss.mhp;
    const ph=pct>0.66?1:pct>0.33?2:pct>0.12?3:4;
    if(ph!==S.boss.phase && ph<=S.boss.phases){
      S.boss.phase=ph; document.getElementById('bossPh').textContent=['','I','II','III','IV'][ph];
      S.shake=8; toast(S.boss.name,'Phase '+['','I','II','III','IV'][ph]);
      for(let i=0;i<2+ph;i++) S.enemies.push(makeEnemy(pickMob(S.dungeon?S.dungeon.biome:'ashen'), S.boss.x+(Math.random()-0.5)*80, S.boss.y+(Math.random()-0.5)*80, regionLevel()));
    }
    document.getElementById('bossHp').style.width=(pct*100)+'%';
  }
}
function updateMinions(dt){
  S.minions.forEach((m,i)=>{
    m.atk=Math.max(0,m.atk-dt); m.flash=Math.max(0,m.flash-dt);
    let tx=S.px, ty=S.py;
    const foe=nearestEnemy(m.x,m.y, S.cmd==='hold'?90:170);
    if(S.cmd==='attack'&&foe){ tx=foe.x; ty=foe.y; }
    else if(S.cmd==='hold'){ if(!m.hx){m.hx=m.x;m.hy=m.y;} tx=m.hx; ty=m.hy; if(foe){tx=foe.x;ty=foe.y;} }
    else {
      const ang=(i/Math.max(1,S.minions.length))*TAU+S.time*0.25;
      tx=S.px+Math.cos(ang)*(26+(i%5)*7); ty=S.py+Math.sin(ang)*(26+(i%5)*7);
      if(foe && dist(S.px,S.py,foe.x,foe.y)<160){ tx=foe.x; ty=foe.y; }
    }
    let dx=tx-m.x, dy=ty-m.y, d=Math.hypot(dx,dy)||1;
    if(S.dungeon && d>36){
      const step=cachedStep(m, m.x, m.y, tx, ty);
      if(step){ dx=step.x-m.x; dy=step.y-m.y; d=Math.hypot(dx,dy)||1; }
    }
    m.moving = d>8;
    if(d>8){ const nx=m.x+dx/d*m.spd*dt, ny=m.y+dy/d*m.spd*dt; if(walkablePx(nx,m.y,7)) m.x=nx; if(walkablePx(m.x,ny,7)) m.y=ny; m.face=dx>=0?1:-1; }
    if(foe && dist(m.x,m.y,foe.x,foe.y)<(m.kind==='archer'||m.kind==='wraith'?110:m.r+foe.r+6) && m.atk<=0){
      m.atk=m.kind==='golem'?1.05:0.72;
      if(m.kind==='archer'||m.kind==='wraith'){ const ang=Math.atan2(foe.y-m.y,foe.x-m.x); S.shots.push({x:m.x,y:m.y,vx:Math.cos(ang)*230,vy:Math.sin(ang)*230,dmg:m.dmg,life:0.6,col:'#c8c0a8',r:3,from:'min'}); }
      else hurtEnemy(foe,m.dmg);
    }
  });
}
function updateEnemies(dt){
  for(const e of S.enemies){
    if(e.dying){ e.dying-=dt; continue; }
    if(e.hp<=0) continue;
    e.t+=dt; e.atk=Math.max(0,e.atk-dt); e.flash=Math.max(0,e.flash-dt);
    e.curse=Math.max(0,e.curse-dt); e.fear=Math.max(0,e.fear-dt);
    if(e.plague>0){ e.plague-=dt; e.hp-=4*dt; if(e.hp<=0){ killEnemy(e); continue; } }
    let prey={x:S.px,y:S.py,r:10,player:true}, pd=dist(e.x,e.y,S.px,S.py);
    for(const m of S.minions){ const d=dist(e.x,e.y,m.x,m.y); if(d<pd){ pd=d; prey=m; } }
    let tx=e.x, ty=e.y;
    if(e.fear>0){ tx=e.x+(e.x-prey.x); ty=e.y+(e.y-prey.y); }
    else if(e.boss || pd<150){ tx=prey.x; ty=prey.y; }
    else { e.wander+=(Math.random()-0.5)*dt*2; tx=e.x+Math.cos(e.wander)*18; ty=e.y+Math.sin(e.wander)*18; }
    let dx=tx-e.x, dy=ty-e.y, d=Math.hypot(dx,dy)||1;
    if(S.dungeon && (e.boss || pd<220) && d>28){
      const step=cachedStep(e, e.x, e.y, tx, ty);
      if(step){ dx=step.x-e.x; dy=step.y-e.y; d=Math.hypot(dx,dy)||1; }
    }
    e.moving = d>4;
    if(d>4){ const slow=e.curse>0?0.72:1; const nx=e.x+dx/d*e.spd*slow*dt, ny=e.y+dy/d*e.spd*slow*dt; if(walkablePx(nx,e.y,e.r*0.55)) e.x=nx; if(walkablePx(e.x,ny,e.r*0.55)) e.y=ny; e.face=dx>=0?1:-1; }
    if(pd<e.r+(prey.r||10)+4 && e.atk<=0 && e.fear<=0){
      e.atk=e.boss?0.95:1.08;
      if(prey.player) hurtPlayer(e.dmg);
      else { prey.hp-=e.dmg; prey.flash=0.12; if(prey.hp<=0){ if(talent('b_rev')&&!prey.revived){ prey.revived=true; prey.hp=prey.mhp*0.45; } else S.minions=S.minions.filter(m=>m!==prey); } }
    }
    if(e.boss && e.phase>=2 && e.t%3.1<dt){ const ang=Math.atan2(S.py-e.y,S.px-e.x); S.shots.push({x:e.x,y:e.y,vx:Math.cos(ang)*170,vy:Math.sin(ang)*170,dmg:e.dmg*0.8,life:1.1,col:'#8a4030',r:5,from:'e'}); }
  }
  S.enemies=S.enemies.filter(e=>e.hp>0||e.dying>0);
}
function updateShots(dt){
  for(const s of S.shots){
    s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt;
    if(s.from==='p'||s.from==='min'){
      for(const e of S.enemies){
        if(e.hp<=0||e.dying) continue;
        if(dist(s.x,s.y,e.x,e.y)<e.r+s.r){
          if(s.hitIds&&s.hitIds.has(e.id)) continue;
          if(!s.hitIds) s.hitIds=new Set(); s.hitIds.add(e.id);
          hurtEnemy(e,s.dmg);
          if(s.pierce){ s.pierce--; if(s.pierce<=0) s.life=0; } else s.life=0;
          break;
        }
      }
    } else if(s.from==='e'){
      if(dist(s.x,s.y,S.px,S.py)<12){ hurtPlayer(s.dmg); s.life=0; }
    }
  }
  S.shots=S.shots.filter(s=>s.life>0);
  S.minions=S.minions.filter(m=>m.hp>0);
}
function updateBits(dt){
  for(const p of S.parts){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=40*dt; p.l-=dt; }
  S.parts=S.parts.filter(p=>p.l>0);
  for(const w of S.wisps){ w.x+=w.vx*dt; w.y+=w.vy*dt; w.l-=dt; }
  S.wisps=S.wisps.filter(w=>w.l>0);
  S.castT=Math.max(0, S.castT-dt);
  for(const f of S.floats){ f.y-=20*dt; f.l-=dt; }
  S.floats=S.floats.filter(f=>f.l>0);
  for(const d of S.drops){
    d.t-=dt; d.z=Math.max(0,d.z-d.vz*dt*8); if(d.z<=0) d.vz=0;
    if(dist(S.px,S.py,d.x,d.y)<24){
      if(d.gold){ S.gold+=d.gold; floater(d.x,d.y,'+'+d.gold+'g','#c8a860'); }
      else if(d.g){ if(S.bag.length<20){ S.bag.push(d.g); toast(d.g.name, RARITY[d.g.rar].name); sfx('loot'); } else toast('Pack full','Drop or stash something'); }
      d.t=0;
    }
  }
  S.drops=S.drops.filter(d=>d.t>0);
  if(!S.dungeon && tileAt((S.px/TILE)|0,(S.py/TILE)|0)===T.SHRINE){
    S.shrine={x:(S.px/TILE)|0,y:(S.py/TILE)|0};
    S.hp=Math.min(S.mhp,S.hp+16*dt); S.mp=Math.min(S.mmp,S.mp+12*dt);
  }
  if(S.mist.length<18) S.mist.push({ x:S.px+(Math.random()-0.5)*280, y:S.py+(Math.random()-0.5)*280, a:Math.random()*TAU, l:4+Math.random()*4 });
  for(const m of S.mist){ m.x+=Math.cos(m.a)*8*dt; m.y+=Math.sin(m.a)*6*dt; m.l-=dt; }
  S.mist=S.mist.filter(m=>m.l>0);
}
function inTown(){
  if(S.dungeon) return false;
  return dist(S.px,S.py,62*TILE,114*TILE)<150 || dist(S.px,S.py,76*TILE,62*TILE)<110;
}
function spawnWild(dt){
  if(S.dungeon||inTown()) return;
  S.spawnT-=dt; if(S.spawnT>0||S.enemies.length>14) return;
  S.spawnT=1.8;
  const b=biomeAt((S.px/TILE)|0,(S.py/TILE)|0);
  for(let i=0;i<2;i++){
    const ang=Math.random()*TAU, rad=240+Math.random()*150;
    const x=S.px+Math.cos(ang)*rad, y=S.py+Math.sin(ang)*rad;
    if(!walkablePx(x,y,10)) continue;
    S.enemies.push(makeEnemy(pickMob(b),x,y,regionLevel()));
  }
}
function checkInteract(){
  S.nearCorpse=nearestCorpse(S.px,S.py,50);
  S.nearPoi=null;
  document.getElementById('raiseBtn').classList.toggle('show', !!S.nearCorpse && S.minions.length<armyCap());
  if(S.dungeon){
    const dx=(S.dungeon.start.cx+0.5)*TILE, dy=(S.dungeon.start.cy+0.5)*TILE;
    if(dist(S.px,S.py,dx,dy)<46) S.nearPoi={ kind:S.floor>1?'up':'exit' };
    const st=tileAt((S.px/TILE)|0,(S.py/TILE)|0);
    if(st===T.STAIR && S.floor>1 && dist(S.px,S.py,dx,dy)<46) S.nearPoi={kind:'up'};
    if(st===T.STAIR && !(S.floor===1 && dist(S.px,S.py,dx,dy)<20)) {
      // deeper stair if not the entrance stair of floor 1
      if(!(S.dungeon.floor===1 && tileAt(S.dungeon.start.cx,S.dungeon.start.cy)===T.STAIR && dist(S.px,S.py,dx,dy)<30))
        S.nearPoi={kind:'down'};
    }
    if(st===T.CHEST) S.nearPoi={kind:'chest'};
    if(st===T.DOOR) S.nearPoi={kind:'exit'};
  } else {
    for(const p of POIS){ if(dist(S.px,S.py,(p.x+0.5)*TILE,(p.y+0.5)*TILE)<38){ S.nearPoi=p; break; } }
    for(const n of S.npcs){ if(dist(S.px,S.py,n.x,n.y)<34){ S.nearPoi={kind:'npc', npc:n}; break; } }
  }
  const act=document.getElementById('actBtn');
  if(S.nearPoi){
    act.classList.add('show');
    const k=S.nearPoi.kind;
    act.textContent = k==='dungeon'?'Enter':k==='exit'?'Leave':k==='down'?'Descend':k==='up'?'Ascend':k==='npc'?(S.nearPoi.npc.shop?'Trade':S.nearPoi.npc.stash?'Stash':'Talk'):k==='way'?'Waystone':k==='chest'?'Open':'Look';
  } else act.classList.remove('show');
}
function doAct(){
  const p=S.nearPoi; if(!p) return;
  if(p.kind==='exit'){ leaveDungeon(); return; }
  if(p.kind==='up'){ if(S.floor<=1) leaveDungeon(); else enterDungeon(S.dungeon.id, S.floor-1); return; }
  if(p.kind==='down'){ if(S.floor<floorsFor(S.dungeon.id)) enterDungeon(S.dungeon.id, S.floor+1); return; }
  if(p.kind==='chest'){
    const tx=(S.px/TILE)|0, ty=(S.py/TILE)|0;
    S.tiles[ty*S.dungeon.w+tx]=T.FLOOR;
    dropLoot(S.px,S.py, regionLevel(), false, true); toast('Chest','Something spills out'); sfx('loot'); return;
  }
  if(p.kind==='dungeon'){
    if(p.id==='throne' && !S.flags.gateThrone){ toast('Sealed','The keepers still hold the crown'); return; }
    enterDungeon(p.id,1); return;
  }
  if(p.kind==='npc'){
    if(p.npc.shop){ openShop(); return; }
    if(p.npc.stash){ openPause('char'); return; }
    talk(p.npc); return;
  }
  if(p.kind==='way'){
    S.ways[p.id]=1; S.shrine={x:p.x,y:p.y}; S.hp=S.mhp; S.mp=S.mmp;
    toast(p.name,'The waystone remembers you'); saveGame();
    if(S.quest==='q3' && p.id==='whisper') advanceQuest('q4');
    openTravel(); return;
  }
  toast(p.name,'The stones remember');
}
function reveal(){
  if(S.dungeon||!S.explored) return;
  const cx=(S.px/TILE)|0, cy=(S.py/TILE)|0;
  for(let y=cy-7;y<=cy+7;y++) for(let x=cx-7;x<=cx+7;x++) if(x>=0&&y>=0&&x<MW&&y<MH) S.explored[y*MW+x]=1;
}

/* draw */
function camIso(){
  const p=iso(S.px,S.py);
  return p;
}
function draw(){
  if(window.Grave3D){
    window.Grave3D.frame({ S, TILE, T, WALK, mapW: mapW(), mapH: mapH(), tileAt, hash2 });
  }
  if(S.scene==='title'||S.scene==='intro') return;
  if(S.scene!=='play' && S.scene!=='pause' && S.scene!=='dlg') return;
  S._mm=(S._mm||0)+1;
  if(S._mm%8===1) drawMinimap();
  syncHud();
}
function drawLegacy(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.fillStyle='#070504'; ctx.fillRect(0,0,W,H);
  if(S.scene==='title'||S.scene==='intro'){ drawTitle(); return; }
  const shx=S.shake?(Math.random()-0.5)*S.shake:0, shy=S.shake?(Math.random()-0.5)*S.shake:0;
  const cam=camIso();
  const zoom=1.28;
  ctx.save();
  ctx.translate(W/2+shx, H/2-28+shy);
  ctx.scale(zoom,zoom);
  ctx.translate(-cam.x, -cam.y);
  drawGround();
  drawActors();
  ctx.restore();
  drawLighting(cam, zoom, shx, shy);
  drawMistScreen();
  if(S.quality) drawBloom();
  drawGrade();
  drawVignette();
  if(S.quality) drawGrain();
  if(S.flash>0){ ctx.fillStyle='rgba(180,40,30,'+(S.flash*0.35)+')'; ctx.fillRect(0,0,W,H); }
  S._mm=(S._mm||0)+1;
  if(S._mm%8===1) drawMinimap();
  syncHud();
}
function drawTitle(){
  for(let i=0;i<36;i++){
    const x=hash2(i,3,1)*W, y=(hash2(i,7,2)*H+S.time*(6+i%4))%H;
    ctx.fillStyle='rgba(140,120,80,'+(0.05+(i%4)*0.02)+')'; ctx.fillRect(x,y,2,2);
  }
}
function tileKind(t){
  return t===T.PATH?'path':t===T.WATER?'water':t===T.FLOOR||t===T.DOOR||t===T.STAIR||t===T.CHEST?'floor':t===T.SWAMP?'swamp':t===T.BONE?'bone':t===T.RUIN?'ruin':t===T.COBBLE?'cobble':t===T.ASH?'ash':t===T.GRAVE||t===T.SHRINE?'grave':t===T.WALL||t===T.TREE?(S.dungeon?'floor':'grass'):'grass';
}
function blitWrap(g, tex, sx, sy, w, h, dx, dy){
  const tw=tex.width, th=tex.height;
  const w1=Math.min(w, tw-sx), h1=Math.min(h, th-sy);
  g.drawImage(tex, sx, sy, w1, h1, dx, dy, w1, h1);
  if(w1<w) g.drawImage(tex, 0, sy, w-w1, h1, dx+w1, dy, w-w1, h1);
  if(h1<h) g.drawImage(tex, sx, 0, w1, h-h1, dx, dy+h1, w1, h-h1);
  if(w1<w && h1<h) g.drawImage(tex, 0, 0, w-w1, h-h1, dx+w1, dy+h1, w-w1, h-h1);
}
function paintWorldTile(g, x, y, kind){
  const tex=TEX[kind]||TEX.grass; if(!tex) return;
  const p=iso(x*TILE, y*TILE);
  g.save();
  g.translate(p.x, p.y);
  g.transform(ISOX, ISOY, -ISOX, ISOY, 0, 0);
  g.beginPath(); g.rect(-0.6,-0.6,TILE+1.2,TILE+1.2); g.clip();
  const sx=((x*TILE)%tex.width+tex.width)%tex.width;
  const sy=((y*TILE)%tex.height+tex.height)%tex.height;
  blitWrap(g, tex, sx, sy, TILE, TILE, 0, 0);
  g.restore();
}
function bakeFloorChunk(cx, cy){
  const x0=cx*CHUNK, y0=cy*CHUNK;
  const w=mapW(), h=mapH();
  const corners=[iso(x0*TILE,y0*TILE), iso((x0+CHUNK)*TILE,y0*TILE), iso(x0*TILE,(y0+CHUNK)*TILE), iso((x0+CHUNK)*TILE,(y0+CHUNK)*TILE)];
  let minX=Infinity, minY=Infinity, maxX=-Infinity, maxY=-Infinity;
  for(const p of corners){ minX=Math.min(minX,p.x); minY=Math.min(minY,p.y); maxX=Math.max(maxX,p.x); maxY=Math.max(maxY,p.y); }
  const pad=6;
  const cv=document.createElement('canvas');
  cv.width=Math.ceil(maxX-minX+pad*2); cv.height=Math.ceil(maxY-minY+pad*2);
  const g=cv.getContext('2d');
  g.translate(-minX+pad, -minY+pad);
  for(let y=y0; y<y0+CHUNK; y++) for(let x=x0; x<x0+CHUNK; x++){
    if(x<0||y<0||x>=w||y>=h) continue;
    const t=S.tiles[y*w+x];
    paintWorldTile(g, x, y, tileKind(t));
    if(WALK.has(t)){
      const wallN=tileAt(x,y-1)===T.WALL, wallW=tileAt(x-1,y)===T.WALL, wallS=tileAt(x,y+1)===T.WALL, wallE=tileAt(x+1,y)===T.WALL;
      if(wallN||wallW||wallS||wallE){
        const p=iso((x+0.5)*TILE,(y+0.5)*TILE);
        const ao=g.createRadialGradient(p.x, p.y, 4, p.x, p.y, 28);
        ao.addColorStop(0,'rgba(0,0,0,0)'); ao.addColorStop(1,'rgba(0,0,0,.38)');
        g.fillStyle=ao; g.beginPath(); g.ellipse(p.x, p.y+2, 26, 12, 0, 0, TAU); g.fill();
      }
      if(hash2(x,y,41)>0.86){
        const p=iso((x+0.35)*TILE,(y+0.55)*TILE);
        g.fillStyle= hash2(x,y,7)>0.5 ? 'rgba(64,86,38,.22)' : 'rgba(72,14,12,.24)';
        g.beginPath(); g.ellipse(p.x, p.y, 12, 4.5, 0.3, 0, TAU); g.fill();
      }
    }
  }
  return { cv, ox:minX-pad, oy:minY-pad };
}
function floorChunk(cx, cy){
  const stamp=S.dungeon ? ('d:'+S.dungeon.id+':'+S.floor) : 'over';
  if(stamp!==floorStamp){ floorCache.clear(); floorStamp=stamp; }
  const key=cx+','+cy;
  let ch=floorCache.get(key);
  if(!ch){ ch=bakeFloorChunk(cx, cy); floorCache.set(key, ch); }
  return ch;
}
function wallNearFloor(x,y){
  for(let oy=-1;oy<=1;oy++) for(let ox=-1;ox<=1;ox++){
    if(!ox && !oy) continue;
    if(WALK.has(tileAt(x+ox,y+oy))) return true;
  }
  return false;
}
function drawWallBlock(p, dungeon, v){
  const img=(dungeon?WALL.dungeon:WALL.town)[v&3];
  if(img) ctx.drawImage(img, p.x-84, p.y-86);
}
function drawGround(){
  const pcx=(S.px/TILE)|0, pcy=(S.py/TILE)|0;
  const c0x=Math.floor((pcx-15)/CHUNK), c1x=Math.floor((pcx+15)/CHUNK);
  const c0y=Math.floor((pcy-15)/CHUNK), c1y=Math.floor((pcy+15)/CHUNK);
  for(let cy=c0y; cy<=c1y; cy++) for(let cx=c0x; cx<=c1x; cx++){
    const ch=floorChunk(cx, cy);
    ctx.drawImage(ch.cv, ch.ox, ch.oy);
  }
  if(!S.dungeon && S.explored){
    const w=mapW(), h=mapH();
    for(let y=pcy-12;y<=pcy+12;y++) for(let x=pcx-12;x<=pcx+12;x++){
      if(x<0||y<0||x>=w||y>=h) continue;
      if(S.explored[y*MW+x]) continue;
      const p=iso(x*TILE, y*TILE);
      ctx.fillStyle='rgba(4,3,3,.78)';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      const a=iso((x+1)*TILE, y*TILE), b=iso((x+1)*TILE, (y+1)*TILE), c=iso(x*TILE, (y+1)*TILE);
      ctx.lineTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.lineTo(c.x,c.y); ctx.closePath(); ctx.fill();
    }
  }
  for(const b of S.blood){
    const p=iso(b.x,b.y);
    ctx.fillStyle='rgba(70,12,12,'+b.a+')';
    ctx.beginPath(); ctx.ellipse(p.x,p.y-2,b.r,b.r*0.38,0.3,0,TAU); ctx.fill();
    ctx.fillStyle='rgba(40,6,6,'+(b.a*0.5)+')';
    ctx.beginPath(); ctx.ellipse(p.x+4,p.y+1,b.r*0.45,b.r*0.18,0.6,0,TAU); ctx.fill();
  }
}
function drawActors(){
  const ents=[];
  const w=mapW(), h=mapH();
  const pcx=(S.px/TILE)|0, pcy=(S.py/TILE)|0;
  for(let y=pcy-13;y<=pcy+13;y++) for(let x=pcx-13;x<=pcx+13;x++){
    if(x<0||y<0||x>=w||y>=h) continue;
    const t=S.tiles[y*w+x];
    if(t===T.WALL && wallNearFloor(x,y)) ents.push({ y:(x+0.5)*TILE+(y+0.5)*TILE, draw:()=>drawWallBlock(iso((x+0.5)*TILE,(y+0.5)*TILE), !!S.dungeon, (x+y)&3) });
    if(t===T.TREE) ents.push({ y:(x+0.5)*TILE+(y+0.5)*TILE, draw:()=>{ const p=iso((x+0.5)*TILE,(y+0.5)*TILE); ctx.drawImage(PROP.tree, p.x-60, p.y-148); } });
    if(t===T.GRAVE && hash2(x,y,2)>0.35) ents.push({ y:(x+0.5)*TILE+(y+0.5)*TILE, draw:()=>{ const p=iso((x+0.5)*TILE,(y+0.5)*TILE); ctx.drawImage(PROP.grave, p.x-28, p.y-66); } });
    if(t===T.CHEST) ents.push({ y:(x+0.5)*TILE+(y+0.5)*TILE, draw:()=>{ const p=iso((x+0.5)*TILE,(y+0.5)*TILE); ctx.drawImage(PROP.chest, p.x-24, p.y-30); } });
  }
  for(const pr of S.props){
    if(dist(pr.x,pr.y,S.px,S.py)>520) continue;
    ents.push({ y:pr.x+pr.y, draw:()=>drawProp(pr) });
  }
  for(const t of S.torches){
    if(dist(t.x,t.y,S.px,S.py)>480) continue;
    ents.push({ y:t.x+t.y, draw:()=>{ const p=iso(t.x,t.y); const flick=Math.sin(S.time*11+t.x)*2; ctx.drawImage(PROP.brazier||PROP.torch, p.x-24, p.y-80+flick); } });
  }
  for(const c of S.corpses) ents.push({ y:c.x+c.y, draw:()=>drawCorpse(c) });
  for(const d of S.drops) ents.push({ y:d.x+d.y, draw:()=>drawDrop(d) });
  if(!S.dungeon) for(const n of S.npcs) ents.push({ y:n.x+n.y, draw:()=>drawSpr(n.id==='marrow'?'marrow':n.id==='vendor'?'vendor':'npc', n.x, n.y, 1) });
  for(const m of S.minions) ents.push({ y:m.x+m.y, draw:()=>drawSpr(m.kind, m.x, m.y, m.face, m) });
  for(const e of S.enemies) ents.push({ y:e.x+e.y, draw:()=>drawEnemy(e) });
  ents.push({ y:S.px+S.py, draw:()=>drawSpr('necro', S.px, S.py, S.face, { moving:S.moving, atk:S.castT, cast:S.castT>0.18, flash:S.iframe>0.35?0.1:0 }) });
  ents.sort((a,b)=>a.y-b.y);
  for(const e of ents) e.draw();
  for(const s of S.shots){
    const p=iso(s.x,s.y);
    const tx=iso(s.x-s.vx*0.05, s.y-s.vy*0.05);
    ctx.strokeStyle=s.col; ctx.globalAlpha=0.75; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(tx.x, tx.y-12); ctx.lineTo(p.x, p.y-12); ctx.stroke();
    ctx.globalAlpha=0.35; ctx.lineWidth=7;
    ctx.beginPath(); ctx.moveTo(tx.x, tx.y-12); ctx.lineTo(p.x, p.y-12); ctx.stroke();
    ctx.globalAlpha=1;
    const glow=ctx.createRadialGradient(p.x,p.y-16,1,p.x,p.y-16,Math.max(16,s.r*7));
    glow.addColorStop(0,'#f4ecd8'); glow.addColorStop(0.28,s.col); glow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(p.x,p.y-16,Math.max(16,s.r*7),0,TAU); ctx.fill();
    ctx.fillStyle='rgba(230,220,190,.7)';
    ctx.beginPath(); ctx.ellipse(tx.x, tx.y-12, 2.2, 1.2, 0.4, 0, TAU); ctx.fill();
  }
  for(const p of S.parts){
    const q=iso(p.x,p.y);
    ctx.globalAlpha=clamp(p.l/0.35,0,1); ctx.fillStyle=p.col;
    ctx.beginPath(); ctx.ellipse(q.x, q.y-8, p.r*1.3, p.r*0.7, 0.4, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha=1;
  for(const w of S.wisps){
    const q=iso(w.x,w.y);
    ctx.globalAlpha=clamp(w.l,0,1)*0.8;
    const glow=ctx.createRadialGradient(q.x,q.y-16,1,q.x,q.y-16,10);
    glow.addColorStop(0,'rgba(190,255,170,.9)'); glow.addColorStop(1,'rgba(40,80,30,0)');
    ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(q.x,q.y-16,10,0,TAU); ctx.fill();
  }
  ctx.globalAlpha=1;
  for(const f of S.floats){ const q=iso(f.x,f.y); ctx.globalAlpha=clamp(f.l/0.3,0,1); ctx.fillStyle=f.col; ctx.font='700 12px Cinzel, Palatino, Georgia, serif'; ctx.textAlign='center'; ctx.fillText(f.txt,q.x,q.y-22); }
  ctx.globalAlpha=1;
  for(const m of S.mist){ const q=iso(m.x,m.y); ctx.fillStyle='rgba(150,140,120,'+(0.035*m.l)+')'; ctx.beginPath(); ctx.ellipse(q.x,q.y,34,12,0,0,TAU); ctx.fill(); }
}
function drawProp(pr){
  const p=iso(pr.x,pr.y);
  const img=PROP[pr.kind]; if(!img) return;
  if(pr.kind==='house'||pr.kind==='chapel') ctx.drawImage(img, p.x-100, p.y-156);
  else if(pr.kind==='well') ctx.drawImage(img, p.x-38, p.y-52);
  else if(pr.kind==='way') ctx.drawImage(img, p.x-30, p.y-92);
  else if(pr.kind==='door') ctx.drawImage(img, p.x-38, p.y-82);
  else if(pr.kind==='stair') ctx.drawImage(img, p.x-38, p.y-44);
  else if(pr.kind==='pillar') ctx.drawImage(img, p.x-24, p.y-106);
  else if(pr.kind==='rubble') ctx.drawImage(img, p.x-28, p.y-22);
  else if(pr.kind==='bones') ctx.drawImage(img, p.x-26, p.y-18);
  else if(pr.kind==='web') ctx.drawImage(img, p.x-34, p.y-58);
  else if(pr.kind==='statue') ctx.drawImage(img, p.x-28, p.y-90);
  else if(pr.kind==='grave') ctx.drawImage(img, p.x-28, p.y-66);
  else if(pr.kind==='chest') ctx.drawImage(img, p.x-28, p.y-34);
}
function spriteFrame(kind, face, ent){
  const set=(SPR[kind]||SPR.skeleton)[face<0?1:0];
  if(!set || !set.length) return null;
  if(ent && ent.dying) return set[7]||set[0];
  if(ent && ent.flash>0.04) return set[6]||set[0];
  if(ent && ent.cast) return set[5]||set[4]||set[0];
  if(ent && ent.atk>0.12) return set[4]||set[0];
  if(ent && ent.moving) return set[1+(((S.time*8)+((ent.x||0)*0.02))|0)%3];
  return set[0];
}
function drawSpr(kind,x,y,face,ent){
  const p=iso(x,y);
  const img=spriteFrame(kind, face, ent);
  if(!img) return;
  const bob=ent&&ent.moving ? Math.sin(S.time*10)*1.8 : Math.sin(S.time*2.2)*0.7;
  const big = kind==='golem' ? 1.22 : kind==='boss' ? 1.42 : 1;
  const dw=128*big, dh=160*big;
  if(ent&&ent.flash){ ctx.save(); ctx.globalAlpha=0.55; }
  ctx.drawImage(img, p.x-dw*0.5, p.y-dh+18+bob, dw, dh);
  if(ent&&ent.flash){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=0.35;
    ctx.drawImage(img, p.x-dw*0.5, p.y-dh+18+bob, dw, dh);
    ctx.restore();
  }
  if(ent&&ent.mhp && !ent.boss && ent.revived!==undefined){ ctx.fillStyle='#1a100c'; ctx.fillRect(p.x-16,p.y-dh+28,32,3); ctx.fillStyle='#6a8a58'; ctx.fillRect(p.x-16,p.y-dh+28,32*(ent.hp/ent.mhp),3); }
}
function drawEnemy(e){
  const p=iso(e.x,e.y);
  if(e.dying){ ctx.globalAlpha=clamp(e.dying/0.45,0,1); }
  const kind=e.boss?'boss':e.kind;
  drawSpr(kind, e.x, e.y, e.face, e);
  if(e.champ||e.elite){ ctx.strokeStyle=e.champ?'#c8a860':'#8a7048'; ctx.beginPath(); ctx.ellipse(p.x,p.y-6,22,9,0,0,TAU); ctx.stroke(); }
  if(e.boss||e.champ){ ctx.fillStyle=e.champ?'#c8a860':'#c45a4a'; ctx.font='700 11px Cinzel, Palatino, Georgia, serif'; ctx.textAlign='center'; ctx.fillText(e.name||'Elite', p.x, p.y-(e.boss?196:128)); }
  const barY=p.y-(e.boss?184:128);
  ctx.fillStyle='#1a100c'; ctx.fillRect(p.x-18, barY, 36, 3); ctx.fillStyle='#8a2820'; ctx.fillRect(p.x-18, barY, 36*Math.max(0,e.hp/e.mhp), 3);
  ctx.globalAlpha=1;
}
function drawCorpse(c){
  const p=iso(c.x,c.y);
  ctx.drawImage(PROP.corpse, p.x-32, p.y-24);
}
function drawDrop(d){
  const p=iso(d.x,d.y);
  const y=p.y-8-d.z;
  if(d.gold){
    ctx.fillStyle='#c8a860'; ctx.beginPath(); ctx.arc(p.x,y,5,0,TAU); ctx.fill();
    ctx.fillStyle='#f0d890'; ctx.beginPath(); ctx.arc(p.x-1,y-1,2,0,TAU); ctx.fill();
  } else if(d.g){
    const col=RARITY[d.g.rar].col;
    ctx.fillStyle=col; ctx.fillRect(p.x-5,y-5,10,10);
    ctx.strokeStyle='rgba(0,0,0,.5)'; ctx.strokeRect(p.x-5,y-5,10,10);
    const beam=ctx.createLinearGradient(p.x,y-46,p.x,y);
    beam.addColorStop(0,'rgba(0,0,0,0)'); beam.addColorStop(1,col);
    ctx.globalAlpha=0.35; ctx.fillStyle=beam; ctx.fillRect(p.x-2,y-46,4,46); ctx.globalAlpha=1;
    ctx.font='700 11px IM Fell English, Palatino, Georgia, serif'; ctx.textAlign='center'; ctx.fillStyle=col;
    ctx.fillText(d.g.name, p.x, y-12);
  }
}
function drawLighting(cam, zoom, shx, shy){
  const lw=lightCv.width, lh=lightCv.height;
  lightCx.setTransform(1,0,0,1,0,0);
  lightCx.globalCompositeOperation='source-over';
  lightCx.fillStyle= S.dungeon ? 'rgba(6,4,3,.34)' : 'rgba(6,5,4,.30)';
  lightCx.fillRect(0,0,lw,lh);
  lightCx.globalCompositeOperation='destination-out';
  const punch=(x,y,r,a)=>{
    const p=iso(x,y);
    const sx=((p.x-cam.x)*zoom + W/2 + shx) * (lw/W);
    const sy=((p.y-cam.y)*zoom + H/2 - 28 + shy) * (lh/H);
    const g=lightCx.createRadialGradient(sx,sy,4,sx,sy,r*(lw/W));
    g.addColorStop(0,'rgba(0,0,0,'+a+')'); g.addColorStop(0.5,'rgba(0,0,0,'+(a*0.42)+')'); g.addColorStop(1,'rgba(0,0,0,0)');
    lightCx.fillStyle=g; lightCx.beginPath(); lightCx.arc(sx,sy,r*(lw/W),0,TAU); lightCx.fill();
  };
  punch(S.px,S.py, S.dungeon?280:300, 0.96);
  for(const m of S.minions) punch(m.x,m.y, 46, 0.22);
  if(S.boss) punch(S.boss.x,S.boss.y, 150, 0.7);
  for(const t of S.torches) if(dist(t.x,t.y,S.px,S.py)<420){
    const flick=0.78+Math.sin(S.time*13+t.x)*0.14+Math.sin(S.time*7.3+t.y)*0.08;
    punch(t.x,t.y, 96*flick, 0.7);
  }
  for(const s of S.shots) punch(s.x,s.y, 42, 0.45);
  if(!S.dungeon){
    for(const p of POIS) if(p.kind==='way'||p.kind==='town') punch((p.x+0.5)*TILE,(p.y+0.5)*TILE, 90, 0.38);
  }
  ctx.drawImage(lightCv, 0, 0, W, H);
  const addGlow=(x,y,r,col)=>{
    const p=iso(x,y);
    const sx=(p.x-cam.x)*zoom+W/2+shx, sy=(p.y-cam.y)*zoom+H/2-28+shy;
    const glow=ctx.createRadialGradient(sx,sy,6,sx,sy,r);
    glow.addColorStop(0,col); glow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=glow; ctx.fillRect(sx-r,sy-r,r*2,r*2);
  };
  ctx.globalCompositeOperation='lighter';
  addGlow(S.px,S.py, 130, 'rgba(140,78,32,.14)');
  for(const t of S.torches) if(dist(t.x,t.y,S.px,S.py)<420){
    const flick=0.85+Math.sin(S.time*15+t.x)*0.15;
    addGlow(t.x,t.y, 86*flick, 'rgba(220,110,36,.26)');
  }
  for(const s of S.shots) addGlow(s.x,s.y, 40, 'rgba(170,220,130,.22)');
  addGlow(S.px, S.py, 36, 'rgba(90,170,80,.1)');
  if(S.boss) addGlow(S.boss.x, S.boss.y, 70, 'rgba(160,30,22,.16)');
  ctx.globalCompositeOperation='source-over';
  if(S.quality){
    if(!dust.length) for(let i=0;i<28;i++) dust.push({ x:Math.random()*W, y:Math.random()*H, s:0.4+Math.random()*1.2, p:Math.random()*TAU });
    ctx.fillStyle='rgba(220,200,160,.18)';
    for(const d of dust){
      d.y -= d.s*0.35; d.x += Math.sin(S.time*0.7+d.p)*0.25;
      if(d.y<0){ d.y=H; d.x=Math.random()*W; }
      ctx.fillRect(d.x, d.y, 1.4, 1.4);
    }
  }
}
function drawBloom(){
  const bw=bloomCv.width, bh=bloomCv.height;
  bloomCx.setTransform(1,0,0,1,0,0);
  bloomCx.clearRect(0,0,bw,bh);
  bloomCx.drawImage(canvas, 0, 0, bw, bh);
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=0.16;
  ctx.drawImage(bloomCv, 0, 0, W, H);
  ctx.restore();
}
function drawGrade(){
  ctx.fillStyle='rgba(28,16,10,.05)';
  ctx.fillRect(0,0,W,H);
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'rgba(20,28,24,.08)');
  g.addColorStop(1,'rgba(18,8,6,.12)');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
}
function drawGrain(){
  if(!GRAIN) return;
  ctx.save();
  ctx.globalAlpha=0.07;
  const ox=(S.time*40)%128, oy=(S.time*27)%128;
  for(let y=-128; y<H; y+=128) for(let x=-128; x<W; x+=128) ctx.drawImage(GRAIN, x+ox, y+oy);
  ctx.restore();
}
function drawMistScreen(){
  ctx.fillStyle='rgba(18,16,14,.08)';
  for(let i=0;i<7;i++){
    const x=((S.time*12+i*70)% (W+80))-40;
    const y=H*0.28 + Math.sin(S.time*0.4+i)*30 + i*36;
    ctx.beginPath(); ctx.ellipse(x,y,70,16,0,0,TAU); ctx.fill();
  }
}
function drawVignette(){
  const g=ctx.createRadialGradient(W/2,H*0.42, H*0.16, W/2,H*0.48, H*0.74);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(0.78,'rgba(0,0,0,.12)'); g.addColorStop(1,'rgba(0,0,0,.42)');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
}
function drawMinimap(){
  if(!mm||!mmx) return;
  const mw=mm.width, mh=mm.height;
  mmx.fillStyle='#0a0806'; mmx.fillRect(0,0,mw,mh);
  if(S.dungeon){
    const sc=mw/S.dungeon.w;
    for(let y=0;y<S.dungeon.h;y+=1) for(let x=0;x<S.dungeon.w;x+=1){
      const t=S.dungeon.tiles[y*S.dungeon.w+x];
      mmx.fillStyle=t===T.WALL?'#161210':'#3a3024';
      mmx.fillRect(x*sc,y*sc,Math.max(1,sc),Math.max(1,sc));
    }
    mmx.fillStyle='#c8a860'; mmx.fillRect((S.px/TILE)*sc-1,(S.py/TILE)*sc-1,3,3);
    if(S.boss){ mmx.fillStyle='#a33'; mmx.fillRect((S.boss.x/TILE)*sc-1,(S.boss.y/TILE)*sc-1,3,3); }
    return;
  }
  if(!S.explored) return;
  const sc=mw/MW;
  for(let y=0;y<MH;y+=2) for(let x=0;x<MW;x+=2){
    if(!S.explored[y*MW+x]) continue;
    const t=S.overTiles[y*MW+x];
    mmx.fillStyle=t===T.WATER?'#142028':t===T.TREE?'#142016':t===T.PATH||t===T.COBBLE?'#4a3c28':'#243022';
    mmx.fillRect(x*sc,y*sc,2,2);
  }
  mmx.fillStyle='#c8a860'; mmx.fillRect((S.px/TILE)*sc-1,(S.py/TILE)*sc-1,3,3);
}

/* UI */
function toast(title, sub){
  const el=document.getElementById('toast');
  el.innerHTML=title+(sub?'<small>'+sub+'</small>':'');
  el.classList.add('on'); S.toastT=2.5;
}
function syncHud(){
  document.getElementById('hpOrb').querySelector('i').style.height=(100*S.hp/S.mhp)+'%';
  document.getElementById('mpOrb').querySelector('i').style.height=(100*S.mp/S.mmp)+'%';
  document.getElementById('hpTxt').textContent=Math.max(0,Math.round(S.hp));
  document.getElementById('mpTxt').textContent=Math.round(S.mp);
  const need=xpNeed(S.lv);
  document.getElementById('xpFill').style.width=Math.max(0, Math.min(100, 100*S.xp/need))+'%';
  const bar=['drain','spear','curse', S.lv>=10?'nova':'boom'];
  for(const sp of SPELLS){
    const btn=document.getElementById('sp_'+sp.id); if(!btn) continue;
    const show=bar.includes(sp.id) && S.lv>=sp.lv;
    btn.classList.toggle('hide', !show);
    btn.classList.toggle('lock', S.lv<sp.lv);
    const cd=S.cds[sp.id]||0;
    btn.querySelector('.cd').style.transform='scaleY('+(cd>0?clamp(cd/sp.cd,0,1):0)+')';
  }
}
function syncChrome(){
  const play=S.scene==='play'||S.scene==='dlg';
  document.getElementById('hud').style.display=play?'block':'none';
  document.getElementById('dock').classList.toggle('on', S.scene==='play');
  document.getElementById('stickZone').style.display=S.scene==='play'?'block':'none';
  document.getElementById('stick').style.display=S.scene==='play'?'block':'none';
  document.getElementById('menuBtn').style.display=(S.scene==='play')?'block':'none';
  if(S.scene!=='play'){
    document.getElementById('raiseBtn').classList.remove('show');
    document.getElementById('actBtn').classList.remove('show');
  }
  const hub=S.scene==='title'||S.scene==='pause'||S.scene==='dead'||S.scene==='win';
  document.body.classList.toggle('hubOn', hub);
}
function showOverlay(id,on){ document.getElementById(id).classList.toggle('show', on); }
function buildSpells(){
  const box=document.getElementById('spells'); box.innerHTML='';
  for(const sp of SPELLS){
    if(sp.id==='dart') continue;
    const b=document.createElement('button'); b.className='spl'; b.id='sp_'+sp.id;
    b.setAttribute('aria-label', sp.name);
    b.innerHTML='<canvas width="32" height="32"></canvas><b>'+sp.name+'</b><i class="cd"></i>';
    const ic=b.querySelector('canvas'); ic.width=48; ic.height=48; if(ICON[sp.id]) ic.getContext('2d').drawImage(ICON[sp.id],0,0);
    b.addEventListener('pointerdown', e=>{ e.preventDefault(); e.stopPropagation(); audio(); cast(sp.id); });
    box.appendChild(b);
  }
}
function renderPause(tab){
  const body=document.getElementById('pauseBody');
  document.querySelectorAll('#pauseTabs button').forEach(b=>b.classList.toggle('on', b.dataset.tab===tab));
  if(tab==='menu'){
    body.innerHTML='<h2>Vigil</h2><p>Level '+S.lv+' · Gold '+S.gold+' · Raised '+S.souls+'</p>'+
      '<button class="btn" id="pRes">Resume</button><button class="btn alt" id="pSave">Save</button>'+
      '<button class="btn alt" id="pMute">Sound: '+(muted?'Off':'On')+'</button>'+
      '<button class="btn warn" id="pQuit">Return to title</button>';
    body.querySelector('#pRes').onclick=closePause;
    body.querySelector('#pSave').onclick=()=>{ saveGame(); toast('Saved','The sanctuary keeps your place'); };
    body.querySelector('#pMute').onclick=()=>{ toggleMute(); renderPause('menu'); };
    body.querySelector('#pQuit').onclick=()=>{ saveGame(); location.reload(); };
  } else if(tab==='rites'){
    let html='<h2>Rites</h2><p>Unspent rites: '+S.tp+'</p>';
    for(const school of ['bone','soul','curse']){
      html+='<p style="color:#b08948;letter-spacing:.14em;text-transform:uppercase;font-size:12px;margin-top:10px">'+school+'</p><div class="list">';
      for(const t of TALENTS[school]){
        const r=talent(t.id);
        html+='<div class="item tal"><div><b>'+t.name+' · '+r+'/'+t.max+'</b><span>'+t.desc+'</span></div><button class="buy" data-t="'+t.id+'"'+(S.tp<1||r>=t.max?' disabled':'')+'>Bind</button></div>';
      }
      html+='</div>';
    }
    body.innerHTML=html;
    body.querySelectorAll('.buy').forEach(btn=>btn.onclick=()=>{
      const id=btn.dataset.t; const def=[...TALENTS.bone,...TALENTS.soul,...TALENTS.curse].find(x=>x.id===id);
      if(S.tp<1||talent(id)>=def.max) return;
      S.talents[id]=talent(id)+1; S.tp--; recalc(); sfx('ui'); saveGame(); renderPause('rites');
    });
  } else if(tab==='oaths'){
    let html='<h2>Oaths</h2><div class="list">';
    for(const q of QUESTS) html+='<div class="item'+(q.id===S.quest?'':'')+'"><b>'+q.title+'</b><span>'+q.text+'</span></div>';
    html+='</div>'; body.innerHTML=html;
  } else if(tab==='map'){
    body.innerHTML='<h2>Map</h2><canvas id="mapCv" width="320" height="220"></canvas>';
    mm=body.querySelector('#mapCv'); mmx=mm.getContext('2d'); drawMinimap();
  } else {
    let html='<h2>Hero</h2><div class="doll">';
    html+='<button class="slot" data-slot="helm"><small>Helm</small><b style="color:'+(S.gear.helm?RARITY[S.gear.helm.rar].col:'#8d8070')+'">'+(S.gear.helm?S.gear.helm.name:'Empty')+'</b></button>';
    html+='<div class="portrait"><canvas id="heroPort" width="84" height="112"></canvas></div>';
    html+='<button class="slot" data-slot="amulet"><small>Amulet</small><b style="color:'+(S.gear.amulet?RARITY[S.gear.amulet.rar].col:'#8d8070')+'">'+(S.gear.amulet?S.gear.amulet.name:'Empty')+'</b></button>';
    html+='<button class="slot" data-slot="weapon"><small>Weapon</small><b style="color:'+(S.gear.weapon?RARITY[S.gear.weapon.rar].col:'#8d8070')+'">'+(S.gear.weapon?S.gear.weapon.name:'Empty')+'</b></button>';
    html+='<button class="slot" data-slot="armor"><small>Armor</small><b style="color:'+(S.gear.armor?RARITY[S.gear.armor.rar].col:'#8d8070')+'">'+(S.gear.armor?S.gear.armor.name:'Empty')+'</b></button>';
    html+='<button class="slot" data-slot="ring"><small>Ring</small><b style="color:'+(S.gear.ring?RARITY[S.gear.ring.rar].col:'#8d8070')+'">'+(S.gear.ring?S.gear.ring.name:'Empty')+'</b></button>';
    html+='<button class="slot" data-slot="boots"><small>Boots</small><b style="color:'+(S.gear.boots?RARITY[S.gear.boots.rar].col:'#8d8070')+'">'+(S.gear.boots?S.gear.boots.name:'Empty')+'</b></button>';
    html+='<div></div><div></div></div>';
    html+='<div class="stats"><span>Damage '+Math.round(power())+'</span><span>Armor '+gearStat('armor')+'</span><span>Life '+Math.round(S.mhp)+'</span><span>Soul '+Math.round(S.mmp)+'</span><span>Gold '+S.gold+'</span><span>Legion '+armyCap()+'</span></div>';
    html+='<div class="grid">';
    for(let i=0;i<20;i++){
      const g=S.bag[i];
      html+='<button class="cell'+(g?' r'+g.rar:'')+'" data-bag="'+i+'" style="color:'+(g?RARITY[g.rar].col:'#3a3028')+'">'+(g?'<span>'+g.name+'</span>':'')+'</button>';
    }
    html+='</div><p>Stash</p><div class="grid">';
    for(let i=0;i<10;i++){
      const g=S.stash[i];
      html+='<button class="cell'+(g?' r'+g.rar:'')+'" data-stash="'+i+'" style="color:'+(g?RARITY[g.rar].col:'#3a3028')+'">'+(g?g.name:'')+'</button>';
    }
    html+='</div>';
    body.innerHTML=html;
    const port=body.querySelector('#heroPort');
    if(port && SPR.necro){ const pg=port.getContext('2d'); pg.clearRect(0,0,84,112); pg.drawImage(SPR.necro[0][0], 0, 2, 84, 108); }
    body.querySelectorAll('[data-bag]').forEach(btn=>{
      const g=S.bag[+btn.dataset.bag];
      if(g && ITEM[g.slot]){ const ic=document.createElement('canvas'); ic.width=28; ic.height=28; ic.getContext('2d').drawImage(ITEM[g.slot],0,0,28,28); btn.prepend(ic); }
    });
    body.querySelectorAll('[data-bag]').forEach(btn=>btn.onclick=()=>{ const g=S.bag[+btn.dataset.bag]; if(g) showTip(g, 'bag', +btn.dataset.bag); });
    body.querySelectorAll('[data-slot]').forEach(btn=>btn.onclick=()=>{ const g=S.gear[btn.dataset.slot]; if(g) showTip(g, 'slot', btn.dataset.slot); });
    body.querySelectorAll('[data-stash]').forEach(btn=>btn.onclick=()=>{
      const i=+btn.dataset.stash; const g=S.stash[i];
      if(g){ if(S.bag.length<20){ S.bag.push(g); S.stash.splice(i,1); renderPause('char'); } }
    });
  }
}
function showTip(g, where, idx){
  S.tip={ g, where, idx };
  const tip=document.getElementById('tip');
  document.getElementById('tipName').textContent=g.name;
  document.getElementById('tipName').style.color=RARITY[g.rar].col;
  document.getElementById('tipBody').innerHTML=RARITY[g.rar].name+' '+g.slot+'<br>'+itemLine(g);
  document.getElementById('tipEq').textContent=where==='slot'?'Unequip':'Equip';
  tip.classList.add('on');
}
function hideTip(){ S.tip=null; document.getElementById('tip').classList.remove('on'); }
function equipTip(){
  if(!S.tip) return;
  const {g, where, idx}=S.tip;
  if(where==='bag'){
    const old=S.gear[g.slot];
    S.gear[g.slot]=g; S.bag.splice(idx,1); if(old) S.bag.push(old);
  } else if(where==='slot'){
    if(S.bag.length<20){ S.bag.push(g); S.gear[idx]=null; }
  }
  recalc(); saveGame(); hideTip(); renderPause('char');
}
function dropTip(){
  if(!S.tip||S.tip.where!=='bag'){ hideTip(); return; }
  S.bag.splice(S.tip.idx,1); hideTip(); renderPause('char'); saveGame();
}
function openShop(){
  S.scene='pause'; S.paused=true; showOverlay('pause', true); syncChrome();
  const body=document.getElementById('pauseBody');
  document.querySelectorAll('#pauseTabs button').forEach(b=>b.classList.remove('on'));
  let html='<h2>Peddler</h2><p>Gold '+S.gold+'</p><div class="list">';
  if(!S.shopStock) S.shopStock=[rollItem(Math.max(2,S.lv),0.3), rollItem(Math.max(2,S.lv),0.55), rollItem(Math.max(3,S.lv+1),0.8)];
  S.shopStock.forEach((g,i)=>{
    const price=18+g.rar*22+S.lv*3;
    html+='<button class="item" data-buy="'+i+'"><b style="color:'+RARITY[g.rar].col+'">'+g.name+'</b><span>'+itemLine(g)+' · '+price+' gold</span></button>';
  });
  html+='</div><button class="btn" id="pRes">Leave</button>';
  body.innerHTML=html;
  body.querySelector('#pRes').onclick=closePause;
  body.querySelectorAll('[data-buy]').forEach(btn=>btn.onclick=()=>{
    const i=+btn.dataset.buy, g=S.shopStock[i]; if(!g) return;
    const price=18+g.rar*22+S.lv*3;
    if(S.gold<price){ toast('Not enough gold',''); return; }
    if(S.bag.length>=20){ toast('Pack full',''); return; }
    S.gold-=price; S.bag.push(g); S.shopStock[i]=null; sfx('loot'); openShop();
  });
}
function openTravel(){
  S.scene='pause'; S.paused=true; showOverlay('pause', true); syncChrome();
  const body=document.getElementById('pauseBody');
  let html='<h2>Waystones</h2><div class="list">';
  for(const p of POIS.filter(x=>x.kind==='way')){
    const on=!!S.ways[p.id];
    html+='<button class="item" data-way="'+p.id+'" '+(on?'':'disabled')+'><b>'+p.name+'</b><span>'+(on?'Travel':'Undiscovered')+'</span></button>';
  }
  html+='</div><button class="btn" id="pRes">Stay</button>';
  body.innerHTML=html;
  body.querySelector('#pRes').onclick=closePause;
  body.querySelectorAll('[data-way]').forEach(btn=>btn.onclick=()=>{
    const p=POIS.find(x=>x.id===btn.dataset.way); if(!p||!S.ways[p.id]) return;
    if(S.dungeon) leaveDungeon();
    S.px=(p.x+0.5)*TILE; S.py=(p.y+1.2)*TILE; closePause(); toast(p.name,'The road folds');
  });
}
function openPause(tab){ if(S.scene!=='play' && S.scene!=='pause') return; S.paused=true; S.scene='pause'; showOverlay('pause', true); renderPause(tab||'char'); syncChrome(); saveGame(); }
function closePause(){ S.paused=false; S.scene='play'; showOverlay('pause', false); hideTip(); syncChrome(); }
function showWin(){ S.scene='win'; document.getElementById('win').classList.add('show'); syncChrome(); }

/* save */
function saveGame(){
  if(!S.tiles || S.scene==='title' || S.scene==='intro') return;
  const payload={
    v:VER, seed:S.seed, px:S.dungeon?(S._ox||S.px):S.px, py:S.dungeon?(S._oy||S.py):S.py,
    hp:S.hp, mp:S.mp, xp:S.xp, lv:S.lv, gold:S.gold, souls:S.souls, talents:S.talents, tp:S.tp,
    gear:S.gear, bag:S.bag, stash:S.stash, quest:S.quest, flags:S.flags, ways:S.ways,
    explored:S.explored?Array.from(S.explored):[], shrine:S.shrine, playT:S.playT, won:S.won,
    minions:S.minions.map(m=>({kind:m.kind,hp:m.hp})),
    inDungeon:S.dungeon?S.dungeon.id:null, floor:S.floor
  };
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify(payload)); }catch(e){}
}
function loadSave(){
  try{ const o=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); if(o&&(o.v===VER||o.v===1)) return o; }catch(e){}
  return null;
}
function applySave(o){
  S.seed=o.seed||1; genOverworld(S.seed);
  S.explored=new Uint8Array(MW*MH);
  if(o.explored && o.v===VER) for(let i=0;i<o.explored.length && i<S.explored.length;i++) S.explored[i]=o.explored[i];
  S.lv=o.lv||1; S.xp=o.xp||0; S.gold=o.gold||0; S.souls=o.souls||0;
  S.talents=o.talents||{}; S.tp=o.tp||0; S.bag=o.bag||[]; S.stash=o.stash||[];
  S.gear=o.gear||{}; S.quest=o.quest||'q0'; S.flags=o.flags||{}; S.ways=o.ways||{ wp1:1 };
  S.shrine=o.shrine&&o.shrine.x<MW?o.shrine:{x:74,y:116};
  S.playT=o.playT||0; S.won=!!o.won;
  recalc(); S.hp=Math.min(o.hp||S.mhp,S.mhp); S.mp=Math.min(o.mp||S.mmp,S.mmp);
  S.px=o.v===VER?o.px:74.5*TILE; S.py=o.v===VER?o.py:116.5*TILE;
  S.minions=(o.minions||[]).map(m=>makeMinion(m.kind||'skeleton', S.px, S.py));
  spawnNpcs();
  if(o.inDungeon && o.v===VER) enterDungeon(o.inDungeon, o.floor||1);
}
function startNew(){
  S.seed=(Math.random()*1e9)|0; genOverworld(S.seed);
  S.explored=new Uint8Array(MW*MH); S.dungeon=null; S.tiles=S.overTiles; S.biome=S.overBiome;
  S.lv=1; S.xp=0; S.gold=12; S.souls=0; S.tp=0; S.talents={}; S.gear={}; S.bag=[]; S.stash=[];
  S.quest='q0'; S.flags={}; S.ways={wp1:1}; S.won=false; S.playT=0; S.floor=1; S.shopStock=null;
  recalc(); S.hp=S.mhp; S.mp=S.mmp;
  S.minions=[]; S.enemies=[]; S.corpses=[]; S.shots=[]; S.parts=[]; S.drops=[];
  S.shrine={x:74,y:116}; S.px=74.5*TILE; S.py=129.2*TILE;
  S.coach='';
  spawnNpcs();
  enterDungeon('barrow',1);
  S.corpses.push({x:S.px+26,y:S.py-8,kind:'skeleton',t:999});
  S.corpses.push({x:S.px-22,y:S.py+14,kind:'skeleton',t:999});
  S.enemies.push(makeEnemy('robber', S.px+64, S.py-36, 1));
  S.enemies.push(makeEnemy('robber', S.px-50, S.py-44, 1));
  S.scene='play'; showOverlay('title', false); showOverlay('intro', false); syncChrome(); showMoveHint(); saveGame();
}
function showMoveHint(){
  let seen=false; try{ seen=localStorage.getItem(HINT_KEY)==='1'; }catch(e){}
  if(seen) return;
  const h=document.getElementById('hint'); if(!h) return;
  h.classList.add('on'); S.hintT=3;
  try{ localStorage.setItem(HINT_KEY,'1'); }catch(e){}
}
function continueGame(){ const o=loadSave(); if(!o) return startNew(); applySave(o); S.scene='play'; showOverlay('title', false); syncChrome(); showMoveHint(); }

const INTRO=[
  ['The rope broke','They hanged you at dusk for listening to the dead. The rope snapped. The graves did not.'],
  ['Ashen Barrow','You wake among the unburied. A voice like dry leaves says: Raise them. The living forgot us.'],
  ['Vespermoor','The Church of the Living Flame burned the grave-tenders. Their crypts still keep a crown. Take it.']
];
function showIntro(){ S.introI=0; S.scene='intro'; showOverlay('title', false); showOverlay('intro', true); paintIntro(); syncChrome(); }
function paintIntro(){ document.getElementById('introH').textContent=INTRO[S.introI][0]; document.getElementById('introP').textContent=INTRO[S.introI][1]; document.getElementById('introGo').textContent=S.introI===INTRO.length-1?'Rise':'Continue'; }
function toggleMute(){ muted=!muted; try{ localStorage.setItem(MUTE_KEY, muted?'1':'0'); }catch(e){} if(master) master.gain.value=muted?0:0.2; document.getElementById('bMute').textContent='Sound: '+(muted?'Off':'On'); }

/* input */
function restick(){
  const stickEl=document.getElementById('stick');
  stickEl.style.left=''; stickEl.style.top=''; stickEl.style.bottom='';
  stickEl.querySelector('i').style.transform='translate(0,0)';
}
function bind(){
  const zone=document.getElementById('stickZone');
  const stickEl=document.getElementById('stick');
  const knob=stickEl.querySelector('i');
  const setStick=(cx,cy)=>{
    const dx=cx-stick.ox, dy=cy-stick.oy, m=Math.hypot(dx,dy), max=32, k=m>max?max/m:1;
    stick.dx=(dx*k)/max; stick.dy=(dy*k)/max;
    knob.style.transform='translate('+(dx*k)+'px,'+(dy*k)+'px)';
  };
  zone.addEventListener('pointerdown', e=>{
    if(S.scene!=='play') return;
    if(e.target.closest('button')) return;
    audio(); stick.on=true; stick.id=e.pointerId; stick.ox=e.clientX; stick.oy=e.clientY; S.goto=null;
    stickEl.style.left=(e.clientX-37)+'px'; stickEl.style.top=(e.clientY-37)+'px'; stickEl.style.bottom='auto';
    knob.style.transform='translate(0,0)'; zone.setPointerCapture(e.pointerId);
  });
  zone.addEventListener('pointermove', e=>{ if(stick.on&&e.pointerId===stick.id) setStick(e.clientX,e.clientY); });
  const end=e=>{ if(e.pointerId!==stick.id) return; stick.on=false; stick.dx=stick.dy=0; restick(); };
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  const worldTap=e=>{
    if(S.scene!=='play' || e.clientX < innerWidth*0.5) return;
    if(e.target.closest('button')) return;
    tap.id=e.pointerId; tap.x=e.clientX; tap.y=e.clientY; tap.moved=false;
  };
  const worldMove=e=>{
    if(tap.id!==e.pointerId) return;
    if(Math.hypot(e.clientX-tap.x, e.clientY-tap.y)>12) tap.moved=true;
  };
  const worldEnd=e=>{
    if(tap.id!==e.pointerId) return;
    tap.id=null;
    if(tap.moved || S.scene!=='play') return;
    if(!window.Grave3D || !window.Grave3D.screenToGround) return;
    const g=window.Grave3D.screenToGround(e.clientX, e.clientY);
    if(g) S.goto=g;
  };
  canvas.addEventListener('pointerdown', worldTap);
  canvas.addEventListener('pointermove', worldMove);
  canvas.addEventListener('pointerup', worldEnd);
  overlay.addEventListener('pointerdown', worldTap);
  document.getElementById('raiseBtn').addEventListener('pointerdown', e=>{ e.preventDefault(); audio(); raiseAction(); });
  document.getElementById('actBtn').addEventListener('pointerdown', e=>{ e.preventDefault(); e.stopPropagation(); audio(); doAct(); });
  document.getElementById('menuBtn').onclick=()=>{ audio(); openPause('char'); };
  document.getElementById('cmdBtn').onclick=()=>{
    const order=['follow','attack','hold'];
    setCmd(order[(order.indexOf(S.cmd)+1)%order.length]);
  };
  document.getElementById('bNew').onclick=()=>{ audio(); showIntro(); };
  document.getElementById('bCont').onclick=()=>{ audio(); continueGame(); };
  document.getElementById('bMute').onclick=()=>{ audio(); toggleMute(); };
  document.getElementById('introGo').onclick=()=>{ audio(); if(S.introI<INTRO.length-1){ S.introI++; paintIntro(); } else startNew(); };
  document.getElementById('dlgGo').onclick=dlgNext;
  document.getElementById('bRise').onclick=respawn;
  document.getElementById('bWin').onclick=()=>{ document.getElementById('win').classList.remove('show'); S.scene='play'; syncChrome(); };
  document.querySelectorAll('#pauseTabs button').forEach(b=>b.onclick=()=>renderPause(b.dataset.tab));
  document.getElementById('tipEq').onclick=equipTip;
  document.getElementById('tipDrop').onclick=dropTip;
  document.getElementById('tipClose').onclick=hideTip;
  addEventListener('keydown', e=>{
    keys[e.key]=true;
    if(e.key==='Escape'){ if(S.scene==='pause') closePause(); else openPause('menu'); }
    if(e.key===' '){ e.preventDefault(); raiseAction(); }
    if(e.key==='e'||e.key==='E') doAct();
  });
  addEventListener('keyup', e=>{ keys[e.key]=false; });
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) saveGame(); });
  addEventListener('pagehide', saveGame);
  document.addEventListener('gesturestart', e=>e.preventDefault());
  document.addEventListener('touchmove', e=>{ if(S.scene==='play') e.preventDefault(); }, {passive:false});
}
function setCmd(c){
  S.cmd=c; if(c==='hold') S.minions.forEach(m=>{ m.hx=m.x; m.hy=m.y; });
  const btn=document.getElementById('cmdBtn');
  if(btn) btn.textContent = c==='attack'?'Hunt':c==='hold'?'Hold':'Follow';
  sfx('ui');
}

function boot(){
  const baked=GraveArt.bake(hash2);
  TEX=baked.TEX; SPR=baked.SPR; PROP=baked.PROP; ICON=baked.ICON; ITEM=baked.ITEM; WALL=baked.WALL; GRAIN=baked.GRAIN;
  buildSpells(); bind();
  document.getElementById('bMute').textContent='Sound: '+(muted?'Off':'On');
  const sav=loadSave();
  if(sav){ document.getElementById('bCont').hidden=false; document.getElementById('bContS').textContent='Level '+(sav.lv||1); }
  document.body.classList.add('hubOn');
  let last=performance.now();
  function frame(t){
    const dt=Math.min(0.05,(t-last)/1000); last=t;
    S.fps = S.fps*0.9 + (1/Math.max(dt,0.001))*0.1;
    if(S.fps<42) S.quality=0; else if(S.fps>52) S.quality=1;
    if(S.scene!=='play') S.time+=dt;
    update(dt); draw(); requestAnimationFrame(frame);
  }
  const start=()=>requestAnimationFrame(frame);
  if(window.Grave3D) start();
  else window.addEventListener('grave3d-ready', start, { once:true });
}
boot();
})();
