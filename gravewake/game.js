/* GRAVEWAKE · Rise of the Unburied · Lantern Hall */
(() => {
'use strict';

const SAVE_KEY = 'lh_gravewake_save';
const MUTE_KEY = 'lh_gravewake_mute';
const VER = 1;
const TILE = 32;
const ZOOM = 1.55;
const MW = 112, MH = 112;
const TAU = Math.PI * 2;

const T = { GRASS:0, DIRT:1, PATH:2, WATER:3, TREE:4, WALL:5, GRAVE:6, FLOOR:7, SWAMP:8, BONE:9, RUIN:10, BRIDGE:11, SHRINE:12, DOOR:13, ASH:14, GATE:15 };
const WALK = new Set([0,1,2,6,7,8,9,10,11,12,13,14,15]);

const SPELLS = [
  { id:'dart',  name:'Dart',   lv:1,  mp:0,  cd:0.42, icon:'✦' },
  { id:'drain', name:'Drain',  lv:1,  mp:8,  cd:1.4,  icon:'☽' },
  { id:'spear', name:'Spear',  lv:2,  mp:10, cd:1.8,  icon:'⚔' },
  { id:'curse', name:'Curse',  lv:4,  mp:12, cd:4.2,  icon:'☠' },
  { id:'boom',  name:'Burst',  lv:6,  mp:14, cd:2.6,  icon:'✸' },
  { id:'nova',  name:'Nova',   lv:10, mp:22, cd:7.5,  icon:'✺' }
];

const TALENTS = {
  bone: [
    { id:'b_hp',  name:'Hardened Bones', max:3, desc:'Minions gain 18% health per rank.' },
    { id:'b_cap', name:'Legion',         max:4, desc:'Army cap +1 per rank.' },
    { id:'b_arc', name:'Bone Archers',   max:1, desc:'Raised archers join the host.' },
    { id:'b_gol', name:'Golem Rite',     max:1, desc:'Raise a Bone Golem from elite dead.' },
    { id:'b_rev', name:'Unyielding',     max:1, desc:'A fallen minion rises once more.' }
  ],
  soul: [
    { id:'s_mp',  name:'Deep Well',      max:3, desc:'+12 max soul per rank.' },
    { id:'s_dr',  name:'Thirst',         max:3, desc:'Drain Life heals more per rank.' },
    { id:'s_sh',  name:'Graveward',      max:1, desc:'A soul shield drinks the first blow.' },
    { id:'s_arm', name:'Army of Night',  max:1, desc:'Raise every nearby corpse at once.' },
    { id:'s_nv',  name:'Death Nova',     max:1, desc:'Unlock Death Nova.' }
  ],
  curse: [
    { id:'c_fr',  name:'Frailty',        max:3, desc:'Cursed foes take more damage.' },
    { id:'c_pl',  name:'Plague',         max:2, desc:'Curses also rot flesh over time.' },
    { id:'c_ex',  name:'Ossuary Burst',  max:1, desc:'Unlock Corpse Explosion.' },
    { id:'c_fe',  name:'Dread',          max:2, desc:'Cursed foes flee and strike weakly.' },
    { id:'c_ct',  name:'Cataclysm',      max:1, desc:'Explosions chain to nearby dead.' }
  ]
};

const POIS = [
  { id:'barrow',   x:56, y:98, name:'Ashen Barrow',     kind:'dungeon', biome:'ashen' },
  { id:'hearth',   x:46, y:88, name:'Hearthfall',       kind:'town',    biome:'ashen' },
  { id:'graves',   x:68, y:92, name:'Old Graves',       kind:'yard',    biome:'ashen' },
  { id:'shrine1',  x:56, y:90, name:'Lantern Shrine',   kind:'shrine',  biome:'ashen' },
  { id:'warden',   x:78, y:80, name:'Warden Crypt',     kind:'dungeon', biome:'ashen' },
  { id:'whisper',  x:28, y:68, name:'Whisper Shrine',   kind:'shrine',  biome:'wood' },
  { id:'bell',     x:18, y:50, name:'Silent Bell',      kind:'dungeon', biome:'wood' },
  { id:'mire',     x:58, y:48, name:'Lament Hamlet',    kind:'town',    biome:'mire' },
  { id:'chapel',   x:82, y:40, name:'Chapel of Tears',  kind:'dungeon', biome:'mire' },
  { id:'shrine2',  x:70, y:46, name:'Mire Shrine',      kind:'shrine',  biome:'mire' },
  { id:'ossuary',  x:36, y:22, name:'Ossuary Gate',     kind:'dungeon', biome:'waste' },
  { id:'shrine3',  x:48, y:26, name:'Bone Shrine',      kind:'shrine',  biome:'waste' },
  { id:'cath',     x:90, y:16, name:'Cathedral of Night', kind:'dungeon', biome:'cath' },
  { id:'throne',   x:56, y:56, name:'Hollow Throne',    kind:'dungeon', biome:'throne' }
];

const QUESTS = [
  { id:'q0', title:'The Rope Broke', text:'Raise the fallen in the barrow and walk into the night.' },
  { id:'q1', title:'Hearthfall', text:'Find Sister Marrow in the ruined village and drive out the ghouls.' },
  { id:'q2', title:'The Gravewarden', text:'Enter the Warden Crypt and unmake its keeper.' },
  { id:'q3', title:'Whisperwood', text:'Reach the Whisper Shrine beyond the sealed wood-gate.' },
  { id:'q4', title:'The Silent Bell', text:'Climb to the Silent Bell and still the Bellringer.' },
  { id:'q5', title:'Lament', text:'Cross the mire and end the Mother of Laments.' },
  { id:'q6', title:'Ossuary King', text:'Break the Ossuary Gate and dethrone the Bone King.' },
  { id:'q7', title:'Cathedral of Night', text:'Silence the High Cantor in the Cathedral of Night.' },
  { id:'q8', title:'The Hollow Crown', text:'Enter the Hollow Throne and take the crown of the unburied.' },
  { id:'q9', title:'The Unquiet Peace', text:'Vespermoor is yours. Walk, raise, and remember.' }
];

const BOSSES = {
  warden:  { name:'The Gravewarden', hp:420,  dmg:16, spd:52, r:22, col:'#c8b48a', phases:2, xp:180, gold:40 },
  bell:    { name:'The Bellringer',  hp:680,  dmg:20, spd:58, r:24, col:'#9ad0ff', phases:3, xp:280, gold:70 },
  mother:  { name:'Mother of Laments', hp:920, dmg:24, spd:50, r:26, col:'#7dffc8', phases:3, xp:380, gold:100 },
  king:    { name:'The Ossuary King', hp:1240, dmg:28, spd:46, r:28, col:'#f0e2b0', phases:3, xp:500, gold:140 },
  cantor:  { name:'High Cantor',     hp:1500, dmg:32, spd:54, r:26, col:'#ffd27a', phases:3, xp:640, gold:180 },
  crown:   { name:'The Hollow Crown', hp:2100, dmg:36, spd:60, r:30, col:'#d8b0ff', phases:4, xp:900, gold:260 }
};

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d', { alpha:false });
const mm = document.getElementById('mm');
const mmx = mm.getContext('2d');

let W = 390, H = 844, DPR = 1;
let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}

const S = {
  scene: 'title',
  paused: false,
  seed: 1,
  tiles: null,
  biome: null,
  pois: [],
  flags: {},
  explored: null,
  px: 0, py: 0, pvx: 0, pvy: 0, face: 1,
  hp: 80, mhp: 80, mp: 40, mmp: 40, xp: 0, lv: 1, gold: 0, souls: 0,
  talents: {}, tp: 0,
  gear: { staff:null, robe:null, amulet:null, ring:null },
  bag: [],
  quest: 'q0',
  qstep: 0,
  shrine: { x:56, y:90 },
  minions: [],
  enemies: [],
  corpses: [],
  shots: [],
  parts: [],
  floats: [],
  loot: [],
  npcs: [],
  cmd: 'follow',
  cds: {},
  iframe: 0,
  shield: 0,
  shake: 0,
  flash: 0,
  camx: 0, camy: 0,
  time: 0,
  playT: 0,
  dungeon: null,
  overTiles: null,
  overBiome: null,
  boss: null,
  nearCorpse: null,
  nearPoi: null,
  coach: '',
  toastT: 0,
  saveT: 0,
  spawnT: 0,
  armyPulse: 0,
  introI: 0,
  dlg: null,
  won: false
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hash2(x, y, s) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + s;
  n = Math.imul(n ^ n >>> 13, 1274126177);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function dist(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return Math.hypot(dx, dy); }
function nid() { return (S._id = (S._id || 1) + 1); }

function talent(id) { return S.talents[id] || 0; }
function armyCap() { return 3 + Math.floor((S.lv - 1) / 2) + talent('b_cap'); }
function xpNeed(lv) { return Math.round(40 + lv * 28 + lv * lv * 6); }
function gearBonus(stat) {
  let n = 0;
  for (const k of ['staff','robe','amulet','ring']) {
    const g = S.gear[k];
    if (g && g[stat]) n += g[stat];
  }
  return n;
}
function power() { return 8 + S.lv * 1.6 + gearBonus('pow'); }
function minionMul() { return 1 + talent('b_hp') * 0.18 + gearBonus('min') * 0.04; }

function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
addEventListener('resize', resize);
resize();

/* ---------- audio ---------- */
let actx = null, master = null, drone = null, combatPulse = 0;
function audio() {
  if (actx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  actx = new AC();
  master = actx.createGain();
  master.gain.value = muted ? 0 : 0.22;
  master.connect(actx.destination);
  startDrone();
}
function startDrone() {
  if (!actx || drone) return;
  const g = actx.createGain(); g.gain.value = 0.18; g.connect(master);
  const o1 = actx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 55;
  const o2 = actx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 82.5;
  const o3 = actx.createOscillator(); o3.type = 'sine'; o3.frequency.value = 110.2;
  const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 280;
  o1.connect(f); o2.connect(f); o3.connect(f); f.connect(g);
  o1.start(); o2.start(); o3.start();
  drone = { g, o1, o2, o3 };
}
function beep(freq, dur, type, vol, slide) {
  if (!actx || muted) return;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), actx.currentTime + dur);
  g.gain.value = vol || 0.12;
  g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
  o.connect(g); g.connect(master);
  o.start(); o.stop(actx.currentTime + dur + 0.02);
}
function noiseBurst(dur, vol) {
  if (!actx || muted) return;
  const n = actx.createBuffer(1, actx.sampleRate * dur, actx.sampleRate);
  const d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = actx.createBufferSource(); src.buffer = n;
  const g = actx.createGain(); g.gain.value = vol || 0.1;
  const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600;
  src.connect(f); f.connect(g); g.connect(master); src.start();
}
function sfx(kind) {
  if (kind === 'hit') { beep(180, 0.08, 'square', 0.06, 90); noiseBurst(0.06, 0.05); }
  else if (kind === 'cast') beep(420, 0.16, 'sine', 0.08, 180);
  else if (kind === 'raise') { beep(140, 0.4, 'sine', 0.1, 320); beep(210, 0.5, 'triangle', 0.06, 420); }
  else if (kind === 'boom') { noiseBurst(0.28, 0.16); beep(70, 0.3, 'sawtooth', 0.08, 40); }
  else if (kind === 'lv') { beep(392, 0.18, 'sine', 0.1); setTimeout(() => beep(523, 0.22, 'sine', 0.1), 90); }
  else if (kind === 'ui') beep(520, 0.07, 'triangle', 0.05);
  else if (kind === 'boss') { beep(90, 0.5, 'sawtooth', 0.1, 50); }
  else if (kind === 'die') beep(80, 0.6, 'sine', 0.12, 40);
}

/* ---------- world ---------- */
function biomeAt(x, y) {
  if (S.dungeon) return S.dungeon.biome;
  const i = y * MW + x;
  return S.biome[i] || 'ashen';
}
function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= (S.dungeon ? S.dungeon.w : MW) || y >= (S.dungeon ? S.dungeon.h : MH)) return T.WALL;
  return S.tiles[y * (S.dungeon ? S.dungeon.w : MW) + x];
}
function setTile(x, y, t) {
  const w = S.dungeon ? S.dungeon.w : MW;
  if (x < 0 || y < 0 || x >= w || y >= (S.dungeon ? S.dungeon.h : MH)) return;
  S.tiles[y * w + x] = t;
}
function walkablePx(px, py, r) {
  const pts = [[px, py], [px - r, py], [px + r, py], [px, py - r], [px, py + r]];
  for (const [x, y] of pts) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    if (!WALK.has(tileAt(tx, ty))) return false;
    if (tileAt(tx, ty) === T.GATE && !gateOpen(tx, ty)) return false;
  }
  return true;
}
function gateOpen(tx, ty) {
  if (S.flags.gateWood && tx < 40 && ty < 76) return true;
  if (S.flags.gateMire && ty < 58 && ty > 30) return true;
  if (S.flags.gateWaste && ty < 34) return true;
  if (S.flags.gateCath && tx > 80 && ty < 28) return true;
  if (S.flags.gateThrone && dist(tx, ty, 56, 56) < 6) return true;
  return false;
}

