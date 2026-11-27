/* =========================================================
   SLIMEBANE — THE UNDEAD
   Skeleton: rips off its own arm and ricochets it at you; collapses into a bone pile that rebuilds itself
   Wraith:   fades out, slips behind you, and strikes with a scythe
   Lich:     floating necromancer — homing skull orbs, raises skeletons, blinks away
   ========================================================= */
const p3u = i => String(i).padStart(3, '0');
function undeadManifest(m) {
  for (const d of DIRS) {
    for (const w of ['skeleton', 'wraith', 'lich']) m[`${w}_${d}`] = `assets/art/${w}/${d}.png`;
    for (let i = 0; i < 8; i++) m[`skeleton_walk_${d}_${i}`] = `assets/art/skeleton/walk/${d}/frame_${p3u(i)}.png`;
    for (let i = 0; i < 9; i++) {
      m[`skeleton_attack_${d}_${i}`] = `assets/art/skeleton/attack/${d}/frame_${p3u(i)}.png`;
      m[`wraith_float_${d}_${i}`] = `assets/art/wraith/float/${d}/frame_${p3u(i)}.png`;
      m[`wraith_attack_${d}_${i}`] = `assets/art/wraith/attack/${d}/frame_${p3u(i)}.png`;
      m[`lich_cast_${d}_${i}`] = `assets/art/lich/cast/${d}/frame_${p3u(i)}.png`;
      m[`lich_glide_${d}_${i}`] = `assets/art/lich/glide/${d}/frame_${p3u(i)}.png`;
    }
  }
}
function undeadBotKeys() { return ['skeleton_south', 'wraith_south', 'lich_south']; }
function undeadAfterLoad() {
  FOOT.skeleton = BOT.skeleton_south || 60; BASE.skeleton = 64;
  FOOT.wraith = BOT.wraith_south || 60; BASE.wraith = 64;
  FOOT.lich = BOT.lich_south || 90; BASE.lich = 96;
}

/* ---------------- spawning ---------------- */
Object.assign(SPAWNS, {
  forest3: [['slime', 'blue', 2], ['slime', 'purple', 2], ['goblin', 1, 3], ['archer', 0, 1], ['wraith', 0, 1]],
  ruins: [['slime', 'purple', 2], ['skeleton', 0, 2], ['wraith', 0, 2], ['archer', 0, 2], ['lich', 0, 1]],
  caves: [['bat', 'purple', 4], ['slime', 'purple', 3], ['skeleton', 0, 3], ['goblin', 1, 1]],
  sky1: [['shade', 0, 4], ['wraith', 0, 3], ['bat', 'purple', 2]]
});
const _spawnByType = spawnByType;
spawnByType = function (type, v, x, y) {
  if (type === 'skeleton') return pushE({ type, x, y, hp: 5, max: 5, dmg: 1, r: 15, state: 'idle', t: rand(0.5, 1.2), cd: rand(1, 2.5), face: 'south', walkT: 0, kbx: 0, kby: 0, flash: 0, armed: true });
  if (type === 'wraith') return pushE({ type, x, y, hp: 4, max: 4, dmg: 2, r: 15, state: 'drift', t: rand(1.5, 3), face: 'south', walkT: rand(0, 3), kbx: 0, kby: 0, flash: 0, alpha: 1 });
  if (type === 'lich') return pushE({ type, x, y, hp: 16, max: 16, dmg: 2, r: 22, state: 'hover', t: 1, cd: 2, face: 'south', walkT: 0, kbx: 0, kby: 0, flash: 0 });
  return _spawnByType(type, v, x, y);
};
const udmg = () => (G.zone && G.zone.act === 2 ? 2 : 1);
function pushE(e) { G.enemies.push(e); return e; }
const faceTo = (e, dx, dy) => { e.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); };

