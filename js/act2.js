'use strict';
/* =========================================================
   SLIMEBANE — ACT II: THE SHADOW OF THE DARK KNIGHT
   ========================================================= */
const ACT1_ORDER = ['town', 'forest1', 'forest2', 'camp', 'forest3', 'ruins', 'swamp'];
const ACT2_ORDER = ['town', 'caves', 'frost', 'volcano', 'sky1', 'sky2'];
const zoneOrder = () => G.flags.act2 ? ACT2_ORDER : ACT1_ORDER;
const BOSSNAME = { warchief: 'bn_grukk', golem: 'bn_golem', yeti: 'bn_yeti', dragon: 'bn_dragon', dk: 'bn_dk' };
const OPP = { n: 's', s: 'n', e: 'w', w: 'e' };

/* ---------------- assets ---------------- */
const CAVES = 'amethyst bluecrystal stalag stalag2 minecart beam mushrooms rocks pickaxe lantern boulder puddle skeleton dynamite wall mossrock'.split(' ');
const FROSTP = 'pine fir icespikes snowman boulder iceblock igloo drift deadtree sled campfire pillar statue sign snowballs cliff'.split(' ');
const VOLC = 'obsidian magmacrystal vent deadtree lavapool skull rocks brazier pillar embers crack sign spire fireflower helmet cliff'.split(' ');
const SKYP = 'pillar cloud statue banner fountain floatrock darkcrystal throne wall runecircle goldtree bench cloudbank brazier brokenpillar urn'.split(' ');
const A2IT = 'bomb bombbag bow arrows seed_stone seed_ice seed_fire seed_sky bat_purple bat_fire heroshield bread switch crackwall icewall crown'.split(' ');
const NPC2 = ['smith', 'baker', 'story', 'miner', 'hermit', 'sage'];
function act2Manifest(m) {
  const p3 = i => String(i).padStart(3, '0');
  for (const n of CAVES) m['k_' + n] = `assets/art/caves/${n}.png`;
  for (const n of FROSTP) m['f_' + n] = `assets/art/frost/${n}.png`;
  for (const n of VOLC) m['v_' + n] = `assets/art/volcano/${n}.png`;
  for (const n of SKYP) m['s_' + n] = `assets/art/sky/${n}.png`;
  for (const n of A2IT) m['i_' + n] = `assets/art/act2/${n}.png`;
  for (const n of NPC2) m[n] = `assets/art/npc/${n}.png`;
  for (const w of ['golem', 'yeti', 'imp']) for (const d of DIRS) {
    m[`${w}_${d}`] = `assets/art/${w}/${d}.png`;
    for (let i = 0; i < 8; i++) m[`${w}_walk_${d}_${i}`] = `assets/art/${w}/walk/${d}/frame_${p3(i)}.png`;
    for (let i = 0; i < (w === 'imp' ? 6 : 8); i++) m[`${w}_attack_${d}_${i}`] = `assets/art/${w}/attack/${d}/frame_${p3(i)}.png`;
  }
  for (const d of DIRS) { m[`wolf_${d}`] = `assets/art/wolf/${d}.png`; for (let i = 0; i < 6; i++) m[`wolf_run_${d}_${i}`] = `assets/art/wolf/run/${d}/frame_${p3(i)}.png`; }
  m.dragon = 'assets/art/dragon/dragon.png'; m.eldertree = 'assets/art/buildings/eldertree.png';
  m.forge = 'assets/art/buildings/forge.png'; m.bakery = 'assets/art/buildings/bakery.png'; m.library = 'assets/art/buildings/library.png';
  for (const n of ['caves', 'frost', 'volcano', 'sky']) m['tiles_' + n] = `assets/art/tiles/${n}.png`;
}
function act2BotKeys() {
  return [...CAVES.map(n => 'k_' + n), ...FROSTP.map(n => 'f_' + n), ...VOLC.map(n => 'v_' + n), ...SKYP.map(n => 's_' + n), ...A2IT.map(n => 'i_' + n), ...NPC2, 'golem_south', 'yeti_south', 'imp_south', 'wolf_south', 'dragon', 'eldertree', 'forge', 'bakery', 'library'];
}
function act2AfterLoad() {
  FOOT.golem = BOT.golem_south || 108; FOOT.yeti = BOT.yeti_south || 108; FOOT.imp = BOT.imp_south || 60; FOOT.shade = FOOT.knight; FOOT.dk = FOOT.knight;
  BASE.golem = 112; BASE.yeti = 112; BASE.imp = 64; BASE.shade = 64; BASE.dk = 64;
  if (IMG.slime_blue) { IMG.slime_ice = tinted(IMG.slime_blue, 'rgba(210,250,255,0.55)', 'source-atop', 'ice'); BOT.slime_ice = BOT.slime_blue; }
  if (IMG.slime_purple) { IMG.slime_fire = tinted(IMG.slime_purple, 'rgba(255,110,20,0.7)', 'source-atop', 'fire'); BOT.slime_fire = BOT.slime_purple; }
}

/* ---------------- zones ---------------- */
Object.assign(ZDEF.town, { w: 64, h: 28, exits: { n: 'forest1', e: 'caves', w: 'frost', s: 'volcano' }, arrive: { e: 's', w: 's', s: 's' }, sideY: 480 });
ZDEF.swamp.exits = { s: 'ruins' };
ZDEF.caves = { w: 30, h: 46, tiles: 'tiles_caves', music: 'ruins', dark: 0.6, tint: '#c8b4ff', exits: { s: 'town' }, arrive: { s: 'e' }, seed: 71, gate: 'golem', deco: 'caves', border: ['k_wall', 'k_wall', 'k_stalag'], arenaTop: 680, arenaWall: 'k_wall', arenaGate: 'k_boulder', npc: ['miner', 'sp_miner', ['miner_1', 'miner_2', 'miner_3']], lore: 'lore_caves', seedKind: 'stone', reward: 'bombbag' };
ZDEF.frost = { w: 30, h: 46, tiles: 'tiles_frost', music: 'forest', dark: 0.12, tint: '#e6efff', exits: { s: 'town' }, arrive: { s: 'w' }, seed: 77, gate: 'yeti', deco: 'frost', border: ['f_pine', 'f_fir', 'f_pine'], arenaTop: 680, arenaWall: 'f_cliff', arenaGate: 'f_iceblock', barrier: 'ice', npc: ['hermit', 'sp_hermit', ['hermit_1', 'hermit_2', 'hermit_3']], lore: 'lore_frost', seedKind: 'ice', reward: 'bowitem' };
ZDEF.volcano = { w: 30, h: 46, tiles: 'tiles_volcano', music: 'camp', dark: 0.42, tint: '#ffa878', exits: { s: 'town' }, arrive: { s: 's' }, seed: 83, gate: 'dragon', deco: 'volcano', border: ['v_cliff', 'v_spire', 'v_cliff'], arenaTop: 740, arenaWall: 'v_cliff', arenaGate: 'v_obsidian', barrier: 'switch', lore: 'lore_volcano', seedKind: 'fire' };
ZDEF.sky1 = { w: 30, h: 42, tiles: 'tiles_sky', music: 'title', dark: 0.04, tint: '#fff6e6', exits: { n: 'sky2' }, seed: 91, gate: 'clear', deco: 'sky', border: ['s_cloudbank', 's_cloud', 's_cloudbank'], npc: ['sage', 'sp_sage', ['sage_1', 'sage_2', 'sage_3']], lore: 'lore_sky' };
ZDEF.sky2 = { w: 30, h: 24, tiles: 'tiles_sky', music: null, dark: 0.3, tint: '#e6d8ff', exits: { s: 'sky1' }, seed: 97, layout: 'arena', boss: 'dk' };
ZDEF.ruins.lore = 'lore_ruins';
Object.assign(SPAWNS, {
  caves: [['bat', 'purple', 4], ['slime', 'purple', 3], ['slime', 'blue', 2], ['goblin', 1, 2]],
  frost: [['slime', 'ice', 4], ['wolf', 0, 4], ['archer', 0, 2]],
  volcano: [['slime', 'fire', 4], ['imp', 0, 3], ['bat', 'fire', 3]],
  sky1: [['shade', 0, 5], ['bat', 'purple', 3]]
});
Object.assign(LIGHTS, { magma: { r: 110, c: 'rgba(255,120,40,', flicker: true } });
Object.assign(DECO, {
  caves: [['k_amethyst', 1, 14, { light: 'crystal' }], ['k_bluecrystal', 1, 14, { light: 'mush' }], ['k_stalag', 2, 14], ['k_stalag2', 1, 12], ['k_minecart', 1, 18], ['k_mushrooms', 1, 0, { light: 'mush' }], ['k_rocks', 1, 14], ['k_pickaxe', 1, 10], ['k_lantern', 2, 6, { light: 'lamp' }], ['k_boulder', 1, 24], ['k_puddle', 1, 0], ['k_skeleton', 1, 0], ['k_dynamite', 1, 14], ['k_mossrock', 1, 18, { light: 'mush' }], ['k_amethyst', 1, 14, { light: 'crystal' }]],
  frost: [TREE('f_pine'), TREE('f_fir'), ['f_icespikes', 1, 14, { light: 'mush' }], ['f_snowman', 1, 14], ['f_boulder', 1, 22], ['f_iceblock', 1, 22], ['f_igloo', 2, 30], ['f_drift', 1, 0], ['f_deadtree', 2, 12], ['f_sled', 1, 12], ['f_snowballs', 1, 0], ['f_pillar', 2, 14], ['f_statue', 2, 16], TREE('f_pine')],
  volcano: [['v_obsidian', 1, 18], ['v_magmacrystal', 1, 12, { light: 'magma' }], ['v_vent', 1, 12, { light: 'fire', fire: true }], ['v_deadtree', 2, 12], ['v_lavapool', 1, 0, { light: 'magma' }], ['v_skull', 2, 24], ['v_rocks', 1, 14], ['v_brazier', 1, 10, { light: 'fire', fire: true }], ['v_pillar', 2, 16], ['v_embers', 1, 10, { light: 'magma' }], ['v_crack', 1, 0, { light: 'magma' }], ['v_spire', 2, 14], ['v_fireflower', 1, 0, { light: 'candle' }], ['v_helmet', 1, 0]],
  sky: [['s_pillar', 2, 12], ['s_cloud', 1, 0], ['s_statue', 2, 14], ['s_banner', 2, 6], ['s_fountain', 2, 26], ['s_floatrock', 1, 0], ['s_goldtree', 1, 12], ['s_bench', 1, 14], ['s_brazier', 1, 10, { light: 'lamp' }], ['s_brokenpillar', 2, 14], ['s_urn', 1, 12], ['s_runecircle', 1, 0, { light: 'rune' }]]
});
Object.assign(SLIME, { ice: { hp: 3, dmg: 1, spd: 190, coins: [2, 4], rest: [0.3, 0.6] }, fire: { hp: 4, dmg: 2, spd: 175, coins: [3, 5], rest: [0.3, 0.7] } });
const _slimeColors = slimeColors;
slimeColors = function (v) { return v === 'ice' ? ['#bff4ff', '#6fd0ff', '#fff'] : v === 'fire' ? ['#ff9a3a', '#ff5a1a', '#ffe08a'] : _slimeColors(v); };

function borderTrees(z, R, kinds) {
  const pw = z.pw, ph = z.ph, cx = pw / 2, sy = z.sideY || ph / 2;
  const gN = !!z.exits.n, gS = !!z.exits.s, gE = !!z.exits.e, gW = !!z.exits.w;
  for (let x = -20; x < pw + 40; x += 62 + R() * 20) {
    if (!(gN && Math.abs(x - cx) < 110)) addProp(z, pick2(kinds, R), x, 34 + R() * 14, 3, 18);
    if (!(gS && Math.abs(x - cx) < 110)) addProp(z, pick2(kinds, R), x, ph + 95 + R() * 20, 3, 18);
  }
  for (let y = 60; y < ph + 30; y += 58 + R() * 22) {
    if (!(gW && Math.abs(y - sy) < 120)) addProp(z, pick2(kinds, R), 4 + R() * 14, y, 3, 18);
    if (!(gE && Math.abs(y - sy) < 120)) addProp(z, pick2(kinds, R), pw - 4 - R() * 14, y, 3, 18);
  }
}