function genOverworld(seed) {
  const tiles = new Uint8Array(MW * MH);
  const biome = new Array(MW * MH);
  const R = rng(seed);
  for (let y = 0; y < MH; y++) {
    for (let x = 0; x < MW; x++) {
      const n = hash2(x, y, seed) * 0.55 + hash2(x >> 1, y >> 1, seed + 9) * 0.45;
      let b = 'ashen';
      if (y < 30 && x < 52) b = 'waste';
      else if (y < 28 && x >= 78) b = 'cath';
      else if (y < 58 && y >= 32 && x > 40 && x < 96) b = 'mire';
      else if (x < 40 && y < 78 && y > 36) b = 'wood';
      else if (dist(x, y, 56, 56) < 8) b = 'throne';
      biome[y * MW + x] = b;
      let t = T.GRASS;
      if (b === 'mire') t = n > 0.62 ? T.SWAMP : T.GRASS;
      if (b === 'waste') t = n > 0.4 ? T.BONE : T.ASH;
      if (b === 'cath') t = n > 0.5 ? T.RUIN : T.ASH;
      if (b === 'wood') t = T.GRASS;
      if (b === 'throne') t = T.RUIN;
      if (n > 0.78 && b !== 'waste' && b !== 'throne') t = T.TREE;
      if (n < 0.08) t = T.WATER;
      if (x < 2 || y < 2 || x > MW - 3 || y > MH - 3) t = T.WALL;
      tiles[y * MW + x] = t;
    }
  }
  const carve = (x0, y0, x1, y1) => {
    let x = x0, y = y0;
    while (x !== x1 || y !== y1) {
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const xx = x + ox, yy = y + oy;
        if (xx > 1 && yy > 1 && xx < MW - 2 && yy < MH - 2) {
          const cur = tiles[yy * MW + xx];
          if (cur === T.TREE || cur === T.WATER || cur === T.WALL) tiles[yy * MW + xx] = T.PATH;
          else if (cur !== T.SHRINE && cur !== T.DOOR) tiles[yy * MW + xx] = T.PATH;
        }
      }
      if (x !== x1 && (y === y1 || R() < 0.55)) x += x < x1 ? 1 : -1;
      else if (y !== y1) y += y < y1 ? 1 : -1;
    }
  };
  const roads = [
    [56,98,56,90],[56,90,46,88],[56,90,68,92],[56,90,78,80],
    [46,88,28,68],[28,68,18,50],[28,68,58,48],[58,48,82,40],
    [58,48,70,46],[58,48,36,22],[36,22,48,26],[82,40,90,16],
    [56,90,56,56]
  ];
  for (const r of roads) carve(r[0], r[1], r[2], r[3]);

  const stamp = (cx, cy, rad, t) => {
    for (let y = cy - rad; y <= cy + rad; y++) for (let x = cx - rad; x <= cx + rad; x++) {
      if (x < 2 || y < 2 || x >= MW - 2 || y >= MH - 2) continue;
      if (dist(x, y, cx, cy) <= rad) tiles[y * MW + x] = t;
    }
  };
  stamp(46, 88, 4, T.RUIN);
  stamp(58, 48, 4, T.SWAMP);
  stamp(68, 92, 5, T.GRAVE);
  stamp(56, 98, 3, T.FLOOR);
  stamp(56, 56, 5, T.RUIN);

  for (const p of POIS) {
    if (p.kind === 'shrine') tiles[p.y * MW + p.x] = T.SHRINE;
    if (p.kind === 'dungeon') tiles[p.y * MW + p.x] = T.DOOR;
    if (p.kind === 'yard') {
      for (let i = 0; i < 10; i++) {
        const gx = p.x + ((R() * 7) | 0) - 3, gy = p.y + ((R() * 7) | 0) - 3;
        if (gx > 2 && gy > 2 && gx < MW - 2 && gy < MH - 2) tiles[gy * MW + gx] = T.GRAVE;
      }
    }
  }

  const gates = [
    { x:36, y:74, flag:'gateWood' },
    { x:50, y:56, flag:'gateMire' },
    { x:42, y:32, flag:'gateWaste' },
    { x:86, y:26, flag:'gateCath' },
    { x:56, y:60, flag:'gateThrone' }
  ];
  for (const g of gates) {
    for (let i = -2; i <= 2; i++) {
      tiles[g.y * MW + g.x + i] = T.GATE;
      tiles[(g.y + 1) * MW + g.x + i] = T.GATE;
    }
  }

  S.overTiles = tiles;
  S.overBiome = biome;
  S.tiles = tiles;
  S.biome = biome;
  S.pois = POIS.map(p => ({ ...p }));
}

function genDungeon(id) {
  const w = 48, h = 48;
  const tiles = new Uint8Array(w * h);
  tiles.fill(T.WALL);
  const R = rng(S.seed + id.length * 99 + id.charCodeAt(0) * 13);
  const rooms = [];
  const carveRoom = (rx, ry, rw, rh) => {
    rooms.push({ x: rx, y: ry, w: rw, h: rh, cx: rx + (rw >> 1), cy: ry + (rh >> 1) });
    for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) tiles[y * w + x] = T.FLOOR;
  };
  carveRoom(4, 34, 12, 10);
  const startRoom = rooms[0];
  for (let i = 0; i < 8; i++) {
    const rw = 8 + (R() * 5) | 0, rh = 8 + (R() * 5) | 0;
    const rx = 2 + (R() * (w - rw - 4)) | 0, ry = 2 + (R() * (h - rh - 8)) | 0;
    carveRoom(rx, ry, rw, rh);
  }
  rooms.sort((a, b) => a.cy - b.cy);
  for (let i = 1; i < rooms.length; i++) {
    let x = rooms[i - 1].cx, y = rooms[i - 1].cy;
    const x1 = rooms[i].cx, y1 = rooms[i].cy;
    const hall = (xx, yy) => {
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const tx = xx + ox, ty = yy + oy;
        if (tx > 0 && ty > 0 && tx < w - 1 && ty < h - 1) tiles[ty * w + tx] = T.FLOOR;
      }
    };
    while (x !== x1) { hall(x, y); x += x < x1 ? 1 : -1; }
    while (y !== y1) { hall(x, y); y += y < y1 ? 1 : -1; }
  }
  const start = startRoom;
  let bossR = rooms[0];
  for (const r of rooms) if (dist(r.cx, r.cy, start.cx, start.cy) > dist(bossR.cx, bossR.cy, start.cx, start.cy)) bossR = r;
  tiles[start.cy * w + start.cx] = T.DOOR;
  const biome = id === 'barrow' ? 'ashen' : id === 'bell' ? 'wood' : id === 'chapel' ? 'mire' : id === 'ossuary' ? 'waste' : id === 'cath' ? 'cath' : 'throne';
  return { id, w, h, tiles, biome, start, bossR, rooms, cleared: !!S.flags['clr_' + id] };
}

function enterDungeon(id) {
  if (!S.dungeon) { S._ox = S.px; S._oy = S.py; }
  S.overTiles = S.dungeon ? S.overTiles : S.tiles;
  S.overBiome = S.dungeon ? S.overBiome : S.biome;
  const d = genDungeon(id);
  S.dungeon = d;
  S.tiles = d.tiles;
  S.px = (d.start.cx + 0.5) * TILE;
  S.py = (d.start.cy + 1.4) * TILE;
  S.enemies = []; S.corpses = []; S.shots = []; S.loot = [];
  spawnDungeonMobs(d);
  if (!d.cleared && BOSSES[bossIdFor(id)]) spawnBoss(d, bossIdFor(id));
  toast(POIS.find(p => p.id === id)?.name || 'Crypt', 'The dark closes in');
  sfx('boss');
  saveGame();
}
function bossIdFor(id) {
  return { warden:'warden', bell:'bell', chapel:'mother', ossuary:'king', cath:'cantor', throne:'crown', barrow:null }[id];
}
function leaveDungeon() {
  const id = S.dungeon.id;
  const poi = POIS.find(p => p.id === id);
  S.dungeon = null;
  S.tiles = S.overTiles;
  S.biome = S.overBiome;
  S.px = (poi.x + 0.5) * TILE;
  S.py = (poi.y + 1.6) * TILE;
  S.enemies = []; S.corpses = []; S.shots = []; S.boss = null;
  S.loot = [];
  if (id === 'barrow' && (S.quest === 'q0') && (S.flags.raised || 0) >= 1) advanceQuest('q1');
  S.coach = id === 'barrow' ? 'Find Hearthfall to the west. Sister Marrow waits among the ruins.' : '';
  saveGame();
}

function spawnDungeonMobs(d) {
  const R = rng(S.seed + d.id.length * 17);
  const lv = regionLevel();
  for (const room of d.rooms) {
    if (room === d.start || room === d.bossR) continue;
    const n = 2 + (R() * 3) | 0;
    for (let i = 0; i < n; i++) {
      const x = (room.x + 1 + R() * (room.w - 2)) * TILE;
      const y = (room.y + 1 + R() * (room.h - 2)) * TILE;
      S.enemies.push(makeEnemy(pickMob(d.biome, R), x, y, lv));
    }
  }
}
function spawnBoss(d, bid) {
  const b = BOSSES[bid];
  const e = makeEnemy('boss', (d.bossR.cx + 0.5) * TILE, (d.bossR.cy + 0.5) * TILE, regionLevel() + 2);
  e.boss = bid; e.name = b.name; e.hp = e.mhp = b.hp + S.lv * 18;
  e.dmg = b.dmg; e.spd = b.spd; e.r = b.r; e.col = b.col; e.phases = b.phases; e.phase = 1;
  e.xp = b.xp; e.gold = b.gold;
  S.enemies.push(e);
  S.boss = e;
  document.getElementById('bossHud').classList.add('on');
  document.getElementById('bossNm').textContent = b.name;
  document.getElementById('bossPh').textContent = 'I';
}

