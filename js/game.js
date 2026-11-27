'use strict';
/* =========================================================
   SLIMEBANE — a Two Tails Games production
   Game Director: Colin
   ========================================================= */
let W = 768; const H = 432, T = 32;
const TITLE = 'SLIMEBANE';
const SUBTITLE = 'THE KNIGHT OF TREETOWN';
const $ = id => document.getElementById(id);
const cv = $('game'), ctx = cv.getContext('2d');
const stage = $('stage');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeOut = t => 1 - Math.pow(1 - t, 3);
const DV = { south: [0, 1], north: [0, -1], east: [1, 0], west: [-1, 0] };
const DIRS = ['south', 'north', 'east', 'west'];
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const IS_TOUCH = ('ontouchstart' in window) || matchMedia('(pointer: coarse)').matches || location.search.includes('touch');
const QS = new URLSearchParams(location.search);

/* ---------------- canvas sizing ---------------- */
let PR = 1;
function resize() {
  W = clamp(Math.round(H * innerWidth / innerHeight / 2) * 2, 640, 960);
  const s = Math.min(innerWidth / W, innerHeight / H);
  const cw = Math.floor(W * s), ch = Math.floor(H * s);
  PR = clamp(Math.ceil(s * (devicePixelRatio || 1)), 1, IS_TOUCH ? 2 : 3);   // phones: 2x is plenty for pixel art and much lighter on the GPU
  cv.width = W * PR; cv.height = H * PR;
  stage.style.width = cw + 'px'; stage.style.height = ch + 'px';
  document.documentElement.style.setProperty('--u', (cw / W) + 'px');
}
addEventListener('resize', resize); resize();

/* ---------------- assets ---------------- */
const IMG = {}, AUD = {}, BOT = {};
const ITEMS = 'slime_green slime_blue slime_purple coin ruby sapphire potion heart sword_iron sword_steel sword_flame chest beam splat sign rock'.split(' ');
const SCEN = 'oak pine deadtree bush berrybush mushrooms fence well barrel crates lantern flowerbed boulder stump stall campfire'.split(' ');
const SMALL = 'barrel flowerbed fence campfire mushrooms crates'.split(' ');
const CAMP = 'tent1 tent2 totem palisade barricade drum banner pot rack bones logs cage pike hay loot waystone'.split(' ');
const RUIN = 'pillar_broken pillar wall grave cross statue rubble ironfence candelabra coffin fountain brazier thornbush skullcandle arch crystal'.split(' ');
const SFX = 'swing hit slime_die goblin_die coin beam heal hurt boss_roar boss_slam buy chest block studio_sting title_impact dash arrow arrow_block warp drums blip stomp gate'.split(' ');
const VOICE = 'n_intro n_forest n_bosswarn n_victory n_gameover s_greet s_buy s_poor s_bye b_intro b_taunt1 b_taunt2 b_rage b_death k_beam k_attack k_hurt e_quest e_return g_gate w_intro w_taunt w_charge w_death n_camp n_ruins n_warchief'.split(' ');
function manifest() {
  const m = {}; const p3 = i => String(i).padStart(3, '0');
  for (const w of ['knight', 'goblin']) for (const d of DIRS) {
    m[`${w}_${d}`] = `assets/art/${w}/${d}.png`;
    for (let i = 0; i < 8; i++) m[`${w}_walk_${d}_${i}`] = `assets/art/${w}/walk/${d}/frame_${p3(i)}.png`;
    for (let i = 0; i < 6; i++) m[`${w}_attack_${d}_${i}`] = `assets/art/${w}/attack/${d}/frame_${p3(i)}.png`;
  }
  for (const w of ['archer', 'warchief']) for (const d of DIRS) {
    m[`${w}_${d}`] = `assets/art/${w}/${d}.png`;
    for (let i = 0; i < 8; i++) m[`${w}_walk_${d}_${i}`] = `assets/art/${w}/walk/${d}/frame_${p3(i)}.png`;
    for (let i = 0; i < (w === 'warchief' ? 8 : 6); i++) m[`${w}_attack_${d}_${i}`] = `assets/art/${w}/attack/${d}/frame_${p3(i)}.png`;
  }
  for (const d of DIRS) for (let i = 0; i < 6; i++) m[`knight_dash_${d}_${i}`] = `assets/art/knight/dash/${d}/frame_${p3(i)}.png`;
  for (const n of ['elder', 'guard', 'kid']) m[n] = `assets/art/npc/${n}.png`;
  for (const n of ['maki', 'ryoshi']) for (const d of DIRS) { m[`${n}_${d}`] = `assets/art/pets/${n}/${d}.png`; for (let i = 0; i < 6; i++) m[`${n}_walk_${d}_${i}`] = `assets/art/pets/${n}/walk/${d}/frame_${p3(i)}.png`; }
  for (const n of CAMP) m['c_' + n] = `assets/art/camp/${n}.png`;
  for (const n of RUIN) m['r_' + n] = `assets/art/ruins/${n}.png`;
  m.tiles_camp = 'assets/art/tiles/camp.png'; m.tiles_ruins = 'assets/art/tiles/ruins.png';
  m.shopkeeper = 'assets/art/shopkeeper/south.png';
  m.boss = 'assets/art/boss/goblinslime.png';
  for (const i of ITEMS) m[i] = `assets/art/items/${i}.png`;
  for (const s of SCEN) m[s] = `assets/art/scenery/${s}.png`;
  for (const s of SMALL) m[s + '_sm'] = `assets/art/scenery/${s}_sm.png`;
  m.cottage = 'assets/art/buildings/cottage.png'; m.shop = 'assets/art/buildings/shop.png';
  m.tiles_path = 'assets/art/tiles/path_grass.png'; m.tiles_cobble = 'assets/art/tiles/cobble_grass.png';
  m.pets = 'assets/art/logo/two_tails.png'; m.emblem = 'assets/art/logo/emblem.png';
  return m;
}
const WANG = { "1101": [0, 0], "1010": [32, 0], "0100": [64, 0], "1100": [96, 0], "0110": [0, 32], "1000": [32, 32], "0000": [64, 32], "0001": [96, 32], "1011": [0, 64], "0011": [32, 64], "0010": [64, 64], "0101": [96, 64], "1111": [0, 96], "1110": [32, 96], "1001": [64, 96], "0111": [96, 96] };

/* ---------------- audio ---------------- */
const AC = new (window.AudioContext || window.webkitAudioContext)();
const master = AC.createGain(); master.connect(AC.destination);
const musicFade = AC.createGain(); const musicDuck = AC.createGain(); musicFade.connect(musicDuck); musicDuck.connect(master);
const sfxG = AC.createGain(); sfxG.gain.value = 0.8; sfxG.connect(master);
const voiceG = AC.createGain(); voiceG.gain.value = 1.15; voiceG.connect(master);
const musicEl = new Audio(); musicEl.preload = 'auto';
let musicNode = null, curMusic = undefined, musicTimer = 0, musicOn = true, soundOn = true;
const MUSIC_VOL = 0.5;
function decode(ab) { return new Promise((res, rej) => AC.decodeAudioData(ab, res, rej)); }
async function loadAudio(name, url) { try { const r = await fetch(url); AUD[name] = await decode(await r.arrayBuffer()); } catch (e) { console.warn('audio fail', name); } }
function unlockAudio() {
  if (AC.state !== 'running') AC.resume();
  if (!musicNode) { try { musicNode = AC.createMediaElementSource(musicEl); musicNode.connect(musicFade); } catch (e) { } }
  // prime the element inside the gesture (iOS)
  musicEl.src = 'assets/music/title.mp3'; const p = musicEl.play(); if (p && p.then) p.then(() => { if (curMusic !== 'title') musicEl.pause(); }).catch(() => { });
  const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(master); s.start(0);
}
function rampTo(param, v, t) { const n = AC.currentTime; param.cancelScheduledValues(n); param.setValueAtTime(param.value, n); param.linearRampToValueAtTime(v, n + t); }
const MUSIC_AVAIL = new Set(['title', 'town', 'forest', 'boss', 'victory']); const MUSIC_FALLBACK = { camp: 'forest', ruins: 'forest', miniboss: 'boss' };
function playMusic(name, loop = true) {
  if (name && !MUSIC_AVAIL.has(name)) name = MUSIC_FALLBACK[name] || name;
  if (curMusic === name) return; curMusic = name;
  rampTo(musicFade.gain, 0, 0.35); clearTimeout(musicTimer);
  musicTimer = setTimeout(() => {
    if (!name) { musicEl.pause(); return; }
    musicEl.src = `assets/music/${name}.mp3`; musicEl.loop = loop;
    const p = musicEl.play(); if (p && p.catch) p.catch(() => { });
    musicFade.gain.cancelScheduledValues(AC.currentTime); musicFade.gain.setValueAtTime(0, AC.currentTime);
    musicFade.gain.linearRampToValueAtTime(musicOn ? MUSIC_VOL : 0, AC.currentTime + 0.8);
  }, 380);
}
function sfx(n, vol = 1, rate = 1) {
  const b = AUD[n]; if (!b || !soundOn) return null;
  const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (0.94 + Math.random() * 0.12);
  const g = AC.createGain(); g.gain.value = vol; s.connect(g); g.connect(sfxG); s.start(); return s;
}
let curVoice = null;
function stopVoice() { if (curVoice) { try { curVoice.onended = null; curVoice.stop(); } catch (e) { } curVoice = null; rampTo(musicDuck.gain, 1, 0.4); } }
function voice(n, onEnd) {
  const b = (LANG === 'ko' && AUD['ko_' + n]) || AUD[n]; if (curVoice) { try { curVoice.onended = null; curVoice.stop(); } catch (e) { } curVoice = null; }
  if (!b) { if (onEnd) setTimeout(onEnd, 300); return 0.3; }
  const s = AC.createBufferSource(); s.buffer = b; s.connect(voiceG); curVoice = s;
  rampTo(musicDuck.gain, 0.32, 0.2);
  s.onended = () => { if (curVoice === s) { curVoice = null; rampTo(musicDuck.gain, 1, 0.6); } if (onEnd) onEnd(); };
  s.start(); return b.duration;
}
const voiceBusy = () => !!curVoice;

