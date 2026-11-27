/* =====================================================================
   THE CHRONICLE
   Wendel, a wandering bard, quietly follows the knight and writes a
   storybook of *this* playthrough: the real days it was played on, the
   lands reached, every boss (and how many tries it took), close calls,
   falls, bounties, gear, pets and silly moments. Big moments are
   "painted" - the live game frame is captured (without the HUD), given a
   storybook ink-wash and pasted into the book. Read it from the pause
   menu; any page can be shared as an image.
   Costs nothing while playing: a cheap check 5x per second, and a single
   small canvas copy when something happens.
   ===================================================================== */

Object.assign(STR, {
  ch_btn: ['CHRONICLE', '모험 연대기'],
  ch_title: ['The Chronicle of {0}', '{0}의 모험 연대기'],
  ch_by: ['as witnessed and written down by Wendel, a wandering bard', '방랑 시인 웬델이 직접 보고 적다'],
  ch_begun: ['Begun {0}', '{0} 처음 적음'],
  ch_pages: ['{0} pages so far', '지금까지 {0}쪽'],
  ch_day: ['Day {0}', '{0}일째'],
  ch_prev: ['<', '<'], ch_next: ['>', '>'],
  ch_share: ['SHARE PAGE', '페이지 공유'], ch_close: ['CLOSE', '닫기'], ch_saved: ['Page saved!', '페이지 저장 완료!'],
  ch_notice: ['A wandering bard has started writing down your story...  (Pause > Chronicle)', '방랑 시인이 당신의 이야기를 적기 시작했다... (일시정지 > 모험 연대기)'],
  ch_note: ['the bard takes a note...', '시인이 무언가를 적는다...'],
  ch_keys: ['< > turn pages   ESC close', '< > 넘기기   ESC 닫기'],

  chp_start: ['On {1}, a young knight named {0} set out from Treetown with a humble sword, three hearts, and an enormous amount of courage. Nobody knew yet what kind of story this would become.',
    '{1}, {0}이라는 이름의 젊은 기사가 보잘것없는 검 한 자루와 하트 세 개, 그리고 엄청난 용기를 품고 트리타운을 떠났다. 이 이야기가 어떻게 될지는 아직 아무도 몰랐다.'],
  chp_retro: ['Wendel the bard arrived late to this tale. By the time the quill touched paper, {0} had already explored {1} lands and defeated {2} monsters. The rest, Wendel promised, would be written down properly.',
    '방랑 시인 웬델은 이 이야기에 조금 늦게 도착했다. 깃펜이 종이에 닿았을 때 {0}은(는) 이미 {1}곳의 땅을 탐험하고 몬스터 {2}마리를 물리친 뒤였다. 나머지는 꼭 제대로 적겠다고 웬델은 약속했다.'],
  chp_day: ['The sun rose over {1}, and {0} picked up the sword once more.|A new day! {0} ate a big breakfast and marched back into {1}.|{0} returned to {1}, well rested and ready for trouble.',
    '{1} 위로 해가 떴고, {0}은(는) 다시 검을 들었다.|새로운 날! {0}은(는) 아침을 든든히 먹고 다시 {1}(으)로 향했다.|푹 쉰 {0}이(가) 말썽을 찾아 {1}(으)로 돌아왔다.'],
  chp_zone: ['{0} reached {1} for the first time. {2}', '{0}이(가) 처음으로 {1}에 도착했다. {2}'],
  chz_forest1: ['The trees leaned close together, as if they were gossiping about the new knight.', '나무들이 바짝 붙어 서서, 새로 온 기사에 대해 수군거리는 것 같았다.'],
  chz_forest2: ['The whole sky turned orange, and for one moment {0} forgot to be scared.', '하늘 전체가 주황빛으로 물들었고, 잠깐 동안 {0}은(는) 무서운 것도 잊어버렸다.'],
  chz_camp: ['It smelled like old socks and drums. Mostly drums.', '낡은 양말 냄새와 북소리가 가득했다. 주로 북소리.'],
  chz_forest3: ['It was quiet. Too quiet. Something without any skin was watching.', '조용했다. 너무 조용했다. 피부가 없는 무언가가 지켜보고 있었다.'],
  chz_ruins: ['Old stones creaked and whispered, and somewhere in the dark, bones were rattling.', '오래된 돌들이 삐걱대며 속삭였고, 어둠 어딘가에서 뼈가 달그락거렸다.'],
  chz_swamp: ['The mud bubbled. Something enormous and gooey was waiting.', '진흙이 부글거렸다. 거대하고 끈적한 무언가가 기다리고 있었다.'],
  chz_caves: ['Crystals glittered in every color, bright enough to read a book by.', '온갖 색의 수정이 반짝였다. 책을 읽어도 될 만큼 밝았다.'],
  chz_frost: ["The wind howled like a wolf. Possibly because of all the wolves.", '바람이 늑대처럼 울부짖었다. 아마 진짜 늑대들 때문이었을 것이다.'],
  chz_volcano: ['It was so hot that armor started to feel like a frying pan.', '너무 뜨거워서 갑옷이 프라이팬처럼 느껴질 정도였다.'],
  chz_sky1: ['Above the clouds! Far below, Treetown looked as small as a toy.', '구름 위다! 저 아래 트리타운이 장난감처럼 작아 보였다.'],
  chz_sky2: ['The castle loomed, dark and cold. At the very top, someone was waiting.', '어둡고 차가운 성이 우뚝 솟아 있었다. 맨 꼭대기에서 누군가가 기다리고 있었다.'],
  chp_first: ['Here, {0} won a very first battle against {1}.', '이곳에서 {0}은(는) {1}과(와)의 첫 싸움에서 이겼다.'],
  chf_skeleton: [' One of them threw its own arm. Rude.', ' 그중 하나는 자기 팔을 던졌다. 무례하게.'],
  chf_wraith: [' It came from behind. Wraiths always do.', ' 그것은 뒤에서 나타났다. 망령은 늘 그렇다.'],
  chf_lich: [' The lich was extremely upset about it.', ' 리치는 그 일로 몹시 화가 났다.'],
  chf_imp: [' It giggled the entire time.', ' 그 녀석은 내내 낄낄거렸다.'],
  chp_boss: ['{0} faced {1}.', '{0}은(는) {1}에게 맞섰다.'],
  chb_0: [' And won on the very first try!', ' 그리고 단 한 번 만에 이겼다!'],
  chb_1: [' It took one fall and one more try, but {0} won.', ' 한 번 쓰러졌지만 다시 일어나 결국 이겼다.'],
  chb_n: [' {0} was knocked down {1} times, and got back up {1} times. Then, at last: victory.', ' {1}번 쓰러지고, {1}번 다시 일어났다. 그리고 마침내 승리!'],
  chb_low: [' By the end, only a sliver of a heart was left. The bard had to sit down.', ' 끝났을 때 남은 하트는 겨우 한 조각. 시인은 주저앉아야 했다.'],
  chb_full: [' Not a single scratch!', ' 상처 하나 없이!'],
  chp_dk: [' Treetown would sing about this one for a hundred years.', ' 트리타운은 이 일을 백 년 동안 노래할 것이다.'],
  chp_elite: ["Captain Rook's WANTED poster came true: {0} brought down the infamous {1} and collected the bounty.", '룩 대장의 현상수배 전단이 현실이 되었다. {0}이(가) 악명 높은 {1}을(를) 쓰러뜨리고 현상금을 받았다.'],
  chp_close: ['With barely a sliver of heart left, {0} escaped from {1}. The bard is still shaking.', '하트가 겨우 한 조각 남은 채로 {0}은(는) {1}에게서 빠져나왔다. 시인은 아직도 떨고 있다.'],
  chp_fall: ['Here, {0} was defeated by {1}. But knights of Treetown always get back up.', '이곳에서 {0}은(는) {1}에게 쓰러졌다. 하지만 트리타운의 기사는 언제나 다시 일어난다.'],
  chp_falls: ['{0} fell here {2} times ({1} had a lot to do with it). But knights of Treetown always get back up.', '{0}은(는) 이곳에서 {2}번이나 쓰러졌다 ({1} 탓이 컸다). 하지만 트리타운의 기사는 언제나 다시 일어난다.'],
  chp_sword: ['{0} bought the {1}. It was heavy, bright and absolutely wonderful.', '{0}은(는) {1}을(를) 샀다. 무겁고, 반짝이고, 정말 멋졌다.'],
  chp_armor: ['After a lot of saving, {0} bought {1} from Bramble\'s Forge. "Fits like a dream!" said Bramble.', '열심히 모은 끝에 {0}은(는) 브램블의 대장간에서 {1}을(를) 샀다. "꼭 맞는구먼!" 브램블이 말했다.'],
  chp_shield: ['{0} strapped on a brand new {1}. Arrows were going to have a much harder time now.', '{0}은(는) 새 {1}을(를) 찼다. 이제 화살들이 꽤 고생하게 될 것이다.'],
  chp_heart: ["{0}'s heart grew stronger. {1} hearts now!", '{0}의 마음이 더 강해졌다. 이제 하트가 {1}개!'],
  chp_pet_maki: ['Maki the mackerel tabby decided to come along. Mostly to supervise.', '고등어 태비 고양이 마키가 따라나서기로 했다. 주로 감독하려고.'],
  chp_pet_ryoshi: ['Ryoshi the shiba joined the quest, tail wagging like a flag.', '시바견 료시가 깃발처럼 꼬리를 흔들며 모험에 합류했다.'],
  chp_act2: ['CHAPTER II. The Goblinslime was gone, but a darker shadow fell over Treetown. A knight in black armor had appeared, and the adventure of {0} was only half finished.',
    '제2장. 고블린슬라임은 사라졌지만, 더 어두운 그림자가 트리타운을 덮었다. 검은 갑옷의 기사가 나타났고, {0}의 모험은 아직 절반밖에 끝나지 않았다.'],
  chp_jobs: ['{0} finished job number {1} for Captain Rook. The Guild was starting to talk about this knight.', '{0}은(는) 룩 대장의 의뢰를 {1}개째 끝냈다. 길드 사람들이 이 기사 이야기를 하기 시작했다.'],
  chp_egg: ['For reasons nobody understood, {0} shouted "DAEGU!" at the sky. The sky answered with fireworks.', '아무도 이유를 몰랐지만, {0}은(는) 하늘을 향해 "대구!"라고 외쳤다. 하늘은 불꽃놀이로 대답했다.'],
  chp_won: ['And so it was done. {0} saved Treetown, and Wendel the bard finally put down the quill. For now. THE END.', '그렇게 모든 것이 끝났다. {0}이(가) 트리타운을 구했고, 방랑 시인 웬델은 마침내 깃펜을 내려놓았다. 일단은. 끝.'],
  ch_tally: ['THE TALLY', '기록'],
  ch_t_days: ['Days of adventure', '모험한 날'], ch_t_kills: ['Monsters defeated', '물리친 몬스터'], ch_t_fav: ['Favorite foe', '가장 많이 잡은 적'],
  ch_t_falls: ['Times knocked down', '쓰러진 횟수'], ch_t_coins: ['Coins earned', '번 코인'], ch_t_pets: ['Pets given to Maki & Ryoshi', '마키와 료시 쓰다듬기'],
  ch_t_time: ['Time played', '플레이 시간'], ch_t_potions: ['Potions gulped', '마신 물약'],
  ch_tally_p: ['Wendel counts very carefully.', '웬델은 아주 꼼꼼하게 센다.']
});