function regionLevel() {
  if (S.dungeon) {
    return { barrow:1, warden:4, bell:7, chapel:10, ossuary:13, cath:16, throne:18 }[S.dungeon.id] || 3;
  }
  const tx = S.px / TILE, ty = S.py / TILE;
  const b = biomeAt(tx | 0, ty | 0);
  return { ashen:2, wood:6, mire:9, waste:13, cath:16, throne:18 }[b] || 2;
}
function pickMob(biome, R) {
  const r = R ? R() : Math.random();
  if (biome === 'ashen') return r < 0.45 ? 'robber' : r < 0.75 ? 'ghoul' : 'hound';
  if (biome === 'wood') return r < 0.35 ? 'wolf' : r < 0.65 ? 'cultist' : r < 0.85 ? 'wraithling' : 'ghoul';
  if (biome === 'mire') return r < 0.4 ? 'drowned' : r < 0.7 ? 'hag' : 'leech';
  if (biome === 'waste') return r < 0.45 ? 'boneknight' : r < 0.75 ? 'sandwraith' : 'cultist';
  if (biome === 'cath') return r < 0.5 ? 'inquisitor' : r < 0.8 ? 'paladin' : 'wraithling';
  return r < 0.5 ? 'boneknight' : 'paladin';
}

const MOB = {
  robber:     { hp:28, dmg:7,  spd:58, r:11, col:'#8a6a48', xp:10, gold:3 },
  ghoul:      { hp:36, dmg:9,  spd:64, r:12, col:'#6a8a58', xp:14, gold:3 },
  hound:      { hp:22, dmg:8,  spd:86, r:10, col:'#5a5048', xp:11, gold:2 },
  wolf:       { hp:40, dmg:11, spd:90, r:11, col:'#6a7068', xp:18, gold:4 },
  cultist:    { hp:34, dmg:12, spd:56, r:11, col:'#6a4a78', xp:20, gold:5 },
  wraithling: { hp:30, dmg:13, spd:70, r:12, col:'#88a0d8', xp:22, gold:4 },
  drowned:    { hp:52, dmg:14, spd:48, r:13, col:'#3a6a68', xp:26, gold:6 },
  hag:        { hp:48, dmg:16, spd:54, r:12, col:'#6a8a4a', xp:28, gold:6 },
  leech:      { hp:26, dmg:10, spd:74, r:10, col:'#4a3a48', xp:18, gold:3 },
  boneknight: { hp:70, dmg:18, spd:50, r:13, col:'#d8d0b8', xp:34, gold:8 },
  sandwraith: { hp:44, dmg:17, spd:72, r:12, col:'#c8b888', xp:32, gold:7 },
  inquisitor: { hp:64, dmg:19, spd:58, r:12, col:'#d8c070', xp:38, gold:9 },
  paladin:    { hp:80, dmg:20, spd:52, r:13, col:'#c8d0e0', xp:40, gold:10 },
  boss:       { hp:400, dmg:16, spd:50, r:22, col:'#fff', xp:100, gold:40 }
};

function makeEnemy(kind, x, y, lv) {
  const m = MOB[kind] || MOB.robber;
  const scale = 1 + (lv - 1) * 0.12;
  return {
    id: nid(), kind, x, y, vx: 0, vy: 0,
    hp: Math.round(m.hp * scale), mhp: Math.round(m.hp * scale),
    dmg: Math.round(m.dmg * scale), spd: m.spd, r: m.r, col: m.col,
    xp: Math.round(m.xp * scale), gold: m.gold + (lv >> 2),
    lv, t: Math.random() * 10, atk: 0, curse: 0, plague: 0, fear: 0,
    elite: Math.random() < 0.08, flash: 0, wander: Math.random() * TAU
  };
}

function makeMinion(kind, x, y) {
  const base = {
    skeleton: { hp:34, dmg:8,  spd:78, r:10, col:'#e8e0cc' },
    archer:   { hp:26, dmg:7,  spd:72, r:10, col:'#d8d0b0' },
    ghoul:    { hp:48, dmg:11, spd:84, r:11, col:'#7aaa68' },
    wraith:   { hp:30, dmg:13, spd:92, r:11, col:'#a8c0ff' },
    golem:    { hp:120, dmg:18, spd:48, r:16, col:'#c8b890' }
  }[kind] || { hp:34, dmg:8, spd:78, r:10, col:'#e8e0cc' };
  const mul = minionMul();
  return {
    id: nid(), kind, x, y, vx: 0, vy: 0,
    hp: Math.round((base.hp + S.lv * 4) * mul),
    mhp: Math.round((base.hp + S.lv * 4) * mul),
    dmg: Math.round((base.dmg + S.lv * 1.1) * (1 + gearBonus('pow') * 0.03)),
    spd: base.spd, r: base.r, col: base.col,
    atk: 0, flash: 0, revived: false, t: Math.random() * 8
  };
}

function corpseKind(e) {
  if (e.kind === 'ghoul' || e.kind === 'hag' || e.kind === 'drowned') return 'ghoul';
  if (e.kind === 'wraithling' || e.kind === 'sandwraith') return 'wraith';
  if (e.elite || e.kind === 'boneknight' || e.kind === 'paladin' || e.boss) return talent('b_gol') ? 'golem' : (talent('b_arc') ? 'archer' : 'skeleton');
  if (e.kind === 'cultist' || e.kind === 'robber') return talent('b_arc') && Math.random() < 0.45 ? 'archer' : 'skeleton';
  return 'skeleton';
}

/* ---------- combat helpers ---------- */
function burst(x, y, col, n, spd) {
  for (let i = 0; i < n; i++) {
    if (S.parts.length > 140) S.parts.shift();
    const a = Math.random() * TAU, s = (spd || 40) * (0.4 + Math.random());
    S.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0.35 + Math.random() * 0.4, L: 0.7, col, r: 1.5 + Math.random() * 2.5 });
  }
}
function floater(x, y, txt, col) {
  S.floats.push({ x, y, txt, col, l: 0.8 });
}
function hurtEnemy(e, dmg, src) {
  if (e.hp <= 0) return;
  let d = dmg;
  if (e.curse > 0) d *= 1.18 + talent('c_fr') * 0.08;
  e.hp -= d; e.flash = 0.12;
  floater(e.x, e.y - 12, Math.round(d), src === 'min' ? '#cfe8c8' : '#fff4c8');
  burst(e.x, e.y, e.col, 4, 50);
  sfx('hit');
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.hp = 0;
  S.corpses.push({ x: e.x, y: e.y, kind: corpseKind(e), t: 50, elite: e.elite || !!e.boss });
  gainXp(e.xp);
  S.gold += e.gold;
  if (Math.random() < (e.boss ? 1 : e.elite ? 0.45 : 0.12)) dropLoot(e.x, e.y, e.lv, !!e.boss);
  burst(e.x, e.y, '#7dffb0', e.boss ? 28 : 10, 80);
  if (e.boss) onBossDead(e);
  if (S.quest === 'q1' && biomeAt((S.px / TILE) | 0, (S.py / TILE) | 0) === 'ashen') {
    S.flags.ghouls = (S.flags.ghouls || 0) + 1;
    if (S.flags.ghouls >= 6 && S.flags.metMarrow) advanceQuest('q2');
  }
}
function onBossDead(e) {
  S.flags['boss_' + e.boss] = 1;
  if (S.dungeon) S.flags['clr_' + S.dungeon.id] = 1;
  S.boss = null;
  document.getElementById('bossHud').classList.remove('on');
  S.shake = 10; S.flash = 0.4;
  if (e.boss === 'warden') { S.flags.gateWood = 1; advanceQuest('q3'); toast('The wood-gate opens', 'Whisperwood waits'); }
  if (e.boss === 'bell') { S.flags.gateMire = 1; advanceQuest('q5'); toast('The mire road opens', 'Lament calls'); }
  if (e.boss === 'mother') { S.flags.gateWaste = 1; advanceQuest('q6'); toast('The wastes unseal', 'Bone remembers'); }
  if (e.boss === 'king') { S.flags.gateCath = 1; advanceQuest('q7'); toast('The cathedral door yields', 'Night sings'); }
  if (e.boss === 'cantor') { S.flags.gateThrone = 1; advanceQuest('q8'); toast('The Hollow Throne wakes', 'Take the crown'); }
  if (e.boss === 'crown') { S.won = true; advanceQuest('q9'); showWin(); }
  saveGame();
}
function hurtPlayer(dmg) {
  if (S.iframe > 0 || S.scene !== 'play') return;
  if (S.shield > 0) { S.shield = 0; floater(S.px, S.py - 16, 'WARD', '#7dffb0'); S.iframe = 0.4; return; }
  const red = gearBonus('vit') * 0.4;
  const d = Math.max(1, dmg - red);
  S.hp -= d; S.iframe = 0.45; S.shake = Math.max(S.shake, 4);
  floater(S.px, S.py - 18, Math.round(d), '#ff8a8a');
  sfx('hit');
  if (S.hp <= 0) die();
}
function die() {
  S.hp = 0; S.scene = 'dead'; sfx('die');
  document.getElementById('dead').classList.add('show');
  syncChrome();
}
function respawn() {
  S.gold = Math.max(0, S.gold - 12 - S.lv);
  S.hp = S.mhp; S.mp = S.mmp;
  if (S.dungeon) leaveDungeon();
  S.px = (S.shrine.x + 0.5) * TILE;
  S.py = (S.shrine.y + 1.2) * TILE;
  S.minions = S.minions.filter(m => m.hp > 0).slice(0, armyCap());
  S.enemies = []; S.corpses = [];
  S.scene = 'play';
  document.getElementById('dead').classList.remove('show');
  toast('Risen', 'The shrine still burns');
  saveGame();
  syncChrome();
}

function gainXp(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.lv)) {
    S.xp -= xpNeed(S.lv);
    S.lv++;
    S.tp++;
    S.mhp = 80 + S.lv * 10 + gearBonus('vit') * 4;
    S.mmp = 40 + S.lv * 6 + talent('s_mp') * 12 + gearBonus('soul') * 3;
    S.hp = S.mhp; S.mp = S.mmp;
    sfx('lv');
    toast('Level ' + S.lv, 'A rite awaits in the pause menu');
    if (S.lv === 2) toast('Bone Spear', 'A new spell answers');
    if (S.lv === 4) toast('Curse of Frailty', 'The living weaken');
    if (S.lv === 6) toast('Corpse Explosion', 'The dead become fire');
    if (S.lv === 10) toast('Death Nova', 'The legion\'s hymn');
    S.armyPulse = 1;
  }
}

function dropLoot(x, y, lv, boss) {
  const slots = ['staff','robe','amulet','ring'];
  const slot = slots[(Math.random() * 4) | 0];
  const rar = boss ? 3 : Math.random() < 0.15 ? 2 : Math.random() < 0.4 ? 1 : 0;
  const names = {
    staff: ['Ash Rod','Grave Staff','Widowbone','Crownspine'],
    robe: ['Tattered Shroud','Mourning Wrap','Nightweave','Unburied Vestment'],
    amulet: ['Bone Charm','Soul Bead','Lantern Heart','Pale Reliquary'],
    ring: ['Copper Band','Grave Ring','Oath Loop','Throne Signet']
  };
  const g = {
    slot, name: names[slot][rar], rar,
    pow: 1 + rar * 2 + (lv >> 2),
    vit: slot === 'robe' ? 2 + rar * 2 : rar,
    soul: slot === 'amulet' ? 2 + rar * 2 : rar,
    min: slot === 'ring' ? 2 + rar * 2 : rar
  };
  S.loot.push({ x, y, g, t: 40 });
}