/* ---------------- input ---------------- */
const K = {}, P = {};
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'attack', KeyJ: 'attack', KeyK: 'attack', KeyE: 'use', Enter: 'use', KeyQ: 'potion', KeyC: 'bow', KeyV: 'bomb', KeyX: 'item', Tab: 'swap', ShiftLeft: 'dash', ShiftRight: 'dash', KeyL: 'dash', KeyP: 'pause', Escape: 'pause', KeyM: 'mute' };
addEventListener('keydown', e => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') { if (e.code === 'Enter') $('startBtn').click(); return; }
  if (G.state === 'shop') { shopKey(e); e.preventDefault(); return; }
  if (G.state === 'warp') { warpKey(e); e.preventDefault(); return; }
  if (G.state === 'guild') { guildKey(e); e.preventDefault(); return; }
  const a = KEYMAP[e.code]; if (!a) return;
  if (!K[a]) P[a] = true; K[a] = true; e.preventDefault();
});
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = window.navigator.standalone === true || matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches;
function toggleFS() {
  if (STANDALONE) return;
  const de = document.documentElement, fs = document.fullscreenElement || document.webkitFullscreenElement;
  try { if (fs) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const r = (de.requestFullscreen || de.webkitRequestFullscreen); if (r) { const p = r.call(de); if (p && p.catch) p.catch(() => { }); } } } catch (e) { }
}
addEventListener('keydown', e => { if (e.code === 'KeyF' && !(document.activeElement && document.activeElement.tagName === 'INPUT')) toggleFS(); });
addEventListener('keyup', e => { const a = KEYMAP[e.code]; if (a) K[a] = false; });
addEventListener('blur', () => { for (const k in K) K[k] = false; });
cv.addEventListener('pointerdown', () => { P.tap = true; });
// touch controls
const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
function setupTouch() {
  const zone = $('joyZone'), base = $('joyBase'), knob = $('joyKnob');
  zone.addEventListener('pointerdown', e => {
    if (joy.id !== null) return; joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.dx = joy.dy = 0;
    base.style.display = 'block'; base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; knob.style.transform = '';
    zone.setPointerCapture(e.pointerId); P.tap = true; e.preventDefault();
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== joy.id) return; let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const l = Math.hypot(dx, dy), m = 50;
    if (l > m) { dx = dx / l * m; dy = dy / l * m; } joy.dx = dx / m; joy.dy = dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`;
  });
  const end = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.dx = joy.dy = 0; base.style.display = 'none'; };
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  for (const [id, act] of [['bA', 'attack'], ['bB', 'use'], ['bP', 'potion'], ['bD', 'dash'], ['bI', 'item'], ['bS', 'swap']]) {
    const el = $(id);
    el.addEventListener('pointerdown', e => { K[act] = true; P[act] = true; P.tap = true; el.classList.add('on'); e.preventDefault(); });
    const up = () => { K[act] = false; el.classList.remove('on'); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
  }
}
setupTouch();
$('pauseBtn').addEventListener('click', () => togglePause());

/* ---------------- image helpers ---------------- */
function loadImgFile(k, src) { return new Promise(res => { const i = new Image(); i.onload = () => { IMG[k] = i; res(); }; i.onerror = () => { console.warn('img fail', src); res(); }; i.src = src; }); }
/* sprite atlases: a handful of big sheets instead of 1,000+ little files (built by tools/pack_atlas.py) */
let ATLAS = null; const SHEETS = [];
const atlasReady = fetch('assets/atlas/atlas.json').then(r => r.ok ? r.json() : null).then(a => {
  if (!a) return; ATLAS = a.frames;
  for (let i = 0; i < a.sheets; i++) SHEETS[i] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `assets/atlas/atlas_${i}.png`; });
}).catch(() => { });
async function loadImg(k, src) {
  await atlasReady;
  const f = ATLAS && ATLAS[src]; const sheet = f && await SHEETS[f[0]];
  if (!sheet) return loadImgFile(k, src);
  const c = document.createElement('canvas'); c.width = f[3]; c.height = f[4];
  c.getContext('2d').drawImage(sheet, f[1], f[2], f[3], f[4], 0, 0, f[3], f[4]); IMG[k] = c;
}
function scan(im) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  try { return g.getImageData(0, 0, im.width, im.height).data; } catch (e) { return null; }
}
function bottomRow(im) {
  const d = scan(im); if (!d) return Math.round(im.height * 0.92);
  for (let y = im.height - 1; y >= 0; y--) for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3] > 60) return y + 1;
  return im.height;
}
const tintCache = new Map(); let TID = 0;
function tinted(im, color, mode = 'source-atop', key = '') {
  let m = im._tints; if (!m) { m = new Map(); try { Object.defineProperty(im, '_tints', { value: m }); } catch (e) { im._tints = m; } }
  const k = color + mode + key; const hit = m.get(k); if (hit) return hit;
  const r = tintedMake(im, color, mode); m.set(k, r); return r;
}
function tintedMake(im, color, mode) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = mode; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  return c;
}
const whiteOf = im => tinted(im, '#fff', 'source-in');
let BOSS_EYES = [];
function findEyes(im) {
  const d = scan(im); if (!d) return [];
  const L = [0, 0, 0], R = [0, 0, 0];
  for (let y = 0; y < im.height * 0.5; y++) for (let x = 0; x < im.width; x++) {
    const i = (y * im.width + x) * 4; if (d[i + 3] > 200 && d[i] > 170 && d[i + 1] < 90 && d[i + 2] < 90) { const A = x < im.width / 2 ? L : R; A[0] += x; A[1] += y; A[2]++; }
  }
  return [L, R].filter(a => a[2] > 2).map(a => ({ x: a[0] / a[2], y: a[1] / a[2] }));
}

/* ---------------- text ---------------- */
function fontFor(size) { if (LANG !== 'ko') return `${size}px "Press Start 2P"`; if (size <= 7) return '9px Galmuri9'; if (size <= 9) return '12px Galmuri11'; return `${Math.round(size * 1.3)}px Galmuri14`; }
function txt(s, x, y, size = 8, color = '#fff', align = 'left', outline = true, base = 'top') {
  ctx.font = fontFor(size); ctx.textAlign = align; ctx.textBaseline = base;
  if (outline) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, size / 3); ctx.strokeStyle = '#000'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function wrap(s, maxW, size) {
  ctx.font = fontFor(size); const words = s.split(' '); const lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}

/* =========================================================
   GAME STATE
   ========================================================= */
const G = {
  state: 'boot', st: 0, t: 0, name: 'Sir Knight', coins: 0, potions: 1, sword: 1, maxHp: 6, heartsBought: 0,
  zones: {}, zone: null, shake: 0, hitstop: 0, flash: 0, flashColor: '#fff', fade: 0, fadeTo: null,
  toast: null, banner: null, subtitle: null, dialog: null, playTime: 0, kills: 0, useLock: 0,
  enemies: [], pickups: [], beams: [], goos: [], waves: [], parts: [], floats: [], ambient: [],
  boss: null, bossTries: 0, flags: {}, visited: new Set(), pets: [], arrows: [], ghosts: [], mini: null, miniTries: 0, camTarget: null, beamTipShown: false, blockTipShown: false
};
window.__G = G; 
const PL = { x: 0, y: 0, face: 'north', dash: 0, dashCd: 0, dashInv: 0, dvx: 0, dvy: 0, ghostT: 0, hp: 6, inv: 0, atk: 0, atkCd: 0, walkT: 0, moving: false, kbx: 0, kby: 0, swing: 0, dead: false, blockFx: 0 };
const cam = { x: 0, y: 0 };
window.__PL = PL; window.__cam = cam; window.__K = K; window.__P = P;
const SWORD = { 1: { dmg: 1, name: 'Iron Sword', icon: 'sword_iron' }, 2: { dmg: 2, name: 'Steel Sword', icon: 'sword_steel' }, 3: { dmg: 3, name: 'Flame Sword', icon: 'sword_flame' } };
const ATK_DUR = 0.3, SPEED = 118;
let FOOT = { knight: 62, goblin: 60, archer: 60, warchief: 108 };
const BASE = { knight: 64, goblin: 64, archer: 64, warchief: 112 };
const DASH_T = 0.2, DASH_CD = 0.6, DASH_SPD = 420;

/* ---------------- zones ---------------- */
const ZONE_ORDER = ['town', 'forest1', 'forest2', 'camp', 'forest3', 'ruins', 'swamp'];
const ZDEF = {
  town: { name: 'TREETOWN', sub: 'Home sweet home', w: 40, h: 26, tiles: 'tiles_cobble', music: 'town', dark: 0, tint: null, exits: { n: 'forest1' }, seed: 5 },
  forest1: { name: 'WHISPERING WOODS', sub: 'Part I  -  Afternoon', w: 30, h: 42, tiles: 'tiles_path', music: 'forest', dark: 0.04, tint: '#fff0d6', exits: { s: 'town', n: 'forest2' }, seed: 11, gate: 'clear', deco: 'forest1', border: ['oak', 'oak', 'pine'] },
  forest2: { name: 'SUNSET GLADE', sub: 'Part II  -  Sunset', w: 30, h: 42, tiles: 'tiles_path', music: 'forest', dark: 0.2, tint: '#ffa874', exits: { s: 'forest1', n: 'camp' }, seed: 23, gate: 'clear', deco: 'forest2', border: ['pine', 'oak', 'pine'] },
  camp: { name: 'GOBLIN ENCAMPMENT', sub: 'Part III  -  The war drums beat', w: 30, h: 48, tiles: 'tiles_camp', music: 'camp', dark: 0.3, tint: '#ffb48a', exits: { s: 'forest2', n: 'forest3' }, seed: 53, gate: 'warchief', deco: 'camp', border: ['pine', 'pine', 'deadtree'], arenaTop: 680 },
  forest3: { name: 'TWILIGHT THICKET', sub: 'Part IV  -  Night creeps in', w: 30, h: 42, tiles: 'tiles_path', music: 'forest', dark: 0.5, tint: '#a08ee6', exits: { s: 'camp', n: 'ruins' }, seed: 37, gate: 'clear', deco: 'forest3', border: ['deadtree', 'pine', 'pine'] },
  ruins: { name: 'HAUNTED RUINS', sub: 'Part V  -  Where shadows dwell', w: 30, h: 42, tiles: 'tiles_ruins', music: 'ruins', dark: 0.56, tint: '#9aa0e6', exits: { s: 'forest3', n: 'swamp' }, seed: 61, gate: 'clear', deco: 'ruins', border: ['deadtree', 'deadtree', 'pine'] },
  swamp: { name: 'GOBLINSLIME SWAMP', sub: 'The final battle', w: 30, h: 24, tiles: 'tiles_path', music: null, dark: 0.62, tint: '#86b4b0', exits: { s: 'ruins' }, seed: 41 }
};
const SPAWNS = {
  forest1: [['slime', 'green', 7]],
  forest2: [['slime', 'green', 3], ['slime', 'blue', 2], ['goblin', 0, 3]],
  camp: [['goblin', 0, 4], ['archer', 0, 3], ['slime', 'blue', 1]],
  forest3: [['slime', 'blue', 2], ['slime', 'purple', 2], ['goblin', 1, 3], ['archer', 0, 2]],
  ruins: [['slime', 'purple', 3], ['archer', 0, 3], ['goblin', 1, 3]]
};
const LIGHTS = { mush: { r: 70, c: 'rgba(120,200,255,' }, swampmush: { r: 70, c: 'rgba(140,255,170,' }, candle: { r: 80, c: 'rgba(255,190,90,', flicker: true }, crystal: { r: 90, c: 'rgba(200,120,255,' }, ghost: { r: 130, c: 'rgba(110,190,255,', flicker: true }, fire: { r: 150, c: 'rgba(255,140,50,', flicker: true }, lamp: { r: 120, c: 'rgba(255,190,90,' }, rune: { r: 110, c: 'rgba(90,180,255,' } };
const TREE = img => [img, 3, 16];
const DECO = {
  forest1: [TREE('oak'), TREE('oak'), TREE('pine'), ['bush', 1, 16, { cut: 1 }], ['berrybush', 1, 16, { cut: 1 }], ['boulder', 1, 24], ['stump', 1, 16], TREE('oak')],
  forest2: [TREE('pine'), TREE('oak'), TREE('pine'), ['bush', 1, 16, { cut: 1 }], ['stump', 1, 16], ['boulder', 1, 24], ['berrybush', 1, 16, { cut: 1 }], ['mushrooms_sm', 1, 0, { light: 'mush' }]],
  camp: [TREE('pine'), TREE('pine'), ['c_tent1', 2, 34], ['c_tent2', 2, 34], ['c_totem', 2, 12], ['c_logs', 1, 20], ['c_hay', 1, 18], ['c_bones', 1, 0], ['c_pike', 1, 8], ['c_rack', 1, 18], ['c_banner', 2, 8], ['c_cage', 1, 22], ['bush', 1, 16, { cut: 1 }], ['c_drum', 1, 16], ['c_loot', 1, 14]],
  forest3: [TREE('deadtree'), TREE('pine'), TREE('deadtree'), ['mushrooms_sm', 1, 0, { light: 'mush' }], ['stump', 1, 16], ['boulder', 1, 24], TREE('pine'), ['mushrooms_sm', 1, 0, { light: 'mush' }]],
  ruins: [TREE('deadtree'), ['r_pillar', 2, 14], ['r_pillar_broken', 2, 16], ['r_wall', 2, 30], ['r_grave', 1, 12], ['r_cross', 1, 12], ['r_statue', 2, 18], ['r_rubble', 1, 16], ['r_coffin', 1, 18], ['r_thornbush', 1, 14, { cut: 1 }], ['r_skullcandle', 1, 0, { light: 'candle' }], ['r_crystal', 1, 10, { light: 'crystal' }], ['r_brazier', 1, 12, { light: 'ghost' }], ['r_grave', 1, 12], ['r_fountain', 2, 26]]
};

function addProp(z, img, x, y, s = 1, r = 0, extra = {}) {
  const p = Object.assign({ img, x, y, s, r, cy: y - 4 * s }, extra);
  if (typeof p.light === 'string') p.light = LIGHTS[p.light];
  z.props.push(p); return p;
}
function addBuilding(z, img, x, y, flip) {
  return addProp(z, img, x, y, 2, 0, { rect: [x - 108, y - 150, x + 108, y - 10], flip });
}
function addWaystone(z, x, y) {
  addProp(z, 'c_waystone', x, y, 2, 14, { light: 'rune', way: true });
  z.interact.push({ x, y, r: 58, kind: 'warp' }); z.wayPos = { x, y: y + 44 };
}
function borderTrees(z, R, kinds) {
  const pw = z.pw, ph = z.ph, cx = pw / 2;
  const gapN = !!z.exits.n, gapS = !!z.exits.s;
  for (let x = -20; x < pw + 40; x += 62 + R() * 20) {
    if (!(gapN && Math.abs(x - cx) < 110)) addProp(z, pick2(kinds, R), x, 34 + R() * 14, 3, 18);
    if (!(gapS && Math.abs(x - cx) < 110)) addProp(z, pick2(kinds, R), x, ph + 95 + R() * 20, 3, 18);
  }
  for (let y = 60; y < ph + 30; y += 58 + R() * 22) {
    addProp(z, pick2(kinds, R), 4 + R() * 14, y, 3, 18);
    addProp(z, pick2(kinds, R), pw - 4 - R() * 14, y, 3, 18);
  }
}
function pick2(a, R) { return a[(R() * a.length) | 0]; }
function farFromProps(z, x, y, d) { for (const p of z.props) if (Math.abs(p.x - x) < d && Math.abs(p.y - y) < d) return false; return true; }

function buildZone(id) {
  const d = ZDEF[id]; const R = rng(d.seed);
  const z = Object.assign({ id, props: [], chests: [], npcs: [], interact: [], spawnPts: [], decals: [], cleared: false }, d);
  z.pw = d.w * T; z.ph = d.h * T;
  const cw = d.w + 1, ch = d.h + 1; const c = []; for (let y = 0; y < ch; y++) c.push(new Array(cw).fill(1));
  if (id === 'town') layoutTown(z, c, R); else if (id === 'swamp') layoutSwamp(z, c, R); else if (d.layout === 'arena') layoutArena(z, c, R); else layoutForest(z, c, R);
  const sv = G.savedZones && G.savedZones[id];
  if (sv) { z.iceBroken = !!sv.iceBroken; z.switchHit = !!sv.switchHit; z.alcoveOpen = !!sv.alcoveOpen; z.cleared = !!sv.cleared; z.bossDone = !!sv.bossDone; z.miniDone = !!sv.miniDone; (sv.chests || []).forEach((o, i) => { if (z.chests[i]) z.chests[i].open = o; }); }
  z.ground = renderGround(z, c, R);
  return z;
}

function layoutTown(z, c, R) {
  const fill = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c[y] && c[y][x] !== undefined) c[y][x] = 0; };
  fill(19, 0, 21, 12); fill(12, 11, 28, 19); fill(5, 14, 12, 16); fill(28, 14, 35, 16); fill(19, 19, 21, 22); fill(8, 12, 10, 14);
  addBuilding(z, 'cottage', 300, 400);
  addBuilding(z, 'shop', 980, 400);
  addBuilding(z, 'cottage', 200, 760);
  addBuilding(z, 'cottage', 1080, 760, true);
  addProp(z, 'well', 640, 520, 2, 26);
  addProp(z, 'stall', 820, 430, 2, 0, { rect: [770, 395, 870, 428] });
  for (const [x, y] of [[420, 350], [860, 350], [420, 620], [860, 620], [690, 210], [120, 470], [1180, 470]]) addProp(z, 'lantern', x, y, 2, 7, { light: 'lamp' });
  for (const [x, y] of [[180, 420], [420, 430], [100, 790], [300, 790], [980, 800], [1180, 800], [760, 680], [540, 300]]) addProp(z, 'flowerbed_sm', x, y, 1, 0);
  for (const [x, y] of [[1110, 420], [1135, 432], [1100, 440], [140, 430]]) addProp(z, 'barrel_sm', x, y, 1, 12);
  addProp(z, 'crates_sm', 880, 440, 1, 14); addProp(z, 'crates_sm', 160, 448, 1, 14);
  addProp(z, 'campfire_sm', 520, 700, 1, 12, { light: 'fire', fire: true });
  addProp(z, 'stump', 470, 715, 1, 14); addProp(z, 'stump', 570, 720, 1, 14);
  for (let x = 40; x < 370; x += 38) addProp(z, 'fence_sm', x, 580, 1, 0);
  for (let x = 920; x < 1260; x += 38) addProp(z, 'fence_sm', x, 580, 1, 0);
  addProp(z, 'sign', 720, 110, 1, 10);
  z.interact.push({ x: 720, y: 110, r: 52, kind: 'sign', key: 'sign_north' });
  addProp(z, 'sign', 760, 470, 1, 10);
  z.interact.push({ x: 760, y: 470, r: 52, kind: 'sign', key: IS_TOUCH ? 'sign_tips_touch' : 'sign_tips_keys' });
  addProp(z, 'shopkeeper', 980, 425, 1, 14, { npc: true });
  z.interact.push({ x: 980, y: 425, r: 60, kind: 'shop' });
  addProp(z, 'elder', 370, 452, 1, 14, { npc: true, elder: true });
  z.interact.push({ x: 370, y: 452, r: 60, kind: 'npc', id: 'elder' });
  addProp(z, 'guard', 586, 190, 1, 14, { npc: true });
  z.interact.push({ x: 586, y: 190, r: 58, kind: 'npc', id: 'guard' });
  addProp(z, 'kid', 600, 690, 1, 12, { npc: true });
  z.interact.push({ x: 600, y: 690, r: 52, kind: 'npc', id: 'kid' });
  addWaystone(z, 470, 500);
  for (const [x, y] of [[560, 120], [800, 300], [150, 560], [1150, 560], [640, 800], [880, 700], [370, 680]]) addProp(z, pick2(['bush', 'berrybush'], R), x, y, 1, 14, { cut: true });
  borderTrees(z, R, ['oak', 'oak', 'pine']);
  z.start = { x: 640, y: 600 };
}

function layoutForest(z, c, R) {
  const cw = z.w + 1, ch = z.h + 1, cx = z.w / 2; const ph0 = R() * 6;
  const camp = z.id === 'camp';
  const pathX = y => { const t = y / ch; const e = Math.min(1, Math.min(t, 1 - t) * 5); return cx + Math.sin(y * 0.21 + ph0) * 5.5 * e; };
  z.pathPx = py => pathX(py / T) * T;
  for (let y = 0; y < ch; y++) { const px = pathX(y); for (let x = 0; x < cw; x++) if (Math.abs(x - px) <= 1.6) c[y][x] = 0; }
  if (z.arenaTop) { const top = Math.floor(z.arenaTop / T); for (let y = 2; y <= top; y++) for (let x = 3; x < cw - 3; x++) c[y][x] = 0; }
  let cy0 = Math.floor(ch * (0.3 + R() * 0.35)); if (z.arenaTop) cy0 = Math.max(cy0, Math.floor(z.arenaTop / T) + 6); if (z.barrier) cy0 = Math.min(cy0, Math.floor((z.ph - 470) / T));
  const side = R() < 0.5 ? -1 : 1; const ccx = Math.round(clamp(pathX(cy0) + side * 7, 4, cw - 5));
  for (let y = cy0 - 2; y <= cy0 + 2; y++) for (let x = ccx - 2; x <= ccx + 2; x++) c[y][x] = 0;
  for (let x = Math.min(ccx, Math.round(pathX(cy0))); x <= Math.max(ccx, Math.round(pathX(cy0))); x++) { c[cy0][x] = 0; c[cy0 + 1][x] = 0; }
  const chest = { x: ccx * T, y: cy0 * T + 10, open: false };
  z.chests.push(chest);
  z.interact.push({ x: chest.x, y: chest.y, r: 48, kind: 'chest', chest });
  // north gate
  const gimg = camp ? 'c_barricade' : 'boulder', gs = camp ? 2 : 1;
  if (z.exits.n) { addProp(z, gimg, z.pw / 2 - 40, 92, gs, 30, { gate: true }); addProp(z, gimg, z.pw / 2 + 40, 96, gs, 30, { gate: true }); }
  addWaystone(z, z.pw / 2 + 130, z.ph - 190);
  layoutAct2Extras(z, c, R);
  if (camp) {
    const ay = z.arenaTop + 30;
    for (let x = 40; x < z.pw - 20; x += 104) if (Math.abs(x - z.pw / 2) > 110) addProp(z, 'c_palisade', x, ay, 2, 0, { rect: [x - 56, ay - 22, x + 56, ay] });
    addProp(z, 'c_barricade', z.pw / 2 - 44, ay + 4, 2, 0, { miniGate: true, gone: true, rect: [z.pw / 2 - 110, ay - 24, z.pw / 2 + 110, ay + 6] });
    addProp(z, 'c_barricade', z.pw / 2 + 44, ay + 6, 2, 0, { miniGate: true, gone: true });
    for (const [x, y, k, s, r, l] of [[130, 230, 'c_tent1', 2, 34], [z.pw - 130, 240, 'c_tent2', 2, 34], [110, 520, 'c_tent2', 2, 34], [z.pw - 120, 540, 'c_tent1', 2, 34], [240, 170, 'c_totem', 2, 12], [z.pw - 240, 170, 'c_totem', 2, 12], [190, 380, 'c_pot', 1, 14, 'fire'], [z.pw - 190, 390, 'c_pot', 1, 14, 'fire'], [z.pw / 2 - 150, 160, 'c_drum', 1, 16], [z.pw / 2 + 150, 160, 'c_drum', 1, 16], [z.pw / 2 - 120, ay - 40, 'c_banner', 2, 8], [z.pw / 2 + 120, ay - 40, 'c_banner', 2, 8], [80, 640, 'c_pike', 1, 8], [z.pw - 80, 640, 'c_pike', 1, 8]]) {
      const p = addProp(z, k, x, y, s, r, l ? { light: l, fire: true } : {});
    }
    for (let i = 0; i < 3; i++) { const y = ay + 200 + i * 330; addProp(z, 'campfire_sm', z.pathPx(y) + (i % 2 ? 100 : -100), y, 1, 12, { light: 'fire', fire: true }); }
  }
  borderTrees(z, R, z.border);
  const deco = DECO[z.deco]; const N = z.w * z.h / 5;
  for (let i = 0; i < N; i++) {
    const x = 60 + R() * (z.pw - 120), y = 120 + R() * (z.ph - 220);
    if (z.arenaTop && y < z.arenaTop + 90) continue;
    if (z.barrierY && Math.abs(y - z.barrierY) < 80) continue;
    if (Math.abs(x - z.pathPx(y)) < 80) continue;
    if (dist(x, y, chest.x, chest.y) < 110) continue;
    const [img, s, r, extra] = pick2(deco, R);
    if (!farFromProps(z, x, y, s >= 2 ? 72 : 48)) continue;
    addProp(z, img, x, y, s, r, Object.assign({}, extra || {}));
  }
  if (z.id === 'forest2') for (let i = 0; i < 4; i++) { const y = 400 + i * 260; const x = z.pathPx(y) + (i % 2 ? 90 : -90); addProp(z, 'lantern', x, y, 2, 7, { light: 'lamp' }); }
  if (z.id === 'forest3') { const y = z.ph * 0.55; addProp(z, 'campfire_sm', z.pathPx(y) + 110, y, 1, 12, { light: 'fire', fire: true }); }
  if (z.id === 'ruins') for (let i = 0; i < 5; i++) { const y = 300 + i * 240; addProp(z, 'r_brazier', z.pathPx(y) + (i % 2 ? 84 : -84), y, 1, 12, { light: 'ghost' }); }
  const minY = z.arenaTop ? z.arenaTop + 140 : 200;
  for (let i = 0; i < 80 && z.spawnPts.length < 14; i++) {
    const y = minY + R() * (z.ph - 320 - minY), x = clamp(z.pathPx(y) + (R() - 0.5) * 360, 80, z.pw - 80);
    if (farFromProps(z, x, y, 40)) z.spawnPts.push({ x, y });
  }
  z.start = { x: z.pw / 2, y: z.ph - 60 };
}

function layoutSwamp(z, c, R) {
  const cw = z.w + 1, ch = z.h + 1;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const n = Math.sin(x * 0.55 + 1.3) * Math.cos(y * 0.5) + Math.sin((x + y) * 0.31) * 0.8;
    if (n > 0.2 || (Math.abs(x - cw / 2) < 2 && y > ch - 7)) c[y][x] = 0;
  }
  for (let y = 5; y < ch - 4; y++) for (let x = 6; x < cw - 6; x++) if (dist(x, y, cw / 2, ch / 2 - 1) < 8) c[y][x] = 0;
  borderTrees(z, R, ['deadtree', 'deadtree', 'pine']);
  for (let i = 0; i < 26; i++) {
    const x = 70 + R() * (z.pw - 140), y = 90 + R() * (z.ph - 160);
    if (dist(x, y, z.pw / 2, z.ph / 2 - 40) < 300) continue; if (Math.abs(x - z.pw / 2) < 90 && y > z.ph - 260) continue;
    if (!farFromProps(z, x, y, 50)) continue;
    const k = pick2(['deadtree', 'mushrooms_sm', 'rock', 'stump', 'mushrooms_sm', 'r_grave'], R);
    addProp(z, k, x, y, k === 'deadtree' ? 3 : 1, k === 'mushrooms_sm' ? 0 : 14, k === 'mushrooms_sm' ? { light: 'swampmush' } : {});
  }
  z.start = { x: z.pw / 2, y: z.ph - 60 };
  z.arena = { x0: 140, y0: 190, x1: z.pw - 140, y1: z.ph - 150 };
}

function renderGround(z, c, R) {
  const g0 = document.createElement('canvas'); g0.width = z.pw; g0.height = z.ph; const g = g0.getContext('2d');
  g.imageSmoothingEnabled = false; const ts = IMG[z.tiles] || IMG.tiles_path;
  for (let ty = 0; ty < z.h; ty++) for (let tx = 0; tx < z.w; tx++) {
    const k = '' + c[ty][tx] + c[ty][tx + 1] + c[ty + 1][tx] + c[ty + 1][tx + 1]; const s = WANG[k];
    if (ts && s) g.drawImage(ts, s[0], s[1], 32, 32, tx * T, ty * T, T, T);
  }
  const dark = z.id === 'swamp';
  const tuft = { camp: ['#9a9a3a', '#c8b85a'], ruins: ['#1f3a2a', '#2f5a3a'], swamp: ['#1f4a2a', '#1f4a2a'], forest3: ['#2f6a33', '#3f8a45'] }[z.id] || ['#2f7a33', '#5fb045'];
  const flowers = ['town', 'forest1', 'forest2'].includes(z.id);
  for (let i = 0; i < z.pw * z.ph / 900; i++) {
    const x = (R() * z.pw) | 0, y = (R() * z.ph) | 0; const tx = (x / T) | 0, ty = (y / T) | 0;
    if (c[ty][tx] + c[ty][tx + 1] + c[ty + 1][tx] + c[ty + 1][tx + 1] < 4) continue;
    const r = R();
    if (r < 0.6) { g.fillStyle = R() < .5 ? tuft[0] : tuft[1]; g.fillRect(x, y, 1, 3); g.fillRect(x + 2, y + 1, 1, 2); g.fillRect(x - 2, y + 1, 1, 2); }
    else if (r < 0.75 && flowers) { g.fillStyle = pick2(['#ffe36e', '#ffffff', '#ff8fb0', '#a8c8ff'], R); g.fillRect(x, y, 2, 2); g.fillStyle = '#e8a33d'; g.fillRect(x, y + 2, 1, 1); }
    else { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y, 3, 2); }
  }
  if (dark) {
    for (let i = 0; i < 40; i++) { const im = IMG.splat; if (im) { g.globalAlpha = 0.35 + R() * 0.3; const s = 1 + R(); g.drawImage(im, R() * z.pw, R() * z.ph, 48 * s, 48 * s); } }
    g.globalAlpha = 1; g.fillStyle = 'rgba(20,40,30,0.25)'; g.fillRect(0, 0, z.pw, z.ph);
  }
  if (z.id === 'camp') { for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(40,25,10,0.18)'; g.beginPath(); g.ellipse(R() * z.pw, R() * z.arenaTop, 20 + R() * 30, 8 + R() * 10, 0, 0, 6.283); g.fill(); } }
  return g0;
}

/* ---------------- entities ---------------- */
const SLIME = { green: { hp: 2, dmg: 1, spd: 150, coins: [1, 2], rest: [0.5, 1.0] }, blue: { hp: 3, dmg: 1, spd: 200, coins: [2, 3], rest: [0.3, 0.6] }, purple: { hp: 4, dmg: 2, spd: 170, coins: [3, 4], rest: [0.4, 0.8] } };
function spawnSlime(v, x, y, minion = false) {
  const s = SLIME[v]; const e = { type: 'slime', v, x, y, hp: s.hp, max: s.hp, dmg: s.dmg, spd: s.spd, state: 'idle', t: rand(0.3, 1.2), z: 0, vx: 0, vy: 0, kbx: 0, kby: 0, flash: 0, r: 16, minion, ph: Math.random() * 6 };
  G.enemies.push(e); return e;
}
function spawnGoblin(x, y, tough) {
  const e = { type: 'goblin', x, y, hp: tough ? 7 : 5, max: tough ? 7 : 5, dmg: 2, spd: tough ? 70 : 60, state: 'idle', t: rand(0.5, 1.5), face: 'south', walkT: 0, kbx: 0, kby: 0, flash: 0, r: 16, moving: false, hitDone: false };
  G.enemies.push(e); return e;
}
function spawnArcher(x, y) {
  const e = { type: 'archer', x, y, hp: 3, max: 3, r: 14, state: 'idle', t: rand(0.5, 1.5), cd: rand(1.2, 2.4), face: 'south', walkT: 0, kbx: 0, kby: 0, flash: 0, moving: false };
  G.enemies.push(e); return e;
}
function burst(x, y, n, colors, spd = 120, life = 0.6, size = 3, grav = 200, glow = false) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rand(0.3, 1) * spd; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.4, g: grav, life: rand(life * 0.6, life), max: life, c: pick(colors), s: size * rand(0.6, 1.2), glow }); }
}
function floatText(x, y, text, color = '#fff') { G.floats.push({ x, y, text, color, life: 0.9 }); }
function toast(text, t = 3) { G.toast = { text, t, max: t }; }
function subtitle(text, t) { G.subtitle = { text, t }; }
function say(k, dur) { const d = voice(k); subtitle(vt(k), dur || Math.max(2, d)); return d; }
function drop(x, y, kind, n = 1) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rand(30, 110); G.pickups.push({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 4, vz: rand(140, 220), t: 0 }); }
}
function lootFor(e) {
  if (e.type === 'slime') { const s = SLIME[e.v]; drop(e.x, e.y, 'coin', Math.round(rand(s.coins[0], s.coins[1] + 0.99) - 0.49)); if (Math.random() < 0.12) drop(e.x, e.y, 'heart'); }
  else if (e.type === 'archer') { drop(e.x, e.y, 'coin', (rand(3, 5.99)) | 0); if (Math.random() < 0.25) drop(e.x, e.y, 'ruby'); if (Math.random() < 0.15) drop(e.x, e.y, 'heart'); }
  else { drop(e.x, e.y, 'coin', (rand(4, 7.99)) | 0); const r = Math.random(); if (r < 0.1) drop(e.x, e.y, 'sapphire'); else if (r < 0.4) drop(e.x, e.y, 'ruby'); if (Math.random() < 0.2) drop(e.x, e.y, 'heart'); }
}

/* ---------------- save ---------------- */
const SAVE_KEY = 'slimebane_save_v1';
function saveGame() {
  try {
    if (!G.zone) return; const zs = Object.assign({}, G.savedZones || {});
    for (const id in G.zones) { const z = G.zones[id]; zs[id] = { iceBroken: !!z.iceBroken, switchHit: !!z.switchHit, alcoveOpen: !!z.alcoveOpen, cleared: !!z.cleared, chests: z.chests.map(c => !!c.open), bossDone: !!z.bossDone, miniDone: !!z.miniDone }; }
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, name: G.name, coins: G.coins, potions: G.potions, sword: G.sword, maxHp: G.maxHp, heartsBought: G.heartsBought, zone: G.zone.id, visited: [...G.visited], flags: G.flags, playTime: G.playTime, kills: G.kills, zones: zs, seedsGot: G.seedsGot || {}, hasBow: !!G.hasBow, ammo: G.ammo || 0, hasBombs: !!G.hasBombs, bombs: G.bombs || 0, shield: G.shield || 1, pet: G.pet || null, item: G.item || null }));
  } catch (e) { }
}
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } }
function applySave(s) {
  G.name = s.name || G.name; G.coins = s.coins || 0; G.potions = s.potions ?? 1; G.sword = s.sword || 1; G.maxHp = s.maxHp || 6; G.heartsBought = s.heartsBought || 0;
  G.seedsGot = s.seedsGot || {}; G.seeds = Object.keys(G.seedsGot).length; G.hasBow = !!s.hasBow; G.ammo = s.ammo || 0; G.hasBombs = !!s.hasBombs; G.bombs = s.bombs || 0; G.shield = s.shield || 1; G.pet = s.pet || null; G.item = s.item || null;
  G.visited = new Set(s.visited || []); G.flags = s.flags || {}; G.playTime = s.playTime || 0; G.kills = s.kills || 0; G.savedZones = s.zones || {};
}

/* ---------------- ambience ---------------- */
let ambSrc = null;
function startAmb(n, vol) { stopAmb(); const b = AUD[n]; if (!b || !soundOn) return; const s = AC.createBufferSource(); s.buffer = b; s.loop = true; const g = AC.createGain(); g.gain.value = vol; s.connect(g); g.connect(sfxG); s.start(); ambSrc = s; }
function stopAmb() { if (ambSrc) { try { ambSrc.stop(); } catch (e) { } ambSrc = null; } }

/* ---------------- zone flow ---------------- */
function gateOpen(z) { return z.gate === 'clear' ? !!z.cleared : !!z.miniDone; }
function enterZone(id, from) {
  const z = G.zones[id] || (G.zones[id] = buildZone(id));
  G.zone = z; G.decals = []; G.enemies = []; G.pickups = []; G.beams = []; G.goos = []; G.arrows = []; G.waves = []; G.parts = []; G.floats = []; G.ambient = []; G.ghosts = [];
  G.mini = null; G.miniFight = false; G.boss = null; G.bossFight = false; G.hazards = []; G.bombsOut = []; G.parrows = []; G.dkGhosts = [];
  for (const p of z.props) { if (p.cut) p.gone = false; if (p.miniGate) p.gone = true; if (p.bossGate) p.gone = true; }
  if (from === 's') { PL.x = z.pw / 2; PL.y = z.ph - 40; PL.face = 'north'; }
  else if (from === 'n') { PL.x = z.pw / 2; PL.y = 130; PL.face = 'south'; }
  else if (from === 'e') { PL.x = z.pw - 40; PL.y = z.sideY || z.ph / 2; PL.face = 'west'; }
  else if (from === 'w') { PL.x = 40; PL.y = z.sideY || z.ph / 2; PL.face = 'east'; }
  else if (from === 'warp' && z.wayPos) { PL.x = z.wayPos.x; PL.y = z.wayPos.y; PL.face = 'south'; }
  else { PL.x = z.start.x; PL.y = z.start.y; PL.face = 'north'; }
  G.entry = { x: PL.x, y: PL.y, face: PL.face, from };
  PL.kbx = PL.kby = 0; PL.atk = 0; PL.dash = 0;
  const sp = SPAWNS[id];
  if (sp) {
    const pts = z.spawnPts.filter(p => dist(p.x, p.y, PL.x, PL.y) > 280); let i = 0;
    const frac = z.cleared ? 0.5 : 1;
    for (const [type, v, n] of sp) for (let k = 0; k < Math.ceil(n * frac); k++) {
      const p = pts[i++ % pts.length] || { x: z.pw / 2, y: z.ph / 2 }; const jx = rand(-30, 30), jy = rand(-30, 30);
      spawnByType(type, v, p.x + jx, p.y + jy);
    }
  }
  for (const p of z.props) { if (p.gate) p.gone = gateOpen(z); if (p.actGate) p.gone = !!G.flags.act2; if (p.crack === 'ice') p.gone = !!z.iceBroken; if (p.crack === 'wall') p.gone = !!z.alcoveOpen; if (p.swGate) p.gone = !!z.switchHit; if (p.sw) p.lit = !!z.switchHit; }
  makeBuddy(); updateItemBtn();
  G.pets = id === 'town' ? [{ key: 'maki', name: 'MAKI', x: 560, y: 600, face: 'south', t: 0, walkT: 0, tx: 560, ty: 600 }, { key: 'ryoshi', name: 'RYOSHI', x: 720, y: 600, face: 'south', t: 1, walkT: 0, tx: 720, ty: 600 }] : [];
  stopAmb();
  if (z.music) playMusic(z.music); else if (id === 'swamp') playMusic(z.bossDone ? 'victory' : null); else if (id === 'sky2') playMusic(z.miniDone ? 'title' : null);
  if (id === 'camp' && !z.miniDone) startAmb('drums', 0.3);
  G.banner = { title: t('z_' + z.id), sub: t('z_' + z.id + '_s'), t: 3.2 };
  const vo = { forest1: 'n_forest', camp: 'n_camp', ruins: 'n_ruins', caves: 'n_caves', frost: 'n_frost', volcano: 'n_volcano', sky1: 'n_sky' }[id];
  if (vo && !G.flags['vo_' + id]) { G.flags['vo_' + id] = true; setTimeout(() => { if (G.state === 'play') say(vo); }, 1400); }
  if (id === 'town' && !G.flags.elder && from !== undefined) setTimeout(() => toast(t('tip_elder2'), 4), 1500);
  G.visited.add(id); saveGame();
  snapCam();
}
function goZone(id, from) {
  if (G.fadeTo) return;
  G.fadeTo = { id, from, t: 0 };
}
function remaining() { return G.enemies.filter(e => !e.minion).length; }
function checkCleared() {
  const z = G.zone; if (!z.gate || z.cleared || G.miniFight) return;
  if (remaining() === 0) {
    z.cleared = true; saveGame();
    if (z.gate !== 'clear') return;
    for (const p of z.props) if (p.gate && !p.gone) { p.gone = true; burst(p.x, p.y - 26, 40, ['#8a8f98', '#5d626b', '#c8ccd4'], 220, 0.9, 4); }
    G.shake = Math.max(G.shake, 10); sfx('boss_slam', 0.5, 1.4); sfx('chest', 0.7);
    toast(t('path_north_open'), 3.5);
  }
}

/* ---------------- town folk ---------------- */
function updatePets(dt) {
  for (const p of G.pets) {
    p.t -= dt; p.happy = Math.max(0, (p.happy || 0) - dt); const d = dist(p.x, p.y, PL.x, PL.y);
    if (d < 150 && d > 50) { p.tx = PL.x + (p.key === 'maki' ? -36 : 36); p.ty = PL.y + 12; }
    else if (p.t <= 0) { p.t = rand(1.5, 3.5); p.tx = clamp(p.x + rand(-160, 160), 420, 860); p.ty = clamp(p.y + rand(-110, 110), 400, 640); }
    const dx = p.tx - p.x, dy = p.ty - p.y, l = Math.hypot(dx, dy); p.moving = l > 6 && d > 44;
    if (p.moving) { const sp = d < 150 ? 105 : 60; moveBody(p, dx / l * sp * dt, dy / l * sp * dt, 10, false); p.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); p.walkT += dt; }
  }
}
function petPet(p) {
  PL.hp = G.maxHp; sfx('heal', 0.7, 1.2); p.happy = 1.8;
  burst(p.x, p.y - 26, 18, ['#ff6b8a', '#ffd1dc', '#fff'], 80, 1, 3, -60, true);
  floatText(p.x, p.y - 50, t(p.key === 'maki' ? 'purr' : 'woof'), '#ff8fa8');
  toast(t('pet_happy', t(p.key)), 2.5);
}
function talkNPC(it) {
  if (it.id === 'elder') {
    elderTalk();
  } else if (it.id === 'guard') {
    if (!G.flags.guard) { G.flags.guard = true; openDialog(t('sp_guard'), vt('g_gate'), null, 'g_gate'); }
    else if (G.flags.act2 && !G.flags.guard2) { G.flags.guard2 = true; openDialog(t('sp_guard'), vt('g_act2'), null, 'g_act2'); }
    else openDialog(t('sp_guard'), t(pick(['guard_1', 'guard_2', 'guard_3'])));
  } else if (it.id === 'kid') {
    openDialog(t('sp_pip'), t(pick(['kid_1', 'kid_2', IS_TOUCH ? 'kid_3t' : 'kid_3k', 'kid_4', 'kid_5', ...(G.flags.act2 ? ['kid_6', 'kid_7'] : [])])));
  }
}

/* ---------------- shop ---------------- */
const SHOP = [
  { id: 'potion', name: 'it_potion', desc: 'it_potion_d', price: 10, icon: 'potion', ok: () => G.potions < 5, buy: () => G.potions++ },
  { id: 'heart', name: 'it_heart', desc: 'it_heart_d', price: 30, icon: 'heart', ok: () => G.heartsBought < 3, buy: () => { G.heartsBought++; G.maxHp += 2; PL.hp = G.maxHp; } },
  { id: 'steel', name: 'it_steel', desc: 'it_steel_d', price: 40, icon: 'sword_steel', ok: () => G.sword < 2, buy: () => { G.sword = 2; } },
  { id: 'flame', name: 'it_flame', desc: 'it_flame_d', price: 100, icon: 'sword_flame', ok: () => G.sword < 3, buy: () => { G.sword = 3; } }
];
function openShop() {
  G.state = 'shop'; $('shop').classList.remove('hidden'); $('touch').classList.add('off');
  const gk = G.flags.act2 && !G.flags.shop2 ? 's_act2' : 's_greet'; if (gk === 's_act2') G.flags.shop2 = true;
  $('shopSay').textContent = vt(gk); $('shopTitle').textContent = t('shop_title'); $('shopLeave').textContent = t('leave');
  voice(gk); renderShop();
}
function renderShop() {
  const box = $('shopItems'); box.innerHTML = '';
  SHOP.filter(it => !it.show || it.show()).forEach((it, i0) => { const i = SHOP.indexOf(it);
    const b = document.createElement('button'); b.className = 'item'; const ok = it.ok();
    b.innerHTML = `<img src="assets/art/${it.icon.includes('/') ? it.icon : 'items/' + it.icon}.png" alt=""><div><b>${IS_TOUCH ? '' : (i0 + 1) + '. '}${t(it.name)}</b><br>${t(it.desc)}<br><span class="price">${ok ? t('coins_n', it.price) : t('sold_out')}</span></div>`; b.dataset.idx = i;
    b.disabled = !ok; b.onclick = () => buyItem(i); box.appendChild(b);
  });
  $('shopCoins').textContent = t('coins', G.coins);
}
function buyItem(i) {
  const it = SHOP[i]; if (!it || !it.ok()) return;
  if (G.coins < it.price) { voice('s_poor'); $('shopSay').textContent = vt('s_poor'); return; }
  G.coins -= it.price; it.buy(); sfx('buy'); voice('s_buy'); $('shopSay').textContent = vt('s_buy'); renderShop();
}
function closeShop() {
  $('shop').classList.add('hidden'); if (IS_TOUCH) $('touch').classList.remove('off');
  say('s_bye');
  G.state = 'play'; G.useLock = 0.35; for (const k in P) P[k] = false;
}
function shopKey(e) {
  if (/^Digit[1-9]$/.test(e.code)) { const b = $('shopItems').children[+e.code.slice(5) - 1]; if (b) buyItem(+b.dataset.idx); }
  else if (['Escape', 'KeyE', 'Enter', 'KeyQ', 'Space'].includes(e.code)) closeShop();
}
$('shopLeave').onclick = closeShop;

/* ---------------- waystones ---------------- */
function openWarp() {
  G.state = 'warp'; $('warp').classList.remove('hidden'); $('touch').classList.add('off'); sfx('warp', 0.35, 1.4);
  const list = $('warpList'); list.innerHTML = ''; const here = G.zone.id;
  const dests = here === 'town' ? [...ACT1_ORDER, ...ACT2_ORDER].filter((id, i, a) => a.indexOf(id) === i && !['town', 'swamp', 'sky2'].includes(id) && G.visited.has(id)) : ['town'];
  $('warpSay').textContent = here === 'town' ? (dests.length ? t('warp_where') : t('warp_quiet')) : t('warp_home'); $('warpTitle').textContent = t('waystone'); $('warpClose').textContent = t('cancel');
  dests.forEach((id, i) => { const b = document.createElement('button'); b.textContent = (IS_TOUCH ? '' : (i + 1) + '. ') + (id === 'town' ? t('warp_town') : t('z_' + id)); b.onclick = () => warpTo(id); list.appendChild(b); });
  G.warpDests = dests;
}
function closeWarp() { $('warp').classList.add('hidden'); if (IS_TOUCH) $('touch').classList.remove('off'); G.state = 'play'; G.useLock = 0.35; for (const k in P) P[k] = false; }
function warpTo(id) { closeWarp(); sfx('warp', 0.9); G.flash = 0.7; G.flashColor = '#9fe0ff'; burst(PL.x, PL.y - 30, 40, ['#9fe0ff', '#4aa8ff', '#fff'], 200, 0.8, 3, -80, true); G.fadeTo = null; goZone(id, 'warp'); }
function warpKey(e) {
  if (/^Digit[1-9]$/.test(e.code)) { const id = G.warpDests[+e.code.slice(5) - 1]; if (id) warpTo(id); }
  else if (['KeyE', 'Enter', 'Space'].includes(e.code) && G.warpDests.length === 1) warpTo(G.warpDests[0]);
  else if (['Escape', 'KeyE', 'Enter', 'Space', 'KeyQ'].includes(e.code)) closeWarp();
}
$('warpClose').onclick = closeWarp;

/* ---------------- pause ---------------- */
function togglePause() {
  if (G.state === 'play') { G.prevState = 'play'; G.state = 'paused'; $('pause').classList.remove('hidden'); musicEl.pause(); }
  else if (G.state === 'paused') { G.state = 'play'; $('pause').classList.add('hidden'); if (curMusic) musicEl.play().catch(() => { }); for (const k in P) P[k] = false; }
}
$('pResume').onclick = togglePause;
$('pFS').onclick = toggleFS;
$('pMusic').onclick = () => { musicOn = !musicOn; rampTo(musicFade.gain, musicOn ? MUSIC_VOL : 0, 0.3); $('pMusic').textContent = t(musicOn ? 'music_on' : 'music_off'); };
$('pSound').onclick = () => { soundOn = !soundOn; voiceG.gain.value = soundOn ? 1.15 : 0; $('pSound').textContent = t(soundOn ? 'sfx_on' : 'sfx_off'); };

document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') togglePause(); });

/* =========================================================
   PLAYER
   ========================================================= */
function moveBody(e, dx, dy, rad, isPlayer) {
  const z = G.zone; e.x += dx; e.y += dy;
  for (const p of z.props) {
    if (p.gone) continue;
    if (p.rect) {
      const [x0, y0, x1, y1] = p.rect; const cx = clamp(e.x, x0, x1), cy = clamp(e.y, y0, y1); const ddx = e.x - cx, ddy = e.y - cy; const d2 = ddx * ddx + ddy * ddy;
      if (d2 < rad * rad) {
        if (d2 > 0.01) { const d = Math.sqrt(d2); e.x = cx + ddx / d * rad; e.y = cy + ddy / d * rad; }
        else { const l = e.x - x0, r = x1 - e.x, t = e.y - y0, b = y1 - e.y, m = Math.min(l, r, t, b); if (m === l) e.x = x0 - rad; else if (m === r) e.x = x1 + rad; else if (m === t) e.y = y0 - rad; else e.y = y1 + rad; }
      }
    } else if (p.r) {
      const rr = p.r + rad, ddx = e.x - p.x, ddy = e.y - p.cy;
      if (Math.abs(ddx) < rr && Math.abs(ddy) < rr) { const d2 = ddx * ddx + ddy * ddy; if (d2 < rr * rr) { const d = Math.sqrt(d2) || 0.01; e.x = p.x + ddx / d * rr; e.y = p.cy + ddy / d * rr; } }
    }
  }
  const cx = z.pw / 2;
  const gapN = isPlayer && z.exits.n && Math.abs(e.x - cx) < 70;
  const gapS = isPlayer && z.exits.s && Math.abs(e.x - cx) < 70 && !G.bossFight && !G.miniFight;
  const sy = z.sideY || z.ph / 2, gapE = isPlayer && z.exits.e && Math.abs(e.y - sy) < 60, gapW = isPlayer && z.exits.w && Math.abs(e.y - sy) < 60;
  e.x = clamp(e.x, gapW ? -20 : 26, gapE ? z.pw + 20 : z.pw - 26);
  e.y = Math.max(e.y, gapN ? -20 : 70); e.y = Math.min(e.y, gapS ? z.ph + 20 : z.ph - 18);
  if (z.arena && G.bossFight) { e.x = clamp(e.x, 60, z.pw - 60); e.y = Math.min(e.y, z.ph - 60); }
  if (G.miniFight && isPlayer && z.arenaTop) e.y = Math.min(e.y, z.arenaTop - 24);
  else if (G.miniFight && isPlayer && z.arena) { e.x = clamp(e.x, z.arena.x0 - 40, z.arena.x1 + 40); e.y = clamp(e.y, z.arena.y0 - 40, z.arena.y1 + 60); }
}
function hurtPlayer(dmg, sx, sy, blockable = true) {
  if (PL.dead || PL.inv > 0 || G.state !== 'play') return 'miss';
  if (PL.dash > 0 || PL.dashInv > 0) return 'dodged';
  if (blockable && PL.atk <= 0) {
    const [fx, fy] = DV[PL.face]; const dx = sx - PL.x, dy = sy - (PL.y - 22); const l = Math.hypot(dx, dy) || 1;
    if ((dx * fx + dy * fy) / l > ((G.shield || 1) >= 2 ? -0.05 : (G.shield || 1) >= 1.5 ? 0.15 : 0.45)) {
      sfx('block', 0.9); PL.blockFx = 0.25; PL.kbx = -fx * 140; PL.kby = -fy * 140;
      burst(PL.x + fx * 18, PL.y - 24 + fy * 14, 10, ['#fff', '#ffe9a0', '#bfe3ff'], 160, 0.3, 2, 0, true);
      G.hitstop = 0.04;
      if (!G.blockTipShown) { G.blockTipShown = true; toast(t('blocked'), 3); }
      return 'blocked';
    }
  }
  PL.hp -= dmg; PL.inv = 1.1; G.shake = Math.max(G.shake, 7); G.hitstop = 0.07; G.flash = 0.25; G.flashColor = '#f33';
  const dx = PL.x - sx, dy = PL.y - sy, l = Math.hypot(dx, dy) || 1; PL.kbx = dx / l * 260; PL.kby = dy / l * 260;
  sfx('hurt', 0.9); if (!voiceBusy() && Math.random() < 0.5) voice('k_hurt');
  burst(PL.x, PL.y - 26, 12, ['#ff5050', '#ffd0d0', '#fff'], 150, 0.4, 3);
  if (PL.hp <= 0) killPlayer();
  return 'hit';
}
function killPlayer() {
  PL.hp = 0; PL.dead = true; G.state = 'dead'; G.st = 0; playMusic(null);
  setTimeout(() => { voice('n_gameover'); }, 900);
}
function respawn() {
  PL.dead = false; PL.hp = G.maxHp; PL.inv = 1.5; G.state = 'play';
  const z = G.zone;
  if (z.id === 'swamp') { G.bossTries++; enterZone('swamp', 's'); }
  else if (G.miniFight) { G.miniTries++; enterZone(z.id, G.entry.from); }
  else { enterZone(z.id, G.entry.from); }
}
function updatePlayer(dt) {
  PL.inv = Math.max(0, PL.inv - dt); PL.atkCd -= dt; PL.blockFx -= dt; PL.dashCd -= dt; PL.dashInv -= dt;
  let mx = (K.right ? 1 : 0) - (K.left ? 1 : 0) + joy.dx, my = (K.down ? 1 : 0) - (K.up ? 1 : 0) + joy.dy;
  const l = Math.hypot(mx, my);
  PL.moving = false;
  if (P.dash && PL.dashCd <= 0 && PL.dash <= 0 && PL.atk <= 0 && !PL.dead) startDash(mx, my, l);
  if (PL.dash > 0) {
    PL.dash -= dt; moveBody(PL, PL.dvx * dt, PL.dvy * dt, 12, true); PL.ghostT -= dt;
    if (PL.ghostT <= 0 && G.lastKnightImg) { PL.ghostT = 0.03; G.ghosts.push({ im: G.lastKnightImg, x: PL.x, y: PL.y, a: 0.6 }); }
    if (Math.random() < 0.5) G.parts.push({ x: PL.x + rand(-8, 8), y: PL.y - 2, vx: -PL.dvx * 0.1 + rand(-20, 20), vy: rand(-30, -5), g: 60, life: 0.35, max: 0.35, c: pick(['#c8b48a', '#e8dcc0', '#fff']), s: 3 });
    if (PL.dash <= 0) PL.dashInv = 0.08;
  } else if (PL.atk > 0) {
    PL.atk -= dt; const p = 1 - PL.atk / ATK_DUR;
    if (p > 0.2 && p < 0.8) swordHits();
  } else if (l > 0.2) {
    mx /= Math.max(1, l); my /= Math.max(1, l); setAim(mx, my);
    if (Math.abs(mx) > Math.abs(my) + 0.05) PL.face = mx > 0 ? 'east' : 'west'; else if (Math.abs(my) > 0.05) PL.face = my > 0 ? 'south' : 'north';
    const sp = SPEED * Math.min(1, l);
    moveBody(PL, mx * sp * dt, my * sp * dt, 12, true); PL.moving = true; PL.walkT += dt * Math.min(1, l);
  }
  if (Math.abs(PL.kbx) + Math.abs(PL.kby) > 2) { moveBody(PL, PL.kbx * dt, PL.kby * dt, 12, true); const f = Math.exp(-9 * dt); PL.kbx *= f; PL.kby *= f; }
  if (P.attack && PL.atkCd <= 0) startAttack();
  if (P.potion) drinkPotion();
  if (P.bow) useItem('bow'); if (P.bomb) useItem('bomb'); if (P.item) useItem(G.item); if (P.swap) swapItem();
  G.useLock -= dt;
  const it = nearInteract(); G.nearIt = it;
  if (P.use && it && G.useLock <= 0) doInteract(it);
  // exits
  const z = G.zone;
  const arr = side => (z.arrive && z.arrive[side]) || OPP[side];
  if (z.exits.n && PL.y < 4) goZone(z.exits.n, arr('n'));
  else if (z.exits.s && PL.y > z.ph + 2 && !G.bossFight && !G.miniFight) goZone(z.exits.s, arr('s'));
  else if (z.exits.e && PL.x > z.pw - 4) goZone(z.exits.e, arr('e'));
  else if (z.exits.w && PL.x < 4) goZone(z.exits.w, arr('w'));
  // gate message
  if (z.gate && z.exits.n && !gateOpen(z) && PL.y < 180 && Math.abs(PL.x - z.pw / 2) < 120 && (!G.toast || G.toast.t < 0.5)) toast(z.gate !== 'clear' ? t('boss_holds', t(BOSSNAME[z.gate] || 'bn_grukk')) : t('defeat_all', remaining()), 2.5);
}
function setAim(mx, my) { const a = Math.round(Math.atan2(my, mx) / (Math.PI / 4)) * (Math.PI / 4); PL.aim = { x: Math.round(Math.cos(a) * 1000) / 1000, y: Math.round(Math.sin(a) * 1000) / 1000 }; }
function aimDir() {
  const mx = (K.right ? 1 : 0) - (K.left ? 1 : 0) + joy.dx, my = (K.down ? 1 : 0) - (K.up ? 1 : 0) + joy.dy;
  if (Math.hypot(mx, my) > 0.3) setAim(mx, my);
  const a = PL.aim, [fx, fy] = DV[PL.face];
  return a && (a.x * fx + a.y * fy) > 0.5 ? [a.x, a.y] : [fx, fy];
}
function startDash(mx, my, l) {
  let dx, dy; if (l > 0.2) { dx = mx / l; dy = my / l; } else { [dx, dy] = DV[PL.face]; }
  if (Math.abs(dx) > Math.abs(dy) + 0.05) PL.face = dx > 0 ? 'east' : 'west'; else PL.face = dy > 0 ? 'south' : 'north';
  PL.dash = DASH_T; PL.dashCd = DASH_CD; PL.dvx = dx * DASH_SPD; PL.dvy = dy * DASH_SPD; PL.ghostT = 0; PL.kbx = PL.kby = 0;
  sfx('dash', 0.8); burst(PL.x, PL.y - 4, 10, ['#c8b48a', '#e8dcc0'], 90, 0.4, 3, 100);
  if (!G.flags.dashed) { G.flags.dashed = true; toast(t('dash_tip'), 2.5); }
}
function startAttack() {
  PL.atk = ATK_DUR; PL.atkCd = 0.38; PL.swing++; sfx('swing', 0.7);
  if (!voiceBusy() && Math.random() < 0.18) voice('k_attack');
  if (PL.hp >= G.maxHp && !G.beams.length) {
    const [fx, fy] = aimDir();
    G.beams.push({ x: PL.x + fx * 20, y: PL.y - 24 + fy * 16, vx: fx * 330, vy: fy * 330, life: 1.1, dmg: SWORD[G.sword].dmg, flame: G.sword === 3, ang: Math.atan2(fy, fx) });
    sfx('beam', 0.6);
    if (!G.beamTipShown) { G.beamTipShown = true; voice('k_beam'); toast(t('beam_tip'), 3.5); }
    else if (!voiceBusy() && Math.random() < 0.15) voice('k_beam');
  }
}
function swordHits() {
  const [fx, fy] = DV[PL.face]; const hx = PL.x + fx * 28, hy = PL.y - 22 + fy * 26, R = 30; const dmg = SWORD[G.sword].dmg;
  for (const e of G.enemies) {
    if (e.hitBy === PL.swing || e.dead) continue;
    if (dist(hx, hy, e.x, e.y - 14) < R + e.r) { e.hitBy = PL.swing; damageEnemy(e, dmg, fx, fy); }
  }
  const b = G.boss; if (b && b.hitBy !== PL.swing && b.vulnerable && b.z < 40 && bossHitTest(hx, hy, R)) { b.hitBy = PL.swing; damageBoss(dmg, hx, hy); }
  const m = G.mini; if (m && m.hitBy !== PL.swing && m.state !== 'dying' && miniHitTest(hx, hy, R)) { m.hitBy = PL.swing; damageMini(dmg, hx, hy, fx, fy); }
  for (const a of G.arrows) if (dist(hx, hy, a.x, a.y) < R + 6) { a.life = 0; burst(a.x, a.y, 6, ['#8b5a2b', '#ddd'], 100, 0.3, 2); sfx('arrow_block', 0.5, 1.2); }
  for (const g of G.goos) if (dist(hx, hy, g.x, g.y) < R + 8) { g.life = 0; burst(g.x, g.y, 6, ['#7be04f', '#3e8f2a'], 100, 0.3, 3); sfx('block', 0.4, 1.4); }
  for (const p of G.zone.props) if (p.cut && !p.gone && dist(hx, hy, p.x, p.y - 16) < R + 14) {
    p.gone = true; burst(p.x, p.y - 18, 16, ['#3f9a3a', '#2a6d2a', '#7fd060'], 140, 0.6, 3); sfx('swing', 0.5, 1.4); if (p.egg) { eggCut(p); continue; }
    const r = Math.random(); if (r < 0.3) drop(p.x, p.y - 8, 'coin'); else if (r < 0.4) drop(p.x, p.y - 8, 'heart');
  }
}
function drinkPotion() {
  if (G.potions <= 0) { toast(t('no_potions'), 2); return; }
  if (PL.hp >= G.maxHp) { toast(t('full_health'), 1.5); return; }
  G.potions--; PL.hp = Math.min(G.maxHp, PL.hp + 4); sfx('heal'); burst(PL.x, PL.y - 30, 24, ['#ff6b8a', '#ffd1dc', '#fff'], 90, 0.9, 3, -60, true);
}
function nearInteract() {
  let best = null, bd = 1e9;
  for (const it of G.zone.interact) { if (it.kind === 'chest' && it.chest.open) continue; const d = dist(PL.x, PL.y, it.x, it.y); if (d < it.r && d < bd) { bd = d; best = it; } }
  for (const p of G.pets) { const d = dist(PL.x, PL.y, p.x, p.y); if (d < 52 && d < bd) { bd = d; best = { x: p.x, y: p.y + 20, kind: 'pet', pet: p }; } }
  return best;
}
function doInteract(it) {
  if (it.kind === 'shop') openShop();
  else if (it.kind === 'sign') openDialog(t(it.speaker || 'sp_sign'), t(it.key));
  else if (it.kind === 'chest') openChest(it.chest);
  else if (it.kind === 'npc') talkNPC(it);
  else if (it.kind === 'warp') openWarp();
  else if (it.kind === 'pet') petPet(it.pet);
  else if (it.kind === 'tree') treeInteract();
}
function openChest(ch) {
  ch.open = true; sfx('chest'); G.shake = 3;
  const id = G.zone.id;
  burst(ch.x, ch.y - 16, 30, ['#ffd166', '#fff', '#ffe9a0'], 160, 0.8, 3, 60, true);
  if (id === 'forest1') { drop(ch.x, ch.y, 'coin', 10); drop(ch.x, ch.y, 'ruby', 1); }
  if (id === 'forest2') { drop(ch.x, ch.y, 'coin', 10); drop(ch.x, ch.y, 'sapphire', 1); drop(ch.x, ch.y, 'potion', 1); }
  if (id === 'forest3') { drop(ch.x, ch.y, 'sapphire', 2); drop(ch.x, ch.y, 'potion', 1); drop(ch.x, ch.y, 'heart', 1); }
  if (id === 'camp') { drop(ch.x, ch.y, 'coin', 15); drop(ch.x, ch.y, 'ruby', 2); drop(ch.x, ch.y, 'potion', 1); }
  if (id === 'ruins') { drop(ch.x, ch.y, 'sapphire', 2); drop(ch.x, ch.y, 'coin', 10); drop(ch.x, ch.y, 'potion', 1); }
  saveGame();
  toast(t('treasure'), 2);
}
function openDialog(speaker, text, onDone, vo) { if (vo) voice(vo); else sfx('blip', 0.4); G.dialog = { speaker, text, shown: 0, onDone, vo }; G.prevState = G.state; G.state = 'dialog'; for (const k in P) P[k] = false; }

/* =========================================================
   ENEMIES
   ========================================================= */
function damageEnemy(e, dmg, fx, fy) {
  if (e.type === 'shade' && e.state !== 'strike' && e.state !== 'windup' && (fx || fy)) { const [ax, ay] = DV[e.face]; if (-(ax * fx + ay * fy) > 0.5 && Math.random() < 0.5) { sfx('block', 0.8); burst(e.x + ax * 14, e.y - 26, 8, ['#fff', '#aab'], 140, 0.3, 2, 0, true); e.kbx = fx * 120; e.kby = fy * 120; return; } }
  e.hp -= dmg; e.flash = 0.12; e.kbx = fx * 240; e.kby = fy * 240; G.hitstop = Math.max(G.hitstop, 0.05); G.shake = Math.max(G.shake, 3);
  sfx('hit', 0.8); floatText(e.x, e.y - 50, '-' + dmg, '#fff');
  burst(e.x, e.y - 16, 8, e.type === 'slime' ? slimeColors(e.v) : ['#7fae3f', '#fff'], 120, 0.35, 3);
  if ((e.type === 'goblin' || e.type === 'shade') && (e.state === 'windup')) { e.state = 'stagger'; e.t = 0.35; }
  if (e.type === 'archer' && e.state === 'draw') { e.state = 'stagger'; e.t = 0.4; }
  if (e.hp <= 0) killEnemy(e);
}
function slimeColors(v) { return v === 'green' ? ['#7be04f', '#3e8f2a', '#c9ff9e'] : v === 'blue' ? ['#5fc8ff', '#2a6fd0', '#d0f0ff'] : ['#b56bff', '#6b2fb0', '#ecd0ff']; }
function killEnemy(e) {
  e.dead = true; G.kills++;
  if (e.type === 'slime') { sfx('slime_die', 0.8); burst(e.x, e.y - 12, 26, slimeColors(e.v), 180, 0.7, 4); G.zone.decals = G.zone.decals || []; G.decals.push({ x: e.x, y: e.y, a: 0.8, t: 8, v: e.v }); }
  else { sfx('goblin_die', 0.8, e.type === 'archer' ? 1.15 : 1); burst(e.x, e.y - 20, 26, ['#6b8f3a', '#8b5a2b', '#fff', '#3a2a1a'], 180, 0.7, 4); }
  burst(e.x, e.y - 16, 10, ['#fff'], 60, 0.5, 2, -30, true);
  if (!e.minion || Math.random() < 0.4) lootFor(e);
  G.enemies = G.enemies.filter(x => x !== e);
  checkCleared();
}
G.decals = [];
function updateEnemies(dt) {
  for (const e of G.enemies) {
    e.flash -= dt;
    if (Math.abs(e.kbx) + Math.abs(e.kby) > 3) { moveBody(e, e.kbx * dt, e.kby * dt, e.r, false); const f = Math.exp(-10 * dt); e.kbx *= f; e.kby *= f; }
    const d = dist(e.x, e.y, PL.x, PL.y);
    if (e.type === 'slime') updateSlime(e, dt, d); else if (e.type === 'archer') updateArcher(e, dt, d); else if (ENEMY_AI[e.type]) ENEMY_AI[e.type](e, dt, d); else updateGoblin(e, dt, d);
    if (G.miniFight && e.minion && G.zone.arenaTop) e.y = Math.min(e.y, G.zone.arenaTop - 30);
    if (G.zone.arena && G.bossFight) { const a = G.zone.arena; e.x = clamp(e.x, a.x0, a.x1); e.y = clamp(e.y, a.y0 - 40, a.y1 + 60); }
  }
  // separate
  for (let i = 0; i < G.enemies.length; i++) for (let j = i + 1; j < G.enemies.length; j++) {
    const a = G.enemies[i], b = G.enemies[j]; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
    if (d < m && d > 0.01) { const p = (m - d) / 2; a.x -= dx / d * p; a.y -= dy / d * p; b.x += dx / d * p; b.y += dy / d * p; }
  }
}
function updateSlime(e, dt, d) {
  const s = SLIME[e.v]; e.t -= dt;
  if (e.state === 'idle') {
    if (e.t <= 0) { e.state = 'squash'; e.t = 0.22; }
  } else if (e.state === 'squash') {
    if (e.t <= 0) {
      e.state = 'hop'; e.t = 0.42; let tx, ty;
      if (d < 300) { tx = PL.x - e.x + rand(-30, 30); ty = PL.y - e.y + rand(-30, 30); } else { const a = Math.random() * 6.28; tx = Math.cos(a); ty = Math.sin(a); }
      const l = Math.hypot(tx, ty) || 1; const sp = d < 300 ? s.spd : 60; e.vx = tx / l * sp; e.vy = ty / l * sp;
    }
  } else if (e.state === 'hop') {
    moveBody(e, e.vx * dt, e.vy * dt, e.r, false); e.z = Math.sin(Math.PI * (1 - e.t / 0.42)) * 16;
    if (e.t <= 0) { e.z = 0; e.state = 'idle'; e.t = rand(s.rest[0], s.rest[1]); }
  }
  if (e.z < 8 && dist(e.x, e.y, PL.x, PL.y) < 26) {
    const r = hurtPlayer(e.dmg, e.x, e.y - 10);
    if (r === 'blocked') { const dx = e.x - PL.x, dy = e.y - PL.y, l = Math.hypot(dx, dy) || 1; e.kbx = dx / l * 300; e.kby = dy / l * 300; e.state = 'idle'; e.t = 0.7; }
  }
}
function updateArcher(e, dt, d) {
  e.t -= dt; e.cd -= dt; e.moving = false;
  const dx = PL.x - e.x, dy = PL.y - e.y;
  const face = () => { e.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); };
  if (e.state === 'idle') {
    if (d < 340 && !PL.dead) {
      face();
      if (d < 150) { moveBody(e, -dx / d * 55 * dt, -dy / d * 55 * dt, e.r, false); e.moving = true; e.walkT += dt; }
      else if (d > 270) { moveBody(e, dx / d * 50 * dt, dy / d * 50 * dt, e.r, false); e.moving = true; e.walkT += dt; }
      if (e.cd <= 0) { e.state = 'draw'; e.t = 0.75; }
    }
  } else if (e.state === 'draw') { face(); if (e.t <= 0) { fireArrow(e); e.state = 'loose'; e.t = 0.3; } }
  else if (e.state === 'loose') { if (e.t <= 0) { e.state = 'idle'; e.cd = rand(1.6, 2.6); } }
  else if (e.state === 'stagger') { if (e.t <= 0) { e.state = 'idle'; e.cd = rand(0.8, 1.4); } }
}
function fireArrow(e) {
  const sx = e.x, sy = e.y - 30, tx = PL.x, ty = PL.y - 22; const dx = tx - sx, dy = ty - sy, l = Math.hypot(dx, dy) || 1;
  G.arrows.push({ x: sx + dx / l * 16, y: sy + dy / l * 16, vx: dx / l * 250, vy: dy / l * 250, life: 2.4, kind: e.type === 'imp' ? 'fire' : undefined, dmg: 1 }); sfx(e.type === 'imp' ? 'beam' : 'arrow', 0.6, e.type === 'imp' ? 0.6 : 1);
}
function updateGoblin(e, dt, d) {
  e.t -= dt; e.moving = false;
  const toward = () => { const dx = PL.x - e.x, dy = PL.y - e.y; if (Math.abs(dx) > Math.abs(dy)) e.face = dx > 0 ? 'east' : 'west'; else e.face = dy > 0 ? 'south' : 'north'; return [dx / (d || 1), dy / (d || 1)]; };
  if (e.state === 'idle' || e.state === 'chase') {
    if (d < 300 && !PL.dead) {
      e.state = 'chase'; const [ux, uy] = toward();
      if (d > 42) { moveBody(e, ux * e.spd * dt, uy * e.spd * dt, e.r, false); e.moving = true; e.walkT += dt; }
      else if (e.t <= 0) { e.state = 'windup'; e.t = 0.45; toward(); }
    } else if (e.t <= 0) { e.t = rand(1, 2.5); e.wx = rand(-1, 1); e.wy = rand(-1, 1); }
    else if (e.wx !== undefined && e.t > 1) { moveBody(e, e.wx * 30 * dt, e.wy * 30 * dt, e.r, false); e.moving = true; e.walkT += dt * 0.6; if (Math.abs(e.wx) > Math.abs(e.wy)) e.face = e.wx > 0 ? 'east' : 'west'; else e.face = e.wy > 0 ? 'south' : 'north'; }
  } else if (e.state === 'windup') {
    if (e.t <= 0) { e.state = 'strike'; e.t = 0.22; e.hitDone = false; }
  } else if (e.state === 'strike') {
    if (!e.hitDone && e.t < 0.14) {
      e.hitDone = true; const [fx, fy] = DV[e.face]; const hx = e.x + fx * 30, hy = e.y - 16 + fy * 22;
      burst(hx, hy + 10, 6, ['#c8b48a', '#8b7355'], 80, 0.3, 3);
      if (dist(hx, hy, PL.x, PL.y - 20) < 36) { const r = hurtPlayer(e.dmg, e.x, e.y - 20); if (r === 'blocked') { e.state = 'stagger'; e.t = 0.8; e.kbx = fx * -220; e.kby = fy * -220; return; } }
    }
    if (e.t <= 0) { e.state = 'recover'; e.t = 0.5; }
  } else if (e.state === 'recover') { if (e.t <= 0) { e.state = 'chase'; e.t = rand(0.3, 0.8); } }
  else if (e.state === 'stagger') { if (e.t <= 0) { e.state = 'chase'; e.t = 0.4; } }
}

/* =========================================================
   SUB-BOSS — GRUKK THE GOBLIN WARCHIEF
   ========================================================= */
const MINI_HP = 44;
function startMiniCine() {
  const z = G.zone; G.state = 'cine'; G.cineKind = 'mini'; G.cineT = 0; G.miniFight = true; stopAmb(); playMusic(null);
  for (const p of z.props) if (p.miniGate) p.gone = false;
  sfx('gate', 0.8); G.shake = 6; for (const k in P) P[k] = false; PL.dash = 0;
  for (const e of G.enemies) if (e.y < z.arenaTop) { e.x = clamp(e.x, 80, z.pw - 80); e.y = z.arenaTop + 80; }
  G.mini = { x: z.pw / 2, y: 190, hp: MINI_HP, max: MINI_HP, state: 'intro', t: 0, face: 'south', walkT: 0, flash: 0, kbx: 0, kby: 0, phase: 1, seq: 0, taunt: 10, hitBy: -1, moving: false, r: 26 };
  G.camTarget = { x: G.mini.x, y: G.mini.y + 40 };
  if (G.miniTries > 0) { G.cineEnd = 1.6; setTimeout(() => say('w_taunt'), 300); }
  else { G.cineEnd = 99; sfx('stomp', 1); setTimeout(() => { const d = say('w_intro'); G.cineEnd = G.cineT + d + 0.3; }, 1200); }
}
function updateMiniCine(dt) {
  G.cineT += dt; const m = G.mini;
  if (G.cineT < 2.2) { m.y += 34 * dt; m.moving = true; m.walkT += dt; if (Math.floor(m.walkT * 4) !== Math.floor((m.walkT - dt) * 4)) { G.shake = Math.max(G.shake, 4); sfx('stomp', 0.25, 1.3); } } else m.moving = false;
  if (G.cineT >= G.cineEnd) {
    G.state = 'play'; G.cineKind = null; G.camTarget = null; m.state = 'walk'; m.t = 0; playMusic('miniboss'); G.bossBarT = 0; sfx('title_impact', 0.5);
    if (!G.flags.dashTip) { G.flags.dashTip = true; toast(t(IS_TOUCH ? 'tip_charge_touch' : 'tip_charge_keys'), 5); }
  }
  updateParticles(dt); updateCamera(dt);
}
function miniHitTest(x, y, r) { const m = G.mini; if (m.kind && MINI[m.kind] && MINI[m.kind].hit) return MINI[m.kind].hit(m, x, y, r); return dist(x, y, m.x, m.y - 46) < r + 36; }
function damageMini(dmg, x, y, fx, fy, src = 'sword') {
  const m = G.mini; if (!m || m.state === 'dying' || G.state !== 'play') return;
  if (m.kind) return damageBoss2(m, dmg, x, y, fx, fy, src);
  const mult = m.state === 'stunned' ? 2 : 1; dmg *= mult;
  m.hp -= dmg; m.flash = 0.1; G.hitstop = Math.max(G.hitstop, 0.05); G.shake = Math.max(G.shake, 4);
  sfx('hit', 1, 0.85); floatText(x, y - 20, (mult > 1 ? 'CRIT -' : '-') + dmg, mult > 1 ? '#ffe36e' : '#ffd166'); burst(x, y, 10, ['#7fae3f', '#fff', '#8b5a2b'], 140, 0.4, 3);
  if (m.phase === 1 && m.hp <= m.max / 2) { m.phase = 2; toast(t('grukk_furious'), 2.5); sfx('stomp', 1); G.flash = 0.4; G.flashColor = '#f40'; }
  if (m.hp <= 0) { m.hp = 0; m.state = 'dying'; m.t = 0; say('w_death'); playMusic(null); for (const e of [...G.enemies]) if (e.minion) killEnemy(e); G.arrows = []; }
}
function updateMini(dt) {
  const m = G.mini; if (!m) return; m.t += dt; m.flash -= dt; const z = G.zone;
  if (m.kind) { if (Math.abs(m.kbx) + Math.abs(m.kby) > 2) { moveBody(m, m.kbx * dt, m.kby * dt, 20, false); const f = Math.exp(-8 * dt); m.kbx *= f; m.kby *= f; } m.moving = false; MINI[m.kind].update(m, dt); return; }
  const p2 = m.phase === 2; const d = dist(m.x, m.y, PL.x, PL.y);
  const faceTo = () => { const dx = PL.x - m.x, dy = PL.y - m.y; m.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); };
  if (Math.abs(m.kbx) + Math.abs(m.kby) > 2) { moveBody(m, m.kbx * dt, m.kby * dt, 26, false); const f = Math.exp(-8 * dt); m.kbx *= f; m.kby *= f; }
  const A = { x0: 90, x1: z.pw - 90, y0: 150, y1: z.arenaTop - 30 };
  m.moving = false;
  if (m.state !== 'dying') { m.taunt -= dt; if (m.taunt <= 0 && !voiceBusy()) { m.taunt = rand(10, 15); say('w_taunt'); } }
  if (m.state !== 'dying' && m.state !== 'stunned' && d < 44) hurtPlayer(m.state === 'charge' ? 2 : 1, m.x, m.y - 30, m.state !== 'charge');
  switch (m.state) {
    case 'walk': {
      faceTo(); const sp = p2 ? 82 : 64;
      if (d > 70) { moveBody(m, (PL.x - m.x) / d * sp * dt, (PL.y - m.y) / d * sp * dt, 26, false); m.moving = true; m.walkT += dt; }
      if (d < 84 && m.t > 0.35) { m.state = 'windup'; m.t = 0; }
      else if (m.t > (p2 ? 1.5 : 2.3)) {
        const seq = p2 ? ['charge', 'summon', 'charge', 'charge'] : ['charge', 'walk', 'summon', 'charge'];
        const nx = seq[m.seq++ % seq.length]; m.t = 0;
        if (nx === 'charge') { m.state = 'chargeprep'; faceTo(); } else if (nx === 'summon') m.state = 'summon';
      }
      break;
    }
    case 'windup': if (m.t > (p2 ? 0.45 : 0.6)) { m.state = 'slam'; m.t = 0; m.hit = false; } break;
    case 'slam': {
      if (!m.hit) {
        m.hit = true; const [fx, fy] = DV[m.face]; const hx = m.x + fx * 52, hy = m.y + fy * 30;
        sfx('boss_slam', 0.9, 1.25); G.shake = 10; burst(hx, hy, 24, ['#8b7355', '#c8b48a', '#5a4a2a'], 200, 0.6, 4);
        G.waves.push({ x: hx, y: hy, r: 20, max: p2 ? 170 : 130, spd: 260, hit: false });
        if (dist(hx, hy, PL.x, PL.y) < 58) hurtPlayer(2, hx, hy, false);
      }
      if (m.t > 0.3) { m.state = 'recover'; m.t = 0; }
      break;
    }
    case 'recover': if (m.t > (p2 ? 0.4 : 0.7)) {
      m.state = 'walk'; m.t = 0;
      if ((m.slams = (m.slams || 0) + 1) >= 2) { m.slams = 0; const nx = (p2 ? ['charge', 'summon', 'charge'] : ['charge', 'summon'])[m.seq++ % (p2 ? 3 : 2)]; m.state = nx === 'charge' ? 'chargeprep' : 'summon'; faceTo(); }
    } break;
    case 'chargeprep': {
      if (!m.cv) { m.cv = true; if (!voiceBusy()) say('w_charge'); sfx('stomp', 0.9); }
      faceTo(); if (Math.random() < 0.4) burst(m.x + rand(-20, 20), m.y, 2, ['#8b7355', '#c8b48a'], 60, 0.4, 3);
      if (m.t > (p2 ? 0.6 : 0.8)) {
        m.cv = false; m.state = 'charge'; m.t = 0; const dx = PL.x - m.x, dy = PL.y - m.y, l = Math.hypot(dx, dy) || 1; const sp = p2 ? 400 : 340;
        m.cvx = dx / l * sp; m.cvy = dy / l * sp; m.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north');
      }
      break;
    }
    case 'charge': {
      const ox = m.x, oy = m.y; moveBody(m, m.cvx * dt, m.cvy * dt, 26, false); m.moving = true; m.walkT += dt * 2.5;
      if (Math.random() < 0.7) burst(m.x, m.y, 2, ['#8b7355', '#c8b48a'], 80, 0.4, 3);
      const stuck = Math.hypot(m.x - ox, m.y - oy) < Math.hypot(m.cvx, m.cvy) * dt * 0.5;
      if (m.x <= A.x0 || m.x >= A.x1 || m.y <= A.y0 || m.y >= A.y1 || stuck) {
        m.x = clamp(m.x, A.x0, A.x1); m.y = clamp(m.y, A.y0, A.y1); m.state = 'stunned'; m.t = 0;
        sfx('boss_slam', 1, 0.9); G.shake = 12; burst(m.x, m.y - 50, 20, ['#fff', '#ffd166'], 160, 0.5, 3); toast(t('dizzy'), 1.8);
      } else if (m.t > 1.4) { m.state = 'recover'; m.t = 0; }
      break;
    }
    case 'stunned': if (m.t > (p2 ? 1.3 : 1.8)) { m.state = 'walk'; m.t = 0; m.slams = 0; } break;
    case 'summon': {
      if (!m.sum) { m.sum = true; sfx('stomp', 0.8); G.shake = 5; }
      if (m.t > 0.7) {
        m.sum = false; const n = G.enemies.filter(e => e.minion).length; const list = p2 ? ['goblin', 'archer'] : ['goblin', 'archer'];
        for (let i = 0; i < list.length && n + i < 3; i++) { const x = i ? A.x1 - 30 : A.x0 + 30, y = A.y0 + 40; const e = list[i] === 'archer' ? spawnArcher(x, y) : spawnGoblin(x, y, false); e.minion = true; burst(x, y - 20, 14, ['#8b7355', '#fff'], 120, 0.5, 3); }
        m.state = 'walk'; m.t = 0;
      }
      break;
    }
    case 'dying': {
      m.flash = Math.sin(m.t * 30) > 0 ? 0.05 : 0; G.shake = Math.max(G.shake, 4);
      if (m.t > 2.2) {
        burst(m.x, m.y - 50, 60, ['#6b8f3a', '#8b5a2b', '#fff', '#ffd166'], 260, 1, 5); sfx('goblin_die', 1, 0.6); sfx('boss_slam', 0.8);
        drop(m.x, m.y, 'coin', 25); drop(m.x, m.y, 'sapphire', 2); drop(m.x, m.y, 'heart', 2); G.kills++;
        G.mini = null; G.miniFight = false; z.miniDone = true;
        for (const p of z.props) { if (p.miniGate) p.gone = true; if (p.gate && !p.gone) { p.gone = true; burst(p.x, p.y - 26, 30, ['#8b7355', '#5a4a2a'], 200, 0.8, 4); } }
        sfx('gate', 0.9); toast(t('warchief_down'), 4);
        setTimeout(() => { playMusic('camp'); say('n_warchief'); }, 1500);
        saveGame();
      }
      return;
    }
  }
  m.x = clamp(m.x, A.x0, A.x1); m.y = clamp(m.y, A.y0, A.y1);
}
function drawMini() {
  const m = G.mini; let im;
  if (m.kind) { if (MINI[m.kind].draw) MINI[m.kind].draw(m); else drawBossSprite(m); return; }
  if (m.state === 'windup') im = IMG[`warchief_attack_${m.face}_${clamp(Math.floor(m.t / (m.phase === 2 ? 0.45 : 0.6) * 4), 0, 3)}`];
  else if (m.state === 'slam') im = IMG[`warchief_attack_${m.face}_${4 + Math.min(2, Math.floor(m.t / 0.1))}`];
  else if (m.state === 'recover') im = IMG[`warchief_attack_${m.face}_7`];
  else if (m.moving) im = IMG[`warchief_walk_${m.face}_${Math.floor(m.walkT * 10) % 8}`];
  else if (m.state === 'chargeprep') im = IMG[`warchief_walk_${m.face}_${Math.floor(G.t * 20) % 8}`];
  else im = IMG[`warchief_${m.face}`];
  im = im || IMG.warchief_south;
  shadow(m.x, m.y - 2, 34, 10, 0.4);
  if (m.state === 'dying') ctx.globalAlpha = clamp(1 - (m.t - 1.4), 0, 1);
  const src = m.phase === 2 && im ? tinted(im, 'rgba(255,60,30,0.25)', 'source-atop', 'wrage') : im;
  drawChar('warchief', src, m.x + (m.state === 'chargeprep' ? Math.sin(G.t * 50) * 2 : 0), m.y, { flash: m.flash > 0 });
  ctx.globalAlpha = 1;
  const hy = m.y - (FOOT.warchief || 108) - cam.y;
  if (m.state === 'stunned') for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.09; txt('*', m.x - cam.x + Math.cos(a) * 22, hy + 10 + Math.sin(a) * 6, 10, '#ffe36e', 'center'); }
  if (m.state === 'chargeprep') txt('!!', m.x - cam.x, hy - 6 + Math.sin(G.t * 20) * 2, 14, '#ff4040', 'center');
  if (m.state === 'windup') txt('!', m.x - cam.x, hy - 6, 14, '#ff4040', 'center');
}

/* =========================================================
   BOSS — GIANT GOBLINSLIME
   ========================================================= */
const BOSS_HP = 70;
function makeBoss() {
  const z = G.zone;
  return { x: z.pw / 2, y: z.ph / 2 - 10, hp: BOSS_HP, max: BOSS_HP, state: 'rise', t: 0, z: 0, sx: 1, sy: 1, scale: 2.6, phase: 1, flash: 0, rise: 0, vulnerable: false, seq: 0, taunt: 9, hops: 0, hitBy: -1, breath: 0 };
}
function bossHitTest(x, y, r) { const b = G.boss; const cx = b.x, cy = b.y - 58 * b.scale; return dist(x, y, cx, cy) < r + 44 * b.scale; }
function damageBoss(dmg, x, y) {
  const b = G.boss; if (b.state === 'dying' || b.state === 'rage') return;
  b.hp -= dmg; b.flash = 0.1; G.hitstop = Math.max(G.hitstop, 0.06); G.shake = Math.max(G.shake, 4);
  sfx('hit', 1, 0.8); floatText(x, y - 20, '-' + dmg, '#ffd166'); burst(x, y, 12, ['#3e8f2a', '#7be04f', '#fff'], 160, 0.5, 4);
  if (b.phase === 1 && b.hp <= b.max / 2) { b.phase = 2; b.state = 'rage'; b.t = 0; b.vulnerable = false; say('b_rage'); sfx('boss_roar', 1, 0.8); G.flash = 0.5; G.flashColor = '#f00'; }
  if (b.hp <= 0) { b.hp = 0; b.state = 'dying'; b.t = 0; b.vulnerable = false; say('b_death'); playMusic(null); G.goos = []; for (const e of G.enemies) killEnemy(e); }
}
function startBossCine() {
  G.state = 'cine'; G.cineT = 0; G.bossFight = true; playMusic(null);
  const z = G.zone;
  if (!z.props.some(p => p.bossGate)) { addProp(z, 'boulder', z.pw / 2 - 36, z.ph - 30, 1, 30, { bossGate: true }); addProp(z, 'boulder', z.pw / 2 + 36, z.ph - 26, 1, 30, { bossGate: true }); }
  for (const p of z.props) if (p.bossGate) p.gone = false;
  G.boss = makeBoss();
  G.cineQuick = G.bossTries > 0;
  if (!G.cineQuick) say('n_bosswarn');
}
function updateCine(dt) {
  G.cineT += dt; const t = G.cineT, b = G.boss, q = G.cineQuick;
  const riseAt = q ? 0.6 : 3.4, riseDur = q ? 1.6 : 3.2, talkAt = riseAt + riseDur + 0.3;
  G.shake = Math.max(G.shake, t < riseAt ? t / riseAt * 5 : 0);
  if (t > riseAt - 1.2) G.camTarget = { x: b.x, y: b.y - 120 };
  if (t >= riseAt && b.rise < 1) {
    if (!b.roared) { b.roared = true; sfx('boss_roar', 1); sfx('boss_slam', 0.7, 0.7); }
    b.rise = Math.min(1, (t - riseAt) / riseDur); G.shake = Math.max(G.shake, 9 * (1 - b.rise) + 3);
    if (Math.random() < 0.6) burst(b.x + rand(-120, 120), b.y, 3, ['#3e8f2a', '#7be04f', '#2a4a1a'], 140, 0.8, 4);
  }
  if (t >= talkAt && !b.talked) {
    b.talked = true;
    if (q) { G.cineEnd = t + 0.4; say('b_taunt1'); }
    else { const d = say('b_intro'); G.cineEnd = t + d + 0.3; }
  }
  if (G.cineEnd && t >= G.cineEnd) {
    G.cineEnd = 0; G.state = 'play'; G.camTarget = null; b.state = 'idle'; b.t = 0.6; b.vulnerable = true;
    playMusic('boss'); G.bossBarT = 0; sfx('title_impact', 0.6);
  }
  updateParticles(dt); updateCamera(dt);
}
function updateBoss(dt) {
  const b = G.boss; if (!b) return; b.t += dt; b.flash -= dt; b.breath += dt;
  const z = G.zone, A = z.arena; const p2 = b.phase === 2;
  const target = () => ({ x: clamp(PL.x, A.x0, A.x1), y: clamp(PL.y, A.y0, A.y1) });
  b.sx = lerp(b.sx, 1 + Math.sin(b.breath * 3) * 0.03, 0.2); b.sy = lerp(b.sy, 1 - Math.sin(b.breath * 3) * 0.03, 0.2);
  // contact damage
  if (b.z < 24 && b.state !== 'dying' && b.state !== 'rise') {
    const dx = (PL.x - b.x) / (46 * b.scale), dy = (PL.y - (b.y - 10)) / (20 * b.scale);
    if (dx * dx + dy * dy < 1) hurtPlayer(2, b.x, b.y - 40, false);
  }
  // taunts
  if (G.state === 'play') b.taunt -= dt; if (b.taunt <= 0 && !voiceBusy() && b.state !== 'dying') { b.taunt = rand(10, 15); say(Math.random() < 0.5 ? 'b_taunt1' : 'b_taunt2'); }
  switch (b.state) {
    case 'idle': {
      if (b.t > (p2 ? 0.55 : 1.0)) {
        const seq = p2 ? ['hop', 'hop', 'spit', 'summon', 'hop', 'ring', 'hop', 'spit'] : ['hop', 'spit', 'hop', 'summon'];
        const nx = seq[b.seq++ % seq.length]; b.t = 0;
        if (nx === 'hop') { b.state = 'crouch'; b.hops = p2 ? 2 : 1; }
        else if (nx === 'spit' || nx === 'ring') { b.state = 'spitwind'; b.ring = nx === 'ring'; }
        else b.state = 'summon';
      }
      break;
    }
    case 'crouch': {
      const k = Math.min(1, b.t / (p2 ? 0.4 : 0.6)); b.sx = 1 + 0.22 * k; b.sy = 1 - 0.25 * k;
      if (k >= 1) { b.state = 'air'; b.t = 0; b.from = { x: b.x, y: b.y }; b.to = target(); b.vulnerable = false; }
      break;
    }
    case 'air': {
      const dur = p2 ? 0.75 : 0.95; const k = Math.min(1, b.t / dur);
      b.x = lerp(b.from.x, b.to.x, k); b.y = lerp(b.from.y, b.to.y, k); b.z = Math.sin(Math.PI * k) * 190; b.sx = 0.88; b.sy = 1.18;
      if (k >= 1) {
        b.z = 0; b.state = 'land'; b.t = 0; b.sx = 1.35; b.sy = 0.7; b.vulnerable = true;
        sfx('boss_slam', 1); G.shake = 14; burst(b.x, b.y, 40, ['#3e8f2a', '#7be04f', '#5a4a2a', '#2a4a1a'], 260, 0.8, 5);
        G.decals.push({ x: b.x, y: b.y, a: 0.9, t: 12, big: true });
        G.waves.push({ x: b.x, y: b.y, r: 30, max: p2 ? 260 : 200, spd: p2 ? 300 : 240, hit: false });
        if (dist(PL.x, PL.y, b.x, b.y) < 46 * b.scale) hurtPlayer(2, b.x, b.y, false);
      }
      break;
    }
    case 'land': {
      if (b.t > (p2 ? 0.3 : 0.7)) { b.hops--; if (b.hops > 0) { b.state = 'crouch'; b.t = 0.15; } else { b.state = 'idle'; b.t = 0; } }
      break;
    }
    case 'spitwind': {
      const k = Math.min(1, b.t / 0.6); b.sx = 1 + Math.sin(k * 20) * 0.04 * k; b.sy = 1 + 0.12 * k;
      if (k >= 1) {
        const mx = b.x, my = b.y - 70 * b.scale; const base = Math.atan2(PL.y - 20 - my, PL.x - mx);
        if (b.ring) { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; G.goos.push({ x: mx, y: my + 60, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, life: 4 }); } }
        else { const n = p2 ? 7 : 5; for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.22; G.goos.push({ x: mx, y: my, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 4 }); } }
        sfx('slime_die', 1, 0.6); b.state = 'idle'; b.t = 0; b.sx = 0.9; b.sy = 1.1;
      }
      break;
    }
    case 'summon': {
      if (b.t < 0.05 && !b.sum) { b.sum = true; sfx('boss_roar', 0.7, 1.2); G.shake = 6; }
      if (b.t > 0.8) {
        b.sum = false; const minions = G.enemies.length;
        const list = p2 ? ['blue', 'purple', 'blue'] : ['green', 'green', 'blue'];
        for (let i = 0; i < list.length && minions + i < 5; i++) { const a = Math.random() * 6.28; const e = spawnSlime(list[i], b.x + Math.cos(a) * 140, b.y + Math.sin(a) * 60 + 30, true); e.z = 40; burst(e.x, e.y, 10, slimeColors(list[i]), 120, 0.5, 3); }
        b.state = 'idle'; b.t = 0;
      }
      break;
    }
    case 'rage': {
      b.scale = lerp(2.6, 3.1, Math.min(1, b.t / 1.2)); G.shake = Math.max(G.shake, 6); b.sx = 1 + Math.sin(b.t * 30) * 0.05;
      if (Math.random() < 0.5) burst(b.x + rand(-100, 100), b.y - rand(0, 200), 2, ['#ff4040', '#7be04f'], 100, 0.6, 4);
      if (b.t > 2.2) { b.state = 'idle'; b.t = 0; b.vulnerable = true; toast(t('enraged'), 2.5); }
      break;
    }
    case 'dying': {
      G.shake = Math.max(G.shake, 8); b.flash = Math.sin(b.t * 30) > 0 ? 0.05 : 0; b.sx = 1 + Math.sin(b.t * 25) * 0.08; b.sy = 1 - Math.sin(b.t * 25) * 0.08;
      if (Math.random() < 0.7) burst(b.x + rand(-140, 140), b.y - rand(0, 280), 3, ['#3e8f2a', '#7be04f', '#fff'], 200, 0.8, 5);
      if (b.t > 3.6) {
        burst(b.x, b.y - 150, 160, ['#3e8f2a', '#7be04f', '#c9ff9e', '#fff', '#2a4a1a'], 420, 1.4, 6);
        for (let i = 0; i < 8; i++) G.decals.push({ x: b.x + rand(-160, 160), y: b.y + rand(-60, 60), a: 0.9, t: 999, big: true });
        sfx('slime_die', 1, 0.5); sfx('boss_slam', 1, 0.6); G.shake = 20; G.flash = 0.8; G.flashColor = '#fff';
        drop(b.x, b.y, 'coin', 30); drop(b.x, b.y, 'sapphire', 3);
        G.boss = null; G.zone.bossDone = true; G.bossFight = false; saveGame();
        for (const p of G.zone.props) if (p.bossGate) p.gone = true;
        startVictory();
      }
      break;
    }
  }
  // goo projectiles & waves handled elsewhere
}
function startVictory() {
  G.vt = 0; G.state = 'victory';
  setTimeout(() => playMusic('victory', false), 1200);
  setTimeout(() => { say('n_victory'); }, 2600);
}

/* =========================================================
   PROJECTILES, PICKUPS, PARTICLES
   ========================================================= */
function updateProjectiles(dt) {
  for (const b of G.beams) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (Math.random() < 0.8) G.parts.push({ x: b.x, y: b.y, vx: rand(-20, 20), vy: rand(-20, 20), g: 0, life: 0.3, max: 0.3, c: b.flame ? pick(['#ffb347', '#ff6a2a', '#fff2a8']) : pick(['#9fe0ff', '#4aa8ff', '#fff']), s: 3, glow: true });
    for (const e of G.enemies) if (!e.dead && dist(b.x, b.y, e.x, e.y - 14) < e.r + 16) { damageEnemy(e, b.dmg, Math.sign(b.vx), Math.sign(b.vy)); b.life = 0; break; }
    const bo = G.boss; if (b.life > 0 && bo && bo.vulnerable && bo.z < 40 && bossHitTest(b.x, b.y, 14)) { damageBoss(b.dmg, b.x, b.y); b.life = 0; }
    const mm = G.mini; if (b.life > 0 && mm && mm.state !== 'dying' && miniHitTest(b.x, b.y, 14)) { damageMini(b.dmg, b.x, b.y, Math.sign(b.vx), Math.sign(b.vy), 'beam'); b.life = 0; }
    if (b.life > 0) for (const p of G.zone.props) if (p.sw && !p.gone && dist(b.x, b.y, p.x, p.y - 24) < 26) { hitSwitch(p); b.life = 0; break; }
    const z = G.zone; if (b.x < 0 || b.y < 0 || b.x > z.pw || b.y > z.ph) b.life = 0;
    if (b.life <= 0) burst(b.x, b.y, 10, b.flame ? ['#ffb347', '#fff'] : ['#9fe0ff', '#fff'], 120, 0.35, 3, 0, true);
  }
  G.beams = G.beams.filter(b => b.life > 0);
  for (const g of G.goos) {
    g.x += g.vx * dt; g.y += g.vy * dt; g.life -= dt;
    if (dist(g.x, g.y, PL.x, PL.y - 20) < 20) { const r = hurtPlayer(1, g.x, g.y, true); if (r === 'hit' || r === 'blocked') { g.life = 0; burst(g.x, g.y, 8, ['#7be04f', '#3e8f2a'], 100, 0.3, 3); } }
  }
  G.goos = G.goos.filter(g => g.life > 0);
  for (const a of G.arrows) {
    a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt;
    if (dist(a.x, a.y, PL.x, PL.y - 22) < 16) { const r = hurtPlayer(a.dmg || 1, a.x - a.vx * 0.2, a.y - a.vy * 0.2, true); if (r === 'blocked') { if ((G.shield || 1) >= 2) G.parrows.push({ x: a.x, y: a.y, vx: -a.vx * 1.4, vy: -a.vy * 1.4, life: 1.4, dmg: 2 }); sfx('arrow_block', 0.9); burst(a.x, a.y, 8, ['#8b5a2b', '#ddd'], 120, 0.4, 2); a.life = 0; } else if (r === 'hit') a.life = 0; }
    if (a.life > 0) for (const p of G.zone.props) if (!p.gone && p.r >= 16 && !p.rect && Math.abs(a.x - p.x) < p.r && Math.abs(a.y - p.cy) < p.r) { a.life = 0; burst(a.x, a.y, 4, ['#8b5a2b'], 60, 0.3, 2); break; }
  }
  G.arrows = G.arrows.filter(a => a.life > 0);
  for (const w of G.waves) {
    w.r += w.spd * dt; const d = Math.hypot(PL.x - w.x, (PL.y - w.y) * 2);
    if (!w.hit && Math.abs(d - w.r) < 16) { w.hit = true; const r = hurtPlayer(1, w.x, w.y, false); if (r === 'dodged') floatText(PL.x, PL.y - 60, t('dodged'), '#9fe0ff'); }
  }
  G.waves = G.waves.filter(w => w.r < w.max);
}
const PICK = { coin: { img: 'coin', val: 1 }, ruby: { img: 'ruby', val: 5 }, sapphire: { img: 'sapphire', val: 15 }, heart: { img: 'heart' }, potion: { img: 'potion' } };
function updatePickups(dt) {
  for (const p of G.pickups) {
    p.t += dt; p.vz -= 600 * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz = -p.vz * 0.45; if (p.vz < 40) p.vz = 0; }
    const f = Math.exp(-4 * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
    const d = dist(p.x, p.y, PL.x, PL.y - 10);
    if (p.t > 0.45 && d < 70 && !PL.dead) { const s = 260 * dt; p.x += (PL.x - p.x) / d * s; p.y += (PL.y - 10 - p.y) / d * s; }
    if (p.t > 0.45 && d < 18) {
      p.dead = true;
      if (p.kind === 'heart') { PL.hp = Math.min(G.maxHp, PL.hp + 2); sfx('heal', 0.6, 1.3); floatText(p.x, p.y - 20, '+HEART', '#ff8fa8'); }
      else if (p.kind === 'potion') { G.potions = Math.min(5, G.potions + 1); sfx('heal', 0.6, 1.3); floatText(p.x, p.y - 20, '+POTION', '#ff8fa8'); }
      else if (PICK[p.kind].special) collectSpecial(p);
      else { const v = PICK[p.kind].val; G.coins += v; sfx('coin', 0.55, p.kind === 'coin' ? 1 : 0.8); if (v > 1) floatText(p.x, p.y - 20, '+' + v, '#ffd166'); }
      burst(p.x, p.y - 6, 6, ['#ffd166', '#fff'], 80, 0.3, 2, 0, true);
    }
    if (p.t > 18 && !PICK[p.kind].special) p.dead = true;
  }
  G.pickups = G.pickups.filter(p => !p.dead);
}
function updateParticles(dt) {
  for (const p of G.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  G.parts = G.parts.filter(p => p.life > 0);
  if (G.parts.length > 900) G.parts.splice(0, G.parts.length - 900);
  for (const f of G.floats) { f.y -= 30 * dt; f.life -= dt; } G.floats = G.floats.filter(f => f.life > 0);
  for (const g of G.ghosts) g.a -= dt * 3; G.ghosts = G.ghosts.filter(g => g.a > 0);
  for (const d of G.decals) { d.t -= dt; if (d.t < 2) d.a = Math.max(0, d.t / 2 * 0.8); } G.decals = G.decals.filter(d => d.t > 0);
  // ambient: fireflies / leaves
  const z = G.zone; if (!z) return;
  const want = z.dark > 0.4 ? 26 : (z.id.startsWith('forest') ? 10 : 6);
  while (G.ambient.length < want) G.ambient.push({ x: cam.x + rand(0, W), y: cam.y + rand(0, H), ph: rand(0, 6), kind: z.dark > 0.4 ? 'fly' : (z.id === 'town' ? 'mote' : 'leaf'), vx: rand(-10, 10), vy: rand(-6, 6) });
  for (const a of G.ambient) {
    a.ph += dt;
    if (a.kind === 'leaf') { a.x += (Math.sin(a.ph * 2) * 20 + 10) * dt; a.y += 22 * dt; }
    else { a.x += (Math.sin(a.ph * 0.9) * 14 + a.vx) * dt; a.y += (Math.cos(a.ph * 1.3) * 10 + a.vy) * dt; }
    if (a.x < cam.x - 40 || a.x > cam.x + W + 40 || a.y < cam.y - 40 || a.y > cam.y + H + 40) { a.x = cam.x + rand(0, W); a.y = cam.y + (a.kind === 'leaf' ? -10 : rand(0, H)); }
  }
}
function snapCam() { const z = G.zone; cam.x = clamp(PL.x - W / 2, 0, Math.max(0, z.pw - W)); cam.y = clamp(PL.y - 30 - H / 2, 0, Math.max(0, z.ph - H)); }
function updateCamera(dt) {
  const z = G.zone; const t = G.camTarget || { x: PL.x, y: PL.y - 30 };
  const tx = clamp(t.x - W / 2, 0, Math.max(0, z.pw - W)), ty = clamp(t.y - H / 2, 0, Math.max(0, z.ph - H));
  const k = 1 - Math.exp(-(G.camTarget ? 2.5 : 8) * dt); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
}

/* =========================================================
   UPDATE
   ========================================================= */
function update(dt) {
  G.t += dt; G.st += dt;
  if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; }
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  if (G.subtitle) { G.subtitle.t -= dt; if (G.subtitle.t <= 0) G.subtitle = null; }
  G.flash = Math.max(0, G.flash - dt * 2); G.shake = Math.max(0, G.shake - dt * 25);
  const anyKey = P.attack || P.use || P.tap;
  switch (G.state) {
    case 'splash': if ((anyKey && G.st > 0.8) || G.st > 4.8) { G.state = 'presents'; G.st = 0; } updateTitleFx(dt); break;
    case 'presents': if ((anyKey && G.st > 0.5) || G.st > 2.6) startTitle(); break;
    case 'title': updateTitleFx(dt); if (G.st > 1.6 && $('titleUI').classList.contains('hidden')) { $('titleUI').classList.remove('hidden'); requestAnimationFrame(() => $('titleUI').classList.add('show')); } break;
    case 'intro': updateTitleFx(dt); if ((anyKey && G.st > 1) || (G.introEnd && G.st > G.introEnd)) startGame(); break;
    case 'play': {
      G.playTime += dt;
      if (P.pause) { togglePause(); break; }
      if (G.fadeTo) { G.fadeTo.t += dt; if (G.fadeTo.t > 0.35 && !G.fadeTo.done) { G.fadeTo.done = true; enterZone(G.fadeTo.id, G.fadeTo.from); } if (G.fadeTo.t > 0.7) G.fadeTo = null; break; }
      if (G.hitstop > 0) { G.hitstop -= dt; break; }
      updatePlayer(dt); updateEnemies(dt); updateBoss(dt); updateMini(dt); updatePets(dt); updateProjectiles(dt); updateAct2(dt); updatePickups(dt); updateParticles(dt); updateCamera(dt);
      { const zz = G.zone; if (zz.gate && zz.gate !== 'clear' && zz.arenaTop && !zz.miniDone && !G.miniFight && PL.y < zz.arenaTop - 40) { if (zz.gate === 'warchief') startMiniCine(); else startBoss2(zz.gate); }
        if (zz.boss === 'dk' && !zz.miniDone && !G.miniFight && PL.y < zz.ph - 170) startBoss2('dk'); }
      if (G.zone.id === 'swamp' && !G.zone.bossDone && !G.bossFight && PL.y < G.zone.ph - 170) startBossCine();
      break;
    }
    case 'cine': if (G.cineKind === 'mini') updateMiniCine(dt); else if (G.cineKind === 'boss2') updateBoss2Cine(dt); else if (G.cineKind === 'dkrev') updateDkReveal(dt); else { updateCine(dt); updateBoss(dt); } break;
    case 'act2card': updateAct2Card(dt); break;
    case 'ending': updateEnding(dt); break;
    case 'dialog': {
      const d = G.dialog; d.shown = Math.min(d.text.length, d.shown + dt * 45);
      if (anyKey) { if (d.shown < d.text.length) d.shown = d.text.length; else { if (d.vo) stopVoice(); G.state = G.prevState === 'dialog' ? 'play' : (G.prevState || 'play'); G.dialog = null; G.useLock = 0.3; if (d.onDone) d.onDone(); } }
      updateParticles(dt); break;
    }
    case 'dead': updateParticles(dt); if (G.st > 3 && anyKey) respawn(); break;
    case 'victory': {
      G.vt += dt; updatePlayer(dt); updatePickups(dt); updateParticles(dt); updateCamera(dt);
      if (G.vt > 4 && Math.random() < 0.15) burst(cam.x + rand(100, W - 100), cam.y + rand(60, 200), 30, ['#ffd166', '#ff6b8a', '#6bd5ff', '#b7ff6b', '#fff'], 200, 1.2, 3, 80, true);
      if (G.vt > 12 && !voiceBusy() && !G.flags.act2) startDkReveal();
      break;
    }
    case 'credits': updateTitleFx(dt); if (G.st > 4 && anyKey && G.st > G.creditsEnd) location.reload(); break;
  }
  for (const k in P) P[k] = false;
}

/* =========================================================
   RENDER
   ========================================================= */
function drawImg(im, x, y, w, h, flip) {
  if (!im) return; x = Math.round(x); y = Math.round(y);
  if (flip) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); ctx.restore(); } else ctx.drawImage(im, x, y, w, h);
}
function shadow(x, y, rx, ry, a = 0.3) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(Math.round(x - cam.x), Math.round(y - cam.y), rx, ry, 0, 0, 6.283); ctx.fill(); }
function drawChar(who, im, x, y, opt = {}) {
  if (!im) return; const fb = FOOT[who] + (im.width - (BASE[who] || 64)) / 2;
  const dx = x - im.width / 2 - cam.x, dy = y - fb - cam.y - (opt.z || 0);
  if (opt.alpha !== undefined) ctx.globalAlpha = opt.alpha;
  drawImg(im, dx, dy, im.width, im.height);
  if (opt.flash) drawImg(whiteOf(im), dx, dy, im.width, im.height);
  ctx.globalAlpha = 1;
}
function drawProp(p) {
  const im = IMG[p.img]; if (!im) return; const s = p.s, w = im.width * s, h = im.height * s; const bot = (BOT[p.img] || im.height) * s;
  const x = p.x - w / 2 - cam.x, y = p.y - bot - cam.y;
  if (x > W + 20 || x + w < -20 || y > H + 20 || y + h < -20) return;
  if (p.npc) shadow(p.x, p.y - 2, 18, 6);
  drawImg(im, x, y, w, h, p.flip);
  if (p.fire && Math.random() < 0.4) G.parts.push({ x: p.x + rand(-6, 6), y: p.y - 14, vx: rand(-8, 8), vy: rand(-50, -30), g: 0, life: 0.6, max: 0.6, c: pick(['#ffb347', '#ff6a2a', '#ffe9a0']), s: 2, glow: true });
}
function render() {
  ctx.setTransform(PR, 0, 0, PR, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0b0b14'; ctx.fillRect(0, 0, W, H);
  switch (G.state) {
    case 'boot': case 'tap': return;
    case 'splash': drawSplash(); break;
    case 'presents': drawPresents(); break;
    case 'title': drawTitle(); break;
    case 'intro': drawIntro(); break;
    case 'act2card': drawAct2Card(); break;
    case 'ending': drawEnding(); break;
    case 'credits': drawCredits(); break;
    default: drawWorld(); drawHUD(); if (G.state === 'dialog') drawDialog(); if (G.state === 'dead') drawDead();
  }
}
function drawWorld() {
  const z = G.zone; if (!z) return;
  const sx = (Math.random() - 0.5) * G.shake, sy = (Math.random() - 0.5) * G.shake;
  ctx.save(); ctx.translate(Math.round(sx), Math.round(sy));
  ctx.drawImage(z.ground, Math.round(cam.x), Math.round(cam.y), W, H, 0, 0, W, H);
  // decals
  const SPLAT_TINT = { blue: 'rgba(70,150,255,0.8)', purple: 'rgba(170,80,255,0.8)', ice: 'rgba(190,240,255,0.85)', fire: 'rgba(255,110,30,0.85)' };
  for (const d of G.decals) { let im = IMG.splat; if (!im) continue; if (SPLAT_TINT[d.v]) im = tinted(im, SPLAT_TINT[d.v], 'source-atop', 'splat_' + d.v); ctx.globalAlpha = d.a; const s = d.big ? 3 : 1; drawImg(im, d.x - 24 * s - cam.x, d.y - 30 * s - cam.y, 48 * s, 48 * s); } ctx.globalAlpha = 1;
  drawAct2Ground();
  // shockwaves (on ground)
  for (const w of G.waves) { const a = 1 - w.r / w.max; ctx.strokeStyle = `rgba(160,255,120,${a * 0.9})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(w.x - cam.x, w.y - cam.y, w.r, w.r / 2, 0, 0, 6.283); ctx.stroke(); ctx.strokeStyle = `rgba(60,120,40,${a * 0.6})`; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(w.x - cam.x, w.y - cam.y, w.r - 8, (w.r - 8) / 2, 0, 0, 6.283); ctx.stroke(); }
  // chests
  for (const c of z.chests) {
    shadow(c.x, c.y - 2, 18, 6);
    const im = IMG.chest; ctx.globalAlpha = c.open ? 0.55 : 1; drawImg(im, c.x - 24 - cam.x, c.y - (BOT.chest || 42) - cam.y, 48, 48); ctx.globalAlpha = 1;
    if (!c.open && Math.random() < 0.08) G.parts.push({ x: c.x + rand(-16, 16), y: c.y - rand(10, 34), vx: 0, vy: -12, g: 0, life: 0.6, max: 0.6, c: '#fff6c0', s: 2, glow: true });
  }
  // pickups
  for (const p of G.pickups) {
    const im = IMG[PICK[p.kind].img]; const s = 0.5; const bob = p.z + (p.vz === 0 ? Math.sin(p.t * 5) * 1.5 : 0);
    if (p.t > 15 && Math.floor(p.t * 10) % 2) continue;
    const ps = PICK[p.kind].special ? 36 : 24; shadow(p.x, p.y, 7, 3, 0.25); drawImg(im, p.x - ps / 2 - cam.x, p.y - ps + 2 - bob - cam.y, ps, ps);
    if (PICK[p.kind].special && Math.random() < 0.2) G.parts.push({ x: p.x + rand(-12, 12), y: p.y - rand(10, 34), vx: 0, vy: -16, g: 0, life: 0.6, max: 0.6, c: '#fff6c0', s: 2, glow: true });
  }
  // y-sorted drawables
  const list = [];
  const cx0 = cam.x - 260, cx1 = cam.x + W + 260, cy0 = cam.y - 60, cy1 = cam.y + H + 420;
  for (const p of z.props) if (!p.gone && p.x > cx0 && p.x < cx1 && p.y > cy0 && p.y < cy1) list.push({ y: p.y, f: () => drawProp(p) });
  for (const e of G.enemies) list.push({ y: e.y, f: () => drawEnemy(e) });
  if (G.boss) list.push({ y: G.boss.y, f: drawBoss });
  if (G.mini) list.push({ y: G.mini.y, f: drawMini });
  for (const p of G.pets) list.push({ y: p.y, f: () => drawPet(p) });
  if (G.buddy) list.push({ y: G.buddy.y, f: drawBuddy });
  if (G.cineKind === 'dkrev' && G.dkr) list.push({ y: G.dkr.y, f: drawDkReveal });
  for (const g of G.ghosts) list.push({ y: g.y - 1, f: () => { ctx.globalAlpha = g.a; drawChar('knight', tinted(g.im, 'rgba(110,190,255,0.75)', 'source-atop', 'ghost'), g.x, g.y); ctx.globalAlpha = 1; } });
  if (!(PL.dead && G.st > 2.5)) list.push({ y: PL.y, f: drawPlayer });
  list.sort((a, b) => a.y - b.y); for (const d of list) d.f();
  // projectiles
  for (const b of G.beams) { const im = b.flame ? tinted(IMG.beam, 'rgba(255,120,20,0.75)', 'source-atop', 'f') : IMG.beam; ctx.save(); ctx.translate(Math.round(b.x - cam.x), Math.round(b.y - cam.y)); ctx.rotate(b.ang); ctx.drawImage(im, -24, -24, 48, 48); ctx.restore(); }
  drawPlayerArrows();
  for (const a of G.arrows) { if (drawProjectileKind(a)) continue; ctx.save(); ctx.translate(Math.round(a.x - cam.x), Math.round(a.y - cam.y)); ctx.rotate(Math.atan2(a.vy, a.vx)); ctx.fillStyle = '#000'; ctx.fillRect(-15, -2, 26, 4); ctx.fillStyle = '#8b5a2b'; ctx.fillRect(-13, -1, 20, 2); ctx.fillStyle = '#ddd'; ctx.fillRect(6, -2, 4, 4); ctx.fillRect(10, -1, 2, 2); ctx.fillStyle = '#e33'; ctx.fillRect(-15, -3, 4, 2); ctx.fillRect(-15, 1, 4, 2); ctx.restore(); }
  if (z.id === 'town' && elderPending()) { const e = z.props.find(p => p.elder); if (e) { const bx = e.x - cam.x, by = e.y - 82 - cam.y + Math.abs(Math.sin(G.t * 4)) * -6; txt('!', bx, by, 16, '#ffd166', 'center'); } }
  for (const g of G.goos) { const x = g.x - cam.x, y = g.y - cam.y; ctx.fillStyle = '#1d3a12'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.283); ctx.fill(); ctx.fillStyle = '#6fd34a'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.283); ctx.fill(); ctx.fillStyle = '#c9ff9e'; ctx.fillRect(Math.round(x - 3), Math.round(y - 4), 3, 2); }
  // particles
  for (const p of G.parts) { ctx.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); ctx.fillStyle = p.c; const s = Math.max(1, Math.round(p.s)); ctx.fillRect(Math.round(p.x - cam.x - s / 2), Math.round(p.y - cam.y - s / 2), s, s); } ctx.globalAlpha = 1;
  // ambient (leaves under lighting)
  for (const a of G.ambient) if (a.kind === 'leaf') { ctx.fillStyle = z.id === 'forest2' ? '#e07a2a' : '#6fb03a'; ctx.fillRect(Math.round(a.x - cam.x), Math.round(a.y - cam.y), 3, 2); }
  drawLighting(z);
  for (const a of G.ambient) if (a.kind !== 'leaf') { const al = (Math.sin(a.ph * 3) + 1) / 2; ctx.fillStyle = a.kind === 'fly' ? `rgba(220,255,140,${0.3 + al * 0.7})` : `rgba(255,255,220,${al * 0.5})`; ctx.fillRect(Math.round(a.x - cam.x), Math.round(a.y - cam.y), 2, 2); }
  // floating texts
  for (const f of G.floats) { ctx.globalAlpha = clamp(f.life * 2, 0, 1); txt(f.text, Math.round(f.x - cam.x), Math.round(f.y - cam.y), 8, f.color, 'center'); } ctx.globalAlpha = 1;
  // interact prompt
  if (G.nearIt && G.state === 'play') { const it = G.nearIt; const bx = it.x - cam.x, by = it.y - 78 - cam.y + Math.sin(G.t * 5) * 2; const lab = IS_TOUCH ? t({ chest: 'lbl_open', pet: 'lbl_pet', warp: 'lbl_warp', sign: 'lbl_read', tree: 'lbl_warp' }[it.kind] || 'lbl_talk') : 'E'; ctx.font = fontFor(8); const lw = Math.ceil(ctx.measureText(lab).width); ctx.fillStyle = '#000'; ctx.fillRect(bx - lw / 2 - 4, by - 4, lw + 8, 17); ctx.fillStyle = '#ffd166'; ctx.fillRect(bx - lw / 2 - 3, by - 3, lw + 6, 15); txt(lab, bx, by, 8, '#000', 'center', false); }
  ctx.restore();
  if (G.flash > 0) { ctx.globalAlpha = Math.min(0.6, G.flash); ctx.fillStyle = G.flashColor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (G.fadeTo) { const t = G.fadeTo.t; ctx.globalAlpha = t < 0.35 ? t / 0.35 : 1 - (t - 0.35) / 0.35; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}
function drawPlayer() {
  if (PL.inv > 0 && !PL.dead && Math.floor(PL.inv * 14) % 2 === 0) return;
  shadow(PL.x, PL.y - 2, 17, 6);
  let im;
  if (PL.dead) { im = IMG.knight_south; const k = Math.min(1, G.st / 0.8); ctx.save(); ctx.translate(PL.x - cam.x, PL.y - 6 - cam.y); ctx.rotate(k * Math.PI / 2); ctx.globalAlpha = 1 - Math.max(0, G.st - 1.8); ctx.drawImage(im, -32, -FOOT.knight + 6, 64, 64); ctx.restore(); ctx.globalAlpha = 1; return; }
  if (PL.dash > 0) { const f = clamp(Math.floor((1 - PL.dash / DASH_T) * 6), 0, 5); im = IMG[`knight_dash_${PL.face}_${f}`]; }
  else if (PL.atk > 0) { const f = clamp(Math.floor((1 - PL.atk / ATK_DUR) * 6), 0, 5); im = IMG[`knight_attack_${PL.face}_${f}`]; }
  else if (PL.moving) { im = IMG[`knight_walk_${PL.face}_${Math.floor(PL.walkT * 13) % 8}`]; }
  else im = IMG[`knight_${PL.face}`];
  G.lastKnightImg = im || IMG.knight_south;
  drawChar('knight', im || IMG.knight_south, PL.x, PL.y);
  if (G.sword === 3 && Math.random() < 0.25) G.parts.push({ x: PL.x + rand(-14, 14), y: PL.y - rand(10, 40), vx: 0, vy: -30, g: 0, life: 0.4, max: 0.4, c: pick(['#ffb347', '#ff6a2a']), s: 2, glow: true });
  if (PL.blockFx > 0) { const [fx, fy] = DV[PL.face]; ctx.globalAlpha = PL.blockFx * 4; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(PL.x + fx * 16 - cam.x, PL.y - 26 + fy * 10 - cam.y, 16 + (0.25 - PL.blockFx) * 60, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; }
}
function drawEnemy(e) {
  if (ENEMY_DRAW[e.type]) { ENEMY_DRAW[e.type](e); drawEnemyHp(e); return; }
  if (e.type === 'slime') {
    const im = IMG['slime_' + e.v]; let sx = 1, sy = 1;
    if (e.state === 'idle') { sx = 1 + Math.sin(G.t * 6 + e.ph) * 0.05; sy = 2 - sx; }
    else if (e.state === 'squash') { sx = 1.25; sy = 0.75; } else { sx = 0.86; sy = 1.18; }
    shadow(e.x, e.y - 2, 15 * (1 - e.z / 60), 5 * (1 - e.z / 60));
    const w = 48 * sx, h = 48 * sy, bot = (BOT['slime_' + e.v] || 46) * sy; const x = e.x - w / 2 - cam.x, y = e.y - bot - e.z - cam.y;
    drawImg(im, x, y, w, h); if (e.flash > 0) drawImg(whiteOf(im), x, y, w, h);
  } else {
    let im; const who = e.type;
    if (who === 'archer' || who === 'imp') {
      if (e.state === 'draw') im = IMG[`${who}_attack_${e.face}_${clamp(Math.floor((1 - e.t / 0.75) * 4), 0, 3)}`];
      else if (e.state === 'loose') im = IMG[`${who}_attack_${e.face}_${e.t > 0.15 ? 4 : 5}`];
      else if (e.moving) im = IMG[`${who}_walk_${e.face}_${Math.floor(e.walkT * 12) % 8}`];
      else im = IMG[`${who}_${e.face}`];
    }
    else if (e.state === 'windup') im = IMG[`goblin_attack_${e.face}_${clamp(Math.floor((1 - e.t / 0.45) * 3), 0, 2)}`];
    else if (e.state === 'strike') im = IMG[`goblin_attack_${e.face}_${e.t > 0.11 ? 3 : 4}`];
    else if (e.state === 'recover') im = IMG[`goblin_attack_${e.face}_5`];
    else if (e.moving) im = IMG[`goblin_walk_${e.face}_${Math.floor(e.walkT * 12) % 8}`];
    else im = IMG[`goblin_${e.face}`];
    shadow(e.x, e.y - 2, 17, 6);
    if (e.state === 'stagger') { ctx.save(); }
    drawChar(who, im || IMG[who + '_south'], e.x + (e.state === 'stagger' ? Math.sin(G.t * 60) * 2 : 0), e.y, { flash: e.flash > 0 });
    if (e.state === 'windup' || e.state === 'draw') txt('!', e.x - cam.x, e.y - 76 - cam.y, 12, '#ff4040', 'center');
  }
  if (e.hp < e.max) { const x = e.x - 14 - cam.x, y = e.y - (e.type !== 'slime' ? 66 : 44) - cam.y - (e.z || 0); ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, 30, 5); ctx.fillStyle = '#e33'; ctx.fillRect(x, y, 28 * e.hp / e.max, 3); }
}
function drawBoss() {
  const b = G.boss, im = IMG.boss; if (!im) return;
  const S = b.scale; const w = im.width * S * b.sx, h = im.height * S * b.sy; const bot = (BOT.boss || 121) * S * b.sy;
  const gx = b.x - cam.x, gy = b.y - cam.y;
  shadow(b.x, b.y - 4, 48 * S * (1 - b.z / 400), 14 * S * (1 - b.z / 400), 0.45);
  const x = gx - w / 2, y = gy - bot - b.z;
  ctx.save();
  if (b.state === 'rise' || (G.state === 'cine' && b.rise < 1)) { const off = (1 - b.rise) * h; ctx.beginPath(); ctx.rect(x - 50, -1000, w + 100, gy + 1000); ctx.clip(); ctx.translate(0, off); }
  const src = b.phase === 2 ? tinted(im, 'rgba(255,40,40,0.28)', 'source-atop', 'rage') : im;
  ctx.drawImage(src, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  if (b.flash > 0) ctx.drawImage(whiteOf(im), Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  // eye glow
  for (const e of BOSS_EYES) { const ex = x + e.x * S * b.sx, ey = y + e.y * S * b.sy; const gr = ctx.createRadialGradient(ex, ey, 0, ex, ey, 22); gr.addColorStop(0, 'rgba(255,60,40,0.85)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(ex - 22, ey - 22, 44, 44); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  if (b.state === 'crouch' || b.state === 'air') { const t = b.state === 'air' ? b.to : target2(); if (b.state === 'air') { ctx.strokeStyle = 'rgba(255,60,40,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(t.x - cam.x, t.y - cam.y, 46 * S, 16 * S, 0, 0, 6.283); ctx.stroke(); } }
}
function target2() { return { x: PL.x, y: PL.y }; }
function drawPet(p) {
  const im = (p.moving && IMG[`${p.key}_walk_${p.face}_${Math.floor(p.walkT * 12) % 6}`]) || IMG[`${p.key}_${p.face}`] || IMG[`${p.key}_south`]; if (!im) return;
  const bot = (BOT[`${p.key}_south`] || 60) + (im.width - 68) / 2; const hop = 0;
  shadow(p.x, p.y - 1, 14, 5);
  drawImg(im, p.x - im.width / 2 - cam.x, p.y - bot - hop - cam.y, im.width, im.height);
  if (dist(p.x, p.y, PL.x, PL.y) < 90) txt(p.name, p.x - cam.x, p.y - bot - 6 - cam.y, 6, p.key === 'maki' ? '#c9d6e8' : '#ffb36b', 'center');
  if (p.happy > 0 && Math.random() < 0.15) G.parts.push({ x: p.x + rand(-10, 10), y: p.y - 30, vx: 0, vy: -30, g: 0, life: 0.8, max: 0.8, c: '#ff6b8a', s: 3, glow: true });
}
/* pre-rendered light sprites: drawing a cached image is far cheaper than building gradients every frame */
const GLOWS = new Map(); let CUT = null;
function cutSprite() {
  if (CUT) return CUT; CUT = document.createElement('canvas'); CUT.width = CUT.height = 128; const g = CUT.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return CUT;
}
function glowSprite(c, a = 1) {
  const k = c + a; let s = GLOWS.get(k); if (s) return s;
  s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, c + a + ')'); gr.addColorStop(1, c + '0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  GLOWS.set(k, s); return s;
}
const LC = document.createElement('canvas'); LC.width = W; LC.height = H; const lctx = LC.getContext('2d');
function drawLighting(z) {
  let dark = z.dark; if (G.boss && G.boss.phase === 2) dark += 0.06;
  if (z.tint) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = z.tint; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  const GLOW = { forest1: ['rgba(255,240,170,0.16)', 'rgba(255,240,170,0)'], forest2: ['rgba(255,110,30,0.42)', 'rgba(255,60,80,0.05)'], forest3: ['rgba(150,90,255,0.18)', 'rgba(40,20,90,0)'], camp: ['rgba(255,120,40,0.32)', 'rgba(255,60,40,0.03)'], ruins: ['rgba(120,140,255,0.16)', 'rgba(20,20,60,0)'], swamp: ['rgba(60,255,160,0.08)', 'rgba(0,0,0,0)'] }[z.id];
  if (GLOW) { const gg = ctx.createLinearGradient(W, 0, W * 0.3, H); gg.addColorStop(0, GLOW[0]); gg.addColorStop(1, GLOW[1]); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (dark <= 0.01) return;
  const lights = [];
  lights.push({ x: PL.x, y: PL.y - 28, r: 150 + (G.sword === 3 ? 40 : 0), c: G.sword === 3 ? 'rgba(255,150,60,' : null });
  for (const p of z.props) if (p.light && !p.gone) { const fl = p.light.flicker ? rand(0.9, 1.1) : 1; lights.push({ x: p.x, y: p.y - (p.img === 'lantern' ? 110 : p.way ? 70 : 16 * p.s), r: p.light.r * fl, c: p.light.c }); }
  for (const b of G.beams) lights.push({ x: b.x, y: b.y, r: 80, c: b.flame ? 'rgba(255,140,40,' : 'rgba(80,170,255,' });
  for (const g of G.goos) lights.push({ x: g.x, y: g.y, r: 40, c: 'rgba(120,255,80,' });
  for (const p of G.pickups) if (p.kind !== 'coin') lights.push({ x: p.x, y: p.y - 10, r: 34, c: null });
  for (const c of z.chests) if (!c.open) lights.push({ x: c.x, y: c.y - 16, r: 50, c: 'rgba(255,220,120,' });
  for (const a of G.arrows) if (a.kind === 'fire' || a.kind === 'dark') lights.push({ x: a.x, y: a.y, r: 50, c: a.kind === 'fire' ? 'rgba(255,140,40,' : 'rgba(170,80,255,' });
  for (const h of G.hazards) if (h.kind === 'fireball') lights.push({ x: h.x, y: h.y, r: 40, c: 'rgba(255,80,40,' });
  if (G.mini && G.mini.kind === 'dragon') lights.push({ x: G.mini.x, y: G.mini.y - G.mini.z - 100, r: 240, c: 'rgba(255,120,40,' });
  if (G.mini && G.mini.kind === 'dk') lights.push({ x: G.mini.x, y: G.mini.y - 30, r: 110, c: 'rgba(160,60,255,' });
  if (G.buddy) lights.push({ x: G.buddy.x, y: G.buddy.y - 14, r: 50, c: null });
  for (const pk of G.pickups) if (PICK[pk.kind] && PICK[pk.kind].special) lights.push({ x: pk.x, y: pk.y - 16, r: 70, c: 'rgba(255,230,150,' });
  for (const a of G.ambient) if (a.kind === 'fly') lights.push({ x: a.x, y: a.y, r: 12, c: null });
  if (G.mini) lights.push({ x: G.mini.x, y: G.mini.y - 50, r: 110, c: null });
  for (const e of G.enemies) if (e.type !== 'slime') lights.push({ x: e.x, y: e.y - 30, r: 60, c: null });
  if (G.boss) lights.push({ x: G.boss.x, y: G.boss.y - G.boss.z - 50 * G.boss.scale, r: 90 * G.boss.scale, c: G.boss.phase === 2 ? 'rgba(255,60,40,' : 'rgba(90,255,90,' });
  if (G.boss) for (const e of BOSS_EYES) lights.push({ x: G.boss.x + (e.x - 64) * G.boss.scale, y: G.boss.y - G.boss.z - ((BOT.boss || 121) - e.y) * G.boss.scale, r: 70, c: 'rgba(255,40,30,' });
  if (LC.width !== W) LC.width = W;
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, W, H);
  lctx.fillStyle = `rgba(6,8,26,${dark})`; lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'destination-out';
  const cut = cutSprite();
  for (const l of lights) { const x = l.x - cam.x, y = l.y - cam.y; if (x < -l.r || x > W + l.r || y < -l.r || y > H + l.r) continue; lctx.drawImage(cut, x - l.r, y - l.r, l.r * 2, l.r * 2); }
  ctx.drawImage(LC, 0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, 0.28 * dark + 0.05);
  for (const l of lights) { if (!l.c) continue; const x = l.x - cam.x, y = l.y - cam.y; if (x < -l.r || x > W + l.r || y < -l.r || y > H + l.r) continue; const r = l.r * 0.8; ctx.drawImage(glowSprite(l.c), x - r, y - r, r * 2, r * 2); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function heartRowOffset() { return (Math.ceil(G.maxHp / 2 / 10) - 1) * 20; }
function hudLW() { return Math.max(210, Math.min(10, G.maxHp / 2) * 22 + 18); }
function hudPanel(x, y, w, h, a = 0.78) {
  ctx.fillStyle = `rgba(12,10,26,${a})`; ctx.fillRect(x + 2, y, w - 4, h); ctx.fillRect(x, y + 2, w, h - 4);
  ctx.fillStyle = '#c8a050'; ctx.fillRect(x + 2, y, w - 4, 1); ctx.fillRect(x + 2, y + h - 1, w - 4, 1); ctx.fillRect(x, y + 2, 1, h - 4); ctx.fillRect(x + w - 1, y + 2, 1, h - 4);
  ctx.fillStyle = 'rgba(255,209,102,0.18)'; ctx.fillRect(x + 3, y + 2, w - 6, 1);
}
function drawHUD() {
  if (G.state === 'cine' && G.cineT < 0.1) return;
  // ---- left panel: hearts, items, dash ----
  const nh = G.maxHp / 2, lw = hudLW(), ho = heartRowOffset();
  hudPanel(6, 6, lw, 78 + ho);
  const hi = IMG.heart, dk = hi ? tinted(hi, 'rgba(20,10,30,0.85)', 'source-atop', 'dark') : null;
  for (let i = 0; i < nh; i++) {
    const x = 12 + (i % 10) * 22, y = 10 + Math.floor(i / 10) * 20; const v = PL.hp - i * 2;
    const pulse = PL.hp <= 2 && v > 0 ? Math.sin(G.t * 10) * 1.5 : 0;
    drawImg(dk, x, y, 24, 24);
    if (v >= 1.99) drawImg(hi, x - pulse / 2, y - pulse / 2, 24 + pulse, 24 + pulse);
    else if (v > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, Math.max(3, Math.round(12 * v)), 24); ctx.clip(); drawImg(hi, x, y, 24, 24); ctx.restore(); }
  }
  ctx.save(); ctx.translate(0, ho);
  drawImg(IMG.coin, 12, 38, 20, 20); txt('' + G.coins, 34, 44, 8, '#ffd166');
  drawImg(IMG.potion, 84, 36, 22, 22); txt('x' + G.potions, 106, 44, 8, '#ff8fa8');
  drawImg(IMG[SWORD[G.sword].icon], 138, 36, 22, 22);
  if (G.armor) drawImg(IMG['gear_' + ['', 'leather', 'chain', 'plate'][G.armor]], 160, 36, 22, 22);
  if ((G.shield || 1) > 1) drawImg(IMG[(G.shield || 1) >= 2 ? 'i_heroshield' : 'gear_ironshield'], 182, 36, 22, 22);
  const ready = clamp(1 - Math.max(0, PL.dashCd) / DASH_CD, 0, 1);
  txt(t('dash'), 12, 66, 6, ready >= 1 ? '#9fe0ff' : '#557', 'left', false);
  ctx.fillStyle = '#000'; ctx.fillRect(43, 65, lw - 55, 8); ctx.fillStyle = '#1a2a4a'; ctx.fillRect(44, 66, lw - 57, 6);
  ctx.fillStyle = ready >= 1 ? (Math.sin(G.t * 6) > 0 ? '#6bd5ff' : '#9fe0ff') : '#3a6ab0'; ctx.fillRect(44, 66, (lw - 57) * ready, 6);
  ctx.restore();
  if (IS_TOUCH) $('bPn').textContent = G.potions;
  // ---- right panel: zone + journey map ----
  const z = G.zone, rw = 210, rx = W - rw - 6 - (IS_TOUCH ? 44 : 0);
  hudPanel(rx, 6, rw, 60);
  txt(t('z_' + z.id), rx + rw / 2, 12, 8, '#ffd166', 'center', false);
  const ZO = zoneOrder(); const n = ZO.length, sp = (rw - 30) / (n - 1), my = 34, cur = ZO.indexOf(z.id);
  for (let i = 0; i < n - 1; i++) { ctx.fillStyle = G.visited.has(ZO[i + 1]) ? '#a08040' : '#333'; ctx.fillRect(rx + 15 + i * sp, my - 1, sp, 2); }
  for (let i = 0; i < n; i++) {
    const id = ZO[i], x = rx + 15 + i * sp, zz = G.zones[id];
    const done = zz && ((zz.gate && zz.gate !== 'clear') || id === 'sky2' ? zz.miniDone : id === 'swamp' ? zz.bossDone : zz.cleared);
    let c = '#333'; if (G.visited.has(id)) c = '#cfc6a8'; if (done || id === 'town') c = '#ffd166'; if ((id === 'swamp' || id === 'sky2') && !done) c = G.visited.has(id) ? '#ff5a5a' : '#552';
    const r = i === cur ? 5 + Math.sin(G.t * 6) : (id === 'swamp' || id === 'camp' ? 4 : 3);
    ctx.fillStyle = '#000'; ctx.fillRect(x - r - 1, my - r - 1, r * 2 + 2, r * 2 + 2); ctx.fillStyle = i === cur ? '#fff' : c; ctx.fillRect(x - r, my - r, r * 2, r * 2);
  }
  let status = '', sc = '#fff';
  if (z.gate && z.gate !== 'clear' && !z.miniDone) { status = t('boss_awaits', t(BOSSNAME[z.gate] || 'bn_grukk')); sc = '#ff9a5a'; }
  else if (z.gate === 'clear' && !z.cleared) { status = t('monsters_left', remaining()); sc = '#ff9a9a'; }
  else if (z.gate) { status = t('path_open'); sc = '#9aff9a'; }
  else if (z.id === 'swamp' && !z.bossDone) { status = t('danger'); sc = '#ff5a5a'; }
  else if (z.id === 'town') { status = t('safe'); sc = '#9aff9a'; }
  txt(status, rx + rw / 2, 46, 6, sc, 'center', false);
  // ---- boss bar ----
  let B = null;
  if (G.boss && G.state !== 'cine' && G.boss.state !== 'rise') B = { name: t('bn_slime'), hp: G.boss.hp, max: G.boss.max, rage: G.boss.phase === 2, col: '#5ed13a', col2: '#2e8a1a' };
  else if (G.mini && G.state !== 'cine') B = { name: t(BOSSNAME[G.mini.kind] || 'bn_grukk'), hp: G.mini.hp, max: G.mini.max, rage: G.mini.phase === 2, col: '#e8a33d', col2: '#a8541a' };
  if (B) {
    G.bossBarT = (G.bossBarT || 0) + 1 / 60; const k = Math.min(1, G.bossBarT * 2);
    const bw = Math.min(540, W - 140), x = (W - bw) / 2, y = H - 26;
    hudPanel(x - 12, y - 24, bw + 24, 40, 0.85);
    txt(B.name, W / 2, y - 18, 10, B.rage ? '#ff5a5a' : '#fff', 'center');
    ctx.fillStyle = '#000'; ctx.fillRect(x - 2, y - 2, bw + 4, 14); ctx.fillStyle = '#2a1a1a'; ctx.fillRect(x, y, bw, 10);
    const f = bw * (B.hp / B.max) * k; const gr = ctx.createLinearGradient(0, y, 0, y + 10);
    gr.addColorStop(0, B.rage ? '#ff7a6a' : B.col); gr.addColorStop(1, B.rage ? '#a81a1a' : B.col2); ctx.fillStyle = gr; ctx.fillRect(x, y, f, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y, f, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; for (let i = 1; i < 10; i++) ctx.fillRect(x + bw * i / 10, y, 1, 10);
  }
  drawHUD2();
  // banner
  if (G.banner) { const b = G.banner; const a = clamp(Math.min(b.t, 3.2 - b.t) * 2, 0, 1); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 120, W, 64); ctx.fillStyle = '#ffd166'; ctx.fillRect(0, 120, W, 2); ctx.fillRect(0, 182, W, 2); txt(b.title, W / 2, 134, 20, '#ffd166', 'center'); txt(b.sub, W / 2, 162, 8, '#fff', 'center'); ctx.globalAlpha = 1; }
  // toast
  if (G.toast) { const a = clamp(Math.min(G.toast.t * 3, (G.toast.max - G.toast.t) * 6), 0, 1); ctx.globalAlpha = a; const lines = wrap(G.toast.text, 560, 8); lines.forEach((l, i) => txt(l, W / 2, (G.toastY || 112) + i * 16, 8, '#fff', 'center')); ctx.globalAlpha = 1; }
  // subtitle
  if (G.subtitle && G.state !== 'dialog') { const lines = wrap(G.subtitle.text, 600, 8); const h = lines.length * 14 + 10; const y = H - (G.boss ? 70 : 24) - h; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(W / 2 - 310, y, 620, h); lines.forEach((l, i) => txt(l, W / 2, y + 6 + i * 14, 8, '#ffe9a0', 'center')); }
}
function drawDialog() {
  const d = G.dialog; const x = 30, y = H - 116, w = W - 60, h = 96;
  ctx.fillStyle = '#000'; ctx.fillRect(x - 4, y - 4, w + 8, h + 8); ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = '#1a1830'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(x + 10, y - 14, d.speaker.length * 8 + 16, 16); txt(d.speaker, x + 18, y - 10, 8, '#000', 'left', false);
  const lines = wrap(d.text.slice(0, Math.floor(d.shown)), w - 30, 8); lines.forEach((l, i) => txt(l, x + 14, y + 16 + i * 16, 8, '#fff', 'left', false));
  if (d.shown >= d.text.length && Math.floor(G.t * 3) % 2) txt('v', x + w - 18, y + h - 18, 8, '#ffd166', 'left', false);
}
function drawDead() {
  const a = clamp((G.st - 1) / 1.5, 0, 0.8); ctx.fillStyle = `rgba(30,0,0,${a})`; ctx.fillRect(0, 0, W, H);
  if (G.st > 1.5) { txt(t('fallen'), W / 2, H / 2 - 30, 24, '#ff5a5a', 'center'); txt(t('fallen_sub'), W / 2, H / 2 + 10, 8, '#fff', 'center'); }
  if (G.st > 3 && Math.floor(G.t * 2) % 2) txt(t(IS_TOUCH ? 'rise_touch' : 'rise_keys'), W / 2, H / 2 + 50, 10, '#ffd166', 'center');
}

/* =========================================================
   SPLASH / TITLE / INTRO / CREDITS
   ========================================================= */
const STARS = Array.from({ length: 140 }, () => ({ x: Math.random() * 1000, y: Math.random() * H, s: Math.random() < 0.15 ? 2 : 1, p: Math.random() * 6 }));
const EMBERS = [];
function updateTitleFx(dt) {
  while (EMBERS.length < 60) EMBERS.push({ x: rand(0, W), y: H + rand(0, 100), vy: rand(-40, -15), vx: rand(-8, 8), p: rand(0, 6), s: Math.random() < 0.3 ? 2 : 1, kind: G.state === 'splash' ? 'heart' : 'ember' });
  for (const e of EMBERS) { e.y += e.vy * dt; e.x += (e.vx + Math.sin(e.p += dt * 2) * 10) * dt; if (e.y < -10) { e.y = H + 10; e.x = rand(0, W); e.kind = G.state === 'splash' ? 'heart' : 'ember'; } }
}
function drawStars(alpha = 1) { for (const s of STARS) { ctx.globalAlpha = alpha * (0.4 + 0.6 * (Math.sin(G.t * 2 + s.p) + 1) / 2); ctx.fillStyle = '#fff'; ctx.fillRect(s.x, s.y, s.s, s.s); } ctx.globalAlpha = 1; }
function pixHeart(x, y, s, c) { ctx.fillStyle = c; const m = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000']; for (let r = 0; r < m.length; r++) for (let q = 0; q < 8; q++) if (m[r][q] === '1') ctx.fillRect(Math.round(x + q * s), Math.round(y + r * s), s, s); }
function drawSplash() {
  const tm = G.st;
  const g = ctx.createRadialGradient(W / 2, H / 2 - 30, 10, W / 2, H / 2, 420); g.addColorStop(0, '#3a2a5a'); g.addColorStop(1, '#0b0b14'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawStars(clamp(tm, 0, 1));
  // rays
  if (tm > 0.4) { ctx.save(); ctx.translate(W / 2, 168); ctx.rotate(G.t * 0.25); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp((tm - 0.4) * 0.3, 0, 0.09); ctx.fillStyle = '#ffcf70'; for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, -420); ctx.lineTo(30, -420); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  // hearts rising
  for (const e of EMBERS) { ctx.globalAlpha = 0.5; pixHeart(e.x, e.y, e.s, '#ff6b8a'); } ctx.globalAlpha = 1;
  // pets bounce in
  const k = clamp((tm - 0.3) / 0.7, 0, 1); const sc = 2 * easeOutBack(k); const im = IMG.pets;
  if (im && k > 0) { const s = Math.max(0.01, sc); const sq = tm > 1 && tm < 1.25 ? 1 + Math.sin((tm - 1) / 0.25 * Math.PI) * 0.06 : 1; const bob = Math.sin(G.t * 2.4) * 3; ctx.drawImage(im, W / 2 - 64 * s * sq, 168 - 64 * s / sq + bob, 128 * s * sq, 128 * s / sq); }
  if (tm > 0.5 && !G.stung) { G.stung = true; sfx('studio_sting', 1); }
  // TWO TAILS letters
  const word = 'TWO TAILS'; ctx.font = '30px "Press Start 2P"'; const tw = ctx.measureText(word).width; let x = W / 2 - tw / 2;
  for (let i = 0; i < word.length; i++) {
    const ch = word[i]; const lt = tm - 1.1 - i * 0.07; const cw = ctx.measureText(ch).width;
    if (lt > 0) { const kk = easeOutBack(clamp(lt / 0.35, 0, 1)); const y = 314 - (1 - kk) * 40 + Math.sin(G.t * 4 + i * 0.6) * 2; ctx.globalAlpha = clamp(lt * 4, 0, 1); txt(ch, x, y, 30, i < 3 ? '#ffd166' : '#ff9a5a', 'left'); ctx.globalAlpha = 1; }
    x += cw;
  }
  if (tm > 1.9) { ctx.globalAlpha = clamp((tm - 1.9) * 2, 0, 1); txt('G   A   M   E   S', W / 2, 356, 12, '#fff', 'center'); ctx.globalAlpha = clamp((tm - 2.4) * 2, 0, 0.8); txt(t('starring'), W / 2, 384, 8, '#c9b8ff', 'center'); ctx.globalAlpha = 1; }
  if (tm > 4.1) { ctx.fillStyle = `rgba(0,0,0,${clamp((tm - 4.1) / 0.7, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
}
function drawPresents() {
  const tm = G.st; const a = clamp(Math.min(tm / 0.6, (2.6 - tm) / 0.6), 0, 1);
  ctx.globalAlpha = a; txt(t('designed_by'), W / 2, H / 2 - 26, 10, '#aaa', 'center'); txt(t('cr_colin'), W / 2, H / 2, 26, '#ffd166', 'center'); ctx.globalAlpha = 1;
}
// procedural treeline silhouettes
const RIDGES = [0, 1, 2].map(l => { const pts = []; let x = -20; const R = rng(77 + l); while (x < 1300) { const tall = 40 + R() * 50 + l * 25; pts.push([x, tall, 14 + R() * 18]); x += 14 + R() * 22; } return pts; });
function drawRidge(pts, base, color, off) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-50, H);
  for (const [x0, h, w] of pts) { const x = ((x0 + off) % 1300) - 60; ctx.lineTo(x - w, base); ctx.lineTo(x, base - h); ctx.lineTo(x + w, base); }
  ctx.lineTo(W + 50, H); ctx.fill(); ctx.fillRect(0, base, W, H - base);
}
function drawTitleBG(darkK = 0, dawn = false) {
  const g = ctx.createLinearGradient(0, 0, 0, H); if (dawn) { g.addColorStop(0, '#2a4a8a'); g.addColorStop(0.45, '#8a6ab0'); g.addColorStop(0.72, '#ff9a7a'); g.addColorStop(1, '#ffe6a0'); } else { g.addColorStop(0, '#120a2a'); g.addColorStop(0.45, '#4a1f4a'); g.addColorStop(0.72, '#c4502a'); g.addColorStop(1, '#ffb347'); } ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawStars(0.8);
  // moon
  ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.arc(640, 80, 26, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(255,240,200,0.12)'; ctx.beginPath(); ctx.arc(640, 80, 46, 0, 6.283); ctx.fill();
  drawRidge(RIDGES[0], 300, '#3a1a3a', G.t * 4);
  // looming boss silhouette
  const b = IMG.boss;
  if (dawn) { const sg = ctx.createRadialGradient(W / 2, 330, 10, W / 2, 330, 260); sg.addColorStop(0, 'rgba(255,250,210,0.9)'); sg.addColorStop(0.2, 'rgba(255,220,140,0.5)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); }
  if (b && !dawn) {
    const s = 3.4 + Math.sin(G.t * 1.2) * 0.04; const w = 128 * s, h = 128 * s; const x = W / 2 - w / 2 + 150, y = 330 - h * 0.86;
    ctx.globalAlpha = 0.95; ctx.drawImage(tinted(b, '#170a1e', 'source-atop', 'sil'), x, y, w, h); ctx.globalAlpha = 1;
    for (const e of BOSS_EYES) { const ex = x + e.x * s, ey = y + e.y * s; const pulse = 0.7 + Math.sin(G.t * 3) * 0.3; const gr = ctx.createRadialGradient(ex, ey, 0, ex, ey, 30); gr.addColorStop(0, `rgba(255,50,30,${pulse})`); gr.addColorStop(0.3, `rgba(255,30,20,${pulse * 0.5})`); gr.addColorStop(1, 'rgba(255,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(ex - 30, ey - 30, 60, 60); ctx.fillStyle = '#ffdd66'; ctx.fillRect(ex - 2, ey - 2, 4, 4); }
  }
  drawRidge(RIDGES[1], 350, '#24102a', G.t * 9);
  drawRidge(RIDGES[2], 400, '#12081a', G.t * 16);
  // embers
  for (const e of EMBERS) { ctx.globalAlpha = 0.5 + Math.sin(e.p * 3) * 0.4; ctx.fillStyle = Math.sin(e.p) > 0 ? '#ffb347' : '#ff6a2a'; ctx.fillRect(e.x, e.y, e.s + 1, e.s + 1); } ctx.globalAlpha = 1;
  // hero on the ridge
  const k = dawn ? (G.state === 'ending' ? null : IMG.knight_south) : IMG.knight_north; if (k) { ctx.drawImage(tinted(k, 'rgba(20,8,30,0.55)', 'source-atop', 'rim'), 120, 404 - 124, 128, 128); }
  if (darkK) { ctx.fillStyle = `rgba(0,0,0,${darkK})`; ctx.fillRect(0, 0, W, H); }
}
function startTitle() {
  G.state = 'title'; G.st = 0; playMusic('title'); G.impact = false;
  const sv = loadSave();
  if (sv) { $('contBtn').classList.remove('hidden'); $('contBtn').textContent = t('continue', String(sv.name).toUpperCase()); $('startBtn').textContent = t('new_quest'); $('nameIn').value = sv.name; G.saveData = sv; }
  if (QS.get('name')) $('nameIn').value = QS.get('name');
}
function drawTitle() {
  const tm = G.st;
  drawTitleBG();
  if (tm > 0.35 && !G.impact) { G.impact = true; sfx('title_impact', 1); G.flash = 0.9; G.flashColor = '#fff'; G.shake = 14; }
  const sh = G.shake, sx = (Math.random() - 0.5) * sh, sy = (Math.random() - 0.5) * sh;
  ctx.save(); ctx.translate(sx, sy);
  // emblem slam
  const e = IMG.emblem; if (e && tm > 0.15) { const k = clamp((tm - 0.15) / 0.22, 0, 1); const s = lerp(4.5, 1.3, easeOut(k)); ctx.globalAlpha = k; ctx.drawImage(e, W / 2 - 64 * s, 78 - 64 * s, 128 * s, 128 * s); ctx.globalAlpha = 1; }
  // title text with gold gradient
  if (tm > 0.35) {
    const k = clamp((tm - 0.35) / 0.25, 0, 1); const s = lerp(2.2, 1, easeOut(k)); ctx.save(); ctx.translate(W / 2, 190); ctx.scale(s, s); ctx.globalAlpha = k;
    ctx.font = '48px "Press Start 2P"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText(TITLE, 0, 4);
    ctx.lineWidth = 8; ctx.strokeStyle = '#5a2a0a'; ctx.strokeText(TITLE, 0, 0);
    const gg = ctx.createLinearGradient(0, -24, 0, 24); gg.addColorStop(0, '#fff6c0'); gg.addColorStop(0.45, '#ffd166'); gg.addColorStop(0.55, '#e89a2a'); gg.addColorStop(1, '#a8541a'); ctx.fillStyle = gg; ctx.fillText(TITLE, 0, 0);
    // shine sweep
    const sw = ((G.t * 220) % 900) - 450; ctx.globalCompositeOperation = 'source-atop';
    const sg = ctx.createLinearGradient(sw - 40, 0, sw + 40, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.7)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillText(TITLE, 0, 0); ctx.globalCompositeOperation = 'source-over';
    ctx.restore(); ctx.globalAlpha = 1;
  }
  if (tm > 0.9) { ctx.globalAlpha = clamp((tm - 0.9) * 2, 0, 1); txt(t('subtitle'), W / 2, 228, 10, '#fff', 'center'); ctx.globalAlpha = 1; }
  ctx.restore();
  txt(t('copyright'), W / 2, H - 14, 6, 'rgba(255,255,255,0.6)', 'center', false);
  if (!IS_TOUCH) txt(t('fs_hint'), W - 10, H - 14, 6, 'rgba(255,255,255,0.5)', 'right', false);
  if (G.flash > 0) { ctx.globalAlpha = Math.min(1, G.flash); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}
const INTRO_LINES = [[0.00, 'intro1'], [0.20, 'intro2'], [0.33, 'intro3'], [0.66, 'intro4'], [0.84, 'intro5']];
function startIntro() {
  G.state = 'intro'; G.st = 0; $('titleUI').classList.add('hidden'); playMusic('town');
  const d = voice('n_intro'); G.introDur = d; G.introEnd = d + 1.2;
}
function drawIntro() {
  const tm = G.st, D = G.introDur || 15, p = tm / D;
  drawTitleBG(0.55);
  let cur = 0; for (let i = 0; i < INTRO_LINES.length; i++) if (p >= INTRO_LINES[i][0]) cur = i;
  const [st] = INTRO_LINES[cur]; const nx = INTRO_LINES[cur + 1] ? INTRO_LINES[cur + 1][0] : 1.1;
  const a = clamp(Math.min((p - st) * D * 2, (nx - p) * D * 2), 0, 1);
  // art for lines
  ctx.globalAlpha = a;
  if (cur === 2 && IMG.boss) { const s = 2.2; ctx.drawImage(IMG.boss, W / 2 - 64 * s, 30, 128 * s, 128 * s); }
  if (cur >= 3 && IMG.knight_south) { ctx.drawImage(IMG.knight_south, W / 2 - 96, 40, 192, 192); }
  if (cur <= 1 && IMG.cottage) { ctx.drawImage(IMG.cottage, W / 2 - 128, 10, 256, 256); }
  const lines = wrap(t(INTRO_LINES[cur][1], G.name), 600, 12);
  lines.forEach((l, i) => txt(l, W / 2, 290 + i * 22, 12, '#fff', 'center'));
  ctx.globalAlpha = 1;
  if (tm > 1 && Math.floor(G.t * 2) % 2) txt(t(IS_TOUCH ? 'skip_touch' : 'skip'), W - 14, H - 16, 6, '#aaa', 'right', false);
}
function startGame(cont) {
  if (curVoice) { try { curVoice.onended = null; curVoice.stop(); } catch (e) { } curVoice = null; rampTo(musicDuck.gain, 1, 0.3); }
  G.state = 'play'; G.st = 0; PL.hp = G.maxHp;
  if (IS_TOUCH) $('touch').classList.remove('off');
  if (IS_TOUCH) $('pauseBtn').classList.remove('hidden');
  const z0 = QS.get('zone');
  if (cont) enterZone(cont.zone || 'town', 'warp'); else enterZone(z0 && ZDEF[z0] ? z0 : 'town');
  if (QS.has('act2')) { G.flags.act2 = true; G.flags.elder = true; G.hasBombs = G.hasBow = true; G.bombs = 15; G.ammo = 30; G.item = 'bomb'; G.pet = QS.get('pet') || 'ryoshi'; G.seedsGot = {}; (QS.get('seeds') || '').split(',').filter(Boolean).forEach(k => G.seedsGot[k] = true); G.seeds = Object.keys(G.seedsGot).length; enterZone(z0 && ZDEF[z0] ? z0 : 'town'); }
  if (cont && !G.flags.act2 && G.savedZones && G.savedZones.swamp && G.savedZones.swamp.bossDone) { enterZone('swamp', 's'); G.zone.bossDone = true; startDkReveal(); }
  if (QS.get('zone')) { G.coins = 200; G.sword = +(QS.get('sword') || 1); }
  setTimeout(() => toast(t(IS_TOUCH ? 'tip_controls_touch' : 'tip_controls_keys'), 6), 3400);
  if (!cont) setTimeout(() => { if (G.zone.id === 'town' && !G.flags.elder) toast(t('tip_elder'), 5); }, 10000);
}
function drawCredits() {
  drawTitleBG(0.35, true);
  const lines = [
    ['TREETOWN IS SAVED!', 20, '#ffd166'], ['', 8], ['HERO', 8, '#aaa'], [G.name.toUpperCase(), 14, '#fff'], ['', 8],
    [`MONSTERS DEFEATED: ${G.kills}`, 8, '#fff'], [`COINS: ${G.coins}`, 8, '#fff'], [`TIME: ${Math.floor(G.playTime / 60)}:${String(Math.floor(G.playTime % 60)).padStart(2, '0')}`, 8, '#fff'], ['', 12],
    ['- CREDITS -', 12, '#ffd166'], ['', 6], ['GAME DIRECTOR & DESIGNER', 8, '#aaa'], ['COLIN', 16, '#fff'], ['', 6],
    ['EXECUTIVE PRODUCERS', 8, '#aaa'], ['MAKI & RYOSHI', 12, '#fff'], ['', 6],
    ['PIXEL ART', 8, '#aaa'], ['PIXELLAB', 10, '#fff'], ['VOICES & SOUND', 8, '#aaa'], ['ELEVENLABS', 10, '#fff'], ['MUSIC', 8, '#aaa'], ['SUNO', 10, '#fff'], ['CODE', 8, '#aaa'], ['CLAUDE', 10, '#fff'], ['', 12],
    ['A TWO TAILS GAMES PRODUCTION', 10, '#ff9a5a'], ['', 30], ['THANKS FOR PLAYING!', 16, '#ffd166']
  ];
  let total = 0; for (const l of lines) total += l[1] + 12;
  const y0 = H - G.st * 32; const stop = H / 2 - total + 30; const y = Math.max(stop, y0); G.creditsEnd = (H - stop) / 32;
  let yy = y; for (const [s, size, c] of lines) { if (s) txt(s, W / 2, yy, size, c || '#fff', 'center'); yy += size + 12; }
  if (y === stop) { if (IMG.pets) ctx.drawImage(IMG.pets, W / 2 - 64, yy - 10, 128, 128); if (Math.floor(G.t * 2) % 2) txt(IS_TOUCH ? 'TAP TO PLAY AGAIN' : 'PRESS SPACE TO PLAY AGAIN', W / 2, H - 20, 8, '#ffd166', 'center'); }
}

/* =========================================================
   BOOT
   ========================================================= */
$('contBtn').addEventListener('click', () => {
  const sv = G.saveData; if (!sv) return; applySave(sv); $('titleUI').classList.add('hidden'); sfx('warp', 0.7); startGame(sv);
});
$('startBtn').addEventListener('click', () => {
  clearSave(); G.savedZones = null; G.visited = new Set(); G.flags = {};
  const n = $('nameIn').value.trim(); G.name = n ? n : t('default_name');
  $('nameIn').blur(); sfx('title_impact', 0.5, 1.3); startIntro();
});
$('tapBtn').addEventListener('click', () => {
  unlockAudio(); $('boot').classList.add('hidden');
  toggleFS(); if (IS_TOUCH) { try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }
  if (QS.has('skip')) { G.name = QS.get('name') || 'Sir Test'; startGame(); return; }
  G.state = 'splash'; G.st = 0;
});
async function boot() {
  const m = manifest(); act2Manifest(m); const keys = Object.keys(m); applyLangDOM();
  const audio = [...SFX.map(s => [s, `assets/audio/sfx/${s}.mp3`]), ...[...VO_KEYS, 'k_attack', 'k_hurt'].map(v => [v, `assets/audio/voice/${v}.mp3`]), ...(LANG === 'ko' ? VO_KEYS.map(v => ['ko_' + v, `assets/audio/voice_ko/${v}.mp3`]) : [])];
  if (LANG === 'ko') G.koLoaded = true;
  const total = keys.length + audio.length; let done = 0; const tick = () => { done++; $('bootFill').style.width = (done / total * 100) + '%'; };
  await Promise.all([
    ...keys.map(k => loadImg(k, m[k]).then(tick)),
    ...audio.map(([n, u]) => loadAudio(n, u).then(tick)),
    document.fonts ? Promise.all(['16px "Press Start 2P"', '12px Galmuri11', '9px Galmuri9', '18px Galmuri14'].map(f => document.fonts.load(f, '가A').catch(() => { }))) : Promise.resolve()
  ]);
  for (const k of ['knight_south', 'goblin_south', 'archer_south', 'warchief_south', 'maki_south', 'ryoshi_south', 'elder', 'guard', 'kid', 'shopkeeper', 'boss', 'chest', ...ITEMS, ...SCEN, ...SMALL.map(s => s + '_sm'), ...CAMP.map(n => 'c_' + n), ...RUIN.map(n => 'r_' + n), 'cottage', 'shop', ...act2BotKeys()]) if (IMG[k]) BOT[k] = bottomRow(IMG[k]);
  FOOT.knight = BOT.knight_south || 62; FOOT.goblin = BOT.goblin_south || 60; FOOT.archer = BOT.archer_south || 60; FOOT.warchief = BOT.warchief_south || 108; act2AfterLoad();
  if (IMG.boss) BOSS_EYES = findEyes(IMG.boss);
  G.state = 'tap'; $('bootMsg').textContent = t('ready'); $('tapBtn').classList.remove('hidden'); $('bootHint').classList.remove('hidden');
  $('bootHint').textContent = t(IS_TOUCH ? 'sound_turn' : 'sound_on');
  if (IS_IOS && !STANDALONE) $('iosTip').classList.remove('hidden');
  for (const n of ['camp', 'ruins', 'miniboss']) fetch(`assets/music/${n}.mp3`, { method: 'HEAD' }).then(r => { if (r.ok) MUSIC_AVAIL.add(n); }).catch(() => { });
}
let last = performance.now(), rawLast = last, refresh = 16.7;
function loop(now) {
  requestAnimationFrame(loop);
  refresh += (Math.min(50, now - rawLast) - refresh) * 0.05; rawLast = now;   // measured screen refresh interval
  if (refresh < 9.5 && now - last < 13) return;   // 120Hz+ screens: draw every other refresh (smooth 60-72fps, half the GPU work)
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (document.hidden) return;
  try { update(dt); render(); } catch (e) { console.error(e); }
}
addEventListener('DOMContentLoaded', () => { boot(); requestAnimationFrame(loop); });