function layoutTown(z, c, R) {
  const fill = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c[y] && c[y][x] !== undefined) c[y][x] = 0; };
  fill(19, 0, 21, 12); fill(12, 11, 28, 19); fill(0, 14, 12, 16); fill(28, 14, 64, 16); fill(19, 19, 21, 28); fill(8, 12, 10, 14);
  fill(43, 8, 58, 21); fill(45, 21, 47, 24); fill(55, 21, 57, 24); fill(58, 13, 60, 15);
  addBuilding(z, 'cottage', 300, 400); addBuilding(z, 'shop', 980, 400); addBuilding(z, 'cottage', 200, 760); addBuilding(z, 'cottage', 1080, 760, true);
  addBuilding(z, 'forge', 1460, 800); addBuilding(z, 'bakery', 1800, 800); addBuilding(z, 'library', 1910, 420);
  addProp(z, 'eldertree', 1610, 330, 2, 0, { rect: [1560, 250, 1680, 330], tree: true });
  z.interact.push({ x: 1610, y: 345, r: 80, kind: 'tree' });
  addProp(z, 'sign', 1500, 370, 1, 10); z.interact.push({ x: 1500, y: 370, r: 52, kind: 'sign', key: 'sign_tree' });
  addProp(z, 'well', 640, 520, 2, 26);
  addProp(z, 'stall', 820, 430, 2, 0, { rect: [770, 395, 870, 428] });
  for (const [x, y] of [[420, 350], [860, 350], [420, 620], [860, 620], [690, 210], [120, 470], [1180, 470], [1380, 560], [1860, 560], [1440, 300], [1780, 300]]) addProp(z, 'lantern', x, y, 2, 7, { light: 'lamp' });
  for (const [x, y] of [[180, 420], [420, 430], [100, 790], [300, 790], [980, 800], [1180, 800], [760, 680], [540, 300], [1560, 640], [1700, 640]]) addProp(z, 'flowerbed_sm', x, y, 1, 0);
  for (const [x, y] of [[1110, 420], [1135, 432], [1100, 440], [140, 430], [1560, 815], [1580, 830]]) addProp(z, 'barrel_sm', x, y, 1, 12);
  addProp(z, 'crates_sm', 880, 440, 1, 14); addProp(z, 'crates_sm', 160, 448, 1, 14); addProp(z, 'crates_sm', 1350, 820, 1, 14);
  addProp(z, 'campfire_sm', 520, 700, 1, 12, { light: 'fire', fire: true });
  addProp(z, 'stump', 470, 715, 1, 14); addProp(z, 'stump', 570, 720, 1, 14);
  for (let x = 40; x < 370; x += 38) addProp(z, 'fence_sm', x, 580, 1, 0);
  for (let x = 920; x < 1260; x += 38) addProp(z, 'fence_sm', x, 580, 1, 0);
  addProp(z, 'sign', 720, 110, 1, 10); z.interact.push({ x: 720, y: 110, r: 52, kind: 'sign', key: 'sign_north' });
  addProp(z, 'sign', 760, 470, 1, 10); z.interact.push({ x: 760, y: 470, r: 52, kind: 'sign', key: IS_TOUCH ? 'sign_tips_touch' : 'sign_tips_keys' });
  addProp(z, 'sign', 1980, 430, 1, 10); z.interact.push({ x: 1980, y: 430, r: 52, kind: 'sign', key: 'sign_east' });
  addProp(z, 'sign', 70, 430, 1, 10); z.interact.push({ x: 70, y: 430, r: 52, kind: 'sign', key: 'sign_west' });
  addProp(z, 'sign', 700, 850, 1, 10); z.interact.push({ x: 700, y: 850, r: 52, kind: 'sign', key: 'sign_south' });
  addProp(z, 'shopkeeper', 980, 425, 1, 14, { npc: true }); z.interact.push({ x: 980, y: 425, r: 60, kind: 'shop' });
  addProp(z, 'elder', 370, 452, 1, 14, { npc: true, elder: true }); z.interact.push({ x: 370, y: 452, r: 60, kind: 'npc', id: 'elder' });
  addProp(z, 'guard', 586, 190, 1, 14, { npc: true }); z.interact.push({ x: 586, y: 190, r: 58, kind: 'npc', id: 'guard' });
  addProp(z, 'kid', 600, 690, 1, 12, { npc: true }); z.interact.push({ x: 600, y: 690, r: 52, kind: 'npc', id: 'kid' });
  addProp(z, 'smith', 1530, 835, 1, 14, { npc: true }); z.interact.push({ x: 1530, y: 835, r: 58, kind: 'npc', id: 'smith' });
  addProp(z, 'baker', 1730, 835, 1, 14, { npc: true }); z.interact.push({ x: 1730, y: 835, r: 58, kind: 'npc', id: 'baker' });
  addProp(z, 'story', 1830, 470, 1, 14, { npc: true }); z.interact.push({ x: 1830, y: 470, r: 58, kind: 'npc', id: 'story' });
  addWaystone(z, 470, 500);
  for (const [x, y] of [[560, 120], [800, 300], [150, 560], [1150, 560], [640, 800], [880, 700], [370, 680], [1300, 220], [1980, 700], [1300, 700]]) addProp(z, pick2(['bush', 'berrybush'], R), x, y, 1, 14, { cut: true });
  // act II road blocks
  addProp(z, 'c_barricade', z.pw - 50, 492, 2, 0, { actGate: true, rect: [z.pw - 90, 430, z.pw, 520] });
  addProp(z, 'c_barricade', 50, 492, 2, 0, { actGate: true, rect: [0, 430, 90, 520] });
  addProp(z, 'c_barricade', 640, z.ph - 20, 2, 0, { actGate: true, rect: [580, z.ph - 70, 700, z.ph] });
  borderTrees(z, R, ['oak', 'oak', 'pine']);
  z.start = { x: 640, y: 600 };
}

/* extra features for the forest-style layouts */
function layoutAct2Extras(z, c, R) {
  const cx = z.pw / 2;
  if (z.arenaTop && z.gate !== 'warchief') {
    const ay = z.arenaTop + 30;
    for (let x = 40; x < z.pw - 20; x += 104) if (Math.abs(x - cx) > 110) addProp(z, z.arenaWall, x, ay, 2, 0, { rect: [x - 56, ay - 26, x + 56, ay] });
    addProp(z, z.arenaGate, cx - 44, ay + 4, 2, 0, { miniGate: true, gone: true, rect: [cx - 110, ay - 26, cx + 110, ay + 6] });
    addProp(z, z.arenaGate, cx + 44, ay + 6, 2, 0, { miniGate: true, gone: true });
  }
  if (z.barrier) {
    const by = z.ph - 430, gx = z.pathPx(by);
    for (let x = 40; x < z.pw - 20; x += 100) if (Math.abs(x - gx) > 90) addProp(z, z.arenaWall, x, by, 2, 0, { rect: [x - 54, by - 26, x + 54, by] });
    if (z.barrier === 'ice') addProp(z, 'i_icewall', gx, by + 4, 2, 0, { crack: 'ice', rect: [gx - 90, by - 30, gx + 90, by + 4] });
    else {
      addProp(z, 'v_obsidian', gx - 34, by + 4, 2, 0, { swGate: true, rect: [gx - 90, by - 30, gx + 90, by + 4] });
      addProp(z, 'v_obsidian', gx + 34, by + 6, 2, 0, { swGate: true });
      addProp(z, 'i_switch', gx + 150, by - 150, 1, 10, { sw: true, light: { r: 70, c: 'rgba(110,200,255,' } });
    }
    z.barrierY = by;
  }
  // secret alcove behind a cracked wall
  if (z.act === 2 && z.id !== 'sky1') {
    const ay = z.ph * 0.52, side = R() < 0.5 ? 1 : -1, ax = side > 0 ? z.pw - 150 : 150;
    const w = z.arenaWall;
    addProp(z, w, ax, ay - 90, 2, 0, { rect: [ax - 60, ay - 120, ax + 60, ay - 80] });
    addProp(z, w, ax - side * 70, ay - 20, 2, 0, { rect: [ax - side * 70 - 40, ay - 70, ax - side * 70 + 40, ay] });
    addProp(z, 'i_crackwall', ax, ay + 40, 2, 0, { crack: 'wall', rect: [ax - 50, ay + 6, ax + 50, ay + 40] });
    const ch = { x: ax, y: ay - 20, open: false, bonus: true }; z.chests.push(ch); z.interact.push({ x: ch.x, y: ch.y, r: 48, kind: 'chest', chest: ch });
  }
  if (z.npc) { const [img, sp, lines] = z.npc; const x = cx - 110, y = z.ph - 230; addProp(z, img, x, y, 1, 14, { npc: true }); z.interact.push({ x, y, r: 58, kind: 'npc', id: img, sp, lines }); }
  if (z.lore) { const y = z.ph * 0.36, x = clamp(z.pathPx(y) + 100, 80, z.pw - 80); addProp(z, 'c_waystone', x, y, 1, 12); z.interact.push({ x, y, r: 52, kind: 'sign', key: z.lore, speaker: 'sp_stone' }); }
}
function layoutArena(z, c, R) {
  const cw = z.w + 1, ch = z.h + 1;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (dist(x, y, cw / 2, ch / 2 - 1) < 10 || (Math.abs(x - cw / 2) < 2 && y > ch - 7)) c[y][x] = 0;
  borderTrees(z, R, ['s_cloudbank', 's_cloud', 's_cloudbank']);
  const cx = z.pw / 2, cy = z.ph / 2 - 20;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; addProp(z, i % 2 ? 's_brokenpillar' : 's_pillar', cx + Math.cos(a) * 360, cy + Math.sin(a) * 250, 2, 12); }
  for (const [x, y] of [[cx - 180, 150], [cx + 180, 150]]) addProp(z, 's_brazier', x, y, 1, 10, { light: { r: 140, c: 'rgba(200,160,255,', flicker: true }, fire: true });
  addProp(z, 's_throne', cx, 120, 2, 20);
  addProp(z, 's_darkcrystal', cx - 90, 140, 1, 10, { light: 'crystal' }); addProp(z, 's_darkcrystal', cx + 90, 140, 1, 10, { light: 'crystal' });
  z.start = { x: cx, y: z.ph - 60 };
  z.arena = { x0: 120, y0: 170, x1: z.pw - 120, y1: z.ph - 130 };
}