const CH_KEY = 'slimebane_chron', CH_IMG_KEY = 'slimebane_chron_img', CH_MAX_IMG = 22;
let CH_PAGE = 0, CH = null, CH_IMGS = {}, CH_SNAPS = [], CH_NOTE = 0, CH_TICK = 0, CH_CAND = null, CH_CAND_T = 0, CH_CC = null;
const chToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const chDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(LANG === 'ko' ? 'ko-KR' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }); };
const CH_BOSS = { swamp: 'bn_slime', camp: 'bn_grukk', caves: 'bn_golem', frost: 'bn_yeti', volcano: 'bn_dragon', sky2: 'bn_dk' };

function chLoad() {
  try { CH = JSON.parse(localStorage.getItem(CH_KEY)); CH_IMGS = JSON.parse(localStorage.getItem(CH_IMG_KEY)) || {}; } catch (e) { CH = null; CH_IMGS = {}; }
  if (!CH || !Array.isArray(CH.log)) CH = null;
}
function chSave() { try { if (CH) localStorage.setItem(CH_KEY, JSON.stringify(CH)); } catch (e) { } }
function chSaveImgs() {
  for (let tries = 0; tries < 6; tries++) {
    try { localStorage.setItem(CH_IMG_KEY, JSON.stringify(CH_IMGS)); return; } catch (e) { if (!chPrune(true)) return; }
  }
}
// keep the book's pictures under budget: drop the least important, oldest first
function chPrune(force) {
  const ids = Object.keys(CH_IMGS); if (!ids.length || (!force && ids.length <= CH_MAX_IMG)) return false;
  const rank = id => { const e = CH.log.find(x => x.img === id); return e ? ({ boss: 3, won: 3, elite: 2, start: 2, act2: 2 }[e.k] || 1) * 1e6 + e.id : 0; };
  ids.sort((a, b) => rank(a) - rank(b));
  const drop = ids[0]; delete CH_IMGS[drop]; for (const e of CH.log) if (e.img === drop) e.img = null;
  chSave(); return true;
}
function chSnapshotState() {
  return { sword: G.sword || 1, armor: G.armor || 0, shield: G.shield || 1, hearts: Math.round(G.maxHp / 2), pet: G.pet || null, act2: !!G.flags.act2, jobs: (G.quests && G.quests.done) || 0, coins: G.coins || 0, egg: !!G.flags.egg83, won: !!G.flags.won };
}
function chNew(retro) {
  const d = chToday();
  CH = { name: G.name, start: d, days: [d], log: [], n: 0, seen: {}, st: { kills: {}, falls: 0, pets: 0, potions: 0, earned: 0 }, last: chSnapshotState() };
  CH_IMGS = {}; try { localStorage.removeItem(CH_IMG_KEY); } catch (e) { }
  for (const z of G.visited) CH.seen['z_' + z] = 1;
  for (const id in CH_BOSS) { const sz = (G.zones[id]) || (G.savedZones && G.savedZones[id]); if (sz && (sz.bossDone || sz.miniDone)) CH.seen['b_' + id] = 1; }
  if (retro) chAdd('retro', [G.visited.size, G.kills || 0], { snap: 2.5 }); else chAdd('start', [d], { snap: 2.8 });
  setTimeout(() => { if (G.state === 'play') toast(t('ch_notice'), 5.5); }, retro ? 7000 : 16000);
}
function chAdd(k, a = [], o = {}) {
  if (!CH) return null;
  const e = { id: ++CH.n, k, a, d: chToday(), z: (o.z || (G.zone && G.zone.id) || 'town'), img: o.img || null };
  CH.log.push(e);
  if (o.snap != null) { e.img = 'i' + e.id; CH_SNAPS.push({ id: e.img, at: G.t + o.snap }); }
  if (!o.quiet) CH_NOTE = 2.6;
  chSave(); return e;
}