/* ---------------- SKELETON ---------------- */
G.bones = [];
const THROW_T = 0.75, REL = 6;   // release on frame 6 of 9
function updateSkeleton(e, dt, d) {
  e.t -= dt; e.cd -= dt; e.moving = false;
  const dx = PL.x - e.x, dy = PL.y - e.y;
  switch (e.state) {
    case 'idle':
      if (d < 360 && !PL.dead) {
        faceTo(e, dx, dy);
        const sp = 46; if (d > 230) { moveBody(e, dx / d * sp * dt, dy / d * sp * dt, e.r, false); e.moving = true; }
        else if (d < 110) { moveBody(e, -dx / d * sp * dt, -dy / d * sp * dt, e.r, false); e.moving = true; }
        else { const s = Math.sin(G.t * 1.3 + e.x) > 0 ? 1 : -1; moveBody(e, -dy / d * 30 * s * dt, dx / d * 30 * s * dt, e.r, false); e.moving = true; }
        if (e.moving) e.walkT += dt;
        if (e.cd <= 0 && d < 330) { e.state = 'throw'; e.t = THROW_T; e.thrown = false; }
      }
      break;
    case 'throw':
      faceTo(e, dx, dy);
      if (!e.thrown && e.t < THROW_T * (1 - REL / 9)) { e.thrown = true; e.armed = false; throwBone(e); }
      if (e.t <= 0) { e.state = 'armless'; e.t = 4; }
      break;
    case 'armless':   // waits for its arm to come back, rattling its jaw
      faceTo(e, dx, dy);
      if (d < 90) { moveBody(e, -dx / d * 40 * dt, -dy / d * 40 * dt, e.r, false); e.moving = true; e.walkT += dt; }
      if (!G.bones.some(b => b.owner === e)) { e.state = 'reattach'; e.t = 0.45; }
      break;
    case 'fetch': {  // its arm got knocked away — go pick it up!
      const b = G.bones.find(b => b.owner === e);
      if (!b) { e.state = 'reattach'; e.t = 0.45; break; }
      const bx = b.x - e.x, by = b.y - e.y, bl = Math.hypot(bx, by) || 1; faceTo(e, bx, by);
      moveBody(e, bx / bl * 70 * dt, by / bl * 70 * dt, e.r, false); e.moving = true; e.walkT += dt * 1.4;
      if (bl < 18) { G.bones = G.bones.filter(x => x !== b); e.state = 'reattach'; e.t = 0.45; sfx('block', 0.4, 1.6); }
      break;
    }
    case 'reattach': if (e.t <= 0) { e.armed = true; e.state = 'idle'; e.cd = rand(1.4, 2.4); } break;
    case 'stagger': if (e.t <= 0) e.state = e.armed ? 'idle' : 'armless'; break;
    case 'pile':
      if (e.t < 0.8) e.shake = Math.sin(G.t * 60) * 2;
      if (e.t <= 0) { e.state = 'rise'; e.t = 0.6; e.hp = e.max = 3; e.flash = 0; sfx('block', 0.5, 0.6); burst(e.x, e.y - 10, 16, ['#ede9d8', '#c7b99d', '#7fd8ff'], 120, 0.5, 2, 100); }
      break;
    case 'rise': if (e.t <= 0) { e.state = 'idle'; e.armed = true; e.cd = rand(0.8, 1.6); e.piled = false; e.risen = true; } break;
  }
}
function throwBone(e) {
  const [fx, fy] = DV[e.face]; const sx = e.x + fx * 16, sy = e.y + fy * 8;
  const tx = PL.x + (PL.kbx || 0) * 0.15, ty = PL.y; const dx = tx - sx, dy = ty - sy, l = Math.hypot(dx, dy) || 1;
  G.bones.push({ owner: e, x: sx, y: sy, vx: dx / l * 270, vy: dy / l * 270, h: 30, rot: 0, bounces: 0, state: 'fly', t: 0 });
  sfx('swing', 0.8, 0.75);
}
function boneSpark(b) { burst(b.x, b.y - b.h, 8, ['#fff', '#ede9d8', '#ffe9a0'], 140, 0.25, 2, 0, true); sfx('arrow_block', 0.5, 1.5); }
function updateBones(dt) {
  if (!G.bones.length) return;
  const [fx, fy] = DV[PL.face]; const atkOn = PL.atk > 0 && (1 - PL.atk / ATK_DUR) > 0.15; const hx = PL.x + fx * 28, hy = PL.y - 22 + fy * 26;
  for (const b of G.bones) {
    b.t += dt; b.rot += dt * (b.state === 'ground' ? 0 : 22);
    const own = b.owner && !b.owner.dead && b.owner.state !== 'pile' && b.owner.state !== 'rise';
    if (b.state === 'fly') {
      const tx = b.x + b.vx * dt, ty = b.y + b.vy * dt; const body = { x: tx, y: ty };
      moveBody(body, 0, 0, 6, false);
      const nx = body.x - tx, ny = body.y - ty, nl = Math.hypot(nx, ny);
      if (nl > 0.01) { const ux = nx / nl, uy = ny / nl, dot = b.vx * ux + b.vy * uy; if (dot < 0) { b.vx -= 2 * dot * ux; b.vy -= 2 * dot * uy; b.bounces++; boneSpark(b); } b.x = body.x; b.y = body.y; }
      else { b.x = tx; b.y = ty; }
      if (b.bounces >= 3 || b.t > 2.4) b.state = own ? 'return' : 'ground';
    } else if (b.state === 'return') {
      if (!own) { b.state = 'ground'; continue; }
      const dx = b.owner.x - b.x, dy = b.owner.y - b.y, l = Math.hypot(dx, dy) || 1;
      b.vx += (dx / l * 340 - b.vx) * Math.min(1, dt * 5); b.vy += (dy / l * 340 - b.vy) * Math.min(1, dt * 5);
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (l < 20) { b.dead = true; b.owner.state = 'reattach'; b.owner.t = 0.45; sfx('block', 0.5, 1.6); }
    } else if (b.state === 'ground') {
      b.h = Math.max(0, b.h - dt * 120); b.vx *= Math.exp(-6 * dt); b.vy *= Math.exp(-6 * dt); b.x += b.vx * dt; b.y += b.vy * dt;
      if (own && b.owner.state === 'armless') b.owner.state = 'fetch';
      if (!own && b.t > 6) b.dead = true;
    }
    if (b.state !== 'ground') {
      // sword or beams knock it out of the air
      if (atkOn && dist(hx, hy, b.x, b.y - b.h) < 34) { b.state = 'ground'; b.vx = fx * 220; b.vy = fy * 220; b.t = 0; boneSpark(b); G.hitstop = Math.max(G.hitstop, 0.04); continue; }
      for (const bm of G.beams) if (dist(bm.x, bm.y, b.x, b.y - b.h) < 22) { b.state = 'ground'; b.vx = bm.vx * 0.4; b.vy = bm.vy * 0.4; b.t = 0; boneSpark(b); }
      if (b.state !== 'ground' && dist(b.x, b.y - b.h, PL.x, PL.y - 22) < 18) {
        const r = hurtPlayer(udmg(), b.x - b.vx * 0.1, b.y - b.vy * 0.1, true);
        if (r === 'blocked') { const l = Math.hypot(b.vx, b.vy) || 1; const ux = (b.x - PL.x), uy = (b.y - PL.y), ul = Math.hypot(ux, uy) || 1; b.vx = ux / ul * l; b.vy = uy / ul * l; b.bounces++; boneSpark(b); b.x += b.vx * 0.05; b.y += b.vy * 0.05; if ((G.shield || 1) >= 2) { b.state = 'ground'; } }
        else if (r === 'hit') { b.state = own ? 'return' : 'ground'; }
      }
    }
  }
  G.bones = G.bones.filter(b => !b.dead);
}
function drawBone(b) {
  const x = b.x - cam.x, y = b.y - b.h - cam.y;
  if (b.h > 2) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(Math.round(b.x - cam.x), Math.round(b.y - cam.y), 6, 2, 0, 0, 6.283); ctx.fill(); }
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(b.rot);
  ctx.fillStyle = '#1a1414'; ctx.fillRect(-10, -3, 20, 6); ctx.fillRect(-12, -5, 6, 10); ctx.fillRect(6, -5, 6, 10);
  ctx.fillStyle = '#ede9d8'; ctx.fillRect(-9, -2, 18, 4); ctx.fillRect(-11, -4, 4, 3); ctx.fillRect(-11, 1, 4, 3); ctx.fillRect(7, -4, 4, 3); ctx.fillRect(7, 1, 4, 3);
  ctx.fillStyle = '#b8aa8e'; ctx.fillRect(-9, 1, 18, 1);
  ctx.restore();
  if (b.state === 'fly' && Math.random() < 0.5) G.parts.push({ x: b.x, y: b.y - b.h, vx: 0, vy: 0, g: 0, life: 0.18, max: 0.18, c: '#ede9d8', s: 2 });
}
function drawSkeleton(e) {
  let im;
  if (e.state === 'pile' || e.state === 'rise') return drawBonePile(e);
  if (e.state === 'throw') im = IMG[`skeleton_attack_${e.face}_${clamp(Math.floor((1 - e.t / THROW_T) * 9), 0, 8)}`];
  else if (e.state === 'reattach') im = IMG[`skeleton_attack_${e.face}_${clamp(Math.floor(e.t / 0.45 * 6), 0, 5)}`];
  else if (!e.armed) im = e.moving && e.state === 'fetch' ? IMG[`skeleton_walk_${e.face}_${Math.floor(e.walkT * 12) % 8}`] : IMG[`skeleton_attack_${e.face}_8`];
  else if (e.moving) im = IMG[`skeleton_walk_${e.face}_${Math.floor(e.walkT * 11) % 8}`];
  else im = IMG[`skeleton_${e.face}`];
  shadow(e.x, e.y - 2, 15, 5);
  drawChar('skeleton', im || IMG.skeleton_south, e.x + (e.state === 'stagger' ? Math.sin(G.t * 60) * 2 : 0), e.y, { flash: e.flash > 0 });
  if (e.state === 'throw' && !e.thrown) txt('!', e.x - cam.x, e.y - 76 - cam.y, 12, '#ff4040', 'center');
  if (Math.random() < 0.04) G.parts.push({ x: e.x + rand(-4, 4), y: e.y - 52, vx: 0, vy: -10, g: 0, life: 0.5, max: 0.5, c: '#7fd8ff', s: 2, glow: true });
}
const PILE = [[-10, 0, 0.3], [8, -2, -0.5], [0, 3, 1.4], [-4, -4, 2.2], [12, 3, 0.9]];
function drawBonePile(e) {
  const k = e.state === 'rise' ? 1 - e.t / 0.6 : 0, sx = (e.shake || 0);
  shadow(e.x, e.y - 1, 18, 5, 0.3);
  if (e.state === 'rise') { // bones snap back together
    const im = IMG[`skeleton_${e.face}`] || IMG.skeleton_south;
    ctx.save(); const fb = FOOT.skeleton; const top = e.y - fb - cam.y; ctx.beginPath(); ctx.rect(e.x - 40 - cam.x, top + fb * (1 - k), 80, fb * k + 4); ctx.clip();
    drawChar('skeleton', im, e.x, e.y, {}); ctx.restore();
  }
  ctx.globalAlpha = 1 - k;
  for (const [ox, oy, r] of PILE) drawBone({ x: e.x + ox * (1 - k) + sx, y: e.y + oy, h: 2 + k * 30, rot: r + k * 6, state: 'ground' });
  const skx = e.x + 2 + sx - cam.x, sky = e.y - 10 - k * 40 - cam.y;
  ctx.fillStyle = '#1a1414'; ctx.fillRect(Math.round(skx - 7), Math.round(sky - 6), 14, 13);
  ctx.fillStyle = '#ede9d8'; ctx.fillRect(Math.round(skx - 6), Math.round(sky - 5), 12, 9); ctx.fillRect(Math.round(skx - 4), Math.round(sky + 4), 8, 2);
  ctx.fillStyle = '#1a1414'; ctx.fillRect(Math.round(skx - 4), Math.round(sky - 2), 3, 3); ctx.fillRect(Math.round(skx + 1), Math.round(sky - 2), 3, 3);
  ctx.fillStyle = e.t < 1 && Math.sin(G.t * 20) > 0 ? '#7fd8ff' : '#3a8aa8'; ctx.fillRect(Math.round(skx - 3), Math.round(sky - 1), 1, 1); ctx.fillRect(Math.round(skx + 2), Math.round(sky - 1), 1, 1);
  ctx.globalAlpha = 1;
  if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(Math.round(skx - 7), Math.round(sky - 6), 14, 13); }
}