/* ---------- spells ---------- */
function nearestEnemy(x, y, range) {
  let best = null, bd = range;
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    const d = dist(x, y, e.x, e.y);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function nearestCorpse(x, y, range) {
  let best = null, bd = range;
  for (const c of S.corpses) {
    const d = dist(x, y, c.x, c.y);
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}
function canCast(sp) {
  if (S.lv < sp.lv) return false;
  if (sp.id === 'boom' && !talent('c_ex') && S.lv < 6) return false;
  if (sp.id === 'nova' && !talent('s_nv') && S.lv < 10) return false;
  if ((S.cds[sp.id] || 0) > 0) return false;
  if (S.mp < sp.mp) return false;
  return true;
}
function cast(id) {
  const sp = SPELLS.find(s => s.id === id);
  if (!sp || !canCast(sp) || S.scene !== 'play' || S.paused) return;
  S.mp -= sp.mp;
  S.cds[id] = sp.cd * (id === 'dart' ? Math.max(0.28, 0.42 - S.lv * 0.006) : 1);
  sfx(id === 'boom' || id === 'nova' ? 'boom' : 'cast');
  if (id === 'dart') spellDart();
  if (id === 'drain') spellDrain();
  if (id === 'spear') spellSpear();
  if (id === 'curse') spellCurse();
  if (id === 'boom') spellBoom();
  if (id === 'nova') spellNova();
}
function spellDart() {
  const e = nearestEnemy(S.px, S.py, 210);
  const ang = e ? Math.atan2(e.y - S.py, e.x - S.px) : (S.face > 0 ? 0 : Math.PI);
  S.shots.push({ x: S.px, y: S.py, vx: Math.cos(ang) * 280, vy: Math.sin(ang) * 280, dmg: power() * 0.7, life: 0.7, col: '#d8f0c8', r: 4, from: 'p' });
}
function spellDrain() {
  const e = nearestEnemy(S.px, S.py, 150);
  if (!e) { S.mp += 8; S.cds.drain = 0.2; return; }
  const dmg = power() * (1.1 + talent('s_dr') * 0.2);
  hurtEnemy(e, dmg, 'p');
  const heal = dmg * (0.45 + talent('s_dr') * 0.08);
  S.hp = Math.min(S.mhp, S.hp + heal);
  floater(S.px, S.py - 22, '+' + Math.round(heal), '#7dffb0');
  burst(e.x, e.y, '#7dffb0', 10, 40);
  S.shots.push({ x: e.x, y: e.y, vx: (S.px - e.x) * 2, vy: (S.py - e.y) * 2, dmg: 0, life: 0.25, col: '#7dffb0', r: 5, from: 'fx' });
}
function spellSpear() {
  const e = nearestEnemy(S.px, S.py, 260);
  const ang = e ? Math.atan2(e.y - S.py, e.x - S.px) : (S.face > 0 ? 0 : Math.PI);
  S.shots.push({ x: S.px, y: S.py, vx: Math.cos(ang) * 340, vy: Math.sin(ang) * 340, dmg: power() * 1.7, life: 0.8, col: '#f0e6c8', r: 6, from: 'p', pierce: 2 });
  S.shake = 3;
}
function spellCurse() {
  let n = 0;
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    if (dist(S.px, S.py, e.x, e.y) < 130) {
      e.curse = 6 + talent('c_fr');
      if (talent('c_pl')) e.plague = 5;
      if (talent('c_fe')) e.fear = 1.4 + talent('c_fe') * 0.4;
      burst(e.x, e.y, '#b48cff', 8, 30);
      n++;
    }
  }
  if (!n) { S.mp += 12; S.cds.curse = 0.3; }
}
function spellBoom() {
  const c = nearestCorpse(S.px, S.py, 160);
  if (!c) { S.mp += 14; S.cds.boom = 0.3; toast('No corpse', 'Raise or wait for the fallen'); return; }
  explodeCorpse(c);
}
function explodeCorpse(c) {
  const rad = 70 + talent('c_ex') * 10;
  burst(c.x, c.y, '#ffb060', 22, 110);
  S.shake = 8; S.flash = 0.18;
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    if (dist(c.x, c.y, e.x, e.y) < rad) hurtEnemy(e, power() * 2.2, 'p');
  }
  const i = S.corpses.indexOf(c);
  if (i >= 0) S.corpses.splice(i, 1);
  if (talent('c_ct')) {
    const c2 = nearestCorpse(c.x, c.y, 90);
    if (c2) setTimeout(() => { if (S.corpses.includes(c2)) explodeCorpse(c2); }, 120);
  }
}
function spellNova() {
  S.shake = 12; S.flash = 0.3;
  burst(S.px, S.py, '#7dffb0', 36, 140);
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    if (dist(S.px, S.py, e.x, e.y) < 150) hurtEnemy(e, power() * 2.6, 'p');
  }
  sfx('boom');
}

function raiseOne(c) {
  if (!c) return false;
  if (S.minions.length >= armyCap()) { toast('Army full', 'Spend a Legion rite or wait'); return false; }
  let kind = c.kind;
  if (kind === 'golem' && !talent('b_gol')) kind = 'skeleton';
  if (kind === 'archer' && !talent('b_arc')) kind = 'skeleton';
  S.minions.push(makeMinion(kind, c.x, c.y));
  const i = S.corpses.indexOf(c);
  if (i >= 0) S.corpses.splice(i, 1);
  burst(c.x, c.y, '#7dffb0', 14, 60);
  sfx('raise');
  S.souls++;
  if (S.quest === 'q0' && S.flags.raised1) { /* keep */ }
  if (S.quest === 'q0') {
    S.flags.raised = (S.flags.raised || 0) + 1;
    if (S.flags.raised >= 1) S.coach = 'Walk north out of the barrow. The night is wide.';
  }
  if (S.minions.length === 8) toast('The host thickens', 'Eight dead walk with you');
  if (S.minions.length === 16) toast('A legion', 'The fields hear bone on bone');
  return true;
}
function raiseAction() {
  if (talent('s_arm')) {
    let n = 0;
    const near = S.corpses.filter(c => dist(S.px, S.py, c.x, c.y) < 90).slice();
    for (const c of near) { if (raiseOne(c)) n++; }
    if (n) return;
  }
  raiseOne(S.nearCorpse || nearestCorpse(S.px, S.py, 54));
}

/* ---------- quests / dialogue ---------- */
function advanceQuest(id) {
  S.quest = id;
  const q = QUESTS.find(x => x.id === id);
  if (q) toast(q.title, q.text);
  saveGame();
}
function talk(npc) {
  const lines = npc.lines();
  S.dlg = { who: npc.name, lines, i: 0 };
  document.getElementById('dlgWho').textContent = npc.name;
  document.getElementById('dlgTxt').textContent = lines[0];
  document.getElementById('dlg').classList.add('show');
  S.scene = 'dlg';
  syncChrome();
}
function dlgNext() {
  if (!S.dlg) return;
  S.dlg.i++;
  if (S.dlg.i >= S.dlg.lines.length) {
    document.getElementById('dlg').classList.remove('show');
    S.dlg = null; S.scene = 'play'; syncChrome();
    return;
  }
  document.getElementById('dlgTxt').textContent = S.dlg.lines[S.dlg.i];
}

function spawnNpcs() {
  S.npcs = [
    {
      id:'marrow', name:'Sister Marrow', x:46.5 * TILE, y:88.5 * TILE,
      lines: () => {
        if (!S.flags.metMarrow) {
          S.flags.metMarrow = 1;
          if (S.quest === 'q0' || S.quest === 'q1') advanceQuest('q1');
          return [
            'You wear the rope-burn still. Good. The living thought death would silence us.',
            'Hearthfall is a husk. Ghouls chew what the pyres left. Thin them, and I will tell you where the Gravewarden keeps his key.',
            'Raise what they kill. The Church burned our names. We will answer with a legion.'
          ];
        }
        if ((S.flags.ghouls || 0) < 6) return ['Six ghouls still foul the lanes. Then we speak of the crypt.'];
        if (!S.flags.boss_warden) return ['The Warden Crypt lies east of the old graves. Take his key. Open the wood.'];
        return ['The dead walk farther each night. I almost remember hope.'];
      }
    },
    {
      id:'widow', name:'Mire Widow', x:58.5 * TILE, y:48.5 * TILE,
      lines: () => {
        if (!S.flags.metWidow) {
          S.flags.metWidow = 1;
          return [
            'The chapel drinks our names. Mother of Laments wears my sister\'s voice.',
            'If you unmake her, the waste-road will remember how to open.'
          ];
        }
        return ['The water still tastes of bells. End it.'];
      }
    }
  ];
}

/* ---------- update ---------- */
const keys = {};
const stick = { on:false, id:null, x:0, y:0, ox:0, oy:0, dx:0, dy:0 };

function update(dt) {
  S.time += dt;
  if (S.scene !== 'play' || S.paused) return;
  S.playT += dt;
  S.iframe = Math.max(0, S.iframe - dt);
  S.shake = Math.max(0, S.shake - dt * 18);
  S.flash = Math.max(0, S.flash - dt);
  S.armyPulse = Math.max(0, S.armyPulse - dt);
  for (const k of Object.keys(S.cds)) S.cds[k] = Math.max(0, S.cds[k] - dt);

  let mx = stick.dx, my = stick.dy;
  if (keys.a || keys.ArrowLeft) mx -= 1;
  if (keys.d || keys.ArrowRight) mx += 1;
  if (keys.w || keys.ArrowUp) my -= 1;
  if (keys.s || keys.ArrowDown) my += 1;
  const mag = Math.hypot(mx, my);
  if (mag > 1) { mx /= mag; my /= mag; }
  const spd = 92 + gearBonus('pow') * 0.4;
  const nx = S.px + mx * spd * dt, ny = S.py + my * spd * dt;
  if (walkablePx(nx, S.py, 9)) S.px = nx;
  if (walkablePx(S.px, ny, 9)) S.py = ny;
  if (mx) S.face = mx > 0 ? 1 : -1;

  S.mp = Math.min(S.mmp, S.mp + (5 + S.lv * 0.25) * dt);
  if (talent('s_sh') && S.shield <= 0) { S._shT = (S._shT || 0) + dt; if (S._shT > 12) { S.shield = 1; S._shT = 0; } }

  S.dartT = Math.max(0, (S.dartT || 0) - dt);
  const eNear = nearestEnemy(S.px, S.py, 200);
  if (eNear && S.dartT <= 0) { cast('dart'); S.dartT = 0.48; }

  updateMinions(dt);
  updateEnemies(dt);
  updateShots(dt);
  updateWorldBits(dt);
  spawnOverworld(dt);
  checkInteract();
  reveal();

  S.camx = S.px - W / (2 * ZOOM);
  S.camy = S.py - H / (2 * ZOOM);

  S.saveT += dt;
  if (S.saveT > 12) { S.saveT = 0; saveGame(); }
  if (S.toastT > 0) { S.toastT -= dt; if (S.toastT <= 0) document.getElementById('toast').classList.remove('on'); }
  if (S.coach && S.playT > 18) S.coach = '';

  if (S.boss && S.boss.hp > 0) {
    const pct = S.boss.hp / S.boss.mhp;
    const ph = pct > 0.66 ? 1 : pct > 0.33 ? 2 : pct > 0.12 ? 3 : 4;
    if (ph !== S.boss.phase && ph <= S.boss.phases) {
      S.boss.phase = ph;
      document.getElementById('bossPh').textContent = ['','I','II','III','IV'][ph];
      S.shake = 8; sfx('boss');
      toast(S.boss.name, 'Phase ' + ['','I','II','III','IV'][ph]);
      for (let i = 0; i < 2 + ph; i++) {
        S.enemies.push(makeEnemy(pickMob(S.dungeon ? S.dungeon.biome : 'ashen'), S.boss.x + (Math.random() - 0.5) * 80, S.boss.y + (Math.random() - 0.5) * 80, regionLevel()));
      }
    }
    document.getElementById('bossHp').style.width = (pct * 100) + '%';
  }
}