/* ---------- painting the moment ---------- */
function chGrab(id, src) {
  const w = 480, h = 270, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  if (src) g.drawImage(src, 0, 0);
  else { const sh = cv.height, sw = Math.min(cv.width, sh * 16 / 9); g.imageSmoothingQuality = 'high'; g.drawImage(cv, (cv.width - sw) / 2, 0, sw, sh, 0, 0, w, h); }
  if (!id) return c; // candidate frame, keep raw
  setTimeout(() => {
    try { chInk(g, w, h); CH_IMGS[id] = c.toDataURL('image/jpeg', 0.8); chPrune(false); chSaveImgs(); } catch (e) { }
  }, 30);
  return c;
}
// storybook wash: warm parchment grade, soft ink shadows, vignette, paper grain
function chInk(g, w, h) {
  const im = g.getImageData(0, 0, w, h), d = im.data;
  let seed = 1234567; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, r = d[i], gg = d[i + 1], b = d[i + 2], l = r * 0.3 + gg * 0.59 + b * 0.11;
    const dx = x / w - 0.5, dy = y / h - 0.5, v = Math.max(0, Math.sqrt(dx * dx * 1.2 + dy * dy * 1.6) - 0.36) * 1.25;
    const n = (rnd() - 0.5) * 14;
    let R = r * 0.8 + l * 0.2 + 22, Gc = gg * 0.78 + l * 0.18 + 14, B = b * 0.66 + l * 0.12 + 4;
    R = R * (1 - v) + 236 * v; Gc = Gc * (1 - v) + 220 * v; B = B * (1 - v) + 186 * v; // fade to parchment at the edges
    d[i] = R + n; d[i + 1] = Gc + n; d[i + 2] = B + n * 0.8;
  }
  g.putImageData(im, 0, 0);
}

