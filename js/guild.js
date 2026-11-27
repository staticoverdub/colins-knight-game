/* =========================================================
   SLIMEBANE — GUILD & GEAR UPDATE
   economy rework · heart containers & pieces · armor & shields (Bramble's Forge)
   Adventurers' Guild with procedural side jobs · voiced townsfolk · Daegu easter eggs
   ========================================================= */

/* ---------------- voices on demand ---------------- */
const VO_LOADING = {};
function ensureVO(k) {
  const ko = LANG === 'ko', n = (ko ? 'ko_' : '') + k;
  if (AUD[n]) return Promise.resolve();
  return VO_LOADING[n] || (VO_LOADING[n] = loadAudio(n, `assets/audio/${ko ? 'voice_ko' : 'voice'}/${k}.mp3`));
}
function lazyVoice(k, stillWanted) {
  if (!VO[k] || !VO[k].lazy) return;
  if (AUD[(LANG === 'ko' ? 'ko_' : '') + k]) return;
  ensureVO(k).then(() => { if (stillWanted()) voice(k); });
}
function talk(spKey, k, onDone) {
  const v = !!VO[k]; openDialog(t(spKey), v ? vt(k) : t(k), onDone, v ? k : null);
  lazyVoice(k, () => G.dialog && G.dialog.vo === k);
}
function shopVoice(k) { if (AUD[(LANG === 'ko' ? 'ko_' : '') + k] || !VO[k].lazy) voice(k); else lazyVoice(k, () => G.state === 'shop' || G.state === 'guild'); }

/* ---------------- hearts: containers & pieces ---------------- */
const HC_ZONES = ['camp', 'swamp', 'caves', 'frost', 'volcano'];
function heartPieces() { let n = 0; for (const k in G.flags) if (k.startsWith('hp_') && G.flags[k]) n++; return n; }
function recalcHearts() {
  const old = G.maxHp;
  G.maxHp = 6 + 2 * ((G.heartsBought || 0) + HC_ZONES.filter(z => G.flags['hc_' + z]).length + Math.floor(heartPieces() / 4));
  if (G.maxHp > old) PL.hp = G.maxHp; return G.maxHp - old;
}
G.raise = [];   // big icons that float up when you earn a heart
function heartFanfare(kind, x, y) {
  G.raise.push({ kind, x, y, t: 0 });
  sfx('chest', 1, 1.15); sfx('heal', 0.8, 0.9); G.flash = 0.35; G.flashColor = '#ffd1dc';
  burst(x, y - 40, 40, ['#ff6b8a', '#ffd1dc', '#fff', '#ffd166'], 180, 1.1, 3, 40, true);
}
function grantPiece(key, x, y) {
  if (G.flags[key]) return; G.flags[key] = true;
  const n = heartPieces() % 4;
  const gained = recalcHearts();
  heartFanfare(n === 0 ? 'hcont' : 'hpiece', x, y);
  toast(n === 0 ? t('hpiece_full') : t('hpiece_got', n), 4);
  if (gained) PL.hp = G.maxHp; saveGame();
}
function grantContainer(zid, x, y) {
  if (G.flags['hc_' + zid]) return; G.flags['hc_' + zid] = true;
  recalcHearts(); PL.hp = G.maxHp; heartFanfare('hcont', x, y); toast(t('hcont_got'), 4); saveGame();
}
function retroHearts(savedZones) {   // older saves: give what was already earned
  const zs = savedZones || {};
  for (const id of HC_ZONES) { const z = zs[id]; if (z && (z.miniDone || z.bossDone)) G.flags['hc_' + id] = true; }
  for (const id in zs) (zs[id].chests || []).forEach((o, i) => { if (o) G.flags['hp_' + id + '_' + i] = true; });
  recalcHearts();
}
const _openChest = openChest;
openChest = function (ch) {
  _openChest(ch);
  const i = G.zone.chests.indexOf(ch); grantPiece('hp_' + G.zone.id + '_' + i, ch.x, ch.y - 30);
};
function checkBossHearts() {
  const z = G.zone; if (!z || !HC_ZONES.includes(z.id) || G.flags['hc_' + z.id]) return;
  if ((z.miniDone || z.bossDone) && (G.state === 'play' || G.state === 'victory') && !G.mini && !G.boss) grantContainer(z.id, PL.x, PL.y - 40);
}
// heart icons (drawn from the existing heart sprite, no extra art needed)
function makeHeartIcons() {
  const h = IMG.heart; if (!h) return;
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.fillStyle = '#ffd166'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.save(); g.translate(dx * 2, dy * 2); g.drawImage(tinted(h, '#ffd166', 'source-in', 'gold'), 0, 0, 32, 32); g.restore(); }
  g.drawImage(h, 0, 0, 32, 32); IMG.hcont = c;
  const p = document.createElement('canvas'); p.width = p.height = 32; const q = p.getContext('2d'); q.imageSmoothingEnabled = false;
  q.globalAlpha = 0.35; q.drawImage(h, 0, 0, 32, 32); q.globalAlpha = 1; q.save(); q.beginPath(); q.rect(0, 0, 16, 16); q.clip(); q.drawImage(c, 0, 0); q.restore();
  q.fillStyle = '#fff'; q.fillRect(15, 0, 2, 32); q.fillRect(0, 15, 32, 2); IMG.hpiece = p;
}
function drawRaise() {
  for (const r of G.raise) {
    const im = IMG[r.kind]; if (!im) continue; const k = Math.min(1, r.t / 0.5), s = 28 + 20 * k;
    ctx.globalAlpha = r.t > 2.2 ? Math.max(0, 1 - (r.t - 2.2) / 0.5) : 1;
    drawImg(im, PL.x - s / 2 - cam.x, PL.y - 96 - 30 * k - s / 2 - cam.y + Math.sin(G.t * 4) * 2, s, s); ctx.globalAlpha = 1;
  }
}

