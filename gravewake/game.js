/* Gravewake: The Pale Host — Lantern Hall */
(() => {
'use strict';

const SAVE_KEY = 'lanternhall_gravewake';
const TILE = 32;
const WORLD = 168;
const CHUNK = 12;
const DPR_CAP = 2;

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

function hash(n) {
  n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function h2(x, y, s) { return hash((x * 374761393 + y * 668265263 + s * 1274126177) | 0); }
function noise(x, y, s) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h2(x0, y0, s), b = h2(x0 + 1, y0, s), c = h2(x0, y0 + 1, s), d = h2(x0 + 1, y0 + 1, s);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function fbm(x, y, s) {
  return noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 9) * 0.3 + noise(x * 4.3, y * 4.3, s + 17) * 0.15;
}

const BIOMES = {
  hearth: { id: 'hearth', name: 'Hearthfen', lv: 1, grass: '#243428', dirt: '#3a3226', accent: '#3d5340', fog: 'rgba(20,36,30,.18)' },
  mire: { id: 'mire', name: 'Whisper Mire', lv: 4, grass: '#1c2c2a', dirt: '#24302c', accent: '#1a3a38', fog: 'rgba(16,40,40,.28)' },
  ash: { id: 'ash', name: 'Ashenreach', lv: 7, grass: '#2c2824', dirt: '#3a3028', accent: '#4a3024', fog: 'rgba(40,24,16,.22)' },
  wood: { id: 'wood', name: 'Moonwood', lv: 6, grass: '#1a2824', dirt: '#24302a', accent: '#1e3430', fog: 'rgba(12,24,28,.26)' },
  oss: { id: 'oss', name: 'Ossuary Heights', lv: 10, grass: '#2e2c28', dirt: '#3c3830', accent: '#4a463c', fog: 'rgba(30,28,24,.2)' },
  sanct: { id: 'sanct', name: 'Sainted March', lv: 13, grass: '#2a2c30', dirt: '#3a3c40', accent: '#4a4c52', fog: 'rgba(28,30,36,.24)' }
};

const SPELLS = {
  spear: { id: 'spear', name: 'SPEAR', full: 'Bone Spear', mana: 8, cd: 0.55, unlock: 1, desc: 'A shard of grave-bone flies to the nearest foe.' },
  drain: { id: 'drain', name: 'DRAIN', full: 'Drain Life', mana: 14, cd: 2.4, unlock: 3, desc: 'Siphon vitality from a nearby enemy.' },
  armor: { id: 'armor', name: 'ARMOR', full: 'Bone Armor', mana: 16, cd: 8, unlock: 4, desc: 'Ribs of pale bone knit around you.' },
  blast: { id: 'blast', name: 'BLAST', full: 'Corpse Explosion', mana: 18, cd: 3.2, unlock: 5, desc: 'Detonate a nearby corpse in a ring of force.' },
  curse: { id: 'curse', name: 'CURSE', full: 'Frailty', mana: 12, cd: 4.5, unlock: 7, desc: 'Hex foes so they take heavier wounds.' },
  grasp: { id: 'grasp', name: 'GRASP', full: 'Grave Grasp', mana: 15, cd: 5.5, unlock: 9, desc: 'Hands of earth seize and slow the living.' }
};

const TALENTS = [
  { id: 'host1', tree: 'Grave', name: 'Wider Host', max: 3, desc: '+1 army cap', req: 0 },
  { id: 'host2', tree: 'Grave', name: 'Bound Bones', max: 3, desc: 'Minions gain health', req: 1 },
  { id: 'ghoul', tree: 'Grave', name: 'Ghoul Rite', max: 1, desc: 'Raise ghouls from beasts', req: 2 },
  { id: 'wraith', tree: 'Grave', name: 'Pale Veil', max: 1, desc: 'Raise wraiths from hexed dead', req: 4 },
  { id: 'golem', tree: 'Grave', name: 'Ossuary Colossus', max: 1, desc: 'Raise bone golems from champions', req: 6 },
  { id: 'blood1', tree: 'Blood', name: 'Thirst', max: 3, desc: 'Drain Life heals more', req: 0 },
  { id: 'blood2', tree: 'Blood', name: 'Well of Night', max: 3, desc: 'Faster mana return', req: 1 },
  { id: 'blood3', tree: 'Blood', name: 'Shared Pulse', max: 2, desc: 'Minions siphon a little life', req: 3 },
  { id: 'bone1', tree: 'Bone', name: 'Sharpened Relics', max: 3, desc: 'Bone Spear hits harder', req: 0 },
  { id: 'bone2', tree: 'Bone', name: 'Twin Shards', max: 1, desc: 'Spear splits toward a second foe', req: 3 },
  { id: 'bone3', tree: 'Bone', name: 'Marrow Plate', max: 2, desc: 'Bone Armor lasts longer', req: 2 },
  { id: 'hex1', tree: 'Hex', name: 'Lingering Hex', max: 3, desc: 'Curses last longer', req: 2 },
  { id: 'hex2', tree: 'Hex', name: 'Wide Ruin', max: 2, desc: 'Corpse Explosion grows', req: 3 },
  { id: 'hex3', tree: 'Hex', name: 'Soul Tithe', max: 2, desc: 'More XP from the fallen', req: 1 }
];

const GEAR_POOL = [
  { slot: 'staff', name: 'Yew Staff', atk: 2, mag: 3, hp: 0 },
  { slot: 'staff', name: 'Ossuary Rod', atk: 3, mag: 6, hp: 4 },
  { slot: 'staff', name: 'Lantern Crook', atk: 4, mag: 9, hp: 8 },
  { slot: 'robe', name: 'Gravewrap', atk: 0, mag: 1, hp: 10 },
  { slot: 'robe', name: 'Fen Shroud', atk: 0, mag: 3, hp: 18 },
  { slot: 'robe', name: 'Pale Vestment', atk: 1, mag: 5, hp: 28 },
  { slot: 'ring', name: 'Bone Circlet', atk: 1, mag: 2, hp: 4 },
  { slot: 'ring', name: 'Mire Band', atk: 1, mag: 4, hp: 8 },
  { slot: 'ring', name: 'Saint\'s Nail', atk: 2, mag: 6, hp: 10 },
  { slot: 'charm', name: 'Clay Token', atk: 0, mag: 1, hp: 6 },
  { slot: 'charm', name: 'Wisp Bead', atk: 1, mag: 3, hp: 8 },
  { slot: 'charm', name: 'Host Sigil', atk: 2, mag: 4, hp: 12 }
];

const FOES = {
  bandit: { name: 'Fen Bandit', hp: 28, atk: 6, spd: 52, xp: 12, gold: 4, r: 11, raise: 'skel', col: '#6a4a32' },
  wolf: { name: 'Mire Wolf', hp: 22, atk: 7, spd: 70, xp: 11, gold: 2, r: 10, raise: 'ghoul', col: '#4a4038' },
  drowned: { name: 'Drowned', hp: 36, atk: 8, spd: 40, xp: 16, gold: 5, r: 12, raise: 'skel', col: '#3a5854' },
  cult: { name: 'Ash Cultist', hp: 32, atk: 9, spd: 48, xp: 18, gold: 7, r: 11, raise: 'wraith', col: '#6a3830' },
  knight: { name: 'March Knight', hp: 54, atk: 12, spd: 44, xp: 26, gold: 10, r: 13, raise: 'skel', col: '#5a5c64' },
  inquis: { name: 'Inquisitor', hp: 48, atk: 13, spd: 50, xp: 28, gold: 12, r: 12, raise: 'wraith', col: '#c8c0a8' },
  brute: { name: 'Grave Brute', hp: 80, atk: 14, spd: 36, xp: 34, gold: 14, r: 15, raise: 'golem', col: '#4a4438' }
};

const BOSSES = {
  warden: { name: 'Warden Halric', title: 'Keeper of the First Crypt', hp: 280, atk: 16, spd: 42, xp: 120, gold: 40, r: 18, raise: 'golem', col: '#8a8070' },
  silt: { name: 'Mother Silt', title: 'Tithe of the Mire', hp: 340, atk: 18, spd: 38, xp: 150, gold: 50, r: 18, raise: 'wraith', col: '#3a6a62' },
  voss: { name: 'Captain Voss', title: 'Ashen Banner', hp: 400, atk: 20, spd: 46, xp: 180, gold: 60, r: 17, raise: 'golem', col: '#8a4030' },
  aurelle: { name: 'Saint Aurelle', title: 'The Living Light', hp: 620, atk: 24, spd: 44, xp: 320, gold: 120, r: 20, raise: 'wraith', col: '#e8d8a8' }
};

const MINIONS = {
  skel: { name: 'Skeleton', hp: 34, atk: 7, spd: 58, r: 10, cost: 1, col: '#d8d0c0' },
  ghoul: { name: 'Ghoul', hp: 42, atk: 9, spd: 66, r: 11, cost: 1, col: '#7a8a62' },
  wraith: { name: 'Wraith', hp: 28, atk: 11, spd: 74, r: 11, cost: 1, col: '#9ad8d0' },
  golem: { name: 'Bone Golem', hp: 90, atk: 14, spd: 40, r: 16, cost: 2, col: '#c8bca0' }
};

const QUESTS = [
  { id: 'q1', name: 'The Last Lantern', hint: 'Speak with Ilya at the shrine.', doneHint: 'Ilya waits by the lantern.' },
  { id: 'q2', name: 'Wake the Yard', hint: 'Defeat the fen bandits and raise three of the fallen.', doneHint: 'Raise three fallen in Hearthfen.' },
  { id: 'q3', name: 'The Unquiet Mill', hint: 'Find the ruined mill north of the yard and recover Ilya\'s ledger.', doneHint: 'Search the ruined mill.' },
  { id: 'q4', name: 'First Crypt', hint: 'Enter the crypt east of Hearthfen and face Warden Halric.', doneHint: 'Clear the First Crypt.' },
  { id: 'q5', name: 'Mire Tithe', hint: 'Travel west into Whisper Mire and end Mother Silt.', doneHint: 'Defeat Mother Silt.' },
  { id: 'q6', name: 'Ashen Banners', hint: 'March south to Ashenreach and break Captain Voss.', doneHint: 'Defeat Captain Voss.' },
  { id: 'q7', name: 'The Pale Throne', hint: 'Climb Ossuary Heights, then face Saint Aurelle in the Sainted March.', doneHint: 'Face Saint Aurelle.' }
];

/* ---------- audio ---------- */
let AC = null, master = null, muted = false;
function ac() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain();
      master.gain.value = muted ? 0 : 0.7;
      master.connect(AC.destination);
    } catch (e) { AC = null; }
  }
  if (AC && AC.state !== 'running') AC.resume();
  return AC;
}
function tone(freq, dur, type, vol, slide) {
  const a = ac(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), a.currentTime + dur);
  g.gain.value = vol || 0.08;
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g); g.connect(master); o.start(); o.stop(a.currentTime + dur);
}
function noiseBurst(dur, vol) {
  const a = ac(); if (!a || muted) return;
  const n = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(); src.buffer = n;
  const g = a.createGain(); g.gain.value = vol || 0.06;
  src.connect(g); g.connect(master); src.start();
}
const SFX = {
  step: () => noiseBurst(0.04, 0.02),
  spear: () => { tone(420, 0.12, 'triangle', 0.06, 180); },
  raise: () => { tone(180, 0.35, 'sine', 0.08, 320); tone(90, 0.4, 'triangle', 0.05, 140); },
  drain: () => tone(240, 0.28, 'sawtooth', 0.04, 80),
  blast: () => { noiseBurst(0.22, 0.1); tone(80, 0.25, 'square', 0.05, 40); },
  hit: () => noiseBurst(0.06, 0.05),
  hurt: () => tone(140, 0.16, 'square', 0.05, 70),
  ui: () => tone(520, 0.08, 'sine', 0.04),
  lv: () => { tone(392, 0.12, 'triangle', 0.06); setTimeout(() => tone(523, 0.16, 'triangle', 0.06), 90); },
  quest: () => { tone(330, 0.14, 'sine', 0.05); setTimeout(() => tone(494, 0.18, 'sine', 0.05), 100); }
};