/* ---------- hooks ---------- */
const _chHUD = drawHUD;
drawHUD = function () {
  if (CH_SNAPS.length && G.state !== 'dead' && G.state !== 'paused' && !G.fadeTo) {
    const s = CH_SNAPS[0]; if (G.t >= s.at) { CH_SNAPS.shift(); chGrab(s.id); }
  }
  // during big fights keep a fresh raw frame so the victory page shows the battle itself
  if ((G.bossFight || G.miniFight) && G.state === 'play' && G.t - CH_CAND_T > 1.6) { CH_CAND_T = G.t; CH_CAND = chGrab(null); }
  _chHUD();
  if (CH_NOTE > 0 && G.state === 'play') {
    const a = Math.min(1, CH_NOTE, (2.6 - CH_NOTE) * 4); ctx.globalAlpha = a * 0.85;
    const s = t('ch_note'), y = H - 20; ctx.font = fontFor(6); const w = ctx.measureText(s).width;
    drawQuill(W / 2 - w / 2 - 14, y - 2); txt(s, W / 2 + 4, y, 6, '#f4ecd8', 'center'); ctx.globalAlpha = 1;
  }
};
function drawQuill(x, y) {
  ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, 12, 12);
  ctx.fillStyle = '#f4ecd8'; const px = [[8, 0], [9, 0], [7, 1], [8, 1], [9, 1], [6, 2], [7, 2], [8, 2], [5, 3], [6, 3], [7, 3], [4, 4], [5, 4], [6, 4], [3, 5], [4, 5], [5, 5], [2, 6], [3, 6], [1, 7], [2, 7], [0, 8], [1, 8]];
  for (const [a, b] of px) ctx.fillRect(x + a, y + b, 1, 1);
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x, y + 8, 2, 2);
}

const _chUpdate = update;
update = function (dt) {
  _chUpdate(dt);
  if (CH_NOTE > 0) CH_NOTE -= dt;
  if (!CH || !G.zone || !CH_WATCH_STATES.includes(G.state)) return;
  if ((CH_TICK += dt) < 0.2) return; CH_TICK = 0;
  chWatch();
};
const CH_WATCH_STATES = ['play', 'victory', 'cine', 'dialog'];
function chNearestFoe() {
  const z = G.zone.id;
  if ((G.bossFight || G.miniFight) && CH_BOSS[z]) return { key: CH_BOSS[z] };
  let best = null, bd = 1e9; for (const e of G.enemies || []) { const d = dist(e.x, e.y, PL.x, PL.y); if (d < bd) { bd = d; best = e; } }
  if (!best) return { key: 'mn_slime_green' };
  return best.eliteName ? { raw: best.eliteName } : { key: monKey(best.type, best.v) };
}
function chWatch() {
  const L = CH.last, z = G.zone.id, now = chToday();
  if (!CH.days.includes(now)) { CH.days.push(now); chAdd('day', [z], { quiet: true }); }
  if (!CH.seen['z_' + z] && G.t > 0) { CH.seen['z_' + z] = 1; chAdd('zone', [z], { snap: 2.4 }); }
  const gz = G.zones[z];
  if (gz && CH_BOSS[z] && (gz.bossDone || gz.miniDone) && !CH.seen['b_' + z]) {
    CH.seen['b_' + z] = 1; const falls = (CH.st.dz && CH.st.dz[z]) || 0;
    const e = chAdd('boss', [z, falls, PL.hp <= 1.01 ? 'low' : PL.hp >= G.maxHp ? 'full' : '']);
    e.img = 'i' + e.id;
    if (CH_CAND) { chGrab(e.img, CH_CAND); CH_CAND = null; } else CH_SNAPS.push({ id: e.img, at: G.t + 0.2 });
  }
  // close calls: snap the scary moment, but only keep it if the knight survives
  if (!CH_CC && G.state === 'play' && PL.hp > 0 && PL.hp <= 1.01 && G.maxHp >= 6 && !CH.seen['cc_' + z + now]) {
    CH_CC = { t: G.t, z, foe: chNearestFoe(), img: 'c' + (CH.n + 1) + '_' + Math.floor(G.t) }; CH_SNAPS.unshift({ id: CH_CC.img, at: 0 });
  }
  if (CH_CC && G.t - CH_CC.t > 5) {
    if (!PL.dead && G.zone.id === CH_CC.z) { CH.seen['cc_' + CH_CC.z + now] = 1; chAdd('close', [CH_CC.foe], { img: CH_CC.img, z: CH_CC.z }); }
    else { delete CH_IMGS[CH_CC.img]; chSaveImgs(); }
    CH_CC = null;
  }
  const S = chSnapshotState();
  if (S.coins > L.coins) CH.st.earned += S.coins - L.coins;
  if (S.sword > L.sword) chAdd('sword', [S.sword], { quiet: false });
  if (S.armor > L.armor) chAdd('armor', [S.armor]);
  if (S.shield > L.shield) chAdd('shield', [S.shield]);
  if (S.hearts > L.hearts) { const prev = CH.log[CH.log.length - 1]; if (prev && prev.k === 'heart' && prev.d === now) { prev.a = [S.hearts]; CH_NOTE = 2.6; } else chAdd('heart', [S.hearts]); }
  if (S.pet && S.pet !== L.pet && !CH.seen['p_' + S.pet]) { CH.seen['p_' + S.pet] = 1; chAdd('pet', [S.pet], { snap: 0.6 }); }
  if (S.act2 && !L.act2) chAdd('act2', [], { snap: 1.5 });
  if (S.jobs > L.jobs && S.jobs % 5 === 0) chAdd('jobs', [S.jobs]);
  if (S.egg && !L.egg) chAdd('egg', [], { snap: 1.2 });
  if (S.won && !L.won) chAdd('won', []);
  let dirty = false; for (const k in S) if (S[k] !== L[k]) { dirty = true; break; }
  CH.last = S; if (dirty) chSave();
}

