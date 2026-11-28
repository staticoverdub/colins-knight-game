/* =====================================================================
   WORN GEAR - the knight visibly wears what you bought.
   Four armor looks (Squire -> Leather -> Chainmail -> Knight's Plate),
   each a full re-dressed set of the knight's animations. In those frames
   the sword blade is painted pure green and the shield pure magenta
   ("key colors"); at runtime those pixels are recolored to the sword and
   shield you own (iron / steel / flame, wood / iron / hero), so 4 sprite
   sets cover all 36 combinations. Recolored frames are cached per gear
   combo, so after the first frame it costs nothing.
   ===================================================================== */

const GEAR_DIR = 'assets/art/knight_gear';
function gearManifest(m) {
  const p3 = i => String(i).padStart(3, '0');
  for (let t = 0; t < 4; t++) for (const d of DIRS) {
    m[`kn${t}_${d}`] = `${GEAR_DIR}/t${t}/${d}.png`;
    for (let i = 0; i < 8; i++) m[`kn${t}_walk_${d}_${i}`] = `${GEAR_DIR}/t${t}/walk/${d}/frame_${p3(i)}.png`;
    for (let i = 0; i < 6; i++) m[`kn${t}_attack_${d}_${i}`] = `${GEAR_DIR}/t${t}/attack/${d}/frame_${p3(i)}.png`;
    for (let i = 0; i < 6; i++) m[`kn${t}_dash_${d}_${i}`] = `${GEAR_DIR}/t${t}/dash/${d}/frame_${p3(i)}.png`;
  }
}
{
  const _am = act2Manifest;
  act2Manifest = function (m) { _am(m); gearManifest(m); };
}

const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ramp = a => a.map(hexRGB);
// dark -> light
const SWORD_RAMP = {
  1: ramp(['#2c3038', '#555c68', '#858c98', '#b4bac4', '#dfe3e9', '#f6f8fa']),           // iron: plain gray
  2: ramp(['#1d2c4f', '#3a5f9c', '#6f9ad6', '#a9cdf5', '#dcefff', '#ffffff']),           // steel: blue-white
  3: ramp(['#4a0c04', '#9c2209', '#e2470f', '#ff8a1f', '#ffc847', '#fff4b0'])            // flame
};
const FLAME_ALT = ramp(['#5a1005', '#b52c0a', '#f25c12', '#ffa52a', '#ffe06a', '#fffbd8']);
const SHIELD_RAMP = {
  1: ramp(['#2e1a0b', '#58361a', '#7e5027', '#a26b36', '#c48c4c', '#dcae70']),           // wood
  1.5: ramp(['#262a31', '#4a505b', '#757d89', '#a2a9b4', '#cbd0d8', '#eef1f4']),         // iron
  2: ramp(['#14204a', '#1f3a86', '#3264c4', '#5b8ef0', '#e8b83a', '#fff0a0'])            // hero: royal blue face, gold rim/boss
};