/* ---------------- economy: shop & forge ---------------- */
const PRICE = { potion: 40, steel: 800, flame: 2400, arrows: 30, bombs: 40 };
for (const it of SHOP) if (PRICE[it.id]) it.price = PRICE[it.id];
const HEART_PRICES = [300, 600, 1000];
{
  const h = SHOP.find(i => i.id === 'heart');
  Object.defineProperty(h, 'price', { get: () => HEART_PRICES[G.heartsBought || 0] || 1000 });
  h.args = () => [3 - (G.heartsBought || 0)];
  h.buy = () => { G.heartsBought = (G.heartsBought || 0) + 1; recalcHearts(); PL.hp = G.maxHp; };
}
const HERO_SHIELD = SHOP.splice(SHOP.findIndex(i => i.id === 'shield'), 1)[0];
const STORE = SHOP.slice();
const ARMOR = [{ k: null, mult: 1 }, { k: 'leather', mult: 0.75 }, { k: 'chain', mult: 0.5 }, { k: 'plate', mult: 0.3 }];
const FORGE = [
  { id: 'leather', name: 'it_leather', desc: 'it_leather_d', price: 700, icon: 'gear/leather', ok: () => (G.armor || 0) < 1, owned: () => (G.armor || 0) >= 1, buy: () => { G.armor = 1; } },
  { id: 'chain', name: 'it_chain', desc: 'it_chain_d', price: 1800, icon: 'gear/chain', ok: () => (G.armor || 0) < 2, owned: () => (G.armor || 0) >= 2, buy: () => { G.armor = 2; } },
  { id: 'plate', name: 'it_plate', desc: 'it_plate_d', price: 4800, icon: 'gear/plate', show: () => G.flags.act2, ok: () => (G.armor || 0) < 3, owned: () => (G.armor || 0) >= 3, buy: () => { G.armor = 3; } },
  { id: 'iron', name: 'it_iron', desc: 'it_iron_d', price: 900, icon: 'gear/ironshield', ok: () => (G.shield || 1) < 1.5, owned: () => (G.shield || 1) >= 1.5, buy: () => { G.shield = 1.5; } },
  Object.assign(HERO_SHIELD, { price: 3200, ok: () => (G.shield || 1) < 2, owned: () => (G.shield || 1) >= 2 })
];
let VENDOR = 'store';
const VEND_VO = { store: { greet: 's_greet', buy: 's_buy', poor: 's_poor', bye: 's_bye' }, forge: { greet: 'f_greet', buy: 'f_buy', poor: 'f_poor', bye: 'f_bye' } };
openShop = function (v) {
  VENDOR = v || 'store'; SHOP.length = 0; SHOP.push(...(VENDOR === 'forge' ? FORGE : STORE));
  G.state = 'shop'; $('shop').classList.remove('hidden'); $('touch').classList.add('off');
  $('shop').querySelector('.head img').src = VENDOR === 'forge' ? 'assets/art/npc/smith.png' : 'assets/art/shopkeeper/south.png';
  let gk;
  if (VENDOR === 'forge') { gk = !G.flags.forge ? 'f_greet' : pick(['f_greet', 'smith_1', 'smith_2', 'smith_3', 'smith_4']); G.flags.forge = true; }
  else { gk = G.flags.act2 && !G.flags.shop2 ? 's_act2' : 's_greet'; if (gk === 's_act2') G.flags.shop2 = true; }
  $('shopSay').textContent = vt(gk); $('shopTitle').textContent = t(VENDOR === 'forge' ? 'forge_title' : 'shop_title'); $('shopLeave').textContent = t('leave');
  shopVoice(gk); renderShop();
};
renderShop = function () {
  const box = $('shopItems'); box.innerHTML = '';
  SHOP.filter(it => !it.show || it.show()).forEach((it, i0) => {
    const i = SHOP.indexOf(it), b = document.createElement('button'); b.className = 'item'; const ok = it.ok();
    const tag = ok ? t('coins_n', it.price) : (it.owned && it.owned() ? t('owned') : t('sold_out'));
    b.innerHTML = `<img src="assets/art/${it.icon.includes('/') ? it.icon : 'items/' + it.icon}.png" alt=""><div><b>${IS_TOUCH ? '' : (i0 + 1) + '. '}${t(it.name)}</b><br>${t(it.desc, ...(it.args ? it.args() : []))}<br><span class="price${ok && G.coins < it.price ? ' poor' : ''}">${tag}</span></div>`;
    b.dataset.idx = i; b.disabled = !ok; b.onclick = () => buyItem(i); box.appendChild(b);
  });
  $('shopCoins').textContent = t('coins', G.coins);
};
buyItem = function (i) {
  const it = SHOP[i]; if (!it || !it.ok()) return; const vv = VEND_VO[VENDOR];
  if (G.coins < it.price) { shopVoice(vv.poor); $('shopSay').textContent = vt(vv.poor); sfx('blip', 0.5, 0.6); return; }
  G.coins -= it.price; it.buy(); sfx('buy'); shopVoice(vv.buy); $('shopSay').textContent = vt(vv.buy); renderShop(); saveGame();
};
closeShop = function () {
  $('shop').classList.add('hidden'); if (IS_TOUCH) $('touch').classList.remove('off');
  const k = VEND_VO[VENDOR].bye; subtitle(vt(k), 2); shopVoice(k);
  G.state = 'play'; G.useLock = 0.35; for (const k2 in P) P[k2] = false;
};
// armor: less damage taken (hearts can now be split into quarters)
const _hurtPlayer = hurtPlayer;
hurtPlayer = function (dmg, sx, sy, blockable) {
  const r = _hurtPlayer(dmg * ARMOR[G.armor || 0].mult, sx, sy, blockable);
  if (r === 'hit') { PL.hp = Math.round(PL.hp * 100) / 100; if (PL.hp <= 0.01 && !PL.dead) killPlayer(); }
  return r;
};