/* ---------------- WRAITH ---------------- */
function updateWraith(e, dt, d) {
  e.t -= dt; e.walkT += dt; const dx = PL.x - e.x, dy = PL.y - e.y;
  if (Math.random() < 0.3 && e.alpha > 0.3) G.parts.push({ x: e.x + rand(-10, 10), y: e.y - rand(4, 30), vx: rand(-8, 8), vy: rand(-20, -5), g: 0, life: 0.6, max: 0.6, c: pick(['#1d1a2e', '#3a3554', '#7dffb0']), s: 3 });
  switch (e.state) {
    case 'drift':
      e.alpha = Math.min(1, e.alpha + dt * 3); faceTo(e, dx, dy);
      if (d < 380 && !PL.dead) {
        if (d > 70) { e.x += dx / d * 52 * dt; e.y += dy / d * 52 * dt; }
        if (d < 64 && e.t < 1.2) { e.state = 'windup'; e.t = 0.42; sfx('boss_roar', 0.25, 2.4); }
        else if (e.t <= 0) { e.state = 'fade'; e.t = 0.45; sfx('warp', 0.4, 1.6); }
      }
      break;
    case 'fade': e.alpha = Math.max(0.05, e.t / 0.45); if (e.t <= 0) { e.state = 'hidden'; e.t = 0.55; } break;
    case 'hidden': {
      e.alpha = 0; if (e.t <= 0) {
        const [fx, fy] = DV[PL.face]; const z = G.zone;
        e.x = clamp(PL.x - fx * 58 + rand(-10, 10), 40, z.pw - 40); e.y = clamp(PL.y - fy * 46 + rand(-6, 6), 90, z.ph - 30);
        e.state = 'appear'; e.t = 0.5;
      }
      break;
    }
    case 'appear':  // the shimmer is your warning!
      faceTo(e, dx, dy); e.alpha = (1 - e.t / 0.5) * 0.9;
      if (Math.random() < 0.8) G.parts.push({ x: e.x + rand(-14, 14), y: e.y - rand(0, 50), vx: 0, vy: -30, g: 0, life: 0.4, max: 0.4, c: pick(['#7dffb0', '#c8ffe0', '#fff']), s: 2, glow: true });
      if (e.t <= 0) { e.state = 'windup'; e.t = 0.38; sfx('boss_roar', 0.25, 2.4); }
      break;
    case 'windup': e.alpha = 1; faceTo(e, dx, dy); if (e.t <= 0) { e.state = 'slash'; e.t = 0.3; e.hitDone = false; sfx('swing', 0.9, 0.6); } break;
    case 'slash': {
      const [fx, fy] = DV[e.face];
      if (!e.hitDone && e.t < 0.22) { e.hitDone = true; const hx = e.x + fx * 30, hy = e.y - 20 + fy * 22; if (dist(hx, hy, PL.x, PL.y - 22) < 46) { const r = hurtPlayer(e.elite ? e.dmg : udmg(), e.x, e.y - 20, true); if (r === 'blocked') { e.state = 'stagger'; e.t = 0.6; e.kbx = -fx * 200; e.kby = -fy * 200; } } }
      if (e.t <= 0 && e.state === 'slash') { e.state = 'recover'; e.t = 0.65; }
      break;
    }
    case 'recover': case 'stagger': e.x += e.kbx * dt * 0.2; e.y += e.kby * dt * 0.2; if (e.t <= 0) { e.state = 'drift'; e.t = rand(1.6, 2.8); } break;
  }
  const z = G.zone; e.x = clamp(e.x, 30, z.pw - 30); e.y = clamp(e.y, 80, z.ph - 20);
  if (!G.flags.wraithTip && d < 300 && e.state === 'fade') { G.flags.wraithTip = true; toast(t('wraith_tip'), 4); }
}
function drawWraith(e) {
  if (e.alpha <= 0.01) return;
  let im;
  if (e.state === 'windup') im = IMG[`wraith_attack_${e.face}_${clamp(Math.floor((1 - e.t / 0.38) * 4), 0, 3)}`];
  else if (e.state === 'slash') im = IMG[`wraith_attack_${e.face}_${clamp(4 + Math.floor((1 - e.t / 0.3) * 5), 4, 8)}`];
  else if (e.state === 'recover') im = IMG[`wraith_attack_${e.face}_8`];
  else im = IMG[`wraith_float_${e.face}_${Math.floor(e.walkT * 10) % 9}`];
  im = im || IMG.wraith_south;
  const bob = Math.sin(e.walkT * 3) * 3 + 6;
  ctx.globalAlpha = e.alpha * 0.25; shadow(e.x, e.y - 2, 14, 4, 0.5); ctx.globalAlpha = 1;
  if (e.state === 'appear') drawChar('wraith', tinted(im, 'rgba(160,255,200,0.6)', 'source-atop', 'wshimmer'), e.x + rand(-1, 1), e.y, { alpha: e.alpha, z: bob });
  else drawChar('wraith', im, e.x + (e.state === 'stagger' ? Math.sin(G.t * 60) * 2 : 0), e.y, { alpha: e.alpha, z: bob, flash: e.flash > 0 });
  if (e.state === 'windup') txt('!', e.x - cam.x, e.y - 84 - cam.y, 12, '#7dffb0', 'center');
}