const _chKill = killEnemy;
killEnemy = function (e) {
  const wasDead = e.dead; _chKill(e);
  if (!CH || wasDead || e.minion) return;
  const mk = monKey(e.type, e.v); CH.st.kills[mk] = (CH.st.kills[mk] || 0) + 1;
  if (e.eliteName) { chAdd('elite', [e.eliteName], { snap: 0.15 }); return; }
  if (CH.seen['m_' + mk] || !STR[mk]) return; CH.seen['m_' + mk] = 1;
  const prev = CH.log[CH.log.length - 1];
  if (prev && prev.k === 'first' && prev.z === G.zone.id && prev.a.length < 4) { prev.a.push(mk); chSave(); CH_NOTE = 2.6; }
  else chAdd('first', [mk], { snap: ['skeleton', 'wraith', 'lich'].includes(e.type) ? 0.1 : null });
};
const _chKillPlayer = killPlayer;
killPlayer = function () {
  if (CH && G.zone) {
    const z = G.zone.id, foe = chNearestFoe(); CH.st.falls++; CH.st.dz = CH.st.dz || {}; CH.st.dz[z] = (CH.st.dz[z] || 0) + 1;
    const prev = CH.log[CH.log.length - 1];
    if (prev && prev.k === 'fall' && prev.z === z) { prev.a[1] = (prev.a[1] || 1) + 1; prev.a[0] = foe; chSave(); }
    else chAdd('fall', [foe, 1], { quiet: true });
  }
  _chKillPlayer();
};
const _chPet = petPet;
petPet = function (p) { _chPet(p); if (CH) CH.st.pets++; };
const _chPotion = drinkPotion;
drinkPotion = function () { const n = G.potions; _chPotion(); if (CH && G.potions < n) CH.st.potions++; };
const _chEnding = startEnding;
startEnding = function () { if (CH && !CH.last.won) { CH.last.won = true; chAdd('won', [], { z: 'sky2' }); } _chEnding(); };

const _chStart = startGame;
startGame = function (cont) {
  _chStart(cont);
  chLoad();
  if (!CH || CH.name !== G.name) chNew(!!cont && (G.visited.size > 1 || (G.kills || 0) > 0));
  else { CH.last = Object.assign(chSnapshotState(), { coins: G.coins }); }
};
const _chClear = clearSave;
clearSave = function () { _chClear(); CH = null; CH_IMGS = {}; try { localStorage.removeItem(CH_KEY); localStorage.removeItem(CH_IMG_KEY); } catch (e) { } };

/* ---------- writing the prose ---------- */
const chName = () => (CH && CH.name) || G.name;
const chFoe = f => !f ? '???' : f.raw || t(f.key);
const chVar = (k, id, ...a) => { const s = t(k, ...a).split('|'); return s[id % s.length]; };
function chList(keys) {
  const n = keys.map(k => t(k)); if (n.length < 2) return n[0] || '';
  return LANG === 'ko' ? n.join(', ') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
}
function chItem(k, lvl) {
  if (k === 'sword') return t(lvl >= 3 ? 'it_flame' : 'it_steel');
  if (k === 'armor') return t(['', 'it_leather', 'it_chain', 'it_plate'][lvl] || 'it_leather');
  return t(lvl >= 2 ? 'it_shield' : 'it_iron');
}
function chText(e) {
  const n = chName(), a = e.a || [];
  switch (e.k) {
    case 'start': return t('chp_start', n, chDate(a[0]));
    case 'retro': return t('chp_retro', n, a[0], a[1]);
    case 'day': return chVar('chp_day', e.id, n, t('z_' + a[0]));
    case 'zone': return t('chp_zone', n, t('z_' + a[0]), STR['chz_' + a[0]] ? t('chz_' + a[0], n) : '');
    case 'first': return t('chp_first', n, chList(a)) + a.map(k => STR['chf_' + k.slice(3)] ? t('chf_' + k.slice(3)) : '').join('');
    case 'boss': {
      const f = a[1] | 0;
      let s = t('chp_boss', n, t(CH_BOSS[a[0]])) + (f === 0 ? t('chb_0') : f === 1 ? t('chb_1', n) : t('chb_n', n, f));
      if (a[2] === 'low') s += t('chb_low'); else if (a[2] === 'full') s += t('chb_full');
      if (a[0] === 'sky2') s += t('chp_dk'); return s;
    }
    case 'elite': return t('chp_elite', n, a[0]);
    case 'close': return t('chp_close', n, chFoe(a[0]));
    case 'fall': return (a[1] || 1) > 1 ? t('chp_falls', n, chFoe(a[0]), a[1]) : t('chp_fall', n, chFoe(a[0]));
    case 'sword': return t('chp_sword', n, chItem('sword', a[0]));
    case 'armor': return t('chp_armor', n, chItem('armor', a[0]));
    case 'shield': return t('chp_shield', n, chItem('shield', a[0]));
    case 'heart': return t('chp_heart', n, a[0]);
    case 'pet': return t(a[0] === 'maki' ? 'chp_pet_maki' : 'chp_pet_ryoshi');
    case 'act2': return t('chp_act2', n);
    case 'jobs': return t('chp_jobs', n, a[0]);
    case 'egg': return t('chp_egg', n);
    case 'won': return t('chp_won', n);
  }
  return '';
}
// art for pages without a painted moment
function chIconFor(e) {
  const a = e.a || [], pickImg = (...ks) => { for (const k of ks) if (IMG[k]) return IMG[k]; return null; };
  switch (e.k) {
    case 'first': { const k = a[0].slice(3), [ty, v] = k.split('_'); return pickImg(k + '_south', ty + '_south', 'slime_' + v, ty + '_' + v, k); }
    case 'sword': return pickImg(a[0] >= 3 ? 'sword_flame' : 'sword_steel', 'beam');
    case 'armor': return pickImg('gear_' + ['', 'leather', 'chain', 'plate'][a[0]]);
    case 'shield': return pickImg(a[0] >= 2 ? 'i_heroshield' : 'gear_ironshield', 'act2_heroshield');
    case 'heart': return pickImg('hcont', 'heart');
    case 'pet': return pickImg(a[0] + '_south', a[0]);
    case 'jobs': return pickImg('guildboard', 'rook_south', 'rook', 'coin');
    case 'fall': return pickImg('splat');
    case 'won': return pickImg('i_crown', 'emblem');
    case 'day': return pickImg('knight_south');
    default: return pickImg('knight_south');
  }
}