function updateMinions(dt) {
  const cap = armyCap();
  if (S.minions.length > cap) S.minions.length = cap;
  S.minions.forEach((m, i) => {
    m.t += dt; m.atk = Math.max(0, m.atk - dt); m.flash = Math.max(0, m.flash - dt);
    let tx = S.px, ty = S.py;
    const foe = nearestEnemy(m.x, m.y, S.cmd === 'hold' ? 90 : 170);
    if (S.cmd === 'attack' && foe) { tx = foe.x; ty = foe.y; }
    else if (S.cmd === 'hold') { tx = m.hx || m.x; ty = m.hy || m.y; if (!m.hx) { m.hx = m.x; m.hy = m.y; } if (foe) { tx = foe.x; ty = foe.y; } }
    else {
      const ang = (i / Math.max(1, S.minions.length)) * TAU + S.time * 0.3;
      const rad = 28 + (i % 5) * 8;
      tx = S.px + Math.cos(ang) * rad;
      ty = S.py + Math.sin(ang) * rad;
      if (foe && dist(S.px, S.py, foe.x, foe.y) < 160) { tx = foe.x; ty = foe.y; }
    }
    const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1;
    if (d > 8) {
      const nx = m.x + dx / d * m.spd * dt, ny = m.y + dy / d * m.spd * dt;
      if (walkablePx(nx, m.y, 7)) m.x = nx;
      if (walkablePx(m.x, ny, 7)) m.y = ny;
    }
    if (foe && dist(m.x, m.y, foe.x, foe.y) < (m.kind === 'archer' || m.kind === 'wraith' ? 110 : m.r + foe.r + 6) && m.atk <= 0) {
      m.atk = m.kind === 'golem' ? 1.1 : 0.7;
      if (m.kind === 'archer' || m.kind === 'wraith') {
        const ang = Math.atan2(foe.y - m.y, foe.x - m.x);
        S.shots.push({ x: m.x, y: m.y, vx: Math.cos(ang) * 240, vy: Math.sin(ang) * 240, dmg: m.dmg, life: 0.6, col: m.col, r: 3, from: 'min' });
      } else hurtEnemy(foe, m.dmg, 'min');
    }
  });
}

function updateEnemies(dt) {
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    e.t += dt; e.atk = Math.max(0, e.atk - dt); e.flash = Math.max(0, e.flash - dt);
    e.curse = Math.max(0, e.curse - dt); e.fear = Math.max(0, e.fear - dt);
    if (e.plague > 0) { e.plague -= dt; e.hp -= 4 * dt; if (e.hp <= 0) { killEnemy(e); continue; } }
    let tx = e.x, ty = e.y;
    let prey = { x: S.px, y: S.py, r: 10, player: true };
    let pd = dist(e.x, e.y, S.px, S.py);
    for (const m of S.minions) {
      const d = dist(e.x, e.y, m.x, m.y);
      if (d < pd) { pd = d; prey = m; }
    }
    const aggro = e.boss ? 280 : 150;
    if (e.fear > 0) { tx = e.x + (e.x - prey.x); ty = e.y + (e.y - prey.y); }
    else if (pd < aggro) { tx = prey.x; ty = prey.y; }
    else {
      e.wander += (Math.random() - 0.5) * dt * 2;
      tx = e.x + Math.cos(e.wander) * 20;
      ty = e.y + Math.sin(e.wander) * 20;
    }
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
    const slow = e.curse > 0 ? 0.72 : 1;
    if (d > 4) {
      const nx = e.x + dx / d * e.spd * slow * dt, ny = e.y + dy / d * e.spd * slow * dt;
      if (walkablePx(nx, e.y, e.r * 0.6)) e.x = nx;
      if (walkablePx(e.x, ny, e.r * 0.6)) e.y = ny;
    }
    if (pd < e.r + (prey.r || 10) + 4 && e.atk <= 0 && e.fear <= 0) {
      e.atk = e.boss ? 0.9 : 1.05;
      const dmg = e.dmg * (e.curse > 0 && talent('c_fe') ? 0.75 : 1);
      if (prey.player) hurtPlayer(dmg);
      else {
        prey.hp -= dmg; prey.flash = 0.12;
        if (prey.hp <= 0) {
          if (talent('b_rev') && !prey.revived) { prey.revived = true; prey.hp = prey.mhp * 0.45; floater(prey.x, prey.y, 'RISE', '#7dffb0'); }
          else S.minions = S.minions.filter(m => m !== prey);
        }
      }
    }
    if (e.boss && e.phase >= 2 && e.t % 3.2 < dt) {
      const ang = Math.atan2(S.py - e.y, S.px - e.x);
      S.shots.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 180, vy: Math.sin(ang) * 180, dmg: e.dmg * 0.8, life: 1.1, col: e.col, r: 6, from: 'e' });
    }
  }
  S.enemies = S.enemies.filter(e => e.hp > 0);
}

function updateShots(dt) {
  for (const s of S.shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    if (s.from === 'p' || s.from === 'min') {
      for (const e of S.enemies) {
        if (e.hp <= 0) continue;
        if (dist(s.x, s.y, e.x, e.y) < e.r + s.r) {
          if (s.hitIds && s.hitIds.has(e.id)) continue;
          if (!s.hitIds) s.hitIds = new Set();
          s.hitIds.add(e.id);
          hurtEnemy(e, s.dmg, s.from);
          if (s.pierce) { s.pierce--; if (s.pierce <= 0) s.life = 0; }
          else s.life = 0;
          break;
        }
      }
    } else if (s.from === 'e') {
      if (dist(s.x, s.y, S.px, S.py) < 12) { hurtPlayer(s.dmg); s.life = 0; }
      for (const m of S.minions) if (dist(s.x, s.y, m.x, m.y) < m.r + 4) { m.hp -= s.dmg; s.life = 0; }
    }
  }
  S.shots = S.shots.filter(s => s.life > 0);
  S.minions = S.minions.filter(m => m.hp > 0);
}

function updateWorldBits(dt) {
  for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; p.vy += 20 * dt; }
  S.parts = S.parts.filter(p => p.l > 0);
  for (const f of S.floats) { f.y -= 22 * dt; f.l -= dt; }
  S.floats = S.floats.filter(f => f.l > 0);
  for (const c of S.corpses) c.t -= dt;
  S.corpses = S.corpses.filter(c => c.t > 0);
  for (const l of S.loot) {
    l.t -= dt;
    if (dist(S.px, S.py, l.x, l.y) < 22) {
      S.bag.push(l.g);
      toast(l.g.name, 'A relic for the taking');
      l.t = 0;
      sfx('ui');
    }
  }
  S.loot = S.loot.filter(l => l.t > 0);

  if (!S.dungeon) {
    const t = tileAt((S.px / TILE) | 0, (S.py / TILE) | 0);
    if (t === T.SHRINE) {
      const tx = (S.px / TILE) | 0, ty = (S.py / TILE) | 0;
      S.shrine = { x: tx, y: ty };
      S.hp = Math.min(S.mhp, S.hp + 18 * dt);
      S.mp = Math.min(S.mmp, S.mp + 14 * dt);
    }
  }
}

function spawnOverworld(dt) {
  if (S.dungeon) return;
  S.spawnT -= dt;
  if (S.spawnT > 0) return;
  S.spawnT = 1.6;
  const live = S.enemies.length;
  if (live > 16) return;
  const b = biomeAt((S.px / TILE) | 0, (S.py / TILE) | 0);
  if (b === 'throne' && !S.flags.gateThrone) return;
  for (let i = 0; i < 2; i++) {
    const ang = Math.random() * TAU;
    const rad = 220 + Math.random() * 160;
    const x = S.px + Math.cos(ang) * rad, y = S.py + Math.sin(ang) * rad;
    if (!walkablePx(x, y, 10)) continue;
    if (dist(x, y, 46 * TILE, 88 * TILE) < 70) continue;
    S.enemies.push(makeEnemy(pickMob(b), x, y, regionLevel()));
  }
}

function checkInteract() {
  S.nearCorpse = nearestCorpse(S.px, S.py, 50);
  S.nearPoi = null;
  const raiseBtn = document.getElementById('raiseBtn');
  const actBtn = document.getElementById('actBtn');
  raiseBtn.classList.toggle('show', !!S.nearCorpse && S.minions.length < armyCap());
  if (S.dungeon) {
    const dx = (S.dungeon.start.cx + 0.5) * TILE, dy = (S.dungeon.start.cy + 0.5) * TILE;
    if (dist(S.px, S.py, dx, dy) < 46) S.nearPoi = { kind:'exit', name:'Leave' };
  } else {
    for (const p of S.pois) {
      if (dist(S.px, S.py, (p.x + 0.5) * TILE, (p.y + 0.5) * TILE) < 36) { S.nearPoi = p; break; }
    }
    for (const n of S.npcs) {
      if (dist(S.px, S.py, n.x, n.y) < 34) { S.nearPoi = { kind:'npc', npc:n, name:n.name }; break; }
    }
  }
  if (S.nearPoi) {
    actBtn.classList.add('show');
    actBtn.textContent = S.nearPoi.kind === 'dungeon' ? 'Enter' : S.nearPoi.kind === 'exit' ? 'Leave' : S.nearPoi.kind === 'npc' ? 'Talk' : S.nearPoi.kind === 'shrine' ? 'Rest' : 'Look';
  } else actBtn.classList.remove('show');
}

function doAct() {
  const p = S.nearPoi;
  if (!p) return;
  if (p.kind === 'exit') { leaveDungeon(); return; }
  if (p.kind === 'dungeon') {
    if (p.id === 'throne' && !S.flags.gateThrone) { toast('Sealed', 'Four keepers still hold the crown'); return; }
    if (p.id === 'barrow' && S.quest === 'q0' && (S.flags.raised || 0) < 1) { toast('Not yet', 'Raise the fallen first'); return; }
    enterDungeon(p.id);
    if (p.id === 'barrow' && S.quest === 'q0') { /* inside start */ }
    return;
  }
  if (p.kind === 'npc') { talk(p.npc); return; }
  if (p.kind === 'shrine') {
    S.hp = S.mhp; S.mp = S.mmp;
    S.shrine = { x: p.x, y: p.y };
    toast(p.name, 'The lantern accepts your vigil');
    saveGame();
    if (S.quest === 'q3' && p.id === 'whisper') advanceQuest('q4');
    return;
  }
  toast(p.name, 'The stones remember');
}

function reveal() {
  if (S.dungeon || !S.explored) return;
  const cx = (S.px / TILE) | 0, cy = (S.py / TILE) | 0;
  for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx - 6; x <= cx + 6; x++) {
    if (x >= 0 && y >= 0 && x < MW && y < MH) S.explored[y * MW + x] = 1;
  }
}

/* ---------- draw ---------- */
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#07060c';
  ctx.fillRect(0, 0, W, H);
  if (S.scene === 'title' || S.scene === 'intro') {
    drawTitleBg();
    return;
  }
  const shx = S.shake ? (Math.random() - 0.5) * S.shake : 0;
  const shy = S.shake ? (Math.random() - 0.5) * S.shake : 0;
  ctx.save();
  ctx.translate(W / 2 + shx, H / 2 + shy);
  ctx.scale(ZOOM, ZOOM);
  ctx.translate(-S.px, -S.py);
  drawTiles();
  drawPois();
  for (const c of S.corpses) drawCorpse(c);
  for (const l of S.loot) drawLoot(l);
  const ents = [];
  for (const n of S.npcs) if (!S.dungeon) ents.push({ y: n.y, draw: () => drawNpc(n) });
  for (const m of S.minions) ents.push({ y: m.y, draw: () => drawMinion(m) });
  for (const e of S.enemies) ents.push({ y: e.y, draw: () => drawEnemy(e) });
  ents.push({ y: S.py, draw: drawPlayer });
  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) e.draw();
  for (const s of S.shots) {
    ctx.fillStyle = s.col;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 2.2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }
  for (const p of S.parts) {
    ctx.globalAlpha = clamp(p.l / 0.4, 0, 1);
    ctx.fillStyle = p.col;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of S.floats) {
    ctx.globalAlpha = clamp(f.l / 0.3, 0, 1);
    ctx.fillStyle = f.col;
    ctx.font = '700 12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(f.txt, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawLight();
  if (S.flash > 0) {
    ctx.fillStyle = 'rgba(180,255,200,' + (S.flash * 0.35) + ')';
    ctx.fillRect(0, 0, W, H);
  }
  drawMinimap();
  syncHud();
}