/* ---------------- LICH ---------------- */
function updateLich(e, dt, d) {
  e.t -= dt; e.cd -= dt; e.walkT += dt; e.moving = false;
  const dx = PL.x - e.x, dy = PL.y - e.y; e.bob = Math.sin(G.t * 2 + e.x) * 4;
  if (Math.random() < 0.25) G.parts.push({ x: e.x + rand(-18, 18), y: e.y - rand(0, 20), vx: 0, vy: -24, g: 0, life: 0.7, max: 0.7, c: pick(['#b56bff', '#6b2fb0', '#ecd0ff']), s: 2, glow: true });
  switch (e.state) {
    case 'hover':
      if (d > 420 || PL.dead) break; faceTo(e, dx, dy);
      if (d < 200) { moveBody(e, -dx / d * 45 * dt, -dy / d * 45 * dt, e.r, false); e.moving = true; }
      else if (d > 300) { moveBody(e, dx / d * 40 * dt, dy / d * 40 * dt, e.r, false); e.moving = true; }
      if (d < 85 && e.cd < 1.5 && !e.blinked) { e.state = 'blink'; e.t = 0.35; sfx('warp', 0.6, 0.8); break; }
      if (e.cd <= 0) {
        const mins = G.enemies.filter(m => m.raisedBy === e && !m.dead).length;
        e.spell = mins < 2 && Math.random() < 0.45 ? 'raise' : 'orbs'; e.state = 'cast'; e.t = 0.95; e.cast = false;
        sfx('boss_roar', 0.35, e.spell === 'raise' ? 0.7 : 1.4);
      }
      break;
    case 'cast':
      faceTo(e, dx, dy);
      if (!e.cast && e.t < 0.3) { e.cast = true; e.spell === 'raise' ? raiseDead(e) : skullOrbs(e); }
      if (e.t <= 0) { e.state = 'hover'; e.cd = rand(2.2, 3.4); e.blinked = false; }
      break;
    case 'blink':
      if (e.t <= 0) {
        burst(e.x, e.y - 40, 30, ['#b56bff', '#1d1a2e', '#fff'], 180, 0.6, 3, 0, true);
        const z = G.zone, pts = z.spawnPts.filter(p => { const pd = dist(p.x, p.y, PL.x, PL.y); return pd > 220 && pd < 380; });
        const p = pick(pts.length ? pts : [{ x: clamp(e.x - dx * 1.5, 80, z.pw - 80), y: clamp(e.y - dy * 1.5, 120, z.ph - 60) }]);
        e.x = p.x; e.y = p.y; e.blinked = true; e.state = 'hover'; e.cd = Math.max(e.cd, 0.8);
        burst(e.x, e.y - 40, 30, ['#b56bff', '#1d1a2e', '#fff'], 180, 0.6, 3, 0, true);
      }
      break;
    case 'stagger': if (e.t <= 0) e.state = 'hover'; break;
  }
}
function skullOrbs(e) {
  const [fx, fy] = DV[e.face]; const sx = e.x + fx * 26, sy = e.y - 70;
  const a0 = Math.atan2(PL.y - 22 - sy, PL.x - sx);
  for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.42; G.arrows.push({ kind: 'skull', x: sx, y: sy, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, life: 3.4, dmg: udmg(), home: 1.6 }); }
  burst(sx, sy, 20, ['#b56bff', '#fff', '#ecd0ff'], 140, 0.5, 3, 0, true);
}
function raiseDead(e) {
  for (let i = 0; i < 2; i++) {
    const a = rand(0, 6.28), x = clamp(e.x + Math.cos(a) * 70, 60, G.zone.pw - 60), y = clamp(e.y + Math.sin(a) * 50, 100, G.zone.ph - 40);
    const s = spawnByType('skeleton', 0, x, y); s.minion = true; s.raisedBy = e; s.state = 'rise'; s.t = 0.6; s.hp = s.max = 3; s.piled = false; s.face = 'south';
    burst(x, y - 6, 26, ['#b56bff', '#3a2a4a', '#ede9d8'], 150, 0.6, 3, 120);
  }
  G.shake = Math.max(G.shake, 5);
}
function drawLich(e) {
  let im;
  if (e.state === 'cast') im = IMG[`lich_cast_${e.face}_${clamp(Math.floor((1 - e.t / 0.95) * 9), 0, 8)}`];
  else im = IMG[`lich_glide_${e.face}_${Math.floor(e.walkT * 9) % 9}`];
  im = im || IMG[`lich_${e.face}`] || IMG.lich_south; if (!im) return;
  shadow(e.x, e.y - 2, 22, 7, 0.35);
  const al = e.state === 'blink' ? Math.max(0.1, e.t / 0.35) : 1;
  drawChar('lich', im, e.x, e.y, { z: 8 + (e.bob || 0), flash: e.flash > 0, alpha: al });
  if (e.state === 'cast' && !e.cast) { const x = e.x - cam.x, y = e.y - 120 - cam.y; for (let i = 0; i < 6; i++) { const a = G.t * 4 + i * 1.047, r = 26 + Math.sin(G.t * 8) * 3; ctx.fillStyle = i % 2 ? '#ecd0ff' : '#b56bff'; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + 40 + Math.sin(a) * r * 0.4), 3, 3); } }
}
function drawSkullOrb(a) {
  const x = Math.round(a.x - cam.x), y = Math.round(a.y - cam.y);
  ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSprite('rgba(181,107,255,', 0.9), x - 16, y - 16, 32, 32); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1a0f24'; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.fillStyle = '#ecd0ff'; ctx.fillRect(x - 4, y - 4, 8, 6); ctx.fillRect(x - 2, y + 2, 4, 2);
  ctx.fillStyle = '#6b2fb0'; ctx.fillRect(x - 3, y - 2, 2, 2); ctx.fillRect(x + 1, y - 2, 2, 2);
  if (Math.random() < 0.6) G.parts.push({ x: a.x, y: a.y, vx: rand(-10, 10), vy: rand(-10, 10), g: 0, life: 0.3, max: 0.3, c: pick(['#b56bff', '#ecd0ff']), s: 2, glow: true });
}