/* ---------------- the Adventurers' Guild ---------------- */
const QTIER = { forest1: 1, forest2: 2, camp: 3, forest3: 4, ruins: 5, caves: 6, frost: 7, volcano: 8, sky1: 9 };
const MAT = { slime: 'jelly', goblin: 'tooth', archer: 'tooth', bat: 'wing', wolf: 'pelt', imp: 'horn', shade: 'shadow', skeleton: 'bone', wraith: 'ecto' };
const LOST = ['locket', 'teddy', 'letter', 'spoon', 'apple'];
for (const m of new Set(Object.values(MAT))) PICK['m_' + m] = { img: 'mat_' + m, special: true };
for (const l of LOST) PICK['qi_' + l] = { img: 'li_' + l, special: true };
PICK.apple = { img: 'li_apple', special: true };
G.quests = { active: [], offers: [], done: 0 };
const monKey = (ty, v) => 'mn_' + (ty === 'slime' || ty === 'bat' ? ty + '_' + v : ty);
const qMon = q => t(monKey(q.ty, q.v)), qZone = q => t('z_' + q.z), qMat = q => t('mt_' + MAT[q.ty]), qItem = q => t('li_' + LOST[q.item]);
const qElite = q => _pipe('el_adj')[q.adj] + ' ' + _pipe('el_nick')[q.nick];
const qDone = q => q.got >= q.n;
function qFlavor(q) {
  if (q.k === 'hunt') return t('qh_' + (q.tpl % 3 + 1), qMon(q), q.n, qZone(q));
  if (q.k === 'gather') return t('qg_' + (q.tpl % 2 + 1), qMat(q), q.n);
  if (q.k === 'find') return t('qf_' + (q.tpl % 2 + 1), qItem(q), qZone(q));
  return t('qe_' + (q.tpl % 2 + 1), qElite(q), qZone(q));
}
function qShort(q) {
  if (q.k === 'hunt') return t('qt_hunt', qMon(q), Math.min(q.got, q.n), q.n);
  if (q.k === 'gather') return t('qt_gather', qMat(q), Math.min(q.got, q.n), q.n);
  if (q.k === 'find') return t('qt_find', qItem(q));
  return t('qt_elite', qElite(q));
}
function qIcon(q) {
  if (q.k === 'gather') return `assets/art/gear/mat_${MAT[q.ty]}.png`;
  if (q.k === 'find') return `assets/art/gear/li_${LOST[q.item]}.png`;
  if (q.ty === 'slime') return `assets/art/items/slime_${q.v === 'ice' ? 'blue' : q.v === 'fire' ? 'purple' : q.v}.png`;
  if (q.ty === 'bat') return `assets/art/act2/bat_${q.v}.png`;
  return `assets/art/${q.ty === 'shade' ? 'knight' : q.ty}/south.png`;
}
function questZones() { return Object.keys(QTIER).filter(z => G.visited.has(z) && SPAWNS[z]); }
function makeQuest() {
  const zones = questZones(); if (!zones.length) return null;
  const z = pick(zones), tier = QTIER[z], [ty, v] = pick(SPAWNS[z].filter(s => s[0] !== 'lich'));
  const r = Math.random(), k = r < 0.38 ? 'hunt' : r < 0.6 ? 'gather' : r < 0.8 ? 'find' : 'elite';
  const base = 20 + 14 * tier; let n = 1, rw;
  const avail = SPAWNS[z].filter(s => s[0] === ty && s[1] === v).reduce((a, s) => a + s[2], 0);
  if (k === 'hunt') { n = Math.min(4 + (Math.random() * 5 | 0), Math.max(2, avail * 2)); rw = base * n / 4; }
  else if (k === 'gather') { n = 3 + (Math.random() * 3 | 0); rw = base * n / 3 * 1.15; }
  else if (k === 'find') rw = base * 1.3; else rw = base * 2.5;
  return { id: Math.random().toString(36).slice(2, 9), k, z, ty, v, n, got: 0, who: Math.random() * 8 | 0, tpl: Math.random() * 6 | 0, item: Math.random() * LOST.length | 0, adj: Math.random() * 6 | 0, nick: Math.random() * 6 | 0, rw: Math.max(10, Math.round(rw / 5) * 5) };
}
function fillOffers() { const Q = G.quests; Q.offers = Q.offers.filter(Boolean); while (Q.offers.length < 3) { const q = makeQuest(); if (!q) break; Q.offers.push(q); } }
function questProgress(q, amt = 1) {
  if (qDone(q)) return; q.got += amt;
  if (qDone(q)) { toast(t('g_done_toast'), 4); sfx('chest', 0.8, 1.3); burst(PL.x, PL.y - 40, 26, ['#ffd166', '#fff', '#9aff9a'], 150, 0.8, 3, 40, true); }
  else floatText(PL.x, PL.y - 70, qShort(q), '#ffd166');
  saveGame();
}
// hunting & gathering progress
const _killEnemy = killEnemy;
killEnemy = function (e) {
  _killEnemy(e);
  for (const q of G.quests.active) {
    if (qDone(q)) continue;
    const same = e.type === q.ty && (q.ty !== 'slime' && q.ty !== 'bat' || e.v === q.v);
    if (q.k === 'hunt' && same && G.zone.id === q.z) questProgress(q);
    if (q.k === 'elite' && e.elite === q.id) { questProgress(q); toast(t('elite_down', qElite(q)), 3); drop(e.x, e.y, 'sapphire', 2); drop(e.x, e.y, 'ruby', 3); }
    if (q.k === 'gather' && MAT[e.type] === MAT[q.ty] && Math.random() < 0.6) { drop(e.x, e.y, 'm_' + MAT[q.ty]); G.pickups[G.pickups.length - 1].qid = q.id; }
  }
};
const _collectSpecial = collectSpecial;
collectSpecial = function (p) {
  if (p.kind === 'apple') { PL.hp = G.maxHp; sfx('heal', 1, 1.1); toast(t('egg_apple'), 4); burst(PL.x, PL.y - 30, 30, ['#ff3a3a', '#ffd166', '#fff', '#7be04f'], 120, 1, 3, -40, true); return; }
  if (p.kind.startsWith('m_') || p.kind.startsWith('qi_')) {
    const q = G.quests.active.find(q => q.id === p.qid) || G.quests.active.find(q => !qDone(q) && (p.kind === 'm_' + MAT[q.ty] && q.k === 'gather' || p.kind === 'qi_' + LOST[q.item] && q.k === 'find'));
    sfx('coin', 0.7, 1.4);
    if (p.kind.startsWith('qi_')) toast(t('got_item', t('li_' + p.kind.slice(3))), 3); else floatText(p.x, p.y - 24, t('got_mat', t('mt_' + p.kind.slice(2))), '#9fe0ff');
    if (q) questProgress(q);
    return;
  }
  return _collectSpecial(p);
};
// lost items & elite monsters appear when you enter their area
function questSpawns(id) {
  const z = G.zone;
  for (const q of G.quests.active) {
    if (q.z !== id || qDone(q)) continue;
    const pts = z.spawnPts.filter(p => dist(p.x, p.y, PL.x, PL.y) > 320); const p = pick(pts.length ? pts : z.spawnPts.length ? z.spawnPts : [{ x: z.pw / 2, y: z.ph / 2 }]);
    if (q.k === 'find') G.pickups.push({ kind: 'qi_' + LOST[q.item], qid: q.id, x: p.x + rand(-20, 20), y: p.y + rand(-20, 20), vx: 0, vy: 0, z: 0, vz: 0, t: 1 });
    if (q.k === 'elite') {
      const e = spawnByType(q.ty, q.v, p.x, p.y); if (!e) continue;
      e.elite = q.id; e.eliteName = qElite(q); e.hp = e.max = Math.ceil(e.max * 3 + 3); e.dmg = (e.dmg || 1) + 1; e.r = Math.round(e.r * 1.25);
      setTimeout(() => { if (G.zone === z && G.state === 'play') toast(t('elite_here', qElite(q)), 3.5); }, 3600);
    }
  }
}
const _drawEnemy = drawEnemy;
drawEnemy = function (e) {
  if (!e.elite) return _drawEnemy(e);
  const sx = e.x - cam.x, sy = e.y - cam.y, s = 1.35;
  const gr = ctx.createRadialGradient(sx, sy - 24, 4, sx, sy - 24, 54); gr.addColorStop(0, 'rgba(255,200,60,0.35)'); gr.addColorStop(1, 'rgba(255,120,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(sx - 54, sy - 78, 108, 108);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(s, s); ctx.translate(-sx, -sy); _drawEnemy(e); ctx.restore();
  txt(e.eliteName, sx, sy - 96 - (e.z || 0), 6, '#ffd166', 'center');
};

/* guild panel */
document.head.insertAdjacentHTML('beforeend', `<style>
#guild{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:calc(var(--u)*600);max-height:96%;overflow:auto;background:var(--panel);border:calc(var(--u)*4) solid var(--gold);box-shadow:0 0 0 calc(var(--u)*4) #000,0 calc(var(--u)*12) 0 rgba(0,0,0,.5);padding:calc(var(--u)*12);font-size:calc(var(--u)*8);box-sizing:border-box}
#guild .head{display:flex;gap:calc(var(--u)*10);align-items:center;margin-bottom:calc(var(--u)*6)}
#guild .head img{width:calc(var(--u)*52);height:calc(var(--u)*52);image-rendering:pixelated;background:var(--panel2);border:calc(var(--u)*2) solid #000}
#guild h2{margin:0 0 calc(var(--u)*5);font-size:calc(var(--u)*12);color:var(--gold)}
#guild h3{margin:calc(var(--u)*6) 0 calc(var(--u)*4);font-size:calc(var(--u)*8);color:#9fe0ff}
#gSay{margin:0;line-height:1.6;color:#ddd}
.qc{display:flex;gap:calc(var(--u)*8);align-items:center;background:var(--panel2);border:calc(var(--u)*2) solid #000;padding:calc(var(--u)*4) calc(var(--u)*6);margin-bottom:calc(var(--u)*4);line-height:1.5}
.qc.done{border-color:#5fd35f}
.qc img{width:calc(var(--u)*32);height:calc(var(--u)*32);image-rendering:pixelated;flex:none;object-fit:contain}
.qc .tx{flex:1;min-width:0} .qc .tx b{color:#fff} .qc .tx i{font-style:normal;color:#bbb;font-size:calc(var(--u)*7)}
.qc .kd{color:#ff9a5a;margin-right:calc(var(--u)*4)} .qc .rw{color:var(--gold);white-space:nowrap;text-align:right;font-size:calc(var(--u)*7)}
.qc button{font-size:calc(var(--u)*7);padding:calc(var(--u)*5) calc(var(--u)*7);border:0;color:#fff;background:#3a8a3a;box-shadow:0 calc(var(--u)*3) 0 #1f4f1f;flex:none}
.qc button.drop{background:#7a3a3a;box-shadow:0 calc(var(--u)*3) 0 #4a1f1f}
.qc button:disabled{opacity:.4}
.qempty{color:#888;padding:calc(var(--u)*4)}
#guild .foot{display:flex;justify-content:space-between;align-items:center;gap:calc(var(--u)*8);margin-top:calc(var(--u)*6)}
#gCoins{color:var(--gold);font-size:calc(var(--u)*10)} #gKeys{color:#777;font-size:calc(var(--u)*6);flex:1;text-align:center}
#gReroll,#gLeave{font-size:calc(var(--u)*8);padding:calc(var(--u)*7) calc(var(--u)*10);border:0;color:#fff}
#gReroll{background:#3a5a9a;box-shadow:0 calc(var(--u)*4) 0 #1f2f5a} #gLeave{background:#c44;box-shadow:0 calc(var(--u)*4) 0 #7a2222}
body.ko #guild{font-size:calc(var(--u)*10)} body.ko .qc .tx i{font-size:calc(var(--u)*9)}
.item .price.poor{color:#c66}
</style>`);
$('shop').insertAdjacentHTML('afterend', `<div id="guild" class="hidden"><div class="head"><img src="assets/art/npc/rook.png" alt=""><div><h2 id="gTitle"></h2><p id="gSay"></p></div></div>
<h3 id="gActiveH"></h3><div id="gActive"></div><h3 id="gOffersH"></h3><div id="gOffers"></div>
<div class="foot"><span id="gCoins"></span><span id="gKeys"></span><button id="gReroll"></button><button id="gLeave"></button></div></div>`);
const REROLL = 10;
function openGuild() {
  G.state = 'guild'; $('guild').classList.remove('hidden'); $('touch').classList.add('off');
  let k; if (!questZones().length) k = 'r_none'; else if (!G.flags.rook) { k = 'r_greet'; G.flags.rook = true; } else k = 'r_hi';
  fillOffers(); $('gSay').textContent = vt(k); shopVoice(k); renderGuild();
}
function closeGuild() {
  $('guild').classList.add('hidden'); if (IS_TOUCH) $('touch').classList.remove('off');
  G.state = 'play'; G.useLock = 0.35; for (const k in P) P[k] = false; saveGame();
}
function qCard(q, i, active) {
  const d = qDone(q), who = _pipe('who')[q.who];
  const btn = active ? (d ? `<button data-a="turn" data-i="${i}">${t('g_turnin')}</button>` : `<button class="drop" data-a="drop" data-i="${i}">${t('g_drop')}</button>`)
    : `<button data-a="take" data-i="${i}" ${G.quests.active.length >= 3 ? 'disabled' : ''}>${IS_TOUCH ? '' : (i + 1) + '. '}${t('g_accept')}</button>`;
  const prog = active ? (d ? `<b style="color:#7f7">${t('g_ready')}</b>` : qShort(q)) : qShort(q).replace(/\s+0\/(\d+)$/, '  x$1');
  return `<div class="qc${active && d ? ' done' : ''}"><img src="${qIcon(q)}" alt=""><div class="tx"><span class="kd">${t('qk_' + q.k)}</span><b>${prog}</b>  <span style="color:#9fe0ff">${qZone(q)}</span><br><i>"${qFlavor(q)}" - ${who}</i></div><div class="rw">${t('g_reward', q.rw)}${(G.quests.done + 1) % 3 === 0 && !active && questPiecesLeft() ? '<br>' + t('g_piece') : ''}</div>${btn}</div>`;
}
function questPiecesLeft() { let n = 0; for (let i = 1; i <= 8; i++) if (!G.flags['hp_q' + i]) n++; return n; }
function renderGuild() {
  const Q = G.quests;
  $('gTitle').textContent = t('g_title'); $('gActiveH').textContent = t('g_active', Q.active.length); $('gOffersH').textContent = t('g_offers');
  $('gActive').innerHTML = Q.active.length ? Q.active.map((q, i) => qCard(q, i, true)).join('') : `<div class="qempty">${t('g_noactive')}</div>`;
  $('gOffers').innerHTML = Q.offers.length ? Q.offers.map((q, i) => qCard(q, i, false)).join('') : `<div class="qempty">${t('g_none')}</div>`;
  $('gCoins').textContent = t('coins', G.coins); $('gKeys').textContent = IS_TOUCH ? '' : t('g_keys');
  $('gReroll').textContent = t('g_reroll', REROLL); $('gReroll').disabled = !questZones().length; $('gLeave').textContent = t('leave');
}
function guildAct(a, i) {
  const Q = G.quests;
  if (a === 'take') {
    if (Q.active.length >= 3) { $('gSay').textContent = t('g_full'); sfx('blip', 0.5, 0.6); return; }
    const q = Q.offers[i]; if (!q) return; Q.active.push(q); Q.offers.splice(i, 1); fillOffers(); sfx('buy', 0.8, 1.2);
    $('gSay').textContent = vt('r_accept'); shopVoice('r_accept');
  } else if (a === 'drop') { Q.active.splice(i, 1); sfx('blip', 0.5, 0.7); }
  else if (a === 'turn') {
    const q = Q.active[i]; if (!q || !qDone(q)) return; Q.active.splice(i, 1); Q.done++;
    G.coins += q.rw; sfx('buy'); sfx('coin', 0.8, 0.8); $('gSay').textContent = vt('r_done') + '  ' + t('g_paid', q.rw); shopVoice('r_done');
    if (Q.done % 3 === 0) for (let n = 1; n <= 8; n++) if (!G.flags['hp_q' + n]) { setTimeout(() => grantPiece('hp_q' + n, PL.x, PL.y - 30), 400); break; }
  } else if (a === 'reroll') {
    if (G.coins < REROLL) { $('gSay').textContent = vt('s_poor'); return; }
    G.coins -= REROLL; Q.offers = []; fillOffers(); sfx('blip', 0.6, 1.3);
  }
  renderGuild(); saveGame();
}
$('guild').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.id === 'gLeave') return closeGuild(); if (b.id === 'gReroll') return guildAct('reroll'); if (b.dataset.a) guildAct(b.dataset.a, +b.dataset.i); });
function guildKey(e) {
  if (/^Digit[1-3]$/.test(e.code)) guildAct('take', +e.code.slice(5) - 1);
  else if (e.code === 'KeyT') { const i = G.quests.active.findIndex(qDone); if (i >= 0) guildAct('turn', i); }
  else if (e.code === 'KeyR') guildAct('reroll');
  else if (['Escape', 'KeyE', 'Enter', 'KeyQ', 'Space'].includes(e.code)) closeGuild();
}
// quest tracker on the HUD
function drawQuestHUD() {
  const A = G.quests.active; if (!A.length || G.state === 'cine') return;
  const y0 = 6 + 78 + heartRowOffset() + 4, lh = 12;
  ctx.font = fontFor(6); let w = 0; const rows = A.map(q => { const s = qDone(q) ? t('qk_' + q.k) + ': ' + t('g_ret') : qShort(q); w = Math.max(w, ctx.measureText(s).width); return [s, q]; });
  hudPanel(6, y0, Math.ceil(w) + 22, rows.length * lh + 8, 0.6); G.toastY = Math.max(112, y0 + rows.length * lh + 16);
  rows.forEach(([s, q], i) => { const here = q.z === G.zone.id; const c = qDone(q) ? '#7f7' : here ? '#ffd166' : '#ddd'; ctx.fillStyle = c; ctx.fillRect(12, y0 + 8 + i * lh, 3, 3); txt(s, 19, y0 + 5 + i * lh, 6, c, 'left', false); });
}