/* ---------- save ---------- */
function defSave() {
  return {
    v: 1, seed: (Math.random() * 1e9) | 0,
    x: 0, y: 0, hp: 80, mana: 50, xp: 0, lv: 1, gold: 12, tp: 0,
    talents: {}, spells: ['spear'], hotbar: ['spear', null, null, null],
    inv: [], equip: { staff: null, robe: null, ring: null, charm: null },
    army: [], quest: 'q1', flags: {}, explored: {}, kills: 0, raises: 0,
    time: 0, muted: false, tut: 0, inDun: null
  };
}
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!s || s.v !== 1) return null;
    const d = defSave();
    Object.assign(d, s);
    d.talents = Object.assign({}, s.talents || {});
    d.flags = Object.assign({}, s.flags || {});
    d.explored = Object.assign({}, s.explored || {});
    d.equip = Object.assign({ staff: null, robe: null, ring: null, charm: null }, s.equip || {});
    d.inv = Array.isArray(s.inv) ? s.inv : [];
    d.army = Array.isArray(s.army) ? s.army : [];
    d.spells = Array.isArray(s.spells) ? s.spells : ['spear'];
    d.hotbar = Array.isArray(s.hotbar) ? s.hotbar : ['spear', null, null, null];
    return d;
  } catch (e) { return null; }
}
function writeSave(s) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {}
}

/* ---------- world ---------- */
let seed = 1;
const pois = [];
const chunkCache = new Map();

function biomeAt(tx, ty) {
  const nx = tx / WORLD, ny = ty / WORLD;
  const n = fbm(tx * 0.035, ty * 0.035, seed);
  if (ny < 0.18 && nx > 0.58) return BIOMES.sanct;
  if (ny < 0.34) return BIOMES.oss;
  if (nx < 0.30) return BIOMES.mire;
  if (nx > 0.70 && ny < 0.64) return BIOMES.wood;
  if (ny > 0.80 && nx < 0.58 && n > 0.32) return BIOMES.ash;
  return BIOMES.hearth;
}

function makePois() {
  pois.length = 0;
  const add = (id, name, kind, tx, ty, extra) => pois.push(Object.assign({ id, name, kind, tx, ty }, extra || {}));
  add('shrine', 'Last Lantern', 'shrine', 84, 118);
  add('yard', 'Hearthfen Yard', 'grave', 92, 108);
  add('mill', 'Ruined Mill', 'ruin', 78, 96);
  add('crypt1', 'First Crypt', 'dungeon', 104, 112, { boss: 'warden' });
  add('mire', 'Silt Altar', 'boss', 38, 78, { boss: 'silt' });
  add('wood', 'Moonwood Circle', 'grave', 128, 86);
  add('ash', 'Ashen Keep', 'boss', 62, 148, { boss: 'voss' });
  add('oss', 'Ossuary Gate', 'grave', 112, 42);
  add('throne', 'Sainted March', 'boss', 132, 22, { boss: 'aurelle' });
  add('grave2', 'Fen Graves', 'grave', 70, 124);
  add('ruin2', 'Burned Hamlet', 'ruin', 96, 138);
  add('crypt2', 'Mire Crypt', 'dungeon', 46, 64, { boss: null });
  add('crypt3', 'Ash Crypt', 'dungeon', 54, 154, { boss: null });
}

function poiAt(tx, ty, r) {
  r = r || 3;
  for (const p of pois) if (Math.abs(p.tx - tx) <= r && Math.abs(p.ty - ty) <= r) return p;
  return null;
}

function onPath(tx, ty) {
  const home = pois[0];
  if (!home) return false;
  for (const p of pois) {
    const steps = Math.max(Math.abs(p.tx - home.tx), Math.abs(p.ty - home.ty), 1);
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(home.tx + (p.tx - home.tx) * i / steps);
      const y = Math.round(home.ty + (p.ty - home.ty) * i / steps);
      if (Math.abs(x - tx) + Math.abs(y - ty) <= 1) return true;
    }
  }
  return false;
}

function tileKind(tx, ty) {
  if (tx < 1 || ty < 1 || tx >= WORLD - 1 || ty >= WORLD - 1) return 'wall';
  const p = poiAt(tx, ty, 4);
  if (p) {
    const dx = tx - p.tx, dy = ty - p.ty;
    if (p.kind === 'shrine' && Math.abs(dx) <= 1 && Math.abs(dy) <= 1) return 'shrine';
    if (p.kind === 'dungeon' && dx === 0 && dy === 0) return 'door';
    if (p.kind === 'ruin' && Math.abs(dx) <= 2 && Math.abs(dy) <= 2 && (Math.abs(dx) === 2 || Math.abs(dy) === 2) && h2(tx, ty, seed) > 0.35) return 'wall';
    if (p.kind === 'grave' && h2(tx, ty, seed + 4) > 0.62) return 'grave';
    if (p.kind === 'boss' && dx === 0 && dy === 0) return 'altar';
  }
  if (onPath(tx, ty)) return 'dirt';
  const b = biomeAt(tx, ty);
  const n = fbm(tx * 0.08, ty * 0.08, seed + 11);
  if (b.id === 'mire' && n < 0.32) return 'water';
  if (n > 0.78) return 'tree';
  if (n < 0.22) return 'dirt';
  return 'grass';
}

function walkable(tx, ty) {
  const k = tileKind(tx, ty);
  return k !== 'wall' && k !== 'tree' && k !== 'water';
}