function drawTitleBg() {
  const t = S.time;
  ctx.fillStyle = '#07060c';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    const x = (hash2(i, 3, 1) * W);
    const y = (hash2(i, 7, 2) * H + t * (8 + i % 5)) % H;
    ctx.fillStyle = 'rgba(125,255,176,' + (0.08 + (i % 5) * 0.02) + ')';
    ctx.fillRect(x, y, 2, 2);
  }
}

function tileColor(t, b, x, y) {
  const n = hash2(x, y, S.seed);
  if (t === T.WATER) return n > 0.5 ? '#143044' : '#102838';
  if (t === T.TREE) return '#102016';
  if (t === T.WALL) return '#16121c';
  if (t === T.PATH) return n > 0.5 ? '#4a3c2c' : '#3e3226';
  if (t === T.GRAVE) return n > 0.5 ? '#2e3834' : '#28322e';
  if (t === T.FLOOR) return n > 0.55 ? '#3a3040' : '#322838';
  if (t === T.SWAMP) return n > 0.5 ? '#1e3a30' : '#18342c';
  if (t === T.BONE) return n > 0.5 ? '#4a4030' : '#3e3628';
  if (t === T.RUIN) return n > 0.5 ? '#34303a' : '#2c2832';
  if (t === T.ASH) return n > 0.5 ? '#34302c' : '#2c2824';
  if (t === T.SHRINE) return '#2a3a30';
  if (t === T.DOOR) return '#2a2030';
  if (t === T.GATE) return gateOpen(x, y) ? '#3a3228' : '#2a2030';
  if (b === 'wood') return n > 0.5 ? '#1a3020' : '#16301c';
  if (b === 'mire') return n > 0.5 ? '#1e3228' : '#1a2c24';
  if (b === 'waste') return n > 0.5 ? '#3a3428' : '#322c22';
  if (b === 'cath') return n > 0.5 ? '#2c2834' : '#26222c';
  return n > 0.5 ? '#243422' : '#1e2c1c';
}