/* ---------------- spawning ---------------- */
function spawnByType(type, v, x, y) {
  if (type === 'slime') return spawnSlime(v, x, y);
  if (type === 'archer') return spawnArcher(x, y);
  if (type === 'bat') { const e = { type: 'bat', v, x, y, hp: v === 'fire' ? 2 : 1, max: v === 'fire' ? 2 : 1, dmg: v === 'fire' ? 2 : 1, r: 13, z: 30, state: 'hover', t: rand(0.5, 2), ph: rand(0, 6), kbx: 0, kby: 0, flash: 0 }; G.enemies.push(e); return e; }
  if (type === 'wolf') { const e = { type: 'wolf', x, y, hp: 3, max: 3, dmg: 1, r: 16, state: 'idle', t: rand(0.5, 1.5), face: 'south', walkT: 0, kbx: 0, kby: 0, flash: 0 }; G.enemies.push(e); return e; }
  if (type === 'imp') { const e = spawnArcher(x, y); e.type = 'imp'; e.hp = e.max = 3; return e; }
  if (type === 'shade') { const e = spawnGoblin(x, y, true); e.type = 'shade'; e.hp = e.max = 6; e.spd = 78; return e; }
  return spawnGoblin(x, y, !!v);
}
function updateBat(e, dt, d) {
  e.t -= dt; e.ph += dt;
  if (e.state === 'hover') {
    const a = e.ph * 1.6, tx = PL.x + Math.cos(a) * 120, ty = PL.y - 10 + Math.sin(a) * 70;
    if (d < 380) { e.x += (tx - e.x) * Math.min(1, dt * 2); e.y += (ty - e.y) * Math.min(1, dt * 2); } else { e.x += Math.cos(e.ph) * 30 * dt; e.y += Math.sin(e.ph * 1.3) * 20 * dt; }
    if (e.t <= 0 && d < 300) { e.state = 'dive'; e.t = 0.6; const l = d || 1; e.vx = (PL.x - e.x) / l * 230; e.vy = (PL.y - e.y) / l * 230; }
  } else { e.x += e.vx * dt; e.y += e.vy * dt; if (e.t <= 0) { e.state = 'hover'; e.t = rand(1.2, 2.4); } }
  e.x += e.kbx * dt; e.y += e.kby * dt; e.z = 26 + Math.sin(e.ph * 6) * 4;
  if (dist(e.x, e.y, PL.x, PL.y) < 24) { const r = hurtPlayer(e.dmg, e.x, e.y - 20); if (r === 'blocked') { e.state = 'hover'; e.t = 1.2; e.kbx = (e.x - PL.x) * 4; e.kby = (e.y - PL.y) * 4; } }
  const z = G.zone; e.x = clamp(e.x, 30, z.pw - 30); e.y = clamp(e.y, 60, z.ph - 30);
}
function updateWolf(e, dt, d) {
  e.t -= dt; e.moving = false;
  const dx = PL.x - e.x, dy = PL.y - e.y; const face = () => { e.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); };
  if (e.state === 'idle') { if (d < 340 && !PL.dead) { face(); if (d > 130) { moveBody(e, dx / d * 90 * dt, dy / d * 90 * dt, e.r, false); e.moving = true; e.walkT += dt; } else if (e.t <= 0) { e.state = 'crouch'; e.t = 0.35; } } }
  else if (e.state === 'crouch') { face(); if (e.t <= 0) { e.state = 'lunge'; e.t = 0.38; e.vx = dx / (d || 1) * 340; e.vy = dy / (d || 1) * 340; } }
  else if (e.state === 'lunge') { moveBody(e, e.vx * dt, e.vy * dt, e.r, false); e.moving = true; e.walkT += dt * 2; if (dist(e.x, e.y, PL.x, PL.y) < 28) { const r = hurtPlayer(e.dmg, e.x, e.y - 14); if (r === 'blocked') { e.kbx = -e.vx * 0.8; e.kby = -e.vy * 0.8; e.state = 'rest'; e.t = 0.9; } } if (e.t <= 0) { e.state = 'rest'; e.t = 0.6; } }
  else if (e.state === 'rest') { if (e.t <= 0) { e.state = 'idle'; e.t = rand(0.6, 1.4); } }
}
const ENEMY_AI = { bat: updateBat, wolf: updateWolf, imp: (e, dt, d) => updateArcher(e, dt, d), shade: (e, dt, d) => updateGoblin(e, dt, d) };
function drawBat(e) {
  const im = IMG['i_bat_' + e.v]; if (!im) return; const flap = 0.75 + Math.abs(Math.sin(e.ph * 14)) * 0.35;
  shadow(e.x, e.y - 2, 9, 3, 0.25);
  const w = 44 * flap, h = 44; const x = e.x - w / 2 - cam.x, y = e.y - e.z - 30 - cam.y;
  drawImg(im, x, y, w, h); if (e.flash > 0) drawImg(whiteOf(im), x, y, w, h);
}
function drawWolf(e) {
  const im = (e.moving && IMG[`wolf_run_${e.face}_${Math.floor(e.walkT * 14) % 6}`]) || IMG[`wolf_${e.face}`] || IMG.wolf_south; if (!im) return;
  const bot = (BOT.wolf_south || 64) + (im.width - 80) / 2; shadow(e.x, e.y - 2, 18, 6);
  const x = e.x - im.width / 2 - cam.x, y = e.y - bot - cam.y - (e.state === 'crouch' ? -2 : 0);
  drawImg(im, x, y, im.width, im.height); if (e.flash > 0) drawImg(whiteOf(im), x, y, im.width, im.height);
}
function drawShade(e) {
  let im;
  if (e.state === 'windup') im = IMG[`knight_attack_${e.face}_${clamp(Math.floor((1 - e.t / 0.45) * 2), 0, 1)}`];
  else if (e.state === 'strike') im = IMG[`knight_attack_${e.face}_${e.t > 0.11 ? 2 : 3}`];
  else if (e.state === 'recover') im = IMG[`knight_attack_${e.face}_5`];
  else if (e.moving) im = IMG[`knight_walk_${e.face}_${Math.floor(e.walkT * 12) % 8}`];
  else im = IMG[`knight_${e.face}`];
  im = im || IMG.knight_south; shadow(e.x, e.y - 2, 17, 6);
  drawChar('knight', tinted(im, 'rgba(18,18,34,0.78)', 'source-atop', 'shade'), e.x + (e.state === 'stagger' ? Math.sin(G.t * 60) * 2 : 0), e.y, { flash: e.flash > 0 });
  const hx = e.x - cam.x, hy = e.y - FOOT.knight + 16 - cam.y; ctx.fillStyle = '#ff3a3a'; ctx.fillRect(Math.round(hx - 4), Math.round(hy), 2, 2); ctx.fillRect(Math.round(hx + 2), Math.round(hy), 2, 2);
  if (e.state === 'windup') txt('!', e.x - cam.x, e.y - 76 - cam.y, 12, '#ff4040', 'center');
}
const ENEMY_DRAW = { bat: drawBat, wolf: drawWolf, shade: drawShade };