function chunkKey(cx, cy) { return cx + ',' + cy; }
function bakeChunk(cx, cy) {
  const cv = document.createElement('canvas');
  cv.width = CHUNK * TILE; cv.height = CHUNK * TILE;
  const g = cv.getContext('2d');
  for (let y = 0; y < CHUNK; y++) {
    for (let x = 0; x < CHUNK; x++) {
      const tx = cx * CHUNK + x, ty = cy * CHUNK + y;
      const b = biomeAt(tx, ty);
      const k = tileKind(tx, ty);
      const px = x * TILE, py = y * TILE;
      const v = h2(tx, ty, seed + 21);
      g.fillStyle = k === 'dirt' || k === 'shrine' || k === 'altar' ? b.dirt : b.grass;
      g.fillRect(px, py, TILE + 0.5, TILE + 0.5);
      g.fillStyle = 'rgba(255,255,255,' + (0.01 + v * 0.025) + ')';
      g.fillRect(px + 4, py + 6, 10, 4);
      if (k === 'grass') {
        g.fillStyle = b.accent;
        g.fillRect(px + 6 + v * 10, py + 18, 2, 6);
        g.fillRect(px + 18, py + 8 + v * 8, 2, 5);
      }
      if (k === 'water') {
        g.fillStyle = '#143432'; g.fillRect(px, py, TILE, TILE);
        g.fillStyle = 'rgba(140,220,210,.16)'; g.fillRect(px + 3, py + 8 + v * 10, 22, 3);
        g.fillStyle = 'rgba(20,50,48,.5)'; g.fillRect(px, py + 28, TILE, 4);
      } else if (k === 'tree') {
        g.fillStyle = '#1a1410'; g.fillRect(px + 14, py + 18, 5, 12);
        g.fillStyle = b.id === 'ash' ? '#3a2a22' : b.accent;
        g.beginPath(); g.ellipse(px + 16, py + 14, 13, 11, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(180,220,190,.12)';
        g.beginPath(); g.ellipse(px + 12, py + 11, 5, 4, 0, 0, 7); g.fill();
      } else if (k === 'wall') {
        g.fillStyle = '#4a4036'; g.fillRect(px + 1, py + 3, 30, 26);
        g.fillStyle = '#2c261f'; g.fillRect(px + 1, py + 3, 30, 5);
        g.strokeStyle = 'rgba(0,0,0,.25)'; g.strokeRect(px + 4, py + 10, 10, 8); g.strokeRect(px + 17, py + 16, 10, 8);
      } else if (k === 'grave') {
        g.fillStyle = '#7a7568'; g.fillRect(px + 10, py + 9, 12, 16);
        g.fillStyle = '#9a9486'; g.fillRect(px + 8, py + 8, 16, 5);
        g.fillStyle = '#5a564c'; g.fillRect(px + 14, py + 12, 3, 8);
      } else if (k === 'shrine') {
        g.fillStyle = '#2a2420'; g.fillRect(px + 7, py + 18, 18, 10);
        g.fillStyle = '#3a3228'; g.fillRect(px + 13, py + 10, 6, 12);
        g.fillStyle = '#8fe0c4'; g.beginPath(); g.arc(px + 16, py + 10, 6, 0, 7); g.fill();
        g.fillStyle = 'rgba(143,224,196,.25)'; g.beginPath(); g.arc(px + 16, py + 10, 11, 0, 7); g.fill();
      } else if (k === 'door') {
        g.fillStyle = '#1a1612'; g.fillRect(px + 5, py + 4, 22, 24);
        g.fillStyle = '#3a342c'; g.fillRect(px + 7, py + 6, 18, 20);
        g.fillStyle = '#8fe0c4'; g.fillRect(px + 14, py + 14, 4, 7);
      } else if (k === 'altar') {
        g.fillStyle = '#4a4034'; g.fillRect(px + 5, py + 14, 22, 12);
        g.fillStyle = '#e8c98a'; g.fillRect(px + 11, py + 8, 10, 8);
      }
    }
  }
  return cv;
}
function getChunk(cx, cy) {
  const k = chunkKey(cx, cy);
  let c = chunkCache.get(k);
  if (!c) {
    c = bakeChunk(cx, cy);
    chunkCache.set(k, c);
    if (chunkCache.size > 48) {
      const first = chunkCache.keys().next().value;
      chunkCache.delete(first);
    }
  }
  return c;
}

/* ---------- dungeon ---------- */
function makeDungeon(id, bossId) {
  const w = 21, h = 28;
  const tiles = [];
  for (let y = 0; y < h; y++) {
    tiles[y] = [];
    for (let x = 0; x < w; x++) tiles[y][x] = (x === 0 || y === 0 || x === w - 1 || y === h - 1) ? 1 : 0;
  }
  for (let i = 0; i < 18; i++) {
    const x = 2 + ((h2(i, 3, seed + id.length) * (w - 4)) | 0);
    const y = 3 + ((h2(i, 7, seed + 9) * (h - 8)) | 0);
    if (y > 4 && y < h - 4) tiles[y][x] = 1;
  }
  tiles[h - 3][10] = 2;
  tiles[2][10] = 3;
  return { id, w, h, tiles, bossId, foes: [], cleared: false };
}

/* ---------- game state ---------- */
const cv = $('c');
const ctx = cv.getContext('2d');
const mm = $('mm');
const mmx = mm.getContext('2d');
let W = 390, H = 844, DPR = 1;
let SAVE = loadSave();
let G = null;
let scene = 'title';
let last = 0;
let toastT = 0;
let bannerT = 0;
let saveT = 0;
let cam = { x: 0, y: 0 };
let stick = { on: false, id: null, dx: 0, dy: 0, ox: 0, oy: 0 };
let keys = {};
let dlgQ = [];
let menuTab = 'play';

function resize() {
  DPR = Math.min(DPR_CAP, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
resize();
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));

function stats() {
  const s = G.s;
  let mag = 6 + s.lv * 1.4, atk = 4 + s.lv * 0.6, hp = 80 + s.lv * 10, mana = 50 + s.lv * 5;
  let regen = 3.2 + (s.talents.blood2 || 0) * 0.7;
  for (const slot of ['staff', 'robe', 'ring', 'charm']) {
    const it = s.equip[slot];
    if (!it) continue;
    mag += it.mag || 0; atk += it.atk || 0; hp += it.hp || 0;
  }
  const cap = 3 + Math.floor(s.lv / 3) + (s.talents.host1 || 0);
  return { mag, atk, maxHp: hp, maxMana: mana, regen, cap };
}

function armyUsed() {
  const list = (G && G.minions && G.minions.length) ? G.minions : ((G && G.s && G.s.army) || []);
  return list.reduce((n, m) => n + (MINIONS[m.type] ? MINIONS[m.type].cost : 1), 0);
}

function xpNeed(lv) { return Math.round(36 + lv * 22 + lv * lv * 3); }

function toast(a, b, d) {
  const e = $('toast');
  e.innerHTML = a + (b ? '<small>' + b + '</small>' : '');
  e.classList.add('on');
  toastT = d || 1.8;
}
function banner(a, b) {
  const e = $('banner');
  e.querySelector('b').textContent = a;
  e.querySelector('small').textContent = b || '';
  e.classList.add('on');
  bannerT = 2.2;
}

function setScene(s) {
  scene = s;
  document.body.classList.toggle('playing', s === 'play');
  document.body.classList.toggle('hubOn', s === 'title' || s === 'menu');
  $('title').classList.toggle('hide', s !== 'title');
  $('menu').classList.toggle('hide', s !== 'menu');
}

function persist() {
  if (!G) return;
  const s = G.s;
  s.x = G.p.x; s.y = G.p.y; s.hp = G.p.hp; s.mana = G.p.mana;
  s.army = G.minions.map((m) => ({ type: m.type, hp: m.hp, name: m.name }));
  s.time = G.time;
  s.inDun = G.dun ? G.dun.id : null;
  writeSave(s);
}

function newGame() {
  chunkCache.clear();
  SAVE = defSave();
  seed = SAVE.seed;
  makePois();
  startPlay(SAVE, true);
  queueDlg([
    ['Ilya of the Last Lantern', 'You came back to the graves. Good. The living church wants us quiet, but the dead still remember kindness.'],
    ['Ilya', 'Walk the yard. When a foe falls, stand close and Raise them. They will follow if you ask.'],
    ['Ilya', 'Grow the host. Learn the old arts. The Saint hunts our kind in the north. We will be ready.']
  ]);
  G.s.flags.metIlya = 1;
  G.s.quest = 'q2';
}

function continueGame() {
  const s = loadSave();
  if (!s) return newGame();
  SAVE = s;
  seed = s.seed;
  makePois();
  startPlay(s, false);
}

function startPlay(s, fresh) {
  const stStart = { x: (pois[0].tx + 0.5) * TILE, y: (pois[0].ty + 1.6) * TILE };
  G = {
    s,
    time: s.time || 0,
    p: {
      x: fresh ? stStart.x : (s.x || stStart.x),
      y: fresh ? stStart.y : (s.y || stStart.y),
      hp: s.hp, mana: s.mana, face: -Math.PI / 2, inv: 0, armor: 0, slow: 0, vx: 0, vy: 0
    },
    foes: [], minions: [], corpses: [], shots: [], parts: [], loot: [],
    cmd: 'follow', dun: null, over: null,
    spawnT: 0, stepT: 0, enterLock: 0
  };
  muted = !!s.muted;
  if (fresh) {
    const st = stats();
    G.p.hp = st.maxHp; G.p.mana = st.maxMana;
  }
  rebuildMinions();
  if (!G.s.flags.yardSeed) seedYard();
  unlockSpells();
  setScene('play');
  syncHud();
  persist();
}

function rebuildMinions() {
  G.minions = [];
  (G.s.army || []).forEach((a, i) => {
    const def = MINIONS[a.type] || MINIONS.skel;
    G.minions.push({
      type: a.type, name: a.name || def.name, hp: a.hp || def.hp, max: def.hp + G.s.lv * 3 + (G.s.talents.host2 || 0) * 8,
      x: G.p.x + Math.cos(i) * 28, y: G.p.y + Math.sin(i) * 28, face: 0, cd: 0, r: def.r
    });
  });
}

function queueDlg(lines) {
  dlgQ = lines.slice();
  showDlg();
}
function showDlg() {
  if (!dlgQ.length) { $('dlg').classList.add('hide'); return; }
  const [who, txt] = dlgQ[0];
  $('dlgWho').textContent = who;
  $('dlgTxt').textContent = txt;
  $('dlg').classList.remove('hide');
}

function unlockSpells() {
  const s = G.s;
  Object.values(SPELLS).forEach((sp) => {
    if (s.lv >= sp.unlock && !s.spells.includes(sp.id)) {
      s.spells.push(sp.id);
      const slot = s.hotbar.findIndex((x) => !x);
      if (slot >= 0) s.hotbar[slot] = sp.id;
      toast(sp.full + ' learned', 'A new art answers you');
    }
  });
}

function gainXp(n) {
  const s = G.s;
  n = Math.round(n * (1 + (s.talents.hex3 || 0) * 0.12));
  s.xp += n;
  let up = false;
  while (s.xp >= xpNeed(s.lv) && s.lv < 20) {
    s.xp -= xpNeed(s.lv);
    s.lv++;
    s.tp++;
    up = true;
  }
  if (up) {
    const st = stats();
    G.p.hp = Math.min(st.maxHp, G.p.hp + 18);
    G.p.mana = st.maxMana;
    unlockSpells();
    SFX.lv();
    banner('LEVEL ' + s.lv, 'A talent point waits in Arts');
  }
}

function addLoot(forceRare) {
  const base = GEAR_POOL[(Math.random() * GEAR_POOL.length) | 0];
  const scale = 1 + G.s.lv * 0.12 + (forceRare ? 0.6 : 0);
  const it = {
    slot: base.slot, name: base.name,
    atk: Math.round(base.atk * scale), mag: Math.round(base.mag * scale), hp: Math.round(base.hp * scale),
    id: 'g' + ((Math.random() * 1e9) | 0)
  };
  G.s.inv.push(it);
  toast(it.name, 'Taken into your satchel');
}

function spawnFoe(kind, x, y, boss) {
  const def = boss ? BOSSES[kind] : FOES[kind];
  const region = biomeAt((x / TILE) | 0, (y / TILE) | 0);
  const scale = boss ? 1 + G.s.lv * 0.03 : 1 + Math.max(0, region.lv - 1) * 0.12 + G.s.lv * 0.04;
  G.foes.push({
    kind, boss: !!boss, name: def.name, title: def.title || '',
    x, y, hp: def.hp * scale, max: def.hp * scale, atk: def.atk * scale, spd: def.spd,
    r: def.r, col: def.col, xp: def.xp, gold: def.gold, raise: def.raise,
    cd: 0.4, face: 0, curse: 0, slow: 0, aggro: boss
  });
}

function regionFoes(b) {
  if (b.id === 'mire') return ['wolf', 'drowned', 'drowned'];
  if (b.id === 'ash') return ['cult', 'bandit', 'brute'];
  if (b.id === 'wood') return ['wolf', 'cult', 'bandit'];
  if (b.id === 'oss') return ['knight', 'brute', 'inquis'];
  if (b.id === 'sanct') return ['inquis', 'knight', 'brute'];
  return ['bandit', 'wolf', 'bandit'];
}

function maintainSpawns(dt) {
  if (G.dun) return;
  G.spawnT -= dt;
  if (G.foes.length >= 14 || G.spawnT > 0) return;
  G.spawnT = 1.4;
  const a = Math.random() * Math.PI * 2;
  const d = 150 + Math.random() * 90;
  const x = G.p.x + Math.cos(a) * d, y = G.p.y + Math.sin(a) * d;
  const tx = (x / TILE) | 0, ty = (y / TILE) | 0;
  if (!walkable(tx, ty)) return;
  if (poiAt(tx, ty, 3) && poiAt(tx, ty, 3).kind === 'shrine') return;
  const b = biomeAt(tx, ty);
  const list = regionFoes(b);
  spawnFoe(list[(Math.random() * list.length) | 0], x, y, false);
}

function seedYard() {
  const yard = pois.find((p) => p.id === 'yard');
  if (!yard || G.s.flags.yardSeed) return;
  G.s.flags.yardSeed = 1;
  spawnFoe('bandit', (yard.tx - 1.2) * TILE, (yard.ty + 0.4) * TILE, false);
  spawnFoe('bandit', (yard.tx + 1.4) * TILE, (yard.ty - 0.6) * TILE, false);
  spawnFoe('wolf', (yard.tx + 0.2) * TILE, (yard.ty + 1.6) * TILE, false);
}

function nearestFoe(from, range) {
  let best = null, bd = range;
  for (const f of G.foes) {
    const d = dist(from, f);
    if (d < bd) { bd = d; best = f; }
  }
  return best;
}
function nearestCorpse(range) {
  let best = null, bd = range;
  for (const c of G.corpses) {
    if (c.raised) continue;
    const d = dist(G.p, c);
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}

function hurtFoe(f, dmg, src) {
  if (f.curse > 0) dmg *= 1.28;
  f.hp -= dmg;
  f.aggro = true;
  burst(f.x, f.y, '#e8c98a', 4);
  SFX.hit();
  if (f.hp <= 0) killFoe(f, src);
}
function killFoe(f, src) {
  G.foes = G.foes.filter((x) => x !== f);
  G.corpses.push({ x: f.x, y: f.y, kind: f.kind, raise: f.raise, boss: f.boss, t: 50, raised: false, col: f.col });
  G.s.kills++;
  G.s.gold += f.gold + ((Math.random() * 3) | 0);
  gainXp(f.xp);
  if (Math.random() < (f.boss ? 1 : 0.16)) addLoot(f.boss);
  if (f.boss) onBossDown(f.kind);
  burst(f.x, f.y, '#8fe0c4', 10);
}

function onBossDown(kind) {
  const s = G.s;
  if (kind === 'warden') { s.flags.warden = 1; if (s.quest === 'q4') { s.quest = 'q5'; SFX.quest(); banner('CRYPT QUIET', 'Mother Silt waits in the Mire'); } }
  if (kind === 'silt') { s.flags.silt = 1; if (s.quest === 'q5') { s.quest = 'q6'; SFX.quest(); banner('MIRE STILLED', 'Ashenreach still burns'); } }
  if (kind === 'voss') { s.flags.voss = 1; if (s.quest === 'q6') { s.quest = 'q7'; SFX.quest(); banner('BANNER FALLEN', 'The Sainted March lies north'); } }
  if (kind === 'aurelle') {
    s.flags.aurelle = 1;
    queueDlg([
      ['Saint Aurelle', 'If the dead walk, who tends the living?'],
      ['You', 'The same hands. We keep the lantern. We do not snuff it.'],
      ['Ilya', 'Hearthfen will sleep easier. The Pale Host stands, and it is gentle.']
    ]);
    banner('VIGIL KEPT', 'The Sainted March is quiet');
  }
  persist();
}

function hurtPlayer(dmg) {
  if (G.p.inv > 0) return;
  if (G.p.armor > 0) dmg *= 0.55;
  G.p.hp -= dmg;
  G.p.inv = 0.45;
  SFX.hurt();
  if (G.p.hp <= 0) die();
}
function die() {
  persist();
  G.p.hp = stats().maxHp * 0.6;
  G.p.mana = stats().maxMana;
  const sh = pois[0];
  G.p.x = (sh.tx + 0.5) * TILE;
  G.p.y = (sh.ty + 1.6) * TILE;
  G.dun = null;
  G.foes = [];
  toast('The lantern finds you', 'You wake at the Last Lantern');
  persist();
}

function burst(x, y, col, n) {
  for (let i = 0; i < n; i++) {
    G.parts.push({ x, y, vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, t: 0.4 + Math.random() * 0.3, col });
  }
}

function tryMove(ent, dx, dy, r) {
  const nx = ent.x + dx, ny = ent.y + dy;
  if (G.dun) {
    const tx = (nx / TILE) | 0, ty = (ny / TILE) | 0;
    if (tx > 0 && ty > 0 && tx < G.dun.w - 1 && ty < G.dun.h - 1 && G.dun.tiles[ty][tx] !== 1) {
      ent.x = nx; ent.y = ny; return true;
    }
    return false;
  }
  const tx = (nx / TILE) | 0, ty = (ny / TILE) | 0;
  if (walkable(tx, ty)) { ent.x = nx; ent.y = ny; return true; }
  if (walkable(((ent.x + dx) / TILE) | 0, (ent.y / TILE) | 0)) { ent.x += dx; return true; }
  if (walkable((ent.x / TILE) | 0, ((ent.y + dy) / TILE) | 0)) { ent.y += dy; return true; }
  return false;
}

function raiseCorpse() {
  const c = nearestCorpse(68);
  if (!c) { toast('No fallen nearby', 'Stand beside a corpse'); return; }
  let type = c.raise || 'skel';
  if (type === 'ghoul' && !G.s.talents.ghoul && G.s.lv < 4) type = 'skel';
  if (type === 'wraith' && !G.s.talents.wraith && G.s.lv < 8) type = 'skel';
  if (type === 'golem' && !G.s.talents.golem && G.s.lv < 10) type = 'skel';
  const def = MINIONS[type];
  if (armyUsed() + def.cost > stats().cap) { toast('Host is full', 'Release is automatic when they fall'); return; }
  if (G.p.mana < 10) { toast('Not enough mana'); return; }
  G.p.mana -= 10;
  c.raised = true;
  const max = def.hp + G.s.lv * 3 + (G.s.talents.host2 || 0) * 8;
  const names = { skel: ['Wick', 'Tam', 'Nell', 'Bram'], ghoul: ['Moss', 'Reed'], wraith: ['Hush', 'Vesper'], golem: ['Cairn'] };
  const nm = names[type][(Math.random() * names[type].length) | 0];
  G.minions.push({ type, name: nm, hp: max, max, x: c.x, y: c.y, face: 0, cd: 0, r: def.r });
  G.s.raises++;
  SFX.raise();
  burst(c.x, c.y, '#8fe0c4', 12);
  toast(nm + ' rises', MINIONS[type].name + ' joins the host');
  if (G.s.quest === 'q2' && G.s.raises >= 3) {
    G.s.quest = 'q3'; SFX.quest(); banner('THE YARD WAKES', 'Find the ruined mill');
  }
  persist();
}

function cast(id) {
  const sp = SPELLS[id];
  if (!sp || !G.s.spells.includes(id)) return;
  G.cds = G.cds || {};
  if ((G.cds[id] || 0) > 0) return;
  if (G.p.mana < sp.mana) { toast('Not enough mana'); return; }
  const foe = nearestFoe(G.p, id === 'spear' ? 210 : 150);
  if ((id === 'spear' || id === 'drain' || id === 'curse' || id === 'grasp') && !foe) { toast('No foe in reach'); return; }
  G.p.mana -= sp.mana;
  G.cds[id] = sp.cd;
  if (id === 'spear') {
    SFX.spear();
    const fire = (target) => {
      const a = ang(G.p, target);
      G.shots.push({ x: G.p.x, y: G.p.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0.9, dmg: 10 + stats().mag * 0.9 + (G.s.talents.bone1 || 0) * 3, col: '#e8e0d0' });
    };
    fire(foe);
    if (G.s.talents.bone2) {
      const other = G.foes.find((f) => f !== foe && dist(G.p, f) < 210);
      if (other) fire(other);
    }
  } else if (id === 'drain') {
    SFX.drain();
    const dmg = 12 + stats().mag * 0.8;
    hurtFoe(foe, dmg);
    G.p.hp = Math.min(stats().maxHp, G.p.hp + dmg * (0.45 + (G.s.talents.blood1 || 0) * 0.12));
    burst(foe.x, foe.y, '#e07070', 8);
  } else if (id === 'armor') {
    G.p.armor = 7 + (G.s.talents.bone3 || 0) * 2.5;
    toast('Bone Armor', 'Wounds glance aside');
  } else if (id === 'blast') {
    const c = nearestCorpse(120);
    if (!c) { G.p.mana += sp.mana; G.cds[id] = 0; toast('Need a corpse to burst'); return; }
    SFX.blast();
    const rad = 70 + (G.s.talents.hex2 || 0) * 16;
    G.foes.slice().forEach((f) => { if (dist(c, f) < rad) hurtFoe(f, 18 + stats().mag); });
    c.t = 0;
    burst(c.x, c.y, '#e8c98a', 16);
  } else if (id === 'curse') {
    const dur = 6 + (G.s.talents.hex1 || 0) * 1.5;
    G.foes.forEach((f) => { if (dist(G.p, f) < 150) f.curse = dur; });
    toast('Frailty', 'The hex settles');
  } else if (id === 'grasp') {
    G.foes.forEach((f) => { if (dist(G.p, f) < 140) f.slow = 3.5; });
    toast('Grave Grasp');
  }
}

function interact() {
  const tx = (G.p.x / TILE) | 0, ty = (G.p.y / TILE) | 0;
  if (G.dun) {
    const x = (G.p.x / TILE) | 0, y = (G.p.y / TILE) | 0;
    if (G.dun.tiles[y] && G.dun.tiles[y][x] === 2) {
      const p = pois.find((q) => q.id === G.dun.id);
      G.p.x = (p.tx + 0.5) * TILE; G.p.y = (p.ty + 1.4) * TILE;
      G.dun = null; G.foes = []; G.enterLock = 1.2;
      cam.x = G.p.x - W / 2; cam.y = G.p.y - H / 2;
      toast('You climb back to the night');
    }
    return;
  }
  const p = poiAt(tx, ty, 2);
  if (!p) return;
  if (p.kind === 'shrine') {
    const st = stats();
    G.p.hp = st.maxHp; G.p.mana = st.maxMana;
    persist();
    toast('The Last Lantern', 'Wounds close. The vigil is saved.');
    if (!G.s.flags.metIlya) {
      G.s.flags.metIlya = 1;
      queueDlg([['Ilya', 'Raise the fallen. Keep them close.']]);
    }
  } else if (p.kind === 'dungeon') {
    enterDungeon(p);
  } else if (p.kind === 'ruin' && p.id === 'mill' && G.s.quest === 'q3' && !G.s.flags.ledger) {
    G.s.flags.ledger = 1;
    G.s.quest = 'q4';
    gainXp(50);
    addLoot(true);
    SFX.quest();
    queueDlg([
      ['Ledger', 'Halric sealed the First Crypt after the church burned our names from the stones.'],
      ['Ilya', 'Then we open it. Take the east path. Raise what the Warden left behind.']
    ]);
  } else if (p.kind === 'boss' && p.boss && !G.s.flags[p.boss]) {
    if (!G.foes.some((f) => f.boss)) {
      spawnFoe(p.boss, (p.tx + 0.5) * TILE, (p.ty - 1.2) * TILE, true);
      banner(BOSSES[p.boss].name, BOSSES[p.boss].title);
    }
  }
}

function enterDungeon(p) {
  G.dun = makeDungeon(p.id, p.boss);
  G.foes = [];
  G.corpses = [];
  G.p.x = 10.5 * TILE;
  G.p.y = (G.dun.h - 6.2) * TILE;
  cam.x = G.p.x - W / 2;
  cam.y = G.p.y - H / 2;
  const n = 5 + ((G.s.lv / 2) | 0);
  for (let i = 0; i < n; i++) {
    const x = (3 + (h2(i, 2, seed) * 14)) * TILE;
    const y = (5 + (h2(i, 5, seed) * 16)) * TILE;
    spawnFoe(G.s.lv > 8 ? 'knight' : 'bandit', x, y, false);
  }
  if (p.boss && !G.s.flags[p.boss]) spawnFoe(p.boss, 10.5 * TILE, 4.2 * TILE, true);
  banner(p.name, p.boss ? 'A keeper waits below' : 'Old air and older dead');
}

function update(dt) {
  if (scene !== 'play' || !$('dlg').classList.contains('hide')) return;
  if (G.dun) {
    const x = (G.p.x / TILE) | 0, y = (G.p.y / TILE) | 0;
    const onExit = G.dun.tiles[y] && G.dun.tiles[y][x] === 2;
    $('useBtn').hidden = !onExit;
    $('useBtn').textContent = 'EXIT';
  }
  G.time += dt;
  const st = stats();
  G.p.mana = Math.min(st.maxMana, G.p.mana + st.regen * dt);
  G.p.inv = Math.max(0, G.p.inv - dt);
  G.p.armor = Math.max(0, G.p.armor - dt);
  G.cds = G.cds || {};
  Object.keys(G.cds).forEach((k) => { G.cds[k] = Math.max(0, G.cds[k] - dt); });

  let mx = stick.dx, my = stick.dy;
  if (keys.ArrowLeft || keys.a) mx -= 1;
  if (keys.ArrowRight || keys.d) mx += 1;
  if (keys.ArrowUp || keys.w) my -= 1;
  if (keys.ArrowDown || keys.s) my += 1;
  const mag = Math.hypot(mx, my);
  if (mag > 1) { mx /= mag; my /= mag; }
  const spd = 92;
  if (mag > 0.12) {
    G.p.face = Math.atan2(my, mx);
    tryMove(G.p, mx * spd * dt, my * spd * dt);
    G.stepT -= dt;
    if (G.stepT <= 0) { G.stepT = 0.32; }
  }

  if (!G.dun) {
    const tx = (G.p.x / TILE) | 0, ty = (G.p.y / TILE) | 0;
    G.s.explored[tx + ',' + ty] = 1;
    const near = poiAt(tx, ty, 2);
    if (near) {
      if (near.kind === 'shrine' || near.kind === 'dungeon' || near.kind === 'ruin' || near.kind === 'boss') {
        $('coach').textContent = near.kind === 'dungeon' ? 'Walk onto the crypt mouth to enter' : near.name;
        $('coach').classList.remove('off');
      }
    } else if (G.s.tut < 3) {
      $('coach').textContent = G.s.tut === 0 ? 'Drag the left stick to walk' : G.s.tut === 1 ? 'Fell a foe, then tap RAISE beside the corpse' : 'FOLLOW, HUNT, and HOLD command the host';
      $('coach').classList.remove('off');
    } else $('coach').classList.add('off');
    const use = $('useBtn');
    if (near && (near.kind === 'shrine' || near.kind === 'dungeon' || near.kind === 'ruin' || near.kind === 'boss')) {
      use.hidden = false;
      use.textContent = near.kind === 'dungeon' ? 'ENTER' : near.kind === 'shrine' ? 'REST' : 'LOOK';
    } else use.hidden = true;
    if (near && near.kind === 'dungeon' && G.enterLock <= 0 && Math.abs(tx - near.tx) + Math.abs(ty - near.ty) <= 0) enterDungeon(near);
    if (near && near.kind === 'ruin' && near.id === 'mill' && G.s.quest === 'q3') interact();
    if (near && near.kind === 'boss') interact();
    if (near && near.kind === 'shrine' && G.s.tut === 0) G.s.tut = 1;
  }

  maintainSpawns(dt);
  G.enterLock = Math.max(0, (G.enterLock || 0) - dt);
  if (!G.dun) {
    G.foes = G.foes.filter((f) => f.boss || dist(f, G.p) < 520);
  }

  G.foes.forEach((f) => {
    f.cd -= dt; f.curse = Math.max(0, f.curse - dt); f.slow = Math.max(0, f.slow - dt);
    const prey = nearestPrey(f);
    const d = dist(f, prey);
    if (d < (f.boss ? 260 : 170)) f.aggro = true;
    if (f.aggro && d > 8) {
      const a = ang(f, prey);
      const sp = f.spd * (f.slow ? 0.45 : 1);
      tryMove(f, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt);
      f.face = a;
    }
    if (d < f.r + prey.r + 4 && f.cd <= 0) {
      f.cd = f.boss ? 0.9 : 1.15;
      if (prey === G.p) hurtPlayer(f.atk);
      else { prey.hp -= f.atk; if (prey.hp <= 0) G.minions = G.minions.filter((m) => m !== prey); }
    }
  });

  G.minions.forEach((m, i) => {
    m.cd -= dt;
    const def = MINIONS[m.type];
    let tx = G.p.x + Math.cos(i * 1.7) * 26, ty = G.p.y + Math.sin(i * 1.7) * 26;
    let foe = null;
    if (G.cmd === 'attack') foe = nearestFoe(m, 200);
    else if (G.cmd === 'hold') foe = nearestFoe(m, 90);
    else foe = nearestFoe(m, 80);
    if (foe) { tx = foe.x; ty = foe.y; }
    const d = Math.hypot(tx - m.x, ty - m.y);
    if (d > 6) {
      const a = Math.atan2(ty - m.y, tx - m.x);
      tryMove(m, Math.cos(a) * def.spd * dt, Math.sin(a) * def.spd * dt);
      m.face = a;
    }
    if (foe && dist(m, foe) < m.r + foe.r + 6 && m.cd <= 0) {
      m.cd = 0.85;
      hurtFoe(foe, def.atk + G.s.lv * 0.7, m);
      if (G.s.talents.blood3) m.hp = Math.min(m.max, m.hp + 2);
    }
  });

  G.shots.forEach((s) => {
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
    for (const f of G.foes) {
      if (dist(s, f) < f.r + 6) { hurtFoe(f, s.dmg); s.t = 0; break; }
    }
  });
  G.shots = G.shots.filter((s) => s.t > 0);
  G.corpses.forEach((c) => { c.t -= dt; });
  G.corpses = G.corpses.filter((c) => c.t > 0 && !c.raised);
  G.parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; });
  G.parts = G.parts.filter((p) => p.t > 0);

  cam.x = lerp(cam.x, G.p.x - W / 2, 1 - Math.pow(0.001, dt));
  cam.y = lerp(cam.y, G.p.y - H / 2, 1 - Math.pow(0.001, dt));
  if (G.dun) {
    const dw = G.dun.w * TILE, dh = G.dun.h * TILE;
    cam.x = dw <= W ? (dw - W) / 2 : clamp(cam.x, 0, dw - W);
    cam.y = dh <= H ? (dh - H) / 2 : clamp(cam.y, 0, dh - H);
  }

  saveT += dt;
  if (saveT > 7) { saveT = 0; persist(); }
  if (G.s.tut < 3 && G.s.raises >= 1) G.s.tut = 3;
  syncHud();
}