/* ---------------- town additions: guild hall, forge, easter eggs ---------------- */
const _layoutTown = layoutTown;
layoutTown = function (z, c, R) {
  _layoutTown(z, c, R);
  addProp(z, 'guildboard', 1290, 446, 1, 0, { rect: [1262, 430, 1318, 446], light: 'lamp' });
  addProp(z, 'rook', 1352, 458, 1, 14, { npc: true }); z.interact.push({ x: 1352, y: 458, r: 62, kind: 'npc', id: 'rook' }); z.interact.push({ x: 1290, y: 450, r: 60, kind: 'npc', id: 'rook' });
  addProp(z, 'sign', 900, 468, 1, 10); z.interact.push({ x: 900, y: 468, r: 46, kind: 'sign', key: 'sign_seomun' });
  const ab = z.props.find(p => p.cut && p.x === 1980 && p.y === 700); if (ab) { ab.egg = 'apple'; ab.img = 'berrybush'; }
};
const _layoutAct2Extras = layoutAct2Extras;
layoutAct2Extras = function (z, c, R) {
  _layoutAct2Extras(z, c, R);
  const egg = { volcano: 'sign_daeprica', sky1: 'sign_83' }[z.id];
  if (egg) { const y = z.ph - 330, x = clamp(z.pathPx(y) - 120, 80, z.pw - 80); addProp(z, z.id === 'volcano' ? 'v_sign' : 'sign', x, y, z.id === 'volcano' ? 2 : 1, 10); z.interact.push({ x, y, r: 50, kind: 'sign', key: egg }); }
};
if (ZDEF.sky1 && ZDEF.sky1.npc) ZDEF.sky1.npc[2].push('sage_4');
function eggCut(p) { if (p.egg === 'apple') { drop(p.x, p.y - 8, 'apple'); sfx('chest', 0.5, 1.6); } }
// townsfolk talk (now voiced!)
talkNPC = function (it) {
  const f = G.flags;
  if (it.id === 'elder') return elderTalk();
  if (it.id === 'rook') return openGuild();
  if (it.id === 'smith') return openShop('forge');
  if (it.id === 'guard') {
    if (!f.guard) { f.guard = true; return openDialog(t('sp_guard'), vt('g_gate'), null, 'g_gate'); }
    if (f.act2 && !f.guard2) { f.guard2 = true; return openDialog(t('sp_guard'), vt('g_act2'), null, 'g_act2'); }
    return talk('sp_guard', pick(['guard_1', 'guard_2', 'guard_3']));
  }
  if (it.id === 'kid') return talk('sp_pip', pick(['kid_1', 'kid_2', IS_TOUCH ? 'kid_3t' : 'kid_3k', 'kid_4', 'kid_5', 'kid_8', 'kid_9', ...(f.act2 ? ['kid_6', 'kid_7'] : [])]));
  if (it.id === 'baker') {
    const fed = PL.hp < G.maxHp; PL.hp = G.maxHp; if (fed) { sfx('heal', 0.7); burst(PL.x, PL.y - 30, 20, ['#ffd166', '#fff', '#ff8fa8'], 90, 0.9, 3, -60, true); }
    return talk('sp_baker', fed ? 'baker_1' : pick(['baker_2', 'baker_3', 'baker_4']));
  }
  if (it.id === 'story') { f.story = ((f.story || 0) % 6) + 1; return talk('sp_story', 'story_' + f.story); }
  if (it.lines) { it.n = ((it.n || 0) % it.lines.length) + 1; return talk(it.sp, it.lines[it.n - 1]); }
};
// warm up the voices of whoever you walk up to
const NPC_LINES = { guard: ['guard_1', 'guard_2', 'guard_3'], kid: ['kid_1', 'kid_2', 'kid_3t', 'kid_3k', 'kid_4', 'kid_5', 'kid_6', 'kid_7', 'kid_8', 'kid_9'], baker: ['baker_1', 'baker_2', 'baker_3', 'baker_4'], story: ['story_1', 'story_2', 'story_3', 'story_4', 'story_5', 'story_6'], smith: ['f_greet', 'f_buy', 'f_poor', 'f_bye', 'smith_1', 'smith_2', 'smith_3', 'smith_4'], rook: ['r_greet', 'r_hi', 'r_accept', 'r_done', 'r_none'], elder: ['elder_after_seed'] };
let lastNear = null;
function prefetchNear() {
  const it = G.nearIt; if (!it || it === lastNear) return; lastNear = it;
  if (it.kind === 'npc') (NPC_LINES[it.id] || it.lines || []).forEach(k => VO[k] && ensureVO(k));
}