/* ---------------- items: bombs & bow ---------------- */
G.bombsOut = []; G.parrows = []; G.hazards = [];
function useItem(kind) {
  if (!kind || PL.dead || PL.dash > 0) return;
  if (kind === 'bomb') {
    if (!G.hasBombs) return; if (G.bombs <= 0) { toast(t('no_bombs'), 1.8); return; }
    if (G.bombsOut.length >= 3) return;
    const [fx, fy] = aimDir(); G.bombs--; G.bombsOut.push({ x: PL.x + fx * 24, y: PL.y + fy * 18 + 4, t: 1.6 }); sfx('blip', 0.6, 0.7);
  } else if (kind === 'bow') {
    if (!G.hasBow || PL.atk > 0) return; if (G.arrowCd > 0) return; if (G.ammo <= 0) { toast(t('no_arrows'), 1.8); return; }
    const [fx, fy] = aimDir(); G.ammo--; G.arrowCd = 0.35;
    G.parrows.push({ x: PL.x + fx * 16, y: PL.y - 24 + fy * 10, vx: fx * 430, vy: fy * 430, life: 1.2, dmg: 2 }); sfx('arrow', 0.7, 1.1);
  }
}
function swapItem() { const has = [G.hasBow && 'bow', G.hasBombs && 'bomb'].filter(Boolean); if (!has.length) return; const i = has.indexOf(G.item); G.item = has[(i + 1) % has.length]; sfx('blip', 0.5, 1.3); updateItemBtn(); }
function updateItemBtn() {
  const show = G.hasBow || G.hasBombs; if (!IS_TOUCH) return;
  $('bI').classList.toggle('hidden', !show); $('bS').classList.toggle('hidden', !(G.hasBow && G.hasBombs));
  if (!G.item && show) G.item = G.hasBombs ? 'bomb' : 'bow';
  const im = $('bIi'); if (im) im.src = G.item === 'bow' ? 'assets/art/act2/bow.png' : 'assets/art/act2/bomb.png';
}
function explode(x, y) {
  sfx('boss_slam', 0.8, 1.5); sfx('hit', 0.6, 0.6); G.shake = Math.max(G.shake, 10);
  burst(x, y - 10, 50, ['#ffb347', '#ff6a2a', '#ffe9a0', '#555', '#222'], 260, 0.7, 5, 120, true);
  G.decals.push({ x, y: y + 6, a: 0.5, t: 10 });
  for (const e of [...G.enemies]) if (dist(x, y, e.x, e.y) < 78) damageEnemy(e, 3, Math.sign(e.x - x), Math.sign(e.y - y));
  const m = G.mini; if (m && m.state !== 'dying' && dist(x, y, m.x, m.y - 30) < 110) damageMini(4, m.x, m.y - 40, Math.sign(m.x - x), Math.sign(m.y - y), 'bomb');
  if (dist(x, y, PL.x, PL.y) < 60) hurtPlayer(1, x, y, false);
  const z = G.zone;
  for (const p of z.props) {
    if (p.gone) continue;
    if (p.crack && dist(x, y, p.x, p.y - 20) < 110) { p.gone = true; burst(p.x, p.y - 30, 40, p.crack === 'ice' ? ['#bff4ff', '#fff', '#6fd0ff'] : ['#888', '#666', '#aaa'], 240, 0.9, 5); sfx('chest', 0.8); if (p.crack === 'ice') z.iceBroken = true; else z.alcoveOpen = true; toast(t('switch_hit'), 2); saveGame(); }
    else if (p.cut && dist(x, y, p.x, p.y - 16) < 70) { p.gone = true; burst(p.x, p.y - 18, 12, ['#3f9a3a', '#7fd060'], 140, 0.5, 3); }
  }
}
function hitSwitch(p) {
  if (G.zone.switchHit) return; G.zone.switchHit = true; p.lit = true;
  sfx('chest', 1); sfx('gate', 0.9); G.shake = 8; toast(t('switch_hit'), 2.5);
  burst(p.x, p.y - 20, 30, ['#9fe0ff', '#fff'], 180, 0.7, 3, 0, true);
  for (const q of G.zone.props) if (q.swGate && !q.gone) { q.gone = true; burst(q.x, q.y - 30, 30, ['#222', '#555', '#ff6a2a'], 220, 0.8, 5); }
  saveGame();
}
function updateAct2(dt) {
  G.arrowCd = (G.arrowCd || 0) - dt;
  for (const b of G.bombsOut) { b.t -= dt; if (Math.random() < 0.5) G.parts.push({ x: b.x + 4, y: b.y - 20, vx: rand(-20, 20), vy: rand(-40, -10), g: 0, life: 0.25, max: 0.25, c: pick(['#ffe36e', '#ff6a2a']), s: 2, glow: true }); if (b.t <= 0) explode(b.x, b.y); }
  G.bombsOut = G.bombsOut.filter(b => b.t > 0);
  for (const a of G.parrows) {
    const fm = G.mini; if (fm && fm.z > 40 && fm.state !== 'dying') { const tx = fm.x - a.x, ty = (fm.y - fm.z - 90) - a.y, sp = Math.hypot(a.vx, a.vy), tl = Math.hypot(tx, ty) || 1; if ((a.vx * tx + a.vy * ty) / (sp * tl) > 0.2) { const k = Math.min(1, dt * 4); a.vx += (tx / tl * sp - a.vx) * k; a.vy += (ty / tl * sp - a.vy) * k; } }
    a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt;
    for (const e of G.enemies) if (!e.dead && dist(a.x, a.y, e.x, e.y - (e.type === 'bat' ? e.z + 10 : 14)) < e.r + 10) { damageEnemy(e, a.dmg, Math.sign(a.vx), Math.sign(a.vy)); a.life = 0; break; }
    const m = G.mini; if (a.life > 0 && m && m.state !== 'dying' && miniHitTest(a.x, a.y, 10)) { damageMini(a.dmg, a.x, a.y, Math.sign(a.vx), Math.sign(a.vy), 'arrow'); a.life = 0; }
    if (a.life > 0) for (const p of G.zone.props) if (p.sw && !p.gone && dist(a.x, a.y, p.x, p.y - 24) < 26) { hitSwitch(p); a.life = 0; break; }
    if (a.life > 0) for (const p of G.zone.props) if (!p.gone && p.r >= 16 && !p.rect && Math.abs(a.x - p.x) < p.r && Math.abs(a.y - p.cy) < p.r) { a.life = 0; break; }
  }
  G.parrows = G.parrows.filter(a => a.life > 0);
  for (const h of G.hazards) {
    h.t -= dt;
    if (h.t <= 0 && !h.done) {
      h.done = true; h.fx = 0.35;
      const cols = { spike: ['#c9a0ff', '#8a5ad0', '#fff'], rock: ['#777', '#999', '#555'], icicle: ['#bff4ff', '#fff'], fireball: ['#ffb347', '#ff6a2a', '#ffe9a0'] }[h.kind] || ['#fff'];
      burst(h.x, h.y - 6, 18, cols, 180, 0.5, 4); sfx(h.kind === 'fireball' ? 'boss_slam' : 'hit', 0.45, h.kind === 'spike' ? 1.6 : 1.1); G.shake = Math.max(G.shake, 4);
      if (dist(h.x, h.y, PL.x, PL.y) < h.r) hurtPlayer(h.dmg, h.x, h.y, false);
    }
    if (h.done) h.fx -= dt;
  }
  G.hazards = G.hazards.filter(h => !h.done || h.fx > 0);
  if (G.buddy) updateBuddy(dt);
  for (const g of G.dkGhosts) g.a -= dt * 3; G.dkGhosts = G.dkGhosts.filter(g => g.a > 0);
}
function drawAct2Ground() {
  for (const h of G.hazards) {
    const x = h.x - cam.x, y = h.y - cam.y;
    if (!h.done) { const k = clamp(1 - h.t / (h.max || 1), 0, 1); ctx.strokeStyle = `rgba(255,60,40,${0.4 + k * 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, h.r, h.r * 0.5, 0, 0, 6.283); ctx.stroke(); ctx.fillStyle = `rgba(255,60,40,${k * 0.25})`; ctx.beginPath(); ctx.ellipse(x, y, h.r * k, h.r * 0.5 * k, 0, 0, 6.283); ctx.fill();
      if (h.kind === 'rock' || h.kind === 'icicle' || h.kind === 'fireball') { const fall = (1 - k) * 220; const c = h.kind === 'rock' ? '#6a6a6a' : h.kind === 'icicle' ? '#cff6ff' : '#ff7a2a'; ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x - 7), Math.round(y - 14 - fall), 14, 14); ctx.fillStyle = c; ctx.fillRect(Math.round(x - 6), Math.round(y - 13 - fall), 12, 12); }
    } else if (h.kind === 'spike') { ctx.fillStyle = '#b48aff'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * 8 - 5, y); ctx.lineTo(x + i * 8, y - 26 - (i ? 0 : 10)); ctx.lineTo(x + i * 8 + 5, y); ctx.fill(); } }
  }
  for (const b of G.bombsOut) { const im = IMG.i_bomb; const s = 26 + (b.t < 0.5 ? Math.sin(G.t * 40) * 3 : 0); shadow(b.x, b.y, 10, 4); drawImg(b.t < 0.6 && Math.floor(G.t * 16) % 2 ? tinted(im, 'rgba(255,60,40,0.6)', 'source-atop', 'hot') : im, b.x - s / 2 - cam.x, b.y - s - cam.y, s, s); }
}
function drawProjectileKind(a) {
  const x = Math.round(a.x - cam.x), y = Math.round(a.y - cam.y);
  if (a.kind === 'fire') { const g = ctx.createRadialGradient(x, y, 0, x, y, 12); g.addColorStop(0, '#fff6c0'); g.addColorStop(0.4, '#ffb347'); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - 12, y - 12, 24, 24); if (Math.random() < 0.6) G.parts.push({ x: a.x, y: a.y, vx: rand(-15, 15), vy: rand(-30, 0), g: 0, life: 0.25, max: 0.25, c: pick(['#ffb347', '#ff6a2a']), s: 2, glow: true }); return true; }
  if (a.kind === 'snow') { ctx.fillStyle = '#5a7a9a'; ctx.beginPath(); ctx.arc(x, y, 8, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.283); ctx.fill(); ctx.fillStyle = '#d0ecff'; ctx.fillRect(x - 2, y + 1, 5, 3); return true; }
  if (a.kind === 'dark') { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(a.vy, a.vx)); ctx.drawImage(tinted(IMG.beam, 'rgba(150,40,220,0.85)', 'source-atop', 'dark'), -24, -24, 48, 48); ctx.restore(); return true; }
  return false;
}
function drawPlayerArrows() {
  for (const a of G.parrows) { ctx.save(); ctx.translate(Math.round(a.x - cam.x), Math.round(a.y - cam.y)); ctx.rotate(Math.atan2(a.vy, a.vx)); ctx.fillStyle = '#000'; ctx.fillRect(-15, -2, 26, 4); ctx.fillStyle = '#c8a050'; ctx.fillRect(-13, -1, 20, 2); ctx.fillStyle = '#fff'; ctx.fillRect(6, -2, 4, 4); ctx.fillRect(10, -1, 2, 2); ctx.fillStyle = '#6bd5ff'; ctx.fillRect(-15, -3, 4, 2); ctx.fillRect(-15, 1, 4, 2); ctx.restore(); }
}

/* ---------------- pet sidekick ---------------- */
function makeBuddy() { if (!G.pet || G.zone.id === 'town') { G.buddy = null; return; } G.buddy = { key: G.pet, x: PL.x - 30, y: PL.y + 14, face: 'south', walkT: 0, cd: 0, target: null, moving: false }; }
function updateBuddy(dt) {
  const b = G.buddy; b.cd -= dt; b.moving = false;
  if (dist(b.x, b.y, PL.x, PL.y) > 420) { b.x = PL.x - 20; b.y = PL.y + 10; }
  if (!b.target || b.target.dead || !G.enemies.includes(b.target) || dist(b.target.x, b.target.y, PL.x, PL.y) > 260) {
    b.target = null; let bd = 200; for (const e of G.enemies) { const dd = dist(e.x, e.y, PL.x, PL.y); if (dd < bd && e.type !== 'bat') { bd = dd; b.target = e; } }
  }
  let tx, ty, sp;
  if (b.target) { tx = b.target.x; ty = b.target.y + 6; sp = 175; } else { tx = PL.x - DV[PL.face][0] * 34 - 18; ty = PL.y - DV[PL.face][1] * 30 + 10; sp = 150; }
  const dx = tx - b.x, dy = ty - b.y, l = Math.hypot(dx, dy);
  if (l > (b.target ? 22 : 16)) { const s = Math.min(sp, l * 4); moveBody(b, dx / l * s * dt, dy / l * s * dt, 9, false); b.moving = true; b.walkT += dt; b.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); }
  else if (b.target && b.cd <= 0) { b.cd = 0.9; damageEnemy(b.target, 1, Math.sign(dx) || 0, Math.sign(dy) || 1); b.hop = 0.25; floatText(b.x, b.y - 40, t(b.key === 'maki' ? 'purr' : 'woof'), '#ffb36b'); }
  b.hop = Math.max(0, (b.hop || 0) - dt);
  for (const p of G.pickups) if (p.t > 0.45 && dist(p.x, p.y, b.x, b.y) < 60) { const d = dist(p.x, p.y, PL.x, PL.y) || 1; p.x += (PL.x - p.x) / d * 200 * dt; p.y += (PL.y - p.y) / d * 200 * dt; }
}
function drawBuddy() { const b = G.buddy; drawPet({ key: b.key, face: b.face, moving: b.moving, walkT: b.walkT, x: b.x, y: b.y - Math.sin((b.hop || 0) * 12.6) * 8, name: t(b.key), happy: 0 }); }

/* ---------------- NPCs & story ---------------- */
function elderPending() { const f = G.flags; return !f.elder || (f.act2 && !f.elder2) || (f.act2 && G.seeds >= 3 && !f.elder3) || (f.act2 && G.seeds > (f.elderSeeds || 0) && G.seeds < 3); }
function elderTalk() {
  const f = G.flags;
  if (!f.elder) { f.elder = true; saveGame(); return openDialog(t('sp_elder'), vt('e_quest'), null, 'e_quest'); }
  if (f.act2 && !f.elder2) { f.elder2 = true; saveGame(); return openDialog(t('sp_elder'), vt('e_act2'), () => { if (!G.pet) setTimeout(() => toast(t('pet_join', t('maki') + ' & ' + t('ryoshi')), 5), 600); }, 'e_act2'); }
  if (f.act2 && G.seeds >= 3 && !f.elder3) { f.elder3 = true; f.elderSeeds = G.seeds; saveGame(); return openDialog(t('sp_elder'), vt('e_sky'), null, 'e_sky'); }
  if (f.act2 && G.seeds > (f.elderSeeds || 0)) { f.elderSeeds = G.seeds; saveGame(); return openDialog(t('sp_elder'), vt('e_seed'), null, 'e_seed'); }
  if (G.flags.act2) return talk('sp_elder', 'elder_after_seed');
  openDialog(t('sp_elder'), vt('e_return'), null, 'e_return');
}
function talkNPC(it) {
  const f = G.flags;
  if (it.id === 'elder') return elderTalk();
  if (it.id === 'guard') {
    if (!f.guard) { f.guard = true; return openDialog(t('sp_guard'), vt('g_gate'), null, 'g_gate'); }
    if (f.act2 && !f.guard2) { f.guard2 = true; return openDialog(t('sp_guard'), vt('g_act2'), null, 'g_act2'); }
    return openDialog(t('sp_guard'), t(pick(['guard_1', 'guard_2', 'guard_3'])));
  }
  if (it.id === 'kid') return openDialog(t('sp_pip'), t(pick(['kid_1', 'kid_2', IS_TOUCH ? 'kid_3t' : 'kid_3k', 'kid_4', 'kid_5', ...(f.act2 ? ['kid_6', 'kid_7'] : [])])));
  if (it.id === 'smith') return openDialog(t('sp_smith'), t(pick(['smith_1', 'smith_2', 'smith_3'])));
  if (it.id === 'baker') {
    const fed = PL.hp < G.maxHp; PL.hp = G.maxHp; if (fed) { sfx('heal', 0.7); burst(PL.x, PL.y - 30, 20, ['#ffd166', '#fff', '#ff8fa8'], 90, 0.9, 3, -60, true); }
    return openDialog(t('sp_baker'), t(fed ? 'baker_1' : pick(['baker_2', 'baker_3', 'baker_1'])));
  }
  if (it.id === 'story') { f.story = ((f.story || 0) % 5) + 1; return openDialog(t('sp_story'), t('story_' + f.story)); }
  if (it.lines) { it.n = ((it.n || 0) % it.lines.length) + 1; return openDialog(t(it.sp), t(it.lines[it.n - 1])); }
}
function petPet(p) {
  PL.hp = G.maxHp; sfx('heal', 0.7, 1.2); p.happy = 1.8;
  burst(p.x, p.y - 26, 18, ['#ff6b8a', '#ffd1dc', '#fff'], 80, 1, 3, -60, true);
  floatText(p.x, p.y - 50, t(p.key === 'maki' ? 'purr' : 'woof'), '#ff8fa8');
  if (G.flags.act2 && G.pet !== p.key) { const first = !G.pet; G.pet = p.key; toast(t(first ? 'pet_joined' : 'pet_swap', t(p.key)), 3); saveGame(); }
  else toast(t('pet_happy', t(p.key)), 2.5);
}
function treeInteract() {
  if (!G.flags.act2) return openDialog(t('sp_sign'), t('sign_tree'));
  if (G.seeds < 3) return openDialog(t('sp_elder'), t('sky_locked'));
  openWarpTree();
}
function openWarpTree() {
  G.state = 'warp'; $('warp').classList.remove('hidden'); $('touch').classList.add('off'); sfx('warp', 0.35, 1.2);
  $('warpTitle').textContent = t('waystone'); $('warpSay').textContent = t('sky_ready'); $('warpClose').textContent = t('cancel');
  const list = $('warpList'); list.innerHTML = ''; const b = document.createElement('button'); b.textContent = t('z_sky1'); b.onclick = () => warpTo('sky1'); list.appendChild(b); G.warpDests = ['sky1'];
}

/* ---------------- Act II flow ---------------- */
function startDkReveal() {
  const z = G.zone; G.state = 'cine'; G.cineKind = 'dkrev'; G.cineT = 0; G.cineEnd = 0;
  G.dkr = { x: z.pw / 2, y: Math.min(PL.y - 140, z.ph / 2), a: 0, said: false, gone: false };
  playMusic(null); sfx('warp', 0.9, 0.6); G.camTarget = { x: G.dkr.x, y: G.dkr.y - 30 }; for (const k in P) P[k] = false;
}
function updateDkReveal(dt) {
  G.cineT += dt; const r = G.dkr, t0 = G.cineT;
  r.a = r.gone ? Math.max(0, r.a - dt * 2) : Math.min(1, t0 / 1.5);
  if (Math.random() < 0.6) G.parts.push({ x: r.x + rand(-40, 40), y: r.y + rand(-10, 10), vx: rand(-10, 10), vy: rand(-40, -10), g: 0, life: 1.2, max: 1.2, c: pick(['#3a1a5a', '#5a2a8a', '#1a0a2a']), s: 5 });
  if (t0 > 1.6 && !r.said) { r.said = true; const d = say('dk_reveal'); G.cineEnd = t0 + d + 0.6; }
  if (r.said && t0 >= G.cineEnd && !r.gone) { r.gone = true; sfx('warp', 1, 0.5); burst(r.x, r.y - 30, 60, ['#5a2a8a', '#3a1a5a', '#b56bff'], 220, 1, 5); G.cineEnd2 = t0 + 2; }
  if (r.gone && t0 >= G.cineEnd2) { G.state = 'act2card'; G.st = 0; G.cineKind = null; G.camTarget = null; G.act2Dur = say('n_act2'); }
  updateParticles(dt); updateCamera(dt);
}
function drawDkReveal() {
  const r = G.dkr; if (!r || r.a <= 0) return; ctx.globalAlpha = r.a;
  const im = IMG.knight_south; shadow(r.x, r.y - 2, 17, 6, 0.4 * r.a);
  drawChar('knight', tinted(im, 'rgba(26,6,40,0.66)', 'source-atop', 'dk'), r.x, r.y);
  drawCrown(r.x, r.y); ctx.globalAlpha = 1;
}
function drawCrown(x, y) { const c = IMG.i_crown; if (c) drawImg(c, x - 12 - cam.x, y - FOOT.knight - 10 - cam.y, 24, 24); const hx = x - cam.x, hy = y - FOOT.knight + 16 - cam.y; ctx.fillStyle = '#ff2a2a'; ctx.fillRect(Math.round(hx - 4), Math.round(hy), 2, 2); ctx.fillRect(Math.round(hx + 2), Math.round(hy), 2, 2); }
function updateAct2Card(dt) { updateTitleFx(dt); if (G.st > Math.max(5, (G.act2Dur || 5) + 1.2) || (G.st > 2 && (P.attack || P.use || P.tap))) finishAct2(); }
function drawAct2Card() {
  drawTitleBG(0.55); const a = clamp(G.st, 0, 1);
  ctx.globalAlpha = a; const im = IMG.knight_south; if (im) ctx.drawImage(tinted(im, 'rgba(16,2,28,0.86)', 'source-atop', 'dkcard'), W / 2 - 96, 40, 192, 192);
  if (IMG.i_crown) ctx.drawImage(IMG.i_crown, W / 2 - 34, 22, 68, 68);
  for (const ex of [-12, 10]) { const g = ctx.createRadialGradient(W / 2 + ex, 106, 0, W / 2 + ex, 106, 14); g.addColorStop(0, 'rgba(255,40,30,0.95)'); g.addColorStop(1, 'rgba(255,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(W / 2 + ex - 14, 92, 28, 28); }
  txt(t('act2_title'), W / 2, 250, 26, '#b56bff', 'center'); txt(t('act2_sub'), W / 2, 296, 12, '#fff', 'center'); ctx.globalAlpha = 1;
}
function finishAct2() {
  stopVoice(); G.flags.act2 = true; G.state = 'play'; G.st = 0; G.fadeTo = null;
  enterZone('town', 'warp'); saveGame();
  setTimeout(() => toast(t('tip_elder'), 5), 1500);
}
function onSeed(kind) {
  if (!G.seedsGot) G.seedsGot = {}; if (G.seedsGot[kind]) return; G.seedsGot[kind] = true; G.seeds = Object.keys(G.seedsGot).length;
  sfx('chest', 1); sfx('heal', 0.8, 0.8); G.flash = 0.6; G.flashColor = '#fff6c0'; burst(PL.x, PL.y - 40, 60, ['#ffd166', '#fff', '#ff8fa8', '#9fe0ff'], 200, 1.2, 3, -40, true);
  toast(t('heartseed_got', G.seeds), 3.5); setTimeout(() => say('n_seed'), 600); saveGame();
}

/* ---------------- Act II bosses ---------------- */
const MINI = {};
function arenaOf(z) { return z.arenaTop ? { x0: 90, x1: z.pw - 90, y0: 150, y1: z.arenaTop - 30 } : (z.arena || { x0: 90, x1: z.pw - 90, y0: 150, y1: z.ph - 120 }); }
function faceToward(m) { const dx = PL.x - m.x, dy = PL.y - m.y; m.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); }
function bossFinished(m) {
  const z = G.zone, k = m.kind; G.mini = null; G.miniFight = false; z.miniDone = true;
  for (const p of z.props) { if (p.miniGate) p.gone = true; }
  burst(m.x, m.y - 50, 70, ['#fff', '#ffd166', '#c9a0ff'], 280, 1.1, 5); sfx('boss_slam', 0.9); G.shake = 14;
  drop(m.x, m.y, 'coin', 30); drop(m.x, m.y, 'heart', 3); if (z.seedKind) drop(m.x, m.y - 10, 'seed_' + z.seedKind, 1);
  if (z.reward) drop(m.x + 30, m.y, z.reward, 1);
  G.kills++; setTimeout(() => playMusic(z.music), 1600); saveGame();
}
function golemUpdate(m, dt) {
  const z = G.zone, A = arenaOf(z), p2 = m.phase === 2, d = dist(m.x, m.y, PL.x, PL.y);
  if (m.state !== 'dying' && m.state !== 'stuck' && d < 50) hurtPlayer(1, m.x, m.y - 30, true);
  switch (m.state) {
    case 'walk': faceToward(m); if (d > 80) { moveBody(m, (PL.x - m.x) / d * (p2 ? 56 : 42) * dt, (PL.y - m.y) / d * (p2 ? 56 : 42) * dt, 30, false); m.moving = true; m.walkT += dt; }
      if (d < 100 && m.t > 0.5) { m.state = 'windup'; m.t = 0; } else if (m.t > (p2 ? 2.4 : 3.2)) { m.t = 0; m.state = (m.seq++ % 2) ? 'throw' : 'spikes'; } break;
    case 'windup': if (m.t > 0.8) { m.state = 'slam'; m.t = 0; m.hit = false; } break;
    case 'slam': if (!m.hit) { m.hit = true; const [fx, fy] = DV[m.face]; const hx = m.x + fx * 54, hy = m.y + fy * 30; sfx('boss_slam', 1, 0.9); G.shake = 12; burst(hx, hy, 30, ['#8a6ad0', '#c9a0ff', '#555'], 220, 0.7, 5); G.waves.push({ x: hx, y: hy, r: 20, max: p2 ? 200 : 160, spd: 260, hit: false }); if (dist(hx, hy, PL.x, PL.y) < 62) hurtPlayer(2, hx, hy, false); }
      if (m.t > 0.25) { m.state = 'stuck'; m.t = 0; toast(t('boss_stuck'), 1.6); } break;
    case 'stuck': if (Math.random() < 0.2) burst(m.x + rand(-30, 30), m.y, 2, ['#c9a0ff'], 60, 0.4, 3); if (m.t > (p2 ? 1.3 : 1.8)) { m.state = 'walk'; m.t = 0; if ((m.slams = (m.slams || 0) + 1) >= 2) { m.slams = 0; m.state = (m.seq++ % 2) ? 'throw' : 'spikes'; } } break;
    case 'spikes': if (!m.sp) { m.sp = true; sfx('boss_roar', 0.6, 1.5); const base = Math.atan2(PL.y - m.y, PL.x - m.x); for (const off of (p2 ? [-0.35, 0.35] : [0])) for (let i = 1; i <= 8; i++) G.hazards.push({ x: m.x + Math.cos(base + off) * i * 46, y: m.y + Math.sin(base + off) * i * 46, t: 0.55 + i * 0.09, max: 0.55 + i * 0.09, r: 24, dmg: 1, kind: 'spike' }); }
      if (m.t > 1.6) { m.sp = false; m.state = 'walk'; m.t = 0; } break;
    case 'throw': if (m.t > 0.6 && !m.th) { m.th = true; const n = p2 ? 3 : 1; for (let i = 0; i < n; i++) G.hazards.push({ x: PL.x + (i ? rand(-90, 90) : 0), y: PL.y + (i ? rand(-60, 60) : 0), t: 1.0, max: 1.0, r: 38, dmg: 2, kind: 'rock' }); sfx('swing', 0.8, 0.6); }
      if (m.t > 1.1) { m.th = false; m.state = 'walk'; m.t = 0; } break;
    case 'dying': m.flash = Math.sin(m.t * 30) > 0 ? 0.05 : 0; if (Math.random() < 0.5) burst(m.x + rand(-40, 40), m.y - rand(0, 100), 3, ['#c9a0ff', '#555'], 160, 0.6, 4); if (m.t > 2) { bossFinished(m); } return;
  }
  m.x = clamp(m.x, A.x0, A.x1); m.y = clamp(m.y, A.y0, A.y1);
}
MINI.golem = { hp: 60, sprite: 'golem', roar: 1, update: golemUpdate,
  onHit(m, dmg, src) { if (src === 'bomb') return dmg * 2; if (m.state === 'stuck') return dmg * 2; sfx('block', 0.7, 0.7); floatText(m.x, m.y - 110, 'CLANG', '#c9a0ff'); return Math.max(0, Math.floor(dmg / 3)); },
  frames(m) { if (m.state === 'windup') return `golem_attack_${m.face}_${clamp(Math.floor(m.t / 0.8 * 4), 0, 3)}`; if (m.state === 'slam') return `golem_attack_${m.face}_${4 + Math.min(2, Math.floor(m.t / 0.1))}`; if (m.state === 'stuck') return `golem_attack_${m.face}_7`; if (m.state === 'throw') return `golem_attack_${m.face}_${clamp(Math.floor(m.t / 0.6 * 4), 0, 5)}`; if (m.moving) return `golem_walk_${m.face}_${Math.floor(m.walkT * 8) % 8}`; return `golem_${m.face}`; } };
function yetiUpdate(m, dt) {
  const z = G.zone, A = arenaOf(z), p2 = m.phase === 2, d = dist(m.x, m.y, PL.x, PL.y);
  if (m.state !== 'dying' && m.state !== 'stunned' && d < 46) hurtPlayer(m.state === 'slide' ? 2 : 1, m.x, m.y - 30, m.state !== 'slide');
  switch (m.state) {
    case 'walk': faceToward(m); if (d > 76) { moveBody(m, (PL.x - m.x) / d * (p2 ? 92 : 72) * dt, (PL.y - m.y) / d * (p2 ? 92 : 72) * dt, 28, false); m.moving = true; m.walkT += dt; }
      if (d < 86 && m.t > 0.4) { m.state = 'windup'; m.t = 0; } else if (m.t > (p2 ? 1.6 : 2.4)) { m.t = 0; m.state = ['slideprep', 'snow', 'icicles', 'slideprep'][m.seq++ % 4]; } break;
    case 'windup': if (m.t > (p2 ? 0.45 : 0.6)) { m.state = 'slam'; m.t = 0; m.hit = false; } break;
    case 'slam': if (!m.hit) { m.hit = true; const [fx, fy] = DV[m.face]; const hx = m.x + fx * 50, hy = m.y + fy * 30; sfx('boss_slam', 0.9, 1.1); G.shake = 10; burst(hx, hy, 26, ['#bff4ff', '#fff'], 220, 0.7, 5); G.waves.push({ x: hx, y: hy, r: 20, max: 150, spd: 270, hit: false }); if (dist(hx, hy, PL.x, PL.y) < 58) hurtPlayer(2, hx, hy, false); }
      if (m.t > 0.35) { m.state = 'walk'; m.t = 0; if ((m.slams = (m.slams || 0) + 1) >= 2) { m.slams = 0; m.state = ['slideprep', 'snow', 'icicles'][m.seq++ % 3]; } } break;
    case 'slideprep': if (!m.cv) { m.cv = true; sfx('boss_roar', 0.7, 1.2); } faceToward(m); if (m.t > (p2 ? 0.55 : 0.75)) { m.cv = false; m.state = 'slide'; m.t = 0; const dx = PL.x - m.x, dy = PL.y - m.y, l = Math.hypot(dx, dy) || 1; m.cvx = dx / l * (p2 ? 470 : 420); m.cvy = dy / l * (p2 ? 470 : 420); } break;
    case 'slide': { const ox = m.x, oy = m.y; moveBody(m, m.cvx * dt, m.cvy * dt, 28, false); m.moving = true; m.walkT += dt * 2; if (Math.random() < 0.8) burst(m.x, m.y, 2, ['#fff', '#bff4ff'], 80, 0.4, 3);
      const stuck = Math.hypot(m.x - ox, m.y - oy) < Math.hypot(m.cvx, m.cvy) * dt * 0.5;
      if (m.x <= A.x0 || m.x >= A.x1 || m.y <= A.y0 || m.y >= A.y1 || stuck) { m.x = clamp(m.x, A.x0, A.x1); m.y = clamp(m.y, A.y0, A.y1); m.state = 'stunned'; m.t = 0; sfx('boss_slam', 1, 0.9); G.shake = 12; burst(m.x, m.y - 50, 20, ['#fff', '#ffd166'], 160, 0.5, 3); toast(t('dizzy'), 1.8); }
      else if (m.t > 1.6) { m.state = 'walk'; m.t = 0; } break; }
    case 'stunned': if (m.t > (p2 ? 1.4 : 1.9)) { m.state = 'walk'; m.t = 0; } break;
    case 'snow': if (m.t > 0.55 && !m.th) { m.th = true; const n = p2 ? 5 : 3, base = Math.atan2(PL.y - 22 - (m.y - 60), PL.x - m.x); for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.25; G.arrows.push({ x: m.x, y: m.y - 60, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, life: 3, kind: 'snow', dmg: 1 }); } sfx('swing', 0.8, 0.8); }
      if (m.t > 1) { m.th = false; m.state = 'walk'; m.t = 0; } break;
    case 'icicles': if (!m.ic) { m.ic = true; sfx('boss_roar', 0.8, 1.1); G.shake = 8; for (let i = 0; i < (p2 ? 10 : 7); i++) G.hazards.push({ x: rand(A.x0, A.x1), y: rand(A.y0, A.y1), t: rand(0.9, 1.5), max: 1.5, r: 26, dmg: 1, kind: 'icicle' }); G.hazards.push({ x: PL.x, y: PL.y, t: 1.0, max: 1.0, r: 28, dmg: 1, kind: 'icicle' }); }
      if (m.t > 1.6) { m.ic = false; m.state = 'walk'; m.t = 0; } break;
    case 'dying': m.flash = Math.sin(m.t * 30) > 0 ? 0.05 : 0; if (Math.random() < 0.5) burst(m.x + rand(-40, 40), m.y - rand(0, 100), 3, ['#fff', '#bff4ff'], 160, 0.6, 4); if (m.t > 2) bossFinished(m); return;
  }
  m.x = clamp(m.x, A.x0, A.x1); m.y = clamp(m.y, A.y0, A.y1);
}
MINI.yeti = { hp: 64, sprite: 'yeti', roar: 1, update: yetiUpdate,
  onHit(m, dmg, src) { return m.state === 'stunned' ? dmg * 2 : dmg; },
  frames(m) { if (m.state === 'windup' || m.state === 'slideprep' || m.state === 'icicles') return `yeti_attack_${m.face}_${clamp(Math.floor(m.t / 0.6 * 4), 0, 3)}`; if (m.state === 'slam') return `yeti_attack_${m.face}_${4 + Math.min(3, Math.floor(m.t / 0.09))}`; if (m.state === 'snow') return `yeti_attack_${m.face}_${clamp(Math.floor(m.t / 1 * 8), 0, 7)}`; if (m.moving) return `yeti_walk_${m.face}_${Math.floor(m.walkT * 10) % 8}`; return `yeti_${m.face}`; } };
function dragonUpdate(m, dt) {
  const z = G.zone, A = arenaOf(z), p2 = m.phase === 2, d = dist(m.x, m.y, PL.x, PL.y); m.flap = (m.flap || 0) + dt * (m.z > 20 ? 9 : 4);
  if (m.state !== 'dying' && m.z < 30 && m.state !== 'dizzy' && d < 70) hurtPlayer(2, m.x, m.y - 30, false);
  switch (m.state) {
    case 'walk': if (m.t > (p2 ? 1.0 : 1.5)) { m.t = 0; m.state = ['breath', 'takeoff', 'breath', 'stomp'][m.seq++ % 4]; } else { const dx = PL.x - m.x; m.x += clamp(dx, -1, 1) * 40 * dt; } break;
    case 'breath': { if (m.t < 0.5) break; const k = (m.t - 0.5) / 1.2; if (k > 1) { m.state = 'walk'; m.t = 0; break; } m.bt = (m.bt || 0) - dt; if (m.bt <= 0) { m.bt = p2 ? 0.06 : 0.09; const aim = Math.atan2(PL.y - (m.y - 60), PL.x - m.x); const a = aim + (k - 0.5) * 1.3; G.arrows.push({ x: m.x, y: m.y - 70, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, life: 3, kind: 'fire', dmg: 1 }); if (Math.random() < 0.3) sfx('beam', 0.3, 0.5); } break; }
    case 'stomp': if (!m.st) { m.st = true; m.z = 0; } m.z = Math.sin(Math.min(1, m.t / 0.8) * Math.PI) * 90; if (m.t > 0.8) { m.st = false; m.z = 0; sfx('boss_slam', 1, 0.8); G.shake = 14; G.waves.push({ x: m.x, y: m.y, r: 30, max: 220, spd: 280, hit: false }); m.state = 'walk'; m.t = 0; } break;
    case 'takeoff': m.z = Math.min(170, m.t * 170); if (m.t > 1) { m.state = 'fly'; m.t = 0; m.flyHits = 0; toast(t('dragon_fly'), 3); sfx('boss_roar', 0.8, 1.1); } break;
    case 'fly': { m.z = 170 + Math.sin(m.t * 3) * 10; m.x = (A.x0 + A.x1) / 2 + Math.sin(m.t * 0.45) * (A.x1 - A.x0) * 0.3; m.y = A.y0 + 80 + Math.cos(m.t * 0.4) * 30;
      m.fb = (m.fb || 0) - dt; if (m.fb <= 0) { m.fb = p2 ? 0.5 : 0.75; G.hazards.push({ x: PL.x + rand(-20, 20), y: PL.y + rand(-14, 14), t: 0.9, max: 0.9, r: 34, dmg: 2, kind: 'fireball' }); }
      if (m.flyHits >= 3) { m.state = 'fall'; m.t = 0; } else if (m.t > 7) { m.state = 'land'; m.t = 0; } break; }
    case 'fall': m.z = Math.max(0, m.z - 500 * dt); if (m.z <= 0) { sfx('boss_slam', 1, 0.7); G.shake = 16; burst(m.x, m.y, 40, ['#ff6a2a', '#555', '#ffb347'], 260, 0.8, 5); G.waves.push({ x: m.x, y: m.y, r: 30, max: 160, spd: 280, hit: false }); m.state = 'dizzy'; m.t = 0; toast(t('dizzy'), 2); } break;
    case 'land': m.z = Math.max(0, m.z - 220 * dt); if (m.z <= 0) { sfx('boss_slam', 0.9, 0.8); G.shake = 10; G.waves.push({ x: m.x, y: m.y, r: 30, max: 180, spd: 260, hit: false }); m.state = 'walk'; m.t = 0; } break;
    case 'dizzy': if (m.t > 2.4) { m.state = 'walk'; m.t = 0; } break;
    case 'dying': m.z = Math.max(0, m.z - 300 * dt); m.flash = Math.sin(m.t * 30) > 0 ? 0.05 : 0; if (Math.random() < 0.6) burst(m.x + rand(-80, 80), m.y - rand(0, 160), 3, ['#ff6a2a', '#ffb347', '#fff'], 180, 0.7, 4); if (m.t > 2.4) bossFinished(m); return;
  }
  m.x = clamp(m.x, A.x0, A.x1); m.y = clamp(m.y, A.y0, A.y1);
}
MINI.dragon = { hp: 80, sprite: 'dragon', roar: 1, update: dragonUpdate,
  hit(m, x, y, r) { return dist(x, y, m.x, m.y - m.z - 90) < r + 90; },
  onHit(m, dmg, src) { if (m.z > 40) { if (src === 'sword') return 0; m.flyHits = (m.flyHits || 0) + 1; return dmg; } return m.state === 'dizzy' ? dmg * 2 : dmg; },
  draw(m) {
    const im = IMG.dragon; if (!im) return; const S = 1.7, flap = 1 + Math.sin(m.flap) * (m.z > 20 ? 0.08 : 0.025);
    const w = im.width * S * flap, h = im.height * S, bot = (BOT.dragon || 150) * S; const sh = 1 - m.z / 400;
    shadow(m.x, m.y - 4, 90 * sh, 22 * sh, 0.45);
    const src = m.phase === 2 ? tinted(im, 'rgba(255,40,0,0.22)', 'source-atop', 'drage') : im;
    if (m.state === 'dying') ctx.globalAlpha = clamp(1 - (m.t - 1.6), 0, 1);
    const x = m.x - w / 2 - cam.x, y = m.y - bot - m.z - cam.y; ctx.drawImage(src, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    if (m.flash > 0) ctx.drawImage(whiteOf(im), Math.round(x), Math.round(y), Math.round(w), Math.round(h)); ctx.globalAlpha = 1;
    if (m.state === 'dizzy') for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.09; txt('*', m.x - cam.x + Math.cos(a) * 40, y + 40 + Math.sin(a) * 8, 12, '#ffe36e', 'center'); }
    if (m.state === 'breath' && m.t < 0.5) txt('!!', m.x - cam.x, y + 20, 14, '#ff4040', 'center');
  } };

/* ---- MALGRIM, THE DARK KNIGHT ---- */
function dkUpdate(m, dt) {
  const z = G.zone, A = arenaOf(z), p2 = m.phase === 2, d = dist(m.x, m.y, PL.x, PL.y);
  if (m.state !== 'dying') { m.taunt -= dt; if (m.taunt <= 0 && !voiceBusy()) { m.taunt = rand(11, 16); say(Math.random() < 0.5 ? 'dk_taunt1' : 'dk_taunt2'); } }
  if (Math.random() < (p2 ? 0.6 : 0.25)) G.parts.push({ x: m.x + rand(-14, 14), y: m.y - rand(10, 50), vx: rand(-10, 10), vy: rand(-40, -15), g: 0, life: 0.6, max: 0.6, c: pick(['#5a2a8a', '#b56bff', '#2a0a3a']), s: 3, glow: p2 });
  m.moving = false;
  switch (m.state) {
    case 'walk': { faceToward(m); const sp = p2 ? 130 : 105; if (d > 130) { moveBody(m, (PL.x - m.x) / d * sp * dt, (PL.y - m.y) / d * sp * dt, 12, false); m.moving = true; m.walkT += dt; } else { const px = -(PL.y - m.y) / d, py = (PL.x - m.x) / d; moveBody(m, px * sp * 0.7 * dt * m.dir, py * sp * 0.7 * dt * m.dir, 12, false); m.moving = true; m.walkT += dt; }
      if (m.t > (p2 ? 0.9 : 1.3)) { m.t = 0; m.dir = Math.random() < 0.5 ? 1 : -1; const seq = p2 ? ['combo', 'dashprep', 'beam', 'clones', 'dashprep', 'guard', 'combo', 'beam'] : ['guard', 'combo', 'dashprep', 'beam', 'combo', 'guard']; m.state = seq[m.seq++ % seq.length]; m.hits = 0; } break; }
    case 'guard': faceToward(m); if (m.t > (p2 ? 1.0 : 1.5)) { m.state = 'walk'; m.t = 0; } break;
    case 'combo': { faceToward(m); if (d > 54 && m.hits === 0 && m.t < 1.2) { moveBody(m, (PL.x - m.x) / d * 170 * dt, (PL.y - m.y) / d * 170 * dt, 12, false); m.moving = true; m.walkT += dt; m.swingT = 0; break; }
      m.swingT = (m.swingT || 0) + dt; if (m.swingT > 0.32) { m.swingT = 0; m.hits++; const [fx, fy] = DV[m.face]; moveBody(m, fx * 26, fy * 26, 12, false); sfx('swing', 0.8, 0.9); const hx = m.x + fx * 30, hy = m.y - 22 + fy * 24; if (dist(hx, hy, PL.x, PL.y - 20) < 36) hurtPlayer(2, m.x, m.y - 22, true); }
      if (m.hits >= 3 || m.t > 2.5) { m.state = 'recover'; m.t = 0; } break; }
    case 'recover': if (m.t > (p2 ? 0.6 : 0.9)) { m.state = 'walk'; m.t = 0; } break;
    case 'dashprep': faceToward(m); if (m.t > 0.45) { m.state = 'dash'; m.t = 0; const dx = PL.x - m.x, dy = PL.y - m.y, l = Math.hypot(dx, dy) || 1; m.cvx = dx / l * 560; m.cvy = dy / l * 560; sfx('dash', 0.9, 0.8); } break;
    case 'dash': moveBody(m, m.cvx * dt, m.cvy * dt, 12, false); m.ghostT = (m.ghostT || 0) - dt; if (m.ghostT <= 0) { m.ghostT = 0.03; G.dkGhosts.push({ x: m.x, y: m.y, face: m.face, a: 0.55 }); }
      if (d < 30) hurtPlayer(2, m.x, m.y - 20, false); if (m.t > 0.32) { m.state = 'recover'; m.t = 0; } break;
    case 'beam': faceToward(m); if (m.t > 0.4 && !m.fired) { m.fired = true; const base = Math.atan2(PL.y - 22 - (m.y - 24), PL.x - m.x); for (const off of (p2 ? [-0.3, 0, 0.3] : [0])) G.arrows.push({ x: m.x, y: m.y - 24, vx: Math.cos(base + off) * 300, vy: Math.sin(base + off) * 300, life: 2.5, kind: 'dark', dmg: 2 }); sfx('beam', 0.8, 0.7); }
      if (m.t > 0.75) { m.fired = false; m.state = 'walk'; m.t = 0; } break;
    case 'clones': if (!m.cl) { m.cl = true; sfx('warp', 0.8, 0.7); for (let i = 0; i < 2; i++) { const e = spawnByType('shade', 0, m.x + (i ? 90 : -90), m.y); e.minion = true; e.hp = e.max = 3; burst(e.x, e.y - 30, 20, ['#5a2a8a', '#b56bff'], 160, 0.6, 4); } }
      if (m.t > 0.8) { m.cl = false; m.state = 'walk'; m.t = 0; } break;
    case 'dying': dkDying(m, dt); return;
  }
  m.x = clamp(m.x, A.x0, A.x1); m.y = clamp(m.y, A.y0, A.y1);
}
function dkDying(m, dt) {
  if (!m.d0) { m.d0 = true; G.arrows = []; for (const e of [...G.enemies]) killEnemy(e); playMusic(null); m.dur = say('dk_death'); }
  if (m.t > 1.2 && !m.crownBroken) { m.crownBroken = true; sfx('boss_slam', 0.8, 1.6); sfx('block', 1, 0.6); burst(m.x, m.y - FOOT.knight - 2, 50, ['#5a2a8a', '#b56bff', '#fff', '#1a0a2a'], 220, 1, 4); G.flash = 0.6; G.flashColor = '#fff'; }
  if (m.t > (m.dur || 6) + 1.5 && !m.fin) { m.fin = true; G.zone.miniDone = true; G.miniFight = false; onSeed('sky'); setTimeout(startEnding, 2200); }
}
MINI.dk = { hp: 70, sprite: 'dk', update: dkUpdate, voice: 'dk_intro',
  hit(m, x, y, r) { return dist(x, y, m.x, m.y - 26) < r + 18; },
  onHit(m, dmg, src, fx, fy) {
    if (src !== 'bomb' && ['guard', 'walk', 'dashprep', 'beam'].includes(m.state)) {
      const [ax, ay] = DV[m.face], vx = PL.x - m.x, vy = PL.y - m.y, l = Math.hypot(vx, vy) || 1;
      if ((ax * vx + ay * vy) / l > 0.35) { sfx('block', 1, 0.8); burst(m.x + ax * 14, m.y - 26 + ay * 10, 12, ['#b56bff', '#fff'], 160, 0.3, 2, 0, true); PL.kbx = vx / l * 200; PL.kby = vy / l * 200; if ((G.t - (G.dkTipT || -99)) > 8) { G.dkTipT = G.t; toast(t('dk_guard'), 3); } return 0; }
    }
    if (src === 'bomb' && m.state === 'guard') { m.state = 'recover'; m.t = -0.6; }
    return dmg;
  },
  draw(m) {
    for (const g of G.dkGhosts) { ctx.globalAlpha = g.a; drawChar('knight', tinted(IMG[`knight_dash_${g.face}_3`] || IMG.knight_south, 'rgba(120,40,200,0.8)', 'source-atop', 'dkg'), g.x, g.y); } ctx.globalAlpha = 1;
    let im; if (m.state === 'dash' || m.state === 'dashprep') im = IMG[`knight_dash_${m.face}_${m.state === 'dash' ? 3 : 0}`];
    else if (m.state === 'combo' && m.hits > 0 || m.state === 'beam') im = IMG[`knight_attack_${m.face}_${clamp(Math.floor((m.swingT || m.t) / 0.32 * 6), 0, 5)}`];
    else if (m.moving) im = IMG[`knight_walk_${m.face}_${Math.floor(m.walkT * 13) % 8}`]; else im = IMG[`knight_${m.face}`];
    if (m.state === 'dying') im = IMG.knight_south;
    im = im || IMG.knight_south; shadow(m.x, m.y - 2, 17, 6, 0.4);
    const free = m.state === 'dying' ? clamp((m.t - 1.2) / 3, 0, 1) : 0;
    const dark = tinted(im, 'rgba(26,6,40,0.66)', 'source-atop', 'dk');
    drawChar('knight', dark, m.x + (m.state === 'dashprep' ? Math.sin(G.t * 60) * 2 : 0), m.y + (m.state === 'dying' ? Math.min(8, m.t * 6) : 0), { flash: m.flash > 0 });
    if (free > 0) { ctx.globalAlpha = free; drawChar('knight', im, m.x, m.y + Math.min(8, m.t * 6)); ctx.globalAlpha = 1; }
    if (!m.crownBroken) drawCrown(m.x, m.y);
    if (m.state === 'guard') { const [fx, fy] = DV[m.face]; ctx.strokeStyle = `rgba(181,107,255,${0.5 + Math.sin(G.t * 12) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x + fx * 16 - cam.x, m.y - 26 + fy * 10 - cam.y, 16, 0, 6.283); ctx.stroke(); }
    if (m.state === 'dashprep') txt('!!', m.x - cam.x, m.y - FOOT.knight - 18 - cam.y, 12, '#ff4040', 'center');
  } };
G.dkGhosts = [];

/* ---------------- boss start / ending ---------------- */
function startBoss2(kind) {
  const z = G.zone, def = MINI[kind], A = arenaOf(z);
  G.state = 'cine'; G.cineKind = 'boss2'; G.cineT = 0; G.miniFight = true; stopAmb(); playMusic(null);
  for (const p of z.props) if (p.miniGate) p.gone = false;
  sfx('gate', 0.8); G.shake = 6; for (const k in P) P[k] = false; PL.dash = 0;
  for (const e of G.enemies) if (z.arenaTop && e.y < z.arenaTop) e.y = z.arenaTop + 80;
  const y0 = kind === 'dk' ? 200 : 210;
  G.mini = { kind, x: (A.x0 + A.x1) / 2, y: y0, hp: def.hp, max: def.hp, state: 'walk', t: 0, face: 'south', walkT: 0, flash: 0, kbx: 0, kby: 0, phase: 1, seq: 0, taunt: 12, hitBy: -1, moving: false, r: 28, z: kind === 'dragon' ? 170 : 0, dir: 1 };
  G.camTarget = { x: G.mini.x, y: G.mini.y };
  G.cineEnd = 2.6;
  if (kind === 'dk') { setTimeout(() => { const d = say((G.armor || 0) >= 3 ? 'dk_intro_plate' : 'dk_intro'); G.cineEnd = G.cineT + d + 0.4; }, 700); }
  else { sfx('boss_roar', 1, kind === 'golem' ? 0.7 : kind === 'yeti' ? 1.0 : 0.8); G.banner = { title: t(BOSSNAME[kind]), sub: '', t: 2.6 }; }
}
function updateBoss2Cine(dt) {
  G.cineT += dt; const m = G.mini;
  if (m.kind === 'dragon') m.z = Math.max(0, m.z - 120 * dt);
  if (m.kind === 'dragon' && m.z <= 0 && !m.landed) { m.landed = true; sfx('boss_slam', 1, 0.8); G.shake = 14; }
  if (G.cineT >= G.cineEnd) { G.state = 'play'; G.cineKind = null; G.camTarget = null; m.state = 'walk'; m.t = 0; m.z = 0; playMusic(m.kind === 'dk' ? 'boss' : 'miniboss'); G.bossBarT = 0; sfx('title_impact', 0.5); }
  updateParticles(dt); updateCamera(dt);
}
function startEnding() { G.state = 'ending'; G.st = 0; playMusic('victory', false); setTimeout(() => { G.endDur = say('n_final'); }, 1500); G.flags.won = true; saveGame(); }
function updateEnding(dt) { updateTitleFx(dt); if (G.st > Math.max(9, (G.endDur || 10) + 3.5) || (G.st > 4 && (P.attack || P.use || P.tap))) { stopVoice(); G.state = 'credits'; G.st = 0; } }
function drawEnding() {
  drawTitleBG(0.15, true); const a = clamp(G.st / 2, 0, 1); ctx.globalAlpha = a;
  const tr = IMG.eldertree; if (tr) { const s = 1.5; ctx.drawImage(tr, W / 2 - 128 * s, 395 - (BOT.eldertree || 250) * s, 256 * s, 256 * s); }
  for (let i = 0; i < 4; i++) { const im = IMG['i_seed_' + ['stone', 'ice', 'fire', 'sky'][i]]; if (im) { const x = W / 2 - 90 + i * 60, y = 120 + Math.sin(G.t * 2 + i) * 6; ctx.drawImage(im, x - 16, y - 16, 32, 32); } }
  const k = IMG.knight_south; if (k) { ctx.drawImage(k, W / 2 - 160, 290, 96, 96); ctx.drawImage(tinted(k, 'rgba(40,24,60,0.35)', 'source-atop', 'freed'), W / 2 + 64, 290, 96, 96); }
  for (const p of ['maki_south', 'ryoshi_south']) { const im = IMG[p]; if (im) ctx.drawImage(im, W / 2 + (p === 'maki_south' ? -70 : 10), 336, 60, 60); }
  if (G.st > 2) { ctx.globalAlpha = clamp(G.st - 2, 0, 1); txt(t('cr_malgrim'), W / 2 + 112, 392, 6, '#c9a0ff', 'center'); txt(G.name.toUpperCase(), W / 2 - 112, 392, 6, '#ffd166', 'center'); }
  ctx.globalAlpha = 1;
  if (G.st > 4 && Math.floor(G.t * 2) % 2) txt(t(IS_TOUCH ? 'skip_touch' : 'skip'), W - 14, H - 16, 6, '#555', 'right', false);
}
function drawCredits() {
  drawTitleBG(0.35, true);
  const won = G.flags.won;
  const lines = [
    [t('cr_saved'), 20, '#ffd166'], ['', 8], [t('cr_hero'), 8, '#aaa'], [G.name.toUpperCase(), 14, '#fff'], ['', 8],
    ...(won ? [[t('cr_malgrim'), 10, '#c9a0ff'], ['', 8]] : []),
    [t('cr_kills', G.kills), 8, '#fff'], [t('cr_coins', G.coins), 8, '#fff'], [t('cr_time', `${Math.floor(G.playTime / 60)}:${String(Math.floor(G.playTime % 60)).padStart(2, '0')}`), 8, '#fff'], ['', 12],
    [t('cr_credits'), 12, '#ffd166'], ['', 6], [t('cr_director'), 8, '#aaa'], [t('cr_colin'), 16, '#fff'], ['', 6],
    [t('cr_exec'), 8, '#aaa'], [t('cr_pets'), 12, '#fff'], ['', 6],
    [t('cr_art'), 8, '#aaa'], ['PIXELLAB', 10, '#fff'], [t('cr_voice'), 8, '#aaa'], ['ELEVENLABS', 10, '#fff'], [t('cr_music'), 8, '#aaa'], ['SUNO', 10, '#fff'], [t('cr_code'), 8, '#aaa'], ['CLAUDE', 10, '#fff'], ['', 12],
    [t('cr_prod'), 10, '#ff9a5a'], ['', 30], [t('cr_thanks'), 16, '#ffd166']
  ];
  let total = 0; for (const l of lines) total += l[1] + 12;
  const y0 = H - G.st * 32; const stop = H / 2 - total + 30; const y = Math.max(stop, y0); G.creditsEnd = (H - stop) / 32;
  let yy = y; for (const [s, size, c] of lines) { if (s) txt(s, W / 2, yy, size, c || '#fff', 'center'); yy += size + 12; }
  if (y === stop) { if (IMG.pets) ctx.drawImage(IMG.pets, W / 2 - 64, yy - 10, 128, 128); if (Math.floor(G.t * 2) % 2) txt(t(IS_TOUCH ? 'cr_again_t' : 'cr_again_k'), W / 2, H - 20, 8, '#ffd166', 'center'); }
}

/* ---------------- HUD additions ---------------- */
function drawHUD2() {
  const lw = hudLW();
  let x = lw + 12;
  if (G.hasBow || G.hasBombs) {
    const items = [G.hasBow && ['bow', 'i_bow', G.ammo], G.hasBombs && ['bomb', 'i_bomb', G.bombs]].filter(Boolean);
    hudPanel(x, 6, 12 + items.length * 52, 40);
    items.forEach(([k, im, n], i) => { const ix = x + 6 + i * 52; if (G.item === k) { ctx.fillStyle = 'rgba(255,209,102,0.25)'; ctx.fillRect(ix - 2, 9, 48, 34); } drawImg(IMG[im], ix, 12, 24, 24); txt('' + n, ix + 26, 22, 8, '#fff'); txt(k === 'bow' ? 'C' : 'V', ix + 26, 10, 6, '#888', 'left', false); });
  }
  if (G.flags.act2) {
    const rx = W - 216 - (IS_TOUCH ? 44 : 0); hudPanel(rx, 70, 210, 30);
    txt(t('seeds'), rx + 8, 80, 6, '#ffd166', 'left', false);
    ['stone', 'ice', 'fire', 'sky'].forEach((k, i) => { const got = G.seedsGot && G.seedsGot[k]; const im = IMG['i_seed_' + k]; if (im) { ctx.globalAlpha = got ? 1 : 0.55; drawImg(got ? im : tinted(im, 'rgba(70,70,90,0.9)', 'source-atop', 'sil2'), rx + 70 + i * 34, 73, 24, 24); ctx.globalAlpha = 1; } });
  }
}

function drawBossSprite(m) {
  const def = MINI[m.kind]; const im = IMG[def.frames(m)] || IMG[def.sprite + '_south']; if (!im) return;
  shadow(m.x, m.y - 2, 38, 11, 0.4); if (m.state === 'dying') ctx.globalAlpha = clamp(1 - (m.t - 1.4), 0, 1);
  const src = m.phase === 2 ? tinted(im, 'rgba(255,60,30,0.22)', 'source-atop', 'b2rage') : im;
  drawChar(def.sprite, src, m.x + (['slideprep', 'windup'].includes(m.state) ? Math.sin(G.t * 50) * 1.5 : 0), m.y, { flash: m.flash > 0 }); ctx.globalAlpha = 1;
  const hy = m.y - (FOOT[def.sprite] || 108) - cam.y;
  if (m.state === 'stunned' || m.state === 'stuck') for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.09; txt('*', m.x - cam.x + Math.cos(a) * 24, hy + 12 + Math.sin(a) * 6, 10, '#ffe36e', 'center'); }
  if (['windup', 'slideprep', 'spikes', 'throw', 'icicles'].includes(m.state) && m.t < 0.6) txt('!', m.x - cam.x, hy - 6, 14, '#ff4040', 'center');
}
function drawEnemyHp(e) { if (e.hp < e.max) { const x = e.x - 14 - cam.x, y = e.y - (e.type === 'bat' ? e.z + 40 : e.type === 'slime' ? 44 : 66) - cam.y - (e.type === 'slime' ? (e.z || 0) : 0); ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, 30, 5); ctx.fillStyle = '#e33'; ctx.fillRect(x, y, 28 * e.hp / e.max, 3); } }
function damageBoss2(m, dmg, x, y, fx, fy, src) {
  const def = MINI[m.kind]; dmg = def.onHit ? def.onHit(m, dmg, src, fx, fy) : dmg; if (dmg <= 0) return;
  m.hp -= dmg; m.flash = 0.1; G.hitstop = Math.max(G.hitstop, 0.05); G.shake = Math.max(G.shake, 4);
  sfx('hit', 1, 0.85); floatText(x, y - 20, '-' + dmg, '#ffd166'); burst(x, y, 10, ['#fff', '#ffd166'], 140, 0.4, 3);
  if (m.phase === 1 && m.hp <= m.max / 2) { m.phase = 2; G.flash = 0.4; G.flashColor = m.kind === 'dk' ? '#b56bff' : '#f40'; sfx('boss_roar', 0.8, 1.2); if (m.kind === 'dk') say('dk_phase2'); }
  if (m.hp <= 0) { m.hp = 0; m.state = 'dying'; m.t = 0; G.arrows = []; G.hazards = []; for (const e of [...G.enemies]) if (e.minion) killEnemy(e); if (m.kind !== 'dk') { playMusic(null); sfx('boss_roar', 1, 0.7); } }
}
const SPECIAL_PICK = { seed_stone: 'i_seed_stone', seed_ice: 'i_seed_ice', seed_fire: 'i_seed_fire', seed_sky: 'i_seed_sky', bombbag: 'i_bombbag', bowitem: 'i_bow' };
for (const k in SPECIAL_PICK) PICK[k] = { img: SPECIAL_PICK[k], special: true };
function collectSpecial(p) {
  if (p.kind.startsWith('seed_')) return onSeed(p.kind.slice(5));
  if (p.kind === 'bombbag') { G.hasBombs = true; G.bombs = Math.max(G.bombs || 0, 10); G.item = G.item || 'bomb'; toast(t(IS_TOUCH ? 'got_bombs_touch' : 'got_bombs'), 6); }
  if (p.kind === 'bowitem') { G.hasBow = true; G.ammo = Math.max(G.ammo || 0, 20); G.item = G.item || 'bow'; toast(t(IS_TOUCH ? 'got_bow_touch' : 'got_bow'), 6); }
  sfx('chest', 1); G.flash = 0.4; G.flashColor = '#fff6c0'; updateItemBtn(); saveGame();
}
SHOP.push(
  { id: 'arrows', name: 'it_arrows', desc: 'it_arrows_d', price: 10, icon: 'act2/arrows', show: () => G.hasBow, ok: () => G.ammo < 30, buy: () => { G.ammo = Math.min(30, G.ammo + 10); } },
  { id: 'bombs', name: 'it_bombs', desc: 'it_bombs_d', price: 15, icon: 'act2/bomb', show: () => G.hasBombs, ok: () => G.bombs < 15, buy: () => { G.bombs = Math.min(15, G.bombs + 5); } },
  { id: 'shield', name: 'it_shield', desc: 'it_shield_d', price: 120, icon: 'act2/heroshield', show: () => G.flags.act2, ok: () => (G.shield || 1) < 2, buy: () => { G.shield = 2; } }
);
function applyLangDOM() {
  document.documentElement.lang = LANG; document.body.classList.toggle('ko', LANG === 'ko');
  const set = (id, k, html, ...a) => { const el = $(id); if (el) el[html ? 'innerHTML' : 'textContent'] = t(k, ...a); };
  set('bootMsg', G.state === 'boot' ? 'loading' : 'ready'); set('tapBtn', 'press_start'); set('iosTip', 'ios_tip', true); set('rotateMsg', 'rotate', true);
  set('bootHint', IS_TOUCH ? 'sound_turn' : 'sound_on');
  set('nameLbl', 'name_knight'); set('langBtn', 'lang_btn'); set('langBtn2', 'lang_btn'); set('pLang', 'lang_btn');
  set('pauseTitle', 'paused'); set('pResume', 'resume'); set('pFS', 'fullscreen');
  set('pMusic', musicOn ? 'music_on' : 'music_off'); set('pSound', soundOn ? 'sfx_on' : 'sfx_off'); set('pHelp', IS_TOUCH ? 'help_touch' : 'help_keys', true);
  set('bB', 'b_talk'); set('bDt', 'b_dash'); set('bSt', 'b_item');
  const sv = G.saveData; if (sv) { set('contBtn', 'continue', false, String(sv.name).toUpperCase()); set('startBtn', 'new_quest'); } else set('startBtn', 'begin');
}
async function loadVoices(l) { if (l !== 'ko' || G.koLoaded) return; G.koLoaded = true; await Promise.all(VO_KEYS.map(k => loadAudio('ko_' + k, `assets/audio/voice_ko/${k}.mp3`))); }
function setLang(l) { LANG = l; try { localStorage.setItem('slimebane_lang', l); } catch (e) { } applyLangDOM(); loadVoices(l); sfx('blip', 0.6); }
for (const id of ['langBtn', 'langBtn2', 'pLang']) { const el = $(id); if (el) el.addEventListener('click', e => { e.stopPropagation(); setLang(LANG === 'ko' ? 'en' : 'ko'); }); }
for (const k of ['caves', 'frost', 'volcano', 'sky1', 'sky2']) ZDEF[k].act = 2;