function nearestPrey(f) {
  let best = G.p, bd = dist(f, G.p);
  for (const m of G.minions) {
    const d = dist(f, m);
    if (d < bd) { bd = d; best = m; }
  }
  return best;
}

/* ---------- draw ---------- */
function drawChar(x, y, face, kind, col, t, scale) {
  const sx = x - cam.x, sy = y - cam.y;
  const bob = Math.sin(t * 8) * 1.6;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(0, 10, 12, 5, 0, 0, 7); ctx.fill();
  if (kind === 'necro') {
    ctx.fillStyle = 'rgba(143,224,196,.16)';
    ctx.beginPath(); ctx.arc(0, -6, 22, 0, 7); ctx.fill();
    ctx.fillStyle = '#141c1a';
    ctx.beginPath(); ctx.moveTo(-11, 10); ctx.lineTo(-13, -8 + bob); ctx.lineTo(0, -22 + bob); ctx.lineTo(13, -8 + bob); ctx.lineTo(11, 10); ctx.fill();
    ctx.fillStyle = '#0c1210';
    ctx.beginPath(); ctx.arc(0, -16 + bob, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#cfe8dc';
    ctx.beginPath(); ctx.arc(0, -14 + bob, 4.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#8fe0c4';
    ctx.beginPath(); ctx.arc(Math.cos(face) * 2.2, -14 + bob, 1.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a6848'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(8, 4); ctx.lineTo(16, -24 + bob); ctx.stroke();
    ctx.fillStyle = '#8fe0c4'; ctx.beginPath(); ctx.arc(16, -26 + bob, 4.2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(143,224,196,.35)'; ctx.beginPath(); ctx.arc(16, -26 + bob, 8, 0, 7); ctx.fill();
  } else if (kind === 'skel' || kind === 'minion-skel') {
    ctx.strokeStyle = col; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -8 + bob); ctx.lineTo(0, 8); ctx.moveTo(-7, -2 + bob); ctx.lineTo(7, -2 + bob); ctx.moveTo(-5, 8); ctx.lineTo(0, 2); ctx.lineTo(5, 8); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -14 + bob, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1814'; ctx.fillRect(-3.5, -16 + bob, 2.4, 2.4); ctx.fillRect(1.2, -16 + bob, 2.4, 2.4);
    ctx.fillStyle = '#8fe0c4'; ctx.fillRect(-2, -15 + bob, 1.2, 1.2); ctx.fillRect(2.4, -15 + bob, 1.2, 1.2);
  } else if (kind === 'ghoul' || kind === 'minion-ghoul') {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, -2 + bob, 11, 10, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -12 + bob, 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8e8a0'; ctx.fillRect(6, -13 + bob, 2, 2);
  } else if (kind === 'wraith' || kind === 'minion-wraith') {
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-9, 10); ctx.quadraticCurveTo(0, -26 + bob, 9, 10); ctx.fill();
    ctx.fillStyle = '#e8fff8'; ctx.beginPath(); ctx.arc(-2, -12 + bob, 1.6, 0, 7); ctx.arc(3, -12 + bob, 1.6, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (kind === 'golem' || kind === 'minion-golem') {
    ctx.fillStyle = col;
    ctx.fillRect(-13, -14 + bob, 26, 24);
    ctx.fillRect(-8, -24 + bob, 16, 10);
    ctx.fillStyle = '#8fe0c4'; ctx.fillRect(-4, -21 + bob, 3, 3); ctx.fillRect(2, -21 + bob, 3, 3);
  } else if (kind === 'wolf') {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, 0 + bob, 13, 7, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -4 + bob, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8c98a'; ctx.fillRect(12, -5 + bob, 2, 2);
  } else {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, -1 + bob, 9, 12, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -14 + bob, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1410'; ctx.fillRect(-3, -16 + bob, 2, 2); ctx.fillRect(1, -16 + bob, 2, 2);
    ctx.strokeStyle = '#c8b48a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(12, -10 + bob); ctx.stroke();
  }
  ctx.restore();
}

function drawWorld() {
  ctx.fillStyle = '#070b0c';
  ctx.fillRect(0, 0, W, H);
  if (G.dun) {
    const dun = G.dun;
    for (let y = 0; y < dun.h; y++) {
      for (let x = 0; x < dun.w; x++) {
        const px = x * TILE - cam.x, py = y * TILE - cam.y;
        if (px < -TILE || py < -TILE || px > W || py > H) continue;
        const t = dun.tiles[y][x];
        ctx.fillStyle = t === 1 ? '#3a342c' : '#242820';
        ctx.fillRect(px, py, TILE, TILE);
        if (t !== 1) {
          ctx.fillStyle = 'rgba(255,255,255,.03)';
          ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
        } else {
          ctx.fillStyle = '#2a241e';
          ctx.fillRect(px + 2, py + 2, TILE - 4, 6);
        }
        if (t === 2) { ctx.fillStyle = '#8fe0c4'; ctx.fillRect(px + 10, py + 10, 12, 12); }
        if (t === 3) { ctx.fillStyle = '#e8c98a'; ctx.fillRect(px + 8, py + 8, 16, 16); }
      }
    }
  } else {
    const x0 = Math.floor(cam.x / TILE / CHUNK) - 1;
    const y0 = Math.floor(cam.y / TILE / CHUNK) - 1;
    const x1 = Math.floor((cam.x + W) / TILE / CHUNK) + 1;
    const y1 = Math.floor((cam.y + H) / TILE / CHUNK) + 1;
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        if (cx < 0 || cy < 0 || cx >= Math.ceil(WORLD / CHUNK) || cy >= Math.ceil(WORLD / CHUNK)) continue;
        ctx.drawImage(getChunk(cx, cy), cx * CHUNK * TILE - cam.x, cy * CHUNK * TILE - cam.y);
      }
    }
    const b = biomeAt((G.p.x / TILE) | 0, (G.p.y / TILE) | 0);
    ctx.fillStyle = b.fog;
    ctx.fillRect(0, 0, W, H);
  }

  const drawables = [];
  G.corpses.forEach((c) => drawables.push({ y: c.y, draw: () => {
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(c.x - cam.x, c.y - cam.y + 6, 12, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c.col; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(c.x - cam.x, c.y - cam.y + 1, 11, 6, 0.4, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(143,224,196,.55)';
    ctx.beginPath(); ctx.arc(c.x - cam.x, c.y - cam.y - 8, 3, 0, 7); ctx.fill();
  }}));
  G.foes.forEach((f) => drawables.push({ y: f.y, draw: () => {
    drawChar(f.x, f.y, f.face, f.kind, f.col, G.time, f.boss ? 1.55 : 1.15);
    if (f.boss) {
      ctx.strokeStyle = 'rgba(232,201,138,.7)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(f.x - cam.x, f.y - cam.y - 4, 20, 0, 7); ctx.stroke();
    }
    const w = f.boss ? 36 : 22;
    ctx.fillStyle = '#200'; ctx.fillRect(f.x - cam.x - w / 2, f.y - cam.y - 24, w, 3);
    ctx.fillStyle = f.curse > 0 ? '#c8a0ff' : '#e07070';
    ctx.fillRect(f.x - cam.x - w / 2, f.y - cam.y - 28, w * clamp(f.hp / f.max, 0, 1), 4);
  }}));
  G.minions.forEach((m) => drawables.push({ y: m.y, draw: () => {
    drawChar(m.x, m.y, m.face, 'minion-' + m.type, MINIONS[m.type].col, G.time + m.x, 1.12);
  }}));
  drawables.push({ y: G.p.y, draw: () => {
    if (G.p.armor > 0) {
      ctx.strokeStyle = 'rgba(232,224,208,.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(G.p.x - cam.x, G.p.y - cam.y - 4, 16, 0, 7); ctx.stroke();
    }
    drawChar(G.p.x, G.p.y, G.p.face, 'necro', '#1a2220', G.time, 1.2);
  }});
  drawables.sort((a, b) => a.y - b.y);
  drawables.forEach((d) => d.draw());

  G.shots.forEach((s) => {
    ctx.fillStyle = s.col;
    ctx.beginPath(); ctx.arc(s.x - cam.x, s.y - cam.y, 3.5, 0, 7); ctx.fill();
  });
  G.parts.forEach((p) => {
    ctx.globalAlpha = clamp(p.t * 2, 0, 1);
    ctx.fillStyle = p.col;
    ctx.fillRect(p.x - cam.x, p.y - cam.y, 3, 3);
    ctx.globalAlpha = 1;
  });

  const glow = ctx.createRadialGradient(G.p.x - cam.x, G.p.y - cam.y, 10, G.p.x - cam.x, G.p.y - cam.y, 150);
  glow.addColorStop(0, 'rgba(143,224,196,.10)');
  glow.addColorStop(1, 'rgba(143,224,196,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, H * 0.74);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (!G.dun) {
    pois.forEach((p) => {
      const sx = p.tx * TILE - cam.x, sy = p.ty * TILE - cam.y;
      if (sx < -20 || sy < -20 || sx > W + 20 || sy > H + 20) return;
      ctx.fillStyle = 'rgba(232,201,138,.92)';
      ctx.font = '700 12px system-ui';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,.7)';
      ctx.lineWidth = 3;
      ctx.strokeText(p.name, sx + 16, sy - 8);
      ctx.fillText(p.name, sx + 16, sy - 8);
    });
  }
}

function drawMinimap() {
  mmx.fillStyle = '#0a1212';
  mmx.fillRect(0, 0, 52, 52);
  if (!G || G.dun) return;
  const px = (G.p.x / TILE) / WORLD * 52;
  const py = (G.p.y / TILE) / WORLD * 52;
  pois.forEach((p) => {
    mmx.fillStyle = p.kind === 'boss' ? '#e07070' : '#8fe0c4';
    mmx.fillRect(p.tx / WORLD * 52, p.ty / WORLD * 52, 2, 2);
  });
  mmx.fillStyle = '#e8c98a';
  mmx.fillRect(px - 1, py - 1, 3, 3);
}

function drawTitleBg() {
  ctx.fillStyle = '#070b0c';
  ctx.fillRect(0, 0, W, H);
}

function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').classList.remove('on'); }
  if (scene === 'play' || scene === 'menu') {
    if (scene === 'play') update(dt);
    drawWorld();
    drawMinimap();
  } else drawTitleBg();
  requestAnimationFrame(frame);
}

function questText() {
  const q = QUESTS.find((x) => x.id === G.s.quest) || QUESTS[0];
  if (G.s.flags.aurelle) return 'The vigil is kept. Wander, grow the host, or rest.';
  if (G.s.quest === 'q2') return q.hint + ' (' + Math.min(3, G.s.raises) + '/3)';
  return q.hint;
}

function syncHud() {
  if (!G) return;
  const st = stats();
  $('lvTxt').textContent = 'Lv ' + G.s.lv;
  $('armyTxt').textContent = 'Host ' + armyUsed() + '/' + st.cap;
  $('goldTxt').textContent = G.s.gold + 'g';
  $('hp').firstElementChild.style.width = clamp(G.p.hp / st.maxHp, 0, 1) * 100 + '%';
  $('mp').firstElementChild.style.width = clamp(G.p.mana / st.maxMana, 0, 1) * 100 + '%';
  $('xp').firstElementChild.style.width = clamp(G.s.xp / xpNeed(G.s.lv), 0, 1) * 100 + '%';
  $('quest').textContent = questText();
  const corpse = nearestCorpse(68);
  $('raiseBtn').classList.toggle('ready', !!corpse);
  G.s.hotbar.forEach((id, i) => {
    const btn = document.querySelector('#acts [data-slot="' + i + '"]');
    const sp = id && SPELLS[id];
    btn.querySelector('b').textContent = sp ? sp.name : '—';
    btn.querySelector('span').textContent = sp ? sp.mana + ' mp' : '';
    btn.classList.toggle('off', !sp);
    const cd = sp && G.cds ? G.cds[id] || 0 : 0;
    btn.classList.toggle('cool', cd > 0);
    btn.querySelector('.cd').textContent = cd > 0 ? cd.toFixed(1) : '';
  });
}

function openMenu() {
  if (scene !== 'play') return;
  persist();
  setScene('menu');
  renderMenu();
}
function closeMenu() {
  setScene('play');
}

function renderMenu() {
  $('menuSub').textContent = 'Level ' + G.s.lv + ' · ' + G.s.tp + ' talent point' + (G.s.tp === 1 ? '' : 's') + ' · ' + Math.round(G.time / 60) + ' min';
  const body = $('menuBody');
  body.innerHTML = '';
  if (menuTab === 'play') {
    body.innerHTML = '';
    const add = (label, fn, cls) => {
      const b = document.createElement('button');
      b.className = 'btn' + (cls ? ' ' + cls : '');
      b.textContent = label;
      b.onclick = fn;
      body.appendChild(b);
    };
    add('Resume', closeMenu, 'pri');
    add(muted ? 'Sound: Off' : 'Sound: On', () => { muted = !muted; G.s.muted = muted; if (master) master.gain.value = muted ? 0 : 0.7; persist(); renderMenu(); });
    add('Save Vigil', () => { persist(); toast('Vigil saved'); });
    add('Return to Title', () => { persist(); setScene('title'); refreshTitle(); });
  } else if (menuTab === 'quest') {
    QUESTS.forEach((q) => {
      const d = document.createElement('div');
      d.className = 'item' + (G.s.quest === q.id ? ' on' : '');
      const done = QUESTS.findIndex((x) => x.id === G.s.quest) > QUESTS.findIndex((x) => x.id === q.id) || G.s.flags.aurelle;
      d.innerHTML = '<b>' + q.name + (done ? ' · done' : '') + '</b><small>' + q.hint + '</small>';
      body.appendChild(d);
    });
  } else if (menuTab === 'talent') {
    TALENTS.forEach((t) => {
      const rank = G.s.talents[t.id] || 0;
      const b = document.createElement('button');
      b.className = 'item';
      b.disabled = rank >= t.max || G.s.tp <= 0 || G.s.lv < t.req + 1;
      b.innerHTML = '<b>' + t.tree + ' · ' + t.name + ' ' + rank + '/' + t.max + '</b><small>' + t.desc + (t.req ? ' · needs level ' + (t.req + 1) : '') + '</small>';
      b.onclick = () => {
        if (b.disabled) return;
        G.s.talents[t.id] = rank + 1;
        G.s.tp--;
        SFX.ui();
        persist();
        renderMenu();
        rebuildMinionsKeep();
      };
      body.appendChild(b);
    });
  } else if (menuTab === 'gear') {
    ['staff', 'robe', 'ring', 'charm'].forEach((slot) => {
      const it = G.s.equip[slot];
      const d = document.createElement('div');
      d.className = 'item on';
      d.innerHTML = '<b>' + slot + '</b><small>' + (it ? it.name + ' · mag ' + it.mag + ' · hp ' + it.hp : 'Empty') + '</small>';
      body.appendChild(d);
    });
    G.s.inv.forEach((it, idx) => {
      const b = document.createElement('button');
      b.className = 'item';
      b.innerHTML = '<b>' + it.name + '</b><small>' + it.slot + ' · atk ' + it.atk + ' · mag ' + it.mag + ' · hp ' + it.hp + ' · tap to wear</small>';
      b.onclick = () => {
        const prev = G.s.equip[it.slot];
        G.s.equip[it.slot] = it;
        G.s.inv.splice(idx, 1);
        if (prev) G.s.inv.push(prev);
        persist();
        renderMenu();
      };
      body.appendChild(b);
    });
    const h = document.createElement('div');
    h.className = 'item';
    h.innerHTML = '<b>Hotbar</b><small>Tap a learned art to cycle it onto the next empty or first slot.</small>';
    body.appendChild(h);
    G.s.spells.forEach((id) => {
      const sp = SPELLS[id];
      const b = document.createElement('button');
      b.className = 'item' + (G.s.hotbar.includes(id) ? ' on' : '');
      b.innerHTML = '<b>' + sp.full + '</b><small>' + sp.desc + '</small>';
      b.onclick = () => {
        const at = G.s.hotbar.indexOf(id);
        if (at >= 0) return;
        const empty = G.s.hotbar.findIndex((x) => !x);
        G.s.hotbar[empty >= 0 ? empty : 0] = id;
        persist();
        renderMenu();
      };
      body.appendChild(b);
    });
  }
}

function rebuildMinionsKeep() {
  const cap = stats().cap;
  while (armyUsed() > cap && G.minions.length) G.minions.pop();
  G.minions.forEach((m) => {
    const def = MINIONS[m.type];
    m.max = def.hp + G.s.lv * 3 + (G.s.talents.host2 || 0) * 8;
  });
}

function refreshTitle() {
  const s = loadSave();
  const cont = $('btnCont');
  if (s && s.lv) {
    cont.hidden = false;
    $('contSub').textContent = 'Level ' + s.lv + ' · Host ' + (s.army ? s.army.length : 0) + ' · ' + (QUESTS.find((q) => q.id === s.quest) || QUESTS[0]).name;
    $('btnNew').classList.remove('pri');
    cont.classList.add('pri');
  } else {
    cont.hidden = true;
    $('btnNew').classList.add('pri');
  }
}

/* ---------- input ---------- */
function stickPos(e) {
  const r = $('stick').getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = (e.clientX - cx) / (r.width * 0.42);
  let dy = (e.clientY - cy) / (r.height * 0.42);
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  stick.dx = dx; stick.dy = dy;
  $('knob').style.transform = 'translate(' + (dx * 28) + 'px,' + (dy * 28) + 'px)';
}
$('stick').addEventListener('pointerdown', (e) => {
  stick.on = true; stick.id = e.pointerId;
  $('stick').setPointerCapture(e.pointerId);
  stickPos(e); ac();
});
$('stick').addEventListener('pointermove', (e) => { if (stick.on && e.pointerId === stick.id) stickPos(e); });
function stickEnd(e) {
  if (e.pointerId !== stick.id) return;
  stick.on = false; stick.dx = stick.dy = 0;
  $('knob').style.transform = 'translate(0,0)';
}
$('stick').addEventListener('pointerup', stickEnd);
$('stick').addEventListener('pointercancel', stickEnd);

$('raiseBtn').addEventListener('click', () => { ac(); if (scene === 'play') raiseCorpse(); });
$('useBtn').addEventListener('click', () => { ac(); if (scene === 'play') interact(); });
document.querySelectorAll('#acts [data-slot]').forEach((btn) => {
  btn.addEventListener('click', () => {
    ac();
    if (scene !== 'play') return;
    const id = G.s.hotbar[+btn.dataset.slot];
    if (id) cast(id);
  });
});
document.querySelectorAll('#cmds button').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!G) return;
    G.cmd = btn.dataset.cmd;
    document.querySelectorAll('#cmds button').forEach((b) => b.classList.toggle('on', b === btn));
    SFX.ui();
  });
});
$('pauseBtn').addEventListener('click', () => { ac(); openMenu(); });
$('btnNew').addEventListener('click', () => {
  ac();
  if (loadSave() && !confirm('Begin a new vigil? The current save will be replaced.')) return;
  newGame();
});
$('btnCont').addEventListener('click', () => { ac(); continueGame(); });
$('dlgNext').addEventListener('click', () => { dlgQ.shift(); showDlg(); SFX.ui(); });
$('menuTabs').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  menuTab = b.dataset.tab;
  [...$('menuTabs').children].forEach((x) => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
  renderMenu();
});

addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.key === ' ' || e.key === 'e') { if (scene === 'play') raiseCorpse(); }
  if (e.key === 'Escape') { if (scene === 'play') openMenu(); else if (scene === 'menu') closeMenu(); }
  if (e.key >= '1' && e.key <= '4' && G) {
    const id = G.s.hotbar[+e.key - 1];
    if (id) cast(id);
  }
});
addEventListener('keyup', (e) => { keys[e.key] = false; });
addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (scene === 'play') e.preventDefault(); }, { passive: false });

/* shrine tap: tap near player on canvas to interact */
cv.addEventListener('pointerup', (e) => {
  if (scene !== 'play' || !G) return;
  if (e.target !== cv) return;
  const r = cv.getBoundingClientRect();
  const x = e.clientX - r.left + cam.x, y = e.clientY - r.top + cam.y;
  if (Math.hypot(x - G.p.x, y - G.p.y) < 36) interact();
});

refreshTitle();
setScene('title');
requestAnimationFrame(frame);

window.GW = {
  get G() { return G; },
  get scene() { return scene; },
  newGame, continueGame, persist, raiseCorpse, cast, stats,
  saveKey: SAVE_KEY
};
})();