// classify a pixel as sword key (green), shield key (magenta) or neither.
// Tint-based so pale/sparkly key pixels count too; red capes & plumes (r >> b) and
// skin/leather/gold (r > g > b) never match.
function keyOf(r, g, b) {
  if (Math.max(r, g, b) < 40) return 0;
  if (g > r + 18 && g > b + 18 && g > 60) return 1;
  if (r > g + 18 && b > g + 18 && b > r * 0.5 && r > b * 0.5) return 2;
  return 0;
}
// precompute the key mask of a frame once
function keyMask(im) {
  if (im._km) return im._km;
  const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0); const base = g.getImageData(0, 0, w, h), d = base.data;
  const K = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) { const i = p * 4; if (d[i + 3] >= 8) K[p] = keyOf(d[i], d[i + 1], d[i + 2]); }
  // fill white/pale noise inside keyed areas (AI shields come out speckled); filled pixels
  // borrow their neighbours' shading so the face reads smooth after recolouring
  const L = new Float32Array(w * h), lumOf = i => Math.max(d[i], d[i + 1], d[i + 2]) * 0.6 + (d[i] + d[i + 1] + d[i + 2]) / 3 * 0.4;
  for (let p = 0; p < w * h; p++) if (K[p]) L[p] = lumOf(p * 4);
  for (let pass = 0; pass < 5; pass++) {
    const add = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const p = y * w + x, i = p * 4; if (K[p]) continue;
      const hole = d[i + 3] < 8; // AI shields come with see-through holes
      if (!hole) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (mx < 150 || mx - mn > 90) continue; } // only light, low-saturation pixels
      const nb = [p - 1, p + 1, p - w, p + w];
      for (const k of [1, 2]) {
        const hits = nb.filter(q => K[q] === k); if (hits.length >= (hole ? 3 : 2)) { add.push([p, k, hits.reduce((s2, q) => s2 + L[q], 0) / hits.length]); break; }
      }
    }
    if (!add.length) break;
    for (const [p, k, l] of add) { K[p] = k; L[p] = l; }
  }
  // bigger see-through holes: transparent areas enclosed by the sprite whose rim is mostly
  // key-coloured get filled with that key (real gaps, like between arm and body, are left alone)
  const seen = new Uint8Array(w * h), stack = [];
  const open = p => d[p * 4 + 3] < 8 && !K[p];
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const p = y * w + x; if (open(p) && !seen[p]) { seen[p] = 1; stack.push(p); } }
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const p = y * w + x; if (open(p) && !seen[p]) { seen[p] = 1; stack.push(p); } }
  while (stack.length) { const p = stack.pop(), x = p % w, y = (p / w) | 0; for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) if (q >= 0 && !seen[q] && open(q)) { seen[q] = 1; stack.push(q); } }
  for (let p0 = 0; p0 < w * h; p0++) {
    if (seen[p0] || !open(p0)) continue;
    const comp = [p0], rim = { 0: 0, 1: 0, 2: 0 }, rl = { 1: 0, 2: 0 }; seen[p0] = 1;
    for (let j = 0; j < comp.length; j++) {
      const p = comp[j], x = p % w, y = (p / w) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
        if (q < 0) continue;
        if (open(q)) { if (!seen[q]) { seen[q] = 1; comp.push(q); } }
        else { const k = K[q]; rim[k]++; if (k) rl[k] += L[q]; }
      }
    }
    const k = rim[1] > rim[2] ? 1 : 2, tot = rim[0] + rim[1] + rim[2];
    if (rim[k] / tot >= 0.5 && comp.length < 120) { const l = rl[k] / rim[k]; for (const p of comp) { K[p] = k; L[p] = l; } }
  }
  const idx = [], kind = [], lum = []; let lo1 = 255, hi1 = 0, lo2 = 255, hi2 = 0;
  for (let p = 0; p < w * h; p++) {
    const k = K[p]; if (!k) continue; const i = p * 4, v = L[p];
    idx.push(i); kind.push(k); lum.push(v);
    if (k === 1) { lo1 = Math.min(lo1, v); hi1 = Math.max(hi1, v); } else { lo2 = Math.min(lo2, v); hi2 = Math.max(hi2, v); }
  }
  im._km = { idx, kind, lum, r1: [lo1, Math.max(lo1 + 1, hi1)], r2: [lo2, Math.max(lo2 + 1, hi2)], base };
  return im._km;
}
function skinOf(im, sword, shield, alt) {
  if (!im) return im;
  const key = sword + '|' + shield + '|' + (alt ? 1 : 0);
  const cache = im._skins || (im._skins = new Map());
  let c = cache.get(key); if (c) return c;
  const km = keyMask(im);
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
  if (!km.idx.length) { g.drawImage(im, 0, 0); cache.set(key, c); return c; }
  const out = new ImageData(new Uint8ClampedArray(km.base.data), im.width, im.height), d = out.data;
  const sr = sword === 3 && alt ? FLAME_ALT : SWORD_RAMP[sword] || SWORD_RAMP[1], hr = SHIELD_RAMP[shield] || SHIELD_RAMP[1];
  for (let j = 0; j < km.idx.length; j++) {
    const i = km.idx[j], k = km.kind[j], rg = k === 1 ? km.r1 : km.r2, R = k === 1 ? sr : hr;
    // normalise brightness within this frame's key range so shading survives the swap
    const tq = (km.lum[j] - rg[0]) / (rg[1] - rg[0]);
    const col = R[Math.max(0, Math.min(R.length - 1, Math.round(tq * (R.length - 1))))];
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  g.putImageData(out, 0, 0); cache.set(key, c);
  return c;
}

const gearTier = () => Math.max(0, Math.min(3, G.armor || 0));
function knightFrame(name) { // name like 'south', 'walk_south_3'
  const t = gearTier(); const im = IMG[`kn${t}_${name}`];
  if (!im) return IMG[`knight_${name}`]; // fall back to the classic sprite if a frame is missing
  const flick = G.sword === 3 && Math.floor(G.t * 9) % 2 === 1;
  return skinOf(im, G.sword || 1, G.shield || 1, flick);
}

// the player now draws with their own gear; the shadow knights & Malgrim keep the classic sprite
drawPlayer = function () {
  if (PL.inv > 0 && !PL.dead && Math.floor(PL.inv * 14) % 2 === 0) return;
  shadow(PL.x, PL.y - 2, 17, 6);
  let im;
  if (PL.dead) { im = knightFrame('south'); const k = Math.min(1, G.st / 0.8); ctx.save(); ctx.translate(PL.x - cam.x, PL.y - 6 - cam.y); ctx.rotate(k * Math.PI / 2); ctx.globalAlpha = 1 - Math.max(0, G.st - 1.8); ctx.drawImage(im, -32, -FOOT.knight + 6, 64, 64); ctx.restore(); ctx.globalAlpha = 1; return; }
  if (PL.dash > 0) { const f = clamp(Math.floor((1 - PL.dash / DASH_T) * 6), 0, 5); im = knightFrame(`dash_${PL.face}_${f}`); }
  else if (PL.atk > 0) { const f = clamp(Math.floor((1 - PL.atk / ATK_DUR) * 6), 0, 5); im = knightFrame(`attack_${PL.face}_${f}`); }
  else if (PL.moving) { im = knightFrame(`walk_${PL.face}_${Math.floor(PL.walkT * 13) % 8}`); }
  else im = knightFrame(PL.face);
  im = im || IMG.knight_south;
  G.lastKnightImg = im;
  drawChar('knight', im, PL.x, PL.y);
  if (G.equipFx > 0) { // sparkle on the knight right after putting on new gear
    G.equipFx -= 1 / 60; ctx.globalAlpha = Math.min(1, G.equipFx * 2) * 0.55; drawChar('knight', whiteOf(im), PL.x, PL.y); ctx.globalAlpha = 1;
  }
  if (G.sword === 3 && Math.random() < 0.25) G.parts.push({ x: PL.x + rand(-14, 14), y: PL.y - rand(10, 40), vx: 0, vy: -30, g: 0, life: 0.4, max: 0.4, c: pick(['#ffb347', '#ff6a2a']), s: 2, glow: true });
  if (G.sword === 2 && Math.random() < 0.05) G.parts.push({ x: PL.x + rand(-16, 16), y: PL.y - rand(14, 40), vx: 0, vy: -10, g: 0, life: 0.5, max: 0.5, c: pick(['#ffffff', '#cfe6ff']), s: 1, glow: true });
  if (PL.blockFx > 0) { const [fx, fy] = DV[PL.face]; ctx.globalAlpha = PL.blockFx * 4; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(PL.x + fx * 16 - cam.x, PL.y - 26 + fy * 10 - cam.y, 16 + (0.25 - PL.blockFx) * 60, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; }
};

// put-it-on moment: sparkle + chime whenever armor, sword or shield changes
let _gearSig = null;
{
  const _u = update;
  update = function (dt) {
    _u(dt);
    if (G.state !== 'play') return; // checked only in play, so the sparkle happens as you walk out of the shop
    const sig = `${G.armor || 0}|${G.sword || 1}|${G.shield || 1}`;
    if (_gearSig && sig !== _gearSig) {
      G.equipFx = 1.1;
      burst(PL.x, PL.y - 30, 30, ['#fff', '#ffd166', '#bfe3ff'], 140, 0.8, 2, -40, true);
      if (G.state === 'play') sfx('heal', 0.35, 1.4);
    }
    _gearSig = sig;
  };
}

// warm the cache for the current gear right after loading so the first steps don't hitch
function gearWarm() {
  const t = gearTier(), sw = G.sword || 1, sh = G.shield || 1;
  for (const d of DIRS) { skinOf(IMG[`kn${t}_${d}`], sw, sh, false); for (let i = 0; i < 8; i++) skinOf(IMG[`kn${t}_walk_${d}_${i}`], sw, sh, false); }
}
{
  const _sg = startGame;
  startGame = function (cont) { _sg(cont); setTimeout(gearWarm, 50); };
}