/* ---------------- easter eggs ---------------- */
let typed = '';
addEventListener('keydown', e => {
  if (G.state !== 'play' || e.key.length !== 1) return; typed = (typed + e.key.toUpperCase()).slice(-5);
  if (typed === 'DAEGU') { typed = ''; daeguFighting(); }
});
function daeguFighting() {
  sfx('title_impact', 0.6, 1.2); G.flash = 0.3; G.flashColor = '#fff';
  for (let i = 0; i < 6; i++) setTimeout(() => burst(PL.x + rand(-180, 180), PL.y - rand(80, 200), 40, ['#ff3a3a', '#3a6aff', '#fff', '#ffd166'], 200, 1.2, 3, 80, true), i * 220);
  if (!G.flags.egg83) { G.flags.egg83 = true; G.coins += 83; saveGame(); }
  toast(t('egg_daegu'), 5);
}
const petCount = {};
const _petPet = petPet;
petPet = function (p) {
  _petPet(p);
  const c = petCount[p.key] || (petCount[p.key] = { n: 0, t: 0 }); const now = G.t;
  c.n = now - c.t < 3 ? c.n + 1 : 1; c.t = now;
  if (c.n === 10) {
    c.n = 0; toast(t(p.key === 'maki' ? 'egg_loaf' : 'egg_scream'), 3.5); p.happy = 4;
    burst(p.x, p.y - 30, 50, p.key === 'maki' ? ['#c9d6e8', '#8a9ab0', '#fff', '#ff8fa8'] : ['#ffb36b', '#ff7a2a', '#fff', '#ff8fa8'], 200, 1.2, 3, -20, true);
    sfx(p.key === 'maki' ? 'heal' : 'boss_roar', 0.5, p.key === 'maki' ? 1.6 : 2.2);
  }
};
function nameEgg() {
  const n = (G.name || '').trim().toUpperCase();
  const k = { MAKI: 'egg_maki', '마키': 'egg_maki', RYOSHI: 'egg_ryoshi', '료시': 'egg_ryoshi', COLIN: 'egg_colin', '콜린': 'egg_colin' }[n];
  if (k) toast(t(k), 4.5);
  if (n === 'DAEGU' || n === '대구') daeguFighting();
}