/* ---------- the book ---------- */
(function chUI() {
  const css = document.createElement('style');
  css.textContent = `
#chron{position:absolute;inset:0;background:rgba(5,4,12,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*6);z-index:30}
#chron.hidden{display:none}
#chron .book{position:relative;display:flex;width:calc(var(--u)*744);height:calc(var(--u)*364);background:#5a3418;padding:calc(var(--u)*8);border:calc(var(--u)*3) solid #000;box-shadow:0 calc(var(--u)*10) 0 rgba(0,0,0,.45);perspective:calc(var(--u)*1400)}
#chron .pg{position:relative;flex:1;background:#efe0bd;color:#3b2512;padding:calc(var(--u)*14) calc(var(--u)*16);overflow:hidden;font-size:calc(var(--u)*9.5);line-height:1.9;box-shadow:inset 0 0 calc(var(--u)*24) rgba(120,80,30,.35)}
#chron .pg.L{border-right:calc(var(--u)*2) solid #c7ad7d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*8)}
#chron .pg.R{border-left:calc(var(--u)*1) solid #fff3d6;display:flex;flex-direction:column}
#chron canvas.ill{width:calc(var(--u)*330);height:calc(var(--u)*186);image-rendering:pixelated;border:calc(var(--u)*3) solid #3b2512;box-shadow:calc(var(--u)*3) calc(var(--u)*3) 0 rgba(60,35,15,.35);background:#e8d5ab}
#chron .cap{font-size:calc(var(--u)*6);color:#8a6a40;text-align:center}
#chron h3{margin:0 0 calc(var(--u)*2);font-size:calc(var(--u)*11);color:#7a1f12;font-weight:normal}
#chron .dt{font-size:calc(var(--u)*7);color:#9a7a4a;margin-bottom:calc(var(--u)*10)}
#chron .tx{flex:1;overflow:auto}
#chron .tx p{margin:0}
#chron .tx p::first-letter{font-size:calc(var(--u)*20);color:#a8321c;float:left;line-height:1;margin:calc(var(--u)*2) calc(var(--u)*5) 0 0;text-shadow:calc(var(--u)*2) calc(var(--u)*2) 0 #e3b55a}
#chron .num{text-align:center;font-size:calc(var(--u)*6);color:#9a7a4a}
#chron .title{text-align:center;justify-content:center}
#chron .title h1{font-size:calc(var(--u)*15);color:#7a1f12;margin:0 0 calc(var(--u)*12);font-weight:normal;line-height:1.6}
#chron .title .by{font-size:calc(var(--u)*7);color:#6a4a28}
#chron .tally div{display:flex;justify-content:space-between;border-bottom:calc(var(--u)*1) dashed #c7ad7d;padding:calc(var(--u)*1) 0;font-size:calc(var(--u)*8)}
#chron .tally b{color:#7a1f12;font-weight:normal}
#chron .turnR{animation:chTurnR .32s ease-out} #chron .turnL{animation:chTurnL .32s ease-out}
@keyframes chTurnR{from{transform:rotateY(-70deg);transform-origin:left center;opacity:.2}to{transform:rotateY(0);transform-origin:left center;opacity:1}}
@keyframes chTurnL{from{transform:rotateY(70deg);transform-origin:right center;opacity:.2}to{transform:rotateY(0);transform-origin:right center;opacity:1}}
#chron .ctl{display:flex;gap:calc(var(--u)*10);align-items:center}
#chron .ctl button{font-family:inherit;font-size:calc(var(--u)*9);padding:calc(var(--u)*8) calc(var(--u)*12);background:var(--panel2);color:#fff;border:calc(var(--u)*3) solid var(--gold)}
#chron .ctl button.nav{width:calc(var(--u)*56)}
#chron .ctl button:disabled{opacity:.35}
#chron .keys{font-size:calc(var(--u)*6);color:#777}
body.ko #chron .pg{font-size:calc(var(--u)*13);line-height:1.75} body.ko #chron h3{font-size:calc(var(--u)*14)} body.ko #chron .dt{font-size:calc(var(--u)*10)} body.ko #chron .tally div{font-size:calc(var(--u)*11)}
body.ko #chron .tx p::first-letter{font-size:inherit;float:none;margin:0;text-shadow:none;color:inherit}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'chron'; el.className = 'hidden';
  el.innerHTML = `<div class="book"><div class="pg L" id="chL"></div><div class="pg R" id="chR"></div></div>
<div class="ctl"><button class="nav" id="chPrev"></button><button id="chShare"></button><button id="chClose"></button><button class="nav" id="chNext"></button></div><div class="keys" id="chKeys"></div>`;
  $('stage').appendChild(el);
  const b = document.createElement('button'); b.id = 'pChron'; $('pause').insertBefore(b, $('pHelp'));
  b.onclick = e => { e.stopPropagation(); openChron(); };
  $('chPrev').onclick = () => chTurn(-1); $('chNext').onclick = () => chTurn(1);
  $('chClose').onclick = closeChron; $('chShare').onclick = chShare;
  let sx = null;
  el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) chTurn(dx < 0 ? 1 : -1); }, { passive: true });
})();
const _chLangDOM = applyLangDOM;
applyLangDOM = function () {
  _chLangDOM(); const s = (id, k) => { const e = $(id); if (e) e.textContent = t(k); };
  s('pChron', 'ch_btn'); s('chShare', 'ch_share'); s('chClose', 'ch_close'); s('chPrev', 'ch_prev'); s('chNext', 'ch_next'); s('chKeys', 'ch_keys');
  if (chOpen()) chRender(0);
};
applyLangDOM();

function chOpen() { return !$('chron').classList.contains('hidden'); }
const chPages = () => (CH ? CH.log.length : 0) + 2; // title + entries + tally
function openChron() {
  if (!CH) { chLoad(); if (!CH) chNew(false); }
  $('pause').classList.add('hidden'); $('chron').classList.remove('hidden');
  CH_PAGE = Math.max(0, chPages() - 2); if (CH.log.length <= 1) CH_PAGE = 0;
  chRender(0); sfx('blip', 0.5, 0.8);
}
function closeChron() { $('chron').classList.add('hidden'); if (G.state === 'paused') $('pause').classList.remove('hidden'); sfx('blip', 0.4, 0.7); }
function chTurn(d) {
  const np = clamp(CH_PAGE + d, 0, chPages() - 1); if (np === CH_PAGE) return;
  CH_PAGE = np; chRender(d); sfx('blip', 0.35, d > 0 ? 1.25 : 1.1);
}
function chDayOf(e) { const i = CH.days.indexOf(e.d); return i < 0 ? CH.days.length : i + 1; }
function chPaint(cvEl, e) {
  const g = cvEl.getContext('2d'); cvEl.width = 480; cvEl.height = 270; g.imageSmoothingEnabled = false;
  g.fillStyle = '#e8d5ab'; g.fillRect(0, 0, 480, 270);
  const url = e && e.img && CH_IMGS[e.img];
  if (url) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, 480, 270); im.src = url; return; }
  // no painting: an "ink sketch" of the sprite on parchment
  const ic = e ? chIconFor(e) : IMG.knight_south;
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(150,110,60,${0.03 + (i % 3) * 0.01})`; g.fillRect((i * 97) % 480, (i * 53) % 270, 40 + (i * 13) % 60, 2); }
  if (ic) {
    const s = Math.max(1, Math.floor(Math.min(220 / ic.width, 200 / ic.height)));
    const w = ic.width * s, h = ic.height * s, x = (480 - w) / 2, y = (270 - h) / 2 + 6;
    g.globalAlpha = 0.18; g.drawImage(ic, x + 8, y + 8, w, h); g.globalAlpha = 1;
    g.drawImage(ic, x, y, w, h);
    const im = g.getImageData(0, 0, 480, 270); chSepia(im.data); g.putImageData(im, 0, 0);
  }
}
function chSepia(d) {
  for (let i = 0; i < d.length; i += 4) {
    const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    d[i] = d[i] * 0.55 + (l * 0.9 + 40) * 0.45; d[i + 1] = d[i + 1] * 0.55 + (l * 0.78 + 26) * 0.45; d[i + 2] = d[i + 2] * 0.55 + (l * 0.6 + 8) * 0.45;
  }
}
function chRender(dir) {
  const L = $('chL'), R = $('chR'), last = chPages() - 1;
  L.className = 'pg L'; R.className = 'pg R';
  if (CH_PAGE === 0) {
    L.innerHTML = '<canvas class="ill"></canvas>'; chPaint(L.firstChild, CH.log.find(e => e.img && CH_IMGS[e.img]) || null);
    R.className = 'pg R title';
    R.innerHTML = `<h1>${esc(t('ch_title', chName()))}</h1><div class="by">${esc(t('ch_by'))}</div><br><div class="dt">${esc(t('ch_begun', chDate(CH.start)))}<br>${esc(t('ch_pages', CH.log.length))}</div>`;
  } else if (CH_PAGE === last) {
    const fav = Object.entries(CH.st.kills).sort((a, b) => b[1] - a[1])[0];
    const pt = Math.floor(G.playTime / 60), rows = [
      ['ch_t_days', CH.days.length], ['ch_t_kills', G.kills || 0], ['ch_t_fav', fav ? `${t(fav[0])} x${fav[1]}` : '-'], ['ch_t_falls', CH.st.falls],
      ['ch_t_coins', CH.st.earned], ['ch_t_potions', CH.st.potions], ['ch_t_pets', CH.st.pets], ['ch_t_time', `${Math.floor(pt / 60)}h ${pt % 60}m`]];
    L.innerHTML = '<canvas class="ill"></canvas>'; chPaint(L.firstChild, { k: 'won', a: [] });
    L.insertAdjacentHTML('beforeend', `<div class="cap">${esc(t('ch_tally_p'))}</div>`);
    R.className = 'pg R tally'; R.innerHTML = `<h3>${esc(t('ch_tally'))}</h3><br>` + rows.map(([k, v]) => `<div><span>${esc(t(k))}</span><b>${esc(String(v))}</b></div>`).join('');
  } else {
    const e = CH.log[CH_PAGE - 1];
    L.innerHTML = '<canvas class="ill"></canvas>'; chPaint(L.firstChild, e);
    R.innerHTML = `<h3>${esc(t('ch_day', chDayOf(e)))} - ${esc(t('z_' + e.z))}</h3><div class="dt">${esc(chDate(e.d))}</div><div class="tx"><p>${esc(chText(e))}</p></div><div class="num">- ${CH_PAGE} -</div>`;
  }
  if (dir) { const p = dir > 0 ? R : L; p.classList.add(dir > 0 ? 'turnR' : 'turnL'); }
  $('chPrev').disabled = CH_PAGE === 0; $('chNext').disabled = CH_PAGE === last;
  chPrepCard();
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// keyboard while the book is open (runs before the game's own handlers)
addEventListener('keydown', e => {
  if (!chOpen()) return;
  if (['ArrowLeft', 'KeyA'].includes(e.code)) chTurn(-1);
  else if (['ArrowRight', 'KeyD', 'Space', 'Enter'].includes(e.code)) chTurn(1);
  else if (['Escape', 'KeyQ', 'KeyE', 'KeyP'].includes(e.code)) closeChron();
  e.preventDefault(); e.stopImmediatePropagation();
}, true);

/* ---------- share a page as a keepsake card ---------- */
// the card is prepared right after a page is shown, so tapping SHARE can open the
// share sheet instantly (iPhones only allow it directly inside the tap)
let CH_CARD = null, CH_CARD_T = 0;
function chPrepCard() {
  clearTimeout(CH_CARD_T); CH_CARD = null; const pg = CH_PAGE, lang = LANG;
  CH_CARD_T = setTimeout(async () => {
    try { const c = await chCard(); c.toBlob(b => { if (b && pg === CH_PAGE && lang === LANG) CH_CARD = { pg, file: new File([b], `chronicle-${pg}.png`, { type: 'image/png' }) }; }, 'image/png'); } catch (e) { }
  }, 450);
}
function chShare() {
  const go = file => {
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: t('ch_title', chName()) }).catch(() => { }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t('ch_saved'), 2);
    } catch (e) { }
  };
  if (CH_CARD && CH_CARD.pg === CH_PAGE) go(CH_CARD.file);
  else chCard().then(c => c.toBlob(b => b && go(new File([b], `chronicle-${CH_PAGE}.png`, { type: 'image/png' })), 'image/png')).catch(() => { });
}
async function chCard() {
  {
    const F = LANG === 'ko' ? 'Galmuri11' : '"Press Start 2P"';
    try { await Promise.race([document.fonts.load(`20px ${F}`), new Promise(r => setTimeout(r, 800))]); } catch (e) { }
    const S = 1080, c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d');
    g.fillStyle = '#5a3418'; g.fillRect(0, 0, S, S); g.fillStyle = '#efe0bd'; g.fillRect(24, 24, S - 48, S - 48);
    g.strokeStyle = '#3b2512'; g.lineWidth = 6; g.strokeRect(40, 40, S - 80, S - 80);
    const ill = $('chL').querySelector('canvas'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#7a1f12'; g.textAlign = 'center'; g.textBaseline = 'top';
    g.font = `${LANG === 'ko' ? 34 : 26}px ${F}`; g.fillText(t('ch_title', chName()).slice(0, 40), S / 2, 78);
    if (ill) { g.fillStyle = '#3b2512'; g.fillRect(84, 140, 912, 513); g.drawImage(ill, 90, 146, 900, 501); }
    const e = CH_PAGE > 0 && CH_PAGE < chPages() - 1 ? CH.log[CH_PAGE - 1] : null;
    const head = e ? `${t('ch_day', chDayOf(e))} - ${t('z_' + e.z)}  (${chDate(e.d)})` : t('ch_by');
    const body = e ? chText(e) : CH_PAGE === 0 ? t('ch_begun', chDate(CH.start)) : t('ch_tally');
    g.textAlign = 'left'; g.fillStyle = '#9a6a3a'; g.font = `${LANG === 'ko' ? 22 : 15}px ${F}`; g.fillText(head, 90, 684);
    g.fillStyle = '#3b2512'; const fs = LANG === 'ko' ? 28 : 19; g.font = `${fs}px ${F}`;
    let y = 730; for (const line of chWrap(g, body, 900)) { g.fillText(line, 90, y); y += fs * 1.75; if (y > S - 90) break; }
    g.textAlign = 'right'; g.fillStyle = '#9a6a3a'; g.font = `12px "Press Start 2P"`; g.fillText('SLIMEBANE  -  TWO TAILS GAMES', S - 64, S - 72);
    return c;
  }
}
function chWrap(g, s, w) {
  const out = []; const words = LANG === 'ko' ? s.split(/(\s+)/) : s.split(' ');
  let line = '';
  for (const wd of words) { const tryL = LANG === 'ko' ? line + wd : (line ? line + ' ' : '') + wd; if (g.measureText(tryL).width > w && line) { out.push(line.trim()); line = wd.trimStart(); } else line = tryL; }
  if (line.trim()) out.push(line.trim()); return out;
}