function drawTiles() {
  const w = S.dungeon ? S.dungeon.w : MW;
  const h = S.dungeon ? S.dungeon.h : MH;
  const viewW = W / ZOOM, viewH = H / ZOOM;
  const camx = S.px - viewW / 2, camy = S.py - viewH / 2;
  const x0 = clamp(Math.floor(camx / TILE) - 1, 0, w - 1);
  const y0 = clamp(Math.floor(camy / TILE) - 1, 0, h - 1);
  const x1 = clamp(Math.ceil((camx + viewW) / TILE) + 1, 0, w);
  const y1 = clamp(Math.ceil((camy + viewH) / TILE) + 1, 0, h);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const t = S.tiles[y * w + x];
      const b = S.dungeon ? S.dungeon.biome : S.biome[y * MW + x];
      ctx.fillStyle = tileColor(t, b, x, y);
      ctx.fillRect(x * TILE, y * TILE, TILE + 0.5, TILE + 0.5);
      const n = hash2(x, y, S.seed + 3);
      if (t === T.FLOOR || t === T.RUIN || t === T.PATH) {
        ctx.fillStyle = 'rgba(255,255,255,.04)';
        ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, 1);
        if (n > 0.7) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x * TILE + 8, y * TILE + 18, 10, 2); }
      }
      if (t === T.GRASS || t === T.SWAMP) {
        ctx.fillStyle = t === T.SWAMP ? 'rgba(80,140,90,.18)' : 'rgba(90,140,70,.16)';
        ctx.fillRect(x * TILE + 6 + n * 10, y * TILE + 8, 2, 6);
        ctx.fillRect(x * TILE + 18, y * TILE + 16 + n * 6, 2, 5);
      }
      if (t === T.TREE) drawTree(x, y);
      if (t === T.GRAVE) drawGrave(x, y);
      if (t === T.WALL) {
        ctx.fillStyle = '#1a1620'; ctx.fillRect(x * TILE, y * TILE, TILE + 0.5, TILE + 0.5);
        ctx.strokeStyle = 'rgba(90,80,110,.35)'; ctx.strokeRect(x * TILE + 1, y * TILE + 1, TILE - 2, TILE - 2);
        ctx.fillStyle = '#2e2838'; ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, 5);
        if (n > 0.82) { ctx.fillStyle = 'rgba(125,255,176,.18)'; ctx.fillRect(x * TILE + 12, y * TILE + 12, 8, 10); }
      }
      if (t === T.SHRINE) drawShrine(x, y);
      if (t === T.DOOR) drawDoor(x, y);
      if (t === T.GATE && !gateOpen(x, y)) { ctx.fillStyle = '#4a3a58'; ctx.fillRect(x * TILE + 4, y * TILE + 4, TILE - 8, TILE - 8); }
      if (t === T.BONE && hash2(x, y, 4) > 0.7) { ctx.fillStyle = '#d8d0b8'; ctx.fillRect(x * TILE + 10, y * TILE + 14, 10, 3); }
      if (t === T.WATER) { ctx.fillStyle = 'rgba(80,140,180,.12)'; ctx.fillRect(x * TILE, y * TILE + ((S.time * 20 + x * 4) % TILE), TILE, 3); }
    }
  }
}
function drawTree(x, y) {
  const px = x * TILE + 16, py = y * TILE + 18;
  ctx.fillStyle = '#1a120c'; ctx.fillRect(px - 2, py, 4, 12);
  ctx.fillStyle = '#0e2416';
  ctx.beginPath(); ctx.moveTo(px, py - 16); ctx.lineTo(px + 12, py + 6); ctx.lineTo(px - 12, py + 6); ctx.fill();
  ctx.fillStyle = '#163820';
  ctx.beginPath(); ctx.moveTo(px, py - 10); ctx.lineTo(px + 9, py + 4); ctx.lineTo(px - 9, py + 4); ctx.fill();
}
function drawGrave(x, y) {
  ctx.fillStyle = '#6a7068';
  ctx.fillRect(x * TILE + 11, y * TILE + 10, 10, 14);
  ctx.fillRect(x * TILE + 9, y * TILE + 8, 14, 4);
}
function drawShrine(x, y) {
  const px = x * TILE + 16, py = y * TILE + 16;
  ctx.fillStyle = '#3a3428'; ctx.fillRect(px - 8, py + 4, 16, 8);
  ctx.fillStyle = '#7dffb0';
  ctx.beginPath(); ctx.arc(px, py - 2, 5 + Math.sin(S.time * 3) * 1.2, 0, TAU); ctx.fill();
}
function drawDoor(x, y) {
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(x * TILE + 8, y * TILE + 6, 16, 22);
  ctx.fillStyle = '#7dffb0';
  ctx.fillRect(x * TILE + 14, y * TILE + 14, 4, 4);
}
function drawPois() {
  if (S.dungeon) return;
  if (S.toastT > 0) return;
  ctx.font = '700 10px system-ui';
  ctx.textAlign = 'center';
  for (const p of S.pois) {
    if (!S.explored || !S.explored[p.y * MW + p.x]) continue;
    ctx.fillStyle = 'rgba(232,220,192,.7)';
    ctx.fillText(p.name, (p.x + 0.5) * TILE, p.y * TILE - 6);
  }
}
function drawCorpse(c) {
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(c.x, c.y + 5, 12, 5, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(0.4);
  ctx.fillStyle = '#6a5a48'; ctx.fillRect(-9, -4, 16, 7);
  ctx.fillStyle = '#c8b898'; ctx.beginPath(); ctx.arc(8, -1, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3a3028'; ctx.fillRect(-8, -2, 5, 2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(125,255,176,' + (0.35 + Math.sin(S.time * 4) * 0.15) + ')';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(c.x, c.y, 14, 0, TAU); ctx.stroke();
}
function drawLoot(l) {
  ctx.fillStyle = ['#c8c0b0','#7dffb0','#b48cff','#e8c56b'][l.g.rar] || '#fff';
  ctx.beginPath(); ctx.arc(l.x, l.y + Math.sin(S.time * 5) * 2, 5, 0, TAU); ctx.fill();
}
function shadow(x, y, r) {
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.6, r, r * 0.4, 0, 0, TAU); ctx.fill();
}
function drawPlayer() {
  shadow(S.px, S.py, 13);
  ctx.save();
  ctx.translate(S.px, S.py);
  ctx.scale(S.face * 1.35, 1.35);
  ctx.fillStyle = '#241433';
  ctx.beginPath(); ctx.moveTo(-9, 12); ctx.quadraticCurveTo(-11, 0, -6, -6); ctx.lineTo(6, -6); ctx.quadraticCurveTo(11, 0, 9, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2450';
  ctx.beginPath(); ctx.moveTo(-5, 11); ctx.lineTo(0, -2); ctx.lineTo(5, 11); ctx.fill();
  ctx.fillStyle = '#140e1c';
  ctx.beginPath(); ctx.arc(0, -9, 7.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#0a0810';
  ctx.beginPath(); ctx.moveTo(-8, -8); ctx.quadraticCurveTo(0, -20, 8, -8); ctx.lineTo(6, -4); ctx.quadraticCurveTo(0, -10, -6, -4); ctx.fill();
  ctx.fillStyle = '#7dffb0';
  ctx.fillRect(-3.2, -10, 2.2, 2.2); ctx.fillRect(1.2, -10, 2.2, 2.2);
  ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(13, -18); ctx.stroke();
  ctx.fillStyle = '#efe6c8';
  ctx.beginPath(); ctx.arc(13, -20, 3.4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7dffb0';
  ctx.beginPath(); ctx.arc(13, -20, 2.1 + Math.sin(S.time * 6) * 0.5, 0, TAU); ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.beginPath(); ctx.arc(13, -20, 7, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1;
  if (S.shield) { ctx.strokeStyle = 'rgba(125,255,176,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
function drawMinion(m) {
  shadow(m.x, m.y, m.r);
  ctx.save(); ctx.translate(m.x, m.y); ctx.scale(1.2, 1.2);
  if (m.flash) ctx.globalAlpha = 0.6;
  if (m.kind === 'golem') {
    ctx.fillStyle = '#8a7a58'; ctx.fillRect(-13, -8, 26, 18);
    ctx.fillStyle = m.col; ctx.fillRect(-10, -16, 20, 12);
    ctx.fillStyle = '#7dffb0'; ctx.fillRect(-6, -12, 4, 4); ctx.fillRect(3, -12, 4, 4);
    ctx.fillStyle = '#5a4a30'; ctx.fillRect(-12, 8, 8, 6); ctx.fillRect(4, 8, 8, 6);
  } else if (m.kind === 'wraith') {
    ctx.globalAlpha = 0.72; ctx.fillStyle = m.col;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(10, -4, 7, 12); ctx.quadraticCurveTo(0, 6, -7, 12); ctx.quadraticCurveTo(-10, -4, 0, -14); ctx.fill();
    ctx.fillStyle = '#e8f4ff'; ctx.fillRect(-3, -6, 2, 3); ctx.fillRect(2, -6, 2, 3);
    ctx.globalAlpha = 1;
  } else if (m.kind === 'ghoul') {
    ctx.fillStyle = '#4a6a40'; ctx.beginPath(); ctx.ellipse(0, 3, 10, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = m.col; ctx.beginPath(); ctx.arc(0, -6, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a2814'; ctx.fillRect(-3, -7, 2, 2); ctx.fillRect(2, -7, 2, 2);
    ctx.fillStyle = '#c8e0a0'; ctx.fillRect(-2, -3, 5, 1);
  } else {
    ctx.strokeStyle = '#d8d0b8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-8, 10); ctx.moveTo(6, 2); ctx.lineTo(8, 10); ctx.stroke();
    ctx.fillStyle = '#cfc6ae'; ctx.fillRect(-5, -6, 10, 10);
    ctx.fillStyle = '#2a2418'; ctx.fillRect(-3, -3, 6, 2); ctx.fillRect(-3, 1, 6, 2);
    ctx.fillStyle = '#efe8d8'; ctx.beginPath(); ctx.arc(0, -11, 5.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a1810'; ctx.fillRect(-3, -12, 2, 2); ctx.fillRect(1.5, -12, 2, 2);
    ctx.fillStyle = '#7dffb0'; ctx.fillRect(-2.6, -11.6, 1.2, 1.2); ctx.fillRect(1.9, -11.6, 1.2, 1.2);
    if (m.kind === 'archer') { ctx.strokeStyle = '#c8b890'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(9, -1, 7, -1.1, 1.1); ctx.stroke(); }
  }
  ctx.restore();
  ctx.fillStyle = '#1a1010'; ctx.fillRect(m.x - 8, m.y - m.r - 8, 16, 2);
  ctx.fillStyle = '#7dffb0'; ctx.fillRect(m.x - 8, m.y - m.r - 8, 16 * (m.hp / m.mhp), 2);
}
function drawEnemy(e) {
  shadow(e.x, e.y, e.r);
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(e.boss ? 1.15 : 1.2, e.boss ? 1.15 : 1.2);
  if (e.flash) ctx.globalAlpha = 0.55;
  if (e.boss) {
    ctx.fillStyle = e.col;
    ctx.beginPath(); ctx.arc(0, 0, e.r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a0810';
    ctx.beginPath(); ctx.arc(-6, -4, 3, 0, TAU); ctx.arc(6, -4, 3, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,80,80,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, e.r + 4 + Math.sin(S.time * 4) * 2, 0, TAU); ctx.stroke();
  } else {
    ctx.fillStyle = e.col;
    if (e.kind === 'wolf' || e.kind === 'hound' || e.kind === 'leech') {
      ctx.beginPath(); ctx.ellipse(0, 2, e.r + 2, e.r * 0.7, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(e.r * 0.6, -2, 5, 0, TAU); ctx.fill();
    } else if (e.kind === 'wraithling' || e.kind === 'sandwraith') {
      ctx.globalAlpha = 0.75;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(9, 0, 6, 12); ctx.quadraticCurveTo(0, 6, -6, 12); ctx.quadraticCurveTo(-9, 0, 0, -12); ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.beginPath(); ctx.moveTo(-7, 10); ctx.lineTo(7, 10); ctx.lineTo(5, -2); ctx.lineTo(-5, -2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -7, 5.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a1010'; ctx.fillRect(-3, -8, 2, 2); ctx.fillRect(1.5, -8, 2, 2);
    }
    if (e.elite) { ctx.strokeStyle = '#e8c56b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, e.r + 4, 0, TAU); ctx.stroke(); }
  }
  if (e.curse > 0) { ctx.strokeStyle = '#b48cff'; ctx.beginPath(); ctx.arc(0, 0, e.r + 3, 0, TAU); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#1a1010'; ctx.fillRect(e.x - 10, e.y - e.r - 8, 20, 2);
  ctx.fillStyle = '#ff6a6a'; ctx.fillRect(e.x - 10, e.y - e.r - 8, 20 * (e.hp / e.mhp), 2);
}
function drawNpc(n) {
  shadow(n.x, n.y, 10);
  ctx.fillStyle = '#c8b090';
  ctx.beginPath(); ctx.arc(n.x, n.y - 8, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a3a58';
  ctx.fillRect(n.x - 6, n.y - 2, 12, 12);
  ctx.fillStyle = '#e8c56b';
  ctx.font = '700 10px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(n.name, n.x, n.y - 18);
}

function drawLight() {
  const g = ctx.createRadialGradient(W / 2, H / 2 - 10, 70, W / 2, H / 2, Math.max(W, H) * 0.78);
  const b = S.dungeon ? 0.42 : 0.46;
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.45, 'rgba(4,6,10,' + (b * 0.25) + ')');
  g.addColorStop(1, 'rgba(2,3,8,' + b + ')');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(125,255,176,.04)';
  ctx.fillRect(0, 0, W, H);
}

function drawMinimap() {
  if (S.dungeon) {
    mmx.fillStyle = '#0a0810'; mmx.fillRect(0, 0, 52, 52);
    const sc = 52 / S.dungeon.w;
    for (let y = 0; y < S.dungeon.h; y++) for (let x = 0; x < S.dungeon.w; x++) {
      const t = S.dungeon.tiles[y * S.dungeon.w + x];
      mmx.fillStyle = t === T.WALL ? '#16121c' : t === T.DOOR ? '#7dffb0' : '#3a3428';
      mmx.fillRect(x * sc, y * sc, Math.max(1, sc), Math.max(1, sc));
    }
    mmx.fillStyle = '#7dffb0';
    mmx.fillRect((S.px / TILE) * sc - 1, (S.py / TILE) * sc - 1, 3, 3);
    return;
  }
  if (!S.explored) {
    mmx.fillStyle = '#0a0810'; mmx.fillRect(0, 0, 52, 52);
    return;
  }
  mmx.fillStyle = '#0a0810'; mmx.fillRect(0, 0, 52, 52);
  const sc = 52 / MW;
  for (let y = 0; y < MH; y += 2) for (let x = 0; x < MW; x += 2) {
    if (!S.explored[y * MW + x]) continue;
    const t = S.overTiles[y * MW + x];
    mmx.fillStyle = t === T.WATER ? '#1a3040' : t === T.TREE ? '#14301c' : t === T.PATH ? '#6a5a40' : '#2a3a28';
    mmx.fillRect(x * sc, y * sc, 2, 2);
  }
  mmx.fillStyle = '#7dffb0';
  mmx.fillRect((S.px / TILE) * sc - 1, (S.py / TILE) * sc - 1, 3, 3);
}

/* ---------- UI ---------- */
function toast(title, sub) {
  const el = document.getElementById('toast');
  el.innerHTML = title + (sub ? '<small>' + sub + '</small>' : '');
  el.classList.add('on');
  S.toastT = 2.6;
}
function syncHud() {
  document.getElementById('lvTxt').textContent = 'Lv ' + S.lv + ' Necromancer';
  document.getElementById('armyTxt').textContent = 'Army ' + S.minions.length + '/' + armyCap();
  document.querySelector('#hp i').style.width = (100 * S.hp / S.mhp) + '%';
  document.querySelector('#mp i').style.width = (100 * S.mp / S.mmp) + '%';
  document.querySelector('#xp i').style.width = (100 * S.xp / xpNeed(S.lv)) + '%';
  const q = QUESTS.find(x => x.id === S.quest);
  document.getElementById('questTxt').textContent = q ? q.title : '';
  document.getElementById('coach').innerHTML = S.coach ? '<span>' + S.coach + '</span>' : '';
  for (const sp of SPELLS) {
    const btn = document.getElementById('sp_' + sp.id);
    if (!btn) continue;
    const locked = S.lv < sp.lv || (sp.id === 'nova' && S.lv < 10);
    btn.classList.toggle('lock', locked);
    const cd = S.cds[sp.id] || 0;
    btn.querySelector('.cd').style.transform = 'scaleY(' + (cd > 0 ? clamp(cd / sp.cd, 0, 1) : 0) + ')';
    btn.querySelector('small').textContent = locked ? 'Lv ' + sp.lv : (sp.mp ? sp.mp : '—');
  }
}
function syncChrome() {
  const play = S.scene === 'play' || S.scene === 'dlg';
  document.getElementById('hud').style.display = play ? 'block' : 'none';
  document.getElementById('controls').style.display = S.scene === 'play' ? 'block' : 'none';
  const hub = S.scene === 'title' || S.scene === 'pause' || S.scene === 'dead' || S.scene === 'win';
  document.body.classList.toggle('hubOn', hub);
}
function showOverlay(id, on) { document.getElementById(id).classList.toggle('show', on); }

function buildSpells() {
  const box = document.getElementById('spells');
  box.innerHTML = '';
  for (const sp of SPELLS) {
    const b = document.createElement('button');
    b.className = 'spl'; b.id = 'sp_' + sp.id;
    b.innerHTML = '<span>' + sp.icon + '</span><b>' + sp.name + '</b><small></small><i class="cd"></i>';
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audio(); cast(sp.id); });
    box.appendChild(b);
  }
}

function renderPause(tab) {
  const body = document.getElementById('pauseBody');
  document.querySelectorAll('#pauseTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  if (tab === 'menu') {
    body.innerHTML = '<h2>Vigil</h2><p>Level ' + S.lv + ' · Gold ' + S.gold + ' · Souls raised ' + S.souls + '</p>' +
      '<button class="btn" id="pRes">Resume</button>' +
      '<button class="btn alt" id="pSave">Save now</button>' +
      '<button class="btn alt" id="pMute">Sound: ' + (muted ? 'Off' : 'On') + '</button>' +
      '<button class="btn warn" id="pQuit">Return to title</button>';
    body.querySelector('#pRes').onclick = closePause;
    body.querySelector('#pSave').onclick = () => { saveGame(); toast('Saved', 'The lantern keeps your place'); };
    body.querySelector('#pMute').onclick = () => { toggleMute(); renderPause('menu'); };
    body.querySelector('#pQuit').onclick = () => { saveGame(); location.reload(); };
  } else if (tab === 'talents') {
    let html = '<h2>Rites</h2><p>Unspent rites: ' + S.tp + '</p>';
    for (const school of ['bone','soul','curse']) {
      html += '<p style="color:#7dffb0;letter-spacing:.14em;text-transform:uppercase;font-size:12px;margin-top:10px">' + school + '</p><div class="list">';
      for (const t of TALENTS[school]) {
        const r = talent(t.id);
        html += '<div class="item tal"><div><b>' + t.name + ' · ' + r + '/' + t.max + '</b><span>' + t.desc + '</span></div>' +
          '<button class="buy" data-t="' + t.id + '"' + (S.tp < 1 || r >= t.max ? ' disabled' : '') + '>Bind</button></div>';
      }
      html += '</div>';
    }
    body.innerHTML = html;
    body.querySelectorAll('.buy').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.t;
      const def = [...TALENTS.bone, ...TALENTS.soul, ...TALENTS.curse].find(x => x.id === id);
      if (S.tp < 1 || talent(id) >= def.max) return;
      S.talents[id] = talent(id) + 1; S.tp--;
      S.mmp = 40 + S.lv * 6 + talent('s_mp') * 12 + gearBonus('soul') * 3;
      sfx('ui'); saveGame(); renderPause('talents');
    });
  } else if (tab === 'gear') {
    let html = '<h2>Relics</h2><p>Tap a relic to wear it.</p><div class="list">';
    for (const slot of ['staff','robe','amulet','ring']) {
      const g = S.gear[slot];
      html += '<div class="item on"><b>' + slot + '</b><span>' + (g ? g.name + ' · pow ' + g.pow : 'Empty') + '</span></div>';
    }
    html += '</div><div class="list">';
    S.bag.forEach((g, i) => {
      html += '<button class="item" data-i="' + i + '"><b>' + g.name + '</b><span>' + g.slot + ' · power ' + g.pow + ' · life ' + g.vit + ' · soul ' + g.soul + '</span></button>';
    });
    if (!S.bag.length) html += '<p>No spare relics. Bosses and elites drop them.</p>';
    html += '</div>';
    body.innerHTML = html;
    body.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => {
      const i = +btn.dataset.i, g = S.bag[i];
      const old = S.gear[g.slot];
      S.gear[g.slot] = g; S.bag.splice(i, 1);
      if (old) S.bag.push(old);
      S.mhp = 80 + S.lv * 10 + gearBonus('vit') * 4;
      S.mmp = 40 + S.lv * 6 + talent('s_mp') * 12 + gearBonus('soul') * 3;
      S.hp = Math.min(S.hp, S.mhp);
      saveGame(); renderPause('gear');
    });
  } else {
    let html = '<h2>Oaths</h2><div class="list">';
    for (const q of QUESTS) {
      const done = QUESTS.findIndex(x => x.id === q.id) < QUESTS.findIndex(x => x.id === S.quest);
      html += '<div class="item' + (q.id === S.quest ? ' on' : '') + (done ? '' : '') + '"><b>' + q.title + '</b><span>' + q.text + '</span></div>';
    }
    html += '</div>';
    body.innerHTML = html;
  }
}
function openPause() {
  if (S.scene !== 'play') return;
  S.paused = true; S.scene = 'pause';
  showOverlay('pause', true); renderPause('menu'); syncChrome(); saveGame();
}
function closePause() {
  S.paused = false; S.scene = 'play';
  showOverlay('pause', false); syncChrome();
}
function showWin() {
  S.scene = 'win';
  document.getElementById('win').classList.add('show');
  syncChrome();
}

/* ---------- save ---------- */
function saveGame() {
  if (!S.tiles || S.scene === 'title' || S.scene === 'intro') return;
  const payload = {
    v: VER, seed: S.seed, px: S.dungeon ? (S._ox || S.px) : S.px, py: S.dungeon ? (S._oy || S.py) : S.py,
    hp: S.hp, mp: S.mp, xp: S.xp, lv: S.lv, gold: S.gold, souls: S.souls,
    talents: S.talents, tp: S.tp, gear: S.gear, bag: S.bag, quest: S.quest, flags: S.flags,
    explored: S.explored ? Array.from(S.explored) : [],
    shrine: S.shrine, playT: S.playT, won: S.won,
    minions: S.minions.map(m => ({ kind: m.kind, hp: m.hp })),
    inDungeon: S.dungeon ? S.dungeon.id : null
  };
  if (!S.dungeon) { payload.px = S.px; payload.py = S.py; }
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(payload)); } catch (e) {}
}
function loadSave() {
  try {
    const o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (o && o.v === VER) return o;
  } catch (e) {}
  return null;
}
function applySave(o) {
  S.seed = o.seed; genOverworld(S.seed);
  S.explored = new Uint8Array(MW * MH);
  if (o.explored) for (let i = 0; i < o.explored.length && i < S.explored.length; i++) S.explored[i] = o.explored[i];
  S.px = o.px; S.py = o.py; S.lv = o.lv; S.xp = o.xp; S.gold = o.gold; S.souls = o.souls || 0;
  S.talents = o.talents || {}; S.tp = o.tp || 0; S.gear = o.gear || S.gear; S.bag = o.bag || [];
  S.quest = o.quest || 'q0'; S.flags = o.flags || {}; S.shrine = o.shrine || S.shrine;
  S.playT = o.playT || 0; S.won = !!o.won;
  S.mhp = 80 + S.lv * 10 + gearBonus('vit') * 4;
  S.mmp = 40 + S.lv * 6 + talent('s_mp') * 12 + gearBonus('soul') * 3;
  S.hp = Math.min(o.hp || S.mhp, S.mhp); S.mp = Math.min(o.mp || S.mmp, S.mmp);
  S.minions = (o.minions || []).map(m => makeMinion(m.kind, S.px, S.py));
  S.minions.forEach((m, i) => { m.hp = Math.min(m.mhp, o.minions[i].hp || m.mhp); });
  spawnNpcs();
  if (o.inDungeon) enterDungeon(o.inDungeon);
}

function startNew() {
  S.seed = (Math.random() * 1e9) | 0;
  genOverworld(S.seed);
  S.explored = new Uint8Array(MW * MH);
  S.dungeon = null;
  S.tiles = S.overTiles; S.biome = S.overBiome;
  S.lv = 1; S.xp = 0; S.gold = 4; S.souls = 0; S.tp = 0; S.talents = {};
  S.gear = { staff:null, robe:null, amulet:null, ring:null }; S.bag = [];
  S.quest = 'q0'; S.flags = {}; S.won = false; S.playT = 0;
  S.mhp = 80; S.mmp = 40; S.hp = 80; S.mp = 40;
  S.minions = []; S.enemies = []; S.corpses = []; S.shots = []; S.parts = []; S.loot = [];
  S.shrine = { x:56, y:90 };
  S.px = 56.5 * TILE; S.py = 99.2 * TILE;
  S.coach = 'Drag the left side to walk. A corpse waits in the barrow.';
  spawnNpcs();
  enterDungeon('barrow');
  S.corpses.push({ x: S.px + 28, y: S.py - 10, kind: 'skeleton', t: 999, elite: false });
  S.corpses.push({ x: S.px - 24, y: S.py + 16, kind: 'skeleton', t: 999, elite: false });
  S.enemies.push(makeEnemy('robber', S.px + 70, S.py - 40, 1));
  S.enemies.push(makeEnemy('robber', S.px - 60, S.py - 50, 1));
  S.scene = 'play';
  showOverlay('title', false); showOverlay('intro', false);
  syncChrome();
  saveGame();
}

function continueGame() {
  const o = loadSave();
  if (!o) return startNew();
  applySave(o);
  S.scene = 'play';
  showOverlay('title', false);
  syncChrome();
  toast('The vigil resumes', 'Level ' + S.lv);
}

const INTRO = [
  ['The rope broke', 'They hanged you at dusk for listening to the dead. The rope snapped. The graves did not.'],
  ['Ashen Barrow', 'You wake among the unburied. A voice like dry leaves says: Raise them. The living forgot us.'],
  ['Vespermoor', 'The Church of the Living Flame burned the grave-tenders. Their crypts still keep a crown. Take it.']
];
function showIntro() {
  S.introI = 0; S.scene = 'intro';
  showOverlay('title', false); showOverlay('intro', true);
  paintIntro(); syncChrome();
}
function paintIntro() {
  document.getElementById('introH').textContent = INTRO[S.introI][0];
  document.getElementById('introP').textContent = INTRO[S.introI][1];
  document.getElementById('introGo').textContent = S.introI === INTRO.length - 1 ? 'Rise' : 'Continue';
}

function toggleMute() {
  muted = !muted;
  try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
  if (master) master.gain.value = muted ? 0 : 0.22;
  document.getElementById('bMute').textContent = 'Sound: ' + (muted ? 'Off' : 'On');
}

/* ---------- input ---------- */
function bind() {
  const zone = document.getElementById('stickZone');
  const stickEl = document.getElementById('stick');
  const knob = stickEl.querySelector('i');
  const setStick = (cx, cy) => {
    const dx = cx - stick.ox, dy = cy - stick.oy;
    const m = Math.hypot(dx, dy), max = 46;
    const k = m > max ? max / m : 1;
    stick.dx = (dx * k) / max; stick.dy = (dy * k) / max;
    knob.style.transform = 'translate(' + (dx * k) + 'px,' + (dy * k) + 'px)';
  };
  zone.addEventListener('pointerdown', e => {
    if (S.scene !== 'play') return;
    audio();
    stick.on = true; stick.id = e.pointerId;
    stick.ox = e.clientX; stick.oy = e.clientY;
    stickEl.style.display = 'block';
    stickEl.style.left = e.clientX + 'px';
    stickEl.style.top = e.clientY + 'px';
    knob.style.transform = 'translate(0,0)';
    zone.setPointerCapture(e.pointerId);
  });
  zone.addEventListener('pointermove', e => { if (stick.on && e.pointerId === stick.id) setStick(e.clientX, e.clientY); });
  const end = e => {
    if (e.pointerId !== stick.id) return;
    stick.on = false; stick.dx = stick.dy = 0; stickEl.style.display = 'none';
  };
  zone.addEventListener('pointerup', end);
  zone.addEventListener('pointercancel', end);

  document.getElementById('raiseBtn').onclick = () => { audio(); raiseAction(); };
  document.getElementById('actBtn').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audio(); doAct(); });
  document.getElementById('pauseBtn').onclick = () => { audio(); openPause(); };
  document.getElementById('cmdFollow').onclick = () => setCmd('follow');
  document.getElementById('cmdAttack').onclick = () => setCmd('attack');
  document.getElementById('cmdHold').onclick = () => setCmd('hold');
  document.getElementById('bNew').onclick = () => { audio(); showIntro(); };
  document.getElementById('bCont').onclick = () => { audio(); continueGame(); };
  document.getElementById('bMute').onclick = () => { audio(); toggleMute(); };
  document.getElementById('introGo').onclick = () => {
    audio();
    if (S.introI < INTRO.length - 1) { S.introI++; paintIntro(); }
    else startNew();
  };
  document.getElementById('dlgGo').onclick = dlgNext;
  document.getElementById('bRise').onclick = respawn;
  document.getElementById('bWin').onclick = () => { document.getElementById('win').classList.remove('show'); S.scene = 'play'; syncChrome(); };
  document.querySelectorAll('#pauseTabs button').forEach(b => b.onclick = () => renderPause(b.dataset.tab));

  addEventListener('keydown', e => {
    keys[e.key] = true;
    if (e.key === 'Escape') { if (S.scene === 'pause') closePause(); else openPause(); }
    if (e.key === ' ') { e.preventDefault(); raiseAction(); }
    if (e.key === 'e' || e.key === 'E') doAct();
    if (e.key === '1') cast('dart');
    if (e.key === '2') cast('drain');
    if (e.key === '3') cast('spear');
    if (e.key === '4') cast('curse');
    if (e.key === '5') cast('boom');
    if (e.key === '6') cast('nova');
  });
  addEventListener('keyup', e => { keys[e.key] = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
  addEventListener('pagehide', saveGame);
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (S.scene === 'play') e.preventDefault(); }, { passive: false });
}
function setCmd(c) {
  S.cmd = c;
  if (c === 'hold') S.minions.forEach(m => { m.hx = m.x; m.hy = m.y; });
  document.getElementById('cmdFollow').classList.toggle('on', c === 'follow');
  document.getElementById('cmdAttack').classList.toggle('on', c === 'attack');
  document.getElementById('cmdHold').classList.toggle('on', c === 'hold');
  sfx('ui');
}

/* ---------- boot ---------- */
function boot() {
  buildSpells();
  bind();
  document.getElementById('bMute').textContent = 'Sound: ' + (muted ? 'Off' : 'On');
  const sav = loadSave();
  if (sav) {
    document.getElementById('bCont').hidden = false;
    document.getElementById('bContS').textContent = 'Level ' + sav.lv + ' · ' + (QUESTS.find(q => q.id === sav.quest) || {}).title;
  }
  document.getElementById('hud').style.display = 'none';
  document.getElementById('controls').style.display = 'none';
  document.body.classList.add('hubOn');
  let last = performance.now();
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    S.time += S.scene === 'play' ? 0 : dt;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
boot();

})();