/* ---------------- hooks into the engine ---------------- */
const _enterZone = enterZone;
enterZone = function (id, from) {
  _enterZone(id, from); PL.aim = null; G.raise = [];
  questSpawns(id);
  if (id === 'town') { fillOffers(); ['r_greet', 'r_hi', 'f_greet'].forEach(ensureVO); }
};
const _updatePickups = updatePickups;
updatePickups = function (dt) {
  _updatePickups(dt); checkBossHearts(); prefetchNear();
  for (const r of G.raise) r.t += dt; G.raise = G.raise.filter(r => r.t < 2.7);
};
const _drawHUD2 = drawHUD2;
drawHUD2 = function () { _drawHUD2(); drawQuestHUD(); };
const _saveGame = saveGame;
saveGame = function () {
  _saveGame();
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!s) return; s.armor = G.armor || 0; s.quests = G.quests; s.v = 2; localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { }
};
const _applySave = applySave;
applySave = function (s) {
  _applySave(s);
  G.armor = s.armor || 0; G.quests = s.quests || { active: [], offers: [], done: 0 };
  G.quests.offers = G.quests.offers || []; G.quests.active = G.quests.active || [];
  retroHearts(s.zones); PL.hp = G.maxHp;
};
const _startGame = startGame;
startGame = function (sv) { _startGame(sv); setTimeout(nameEgg, 3000); };