/* ---------------- hooks ---------------- */
Object.assign(ENEMY_AI, { skeleton: updateSkeleton, wraith: updateWraith, lich: updateLich });
Object.assign(ENEMY_DRAW, { skeleton: drawSkeleton, wraith: drawWraith, lich: drawLich });
const _drawProjectileKind = drawProjectileKind;
drawProjectileKind = function (a) { if (a.kind === 'skull') { drawSkullOrb(a); return true; } return _drawProjectileKind(a); };
const _damageEnemy = damageEnemy;
damageEnemy = function (e, dmg, fx, fy) {
  if (e.type === 'wraith' && (e.state === 'hidden' || e.state === 'fade' || e.alpha < 0.35)) { floatText(e.x, e.y - 50, 'MISS', '#7dffb0'); return; }
  if (e.type === 'skeleton' && e.state === 'rise') return;
  _damageEnemy(e, dmg, fx, fy);
  if (e.type === 'skeleton' || e.type === 'lich' || e.type === 'wraith') burst(e.x, e.y - 24, 8, e.type === 'skeleton' ? ['#ede9d8', '#c7b99d'] : e.type === 'lich' ? ['#b56bff', '#ecd0ff'] : ['#7dffb0', '#1d1a2e'], 130, 0.35, 3);
  if (e.type === 'lich' && e.state === 'cast' && e.hp > 0 && Math.random() < 0.4) { e.state = 'stagger'; e.t = 0.35; }
  if (e.type === 'skeleton' && e.state === 'throw' && !e.thrown) { e.state = 'stagger'; e.t = 0.35; }
};
const _killEnemy2 = killEnemy;
killEnemy = function (e) {
  if (e.type === 'skeleton' && !e.piled && !e.risen && !e.minion) {   // first "death": it falls apart... but it's not done yet
    e.piled = true; e.state = 'pile'; e.t = 3.2; e.hp = e.max = 2; e.flash = 0; e.shake = 0;
    sfx('slime_die', 0.6, 1.7); sfx('block', 0.6, 0.6); burst(e.x, e.y - 30, 30, ['#ede9d8', '#c7b99d', '#fff', '#7fd8ff'], 200, 0.7, 3, 300);
    for (const b of G.bones) if (b.owner === e) b.owner = null;
    if (!G.flags.skelTip) { G.flags.skelTip = true; toast(t('skel_tip'), 4); }
    return;
  }
  if (e.type === 'skeleton') { for (const b of G.bones) if (b.owner === e) b.owner = null; burst(e.x, e.y - 14, 34, ['#ede9d8', '#c7b99d', '#fff'], 220, 0.8, 3, 300); }
  if (e.type === 'wraith') { burst(e.x, e.y - 40, 40, ['#7dffb0', '#c8ffe0', '#1d1a2e', '#fff'], 160, 1, 3, -80, true); sfx('warp', 0.6, 0.6); }
  if (e.type === 'lich') {
    burst(e.x, e.y - 50, 80, ['#b56bff', '#ecd0ff', '#fff', '#1d1a2e'], 260, 1.4, 4, -40, true); G.shake = 12; G.flash = 0.4; G.flashColor = '#b56bff'; sfx('boss_roar', 0.8, 1.1);
    for (const m of [...G.enemies]) if (m.raisedBy === e && !m.dead) { m.piled = true; _killEnemy2(m); }
    G.arrows = G.arrows.filter(a => a.kind !== 'skull');
    drop(e.x, e.y, 'coin', 18); drop(e.x, e.y, 'sapphire', 2); drop(e.x, e.y, 'ruby', 2); if (Math.random() < 0.6) drop(e.x, e.y, 'heart');
  }
  _killEnemy2(e);
};
const _updateProjectiles = updateProjectiles;
updateProjectiles = function (dt) {
  for (const a of G.arrows) if (a.kind === 'skull' && a.home > 0) {   // skull orbs curve toward you
    a.home -= dt; const dx = PL.x - a.x, dy = PL.y - 22 - a.y, l = Math.hypot(dx, dy) || 1, sp = Math.hypot(a.vx, a.vy);
    a.vx += (dx / l * sp - a.vx) * Math.min(1, dt * 1.6); a.vy += (dy / l * sp - a.vy) * Math.min(1, dt * 1.6);
  }
  _updateProjectiles(dt); updateBones(dt);
};
const _enterZone2 = enterZone;
enterZone = function (id, from) { G.bones = []; _enterZone2(id, from); };
const _drawPlayerArrows = drawPlayerArrows;
drawPlayerArrows = function () { _drawPlayerArrows(); for (const b of G.bones) drawBone(b); };
const _drawEnemyHp = drawEnemyHp;
drawEnemyHp = function (e) {
  if (e.type === 'lich') { if (e.hp < e.max) { const x = e.x - 20 - cam.x, y = e.y - 112 - cam.y; ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, 42, 5); ctx.fillStyle = '#b56bff'; ctx.fillRect(x, y, 40 * e.hp / e.max, 3); } return; }
  if (e.type === 'skeleton' && (e.state === 'pile' || e.state === 'rise')) return;
  if (e.type === 'wraith' && e.alpha < 0.5) return;
  _drawEnemyHp(e);
};