/* ---------------- assets ---------------- */
const GEAR = ['leather', 'chain', 'plate', 'ironshield'];
const _act2Manifest = act2Manifest;
act2Manifest = function (m) {
  _act2Manifest(m);
  m.rook = 'assets/art/npc/rook.png'; m.guildboard = 'assets/art/buildings/guildboard.png';
  for (const g of GEAR) m['gear_' + g] = `assets/art/gear/${g}.png`;
  for (const k of new Set(Object.values(MAT))) m['mat_' + k] = `assets/art/gear/mat_${k}.png`;
  for (const l of LOST) m['li_' + l] = `assets/art/gear/li_${l}.png`;
  if (typeof undeadManifest === 'function') undeadManifest(m);
};
const _act2BotKeys = act2BotKeys;
act2BotKeys = function () { return [..._act2BotKeys(), 'rook', 'guildboard', ...(typeof undeadBotKeys === 'function' ? undeadBotKeys() : [])]; };
const _act2AfterLoad = act2AfterLoad;
act2AfterLoad = function () { _act2AfterLoad(); makeHeartIcons(); if (typeof undeadAfterLoad === 'function') undeadAfterLoad(); };
const _drawWorld = drawWorld;
drawWorld = function () { _drawWorld(); if (G.raise.length) drawRaise(); };
const _drawHUD2b = drawHUD2;
drawHUD2 = function () { G.toastY = 112; _drawHUD2b(); };
