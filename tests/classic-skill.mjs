// FOOTBALL CLASSIC, THE COMPUTER'S SKILL MOVES: taking a man on, one of the computer's men who has the moves (his stars)
// does one -- only those his stars allow: a one-star man the knock-on, a three-star man up to the croqueta, roulette and
// drag turn, a four-star man the elastico too, a five-star man the rainbow as well -- rather than just swerving by. (The sombrero isn't
// for a man in front of him: a five-star man shielding it in their half, his back to a man close behind him and nobody
// else back there, now and then flicks it over them both; a four-star man never, nor with the man in front.) Who: wingers and wide
// midfielders most, central midfielders and strikers less, a full-back only on the attack and only when he's clearly the
// better man, a centre-back never; how keen: how much better he is on the ball than the man in front of him is at
// stopping him (not how good he is overall); where: on the touchline keenest, never in his own half. And every move's pace
// and reach are the man's Dribbling, yours too: at 10 as the dials have them, at 1 1.6 times as long and 30% less far.
// On a copy of the game that lets the test reach the players and the moves, everyone on the computer.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={P, players:()=>players, keepers:()=>keepers, controlled:()=>controlled, ball:()=>ball, simNow:()=>simNow, FW, FH, YC, MK, atkOf, applySlot, own, '
  + 'aiSkillKeen, aiSkillMove, aiSombrero, mkSkill, skillPaceOf, skillReachOf, ROULETTE_TURN, carry, get BODY_LEAD(){ return BODY_LEAD; }, setCtl:q=>{ controlled=q; }, freeze:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; oneTouch=null; ftAim=null; recvAuto=null; }};\n  const LAB_TITLE=');
patch('      if(p===controlled){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }', '      if(p===controlled&&!window.__aiAll){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }');   // (your man on the computer too)
patch("    lastGrade=SKILL_NAME[kind]; gradeColor=p.team==='G'?'#9dff3c':'#ff5a4d'; gradeFade=0.8;\n    return kind;",
  "    lastGrade=SKILL_NAME[kind]; gradeColor=p.team==='G'?'#9dff3c':'#ff5a4d'; gradeFade=0.8;\n    if(window.__SK) window.__SK.push({team:p.team, num:p.num, kind});\n    return kind;");   // (every move the computer makes)
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-skill-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);

// HOW KEEN, man by man: a winger, a central midfielder, a full-back (holding, and pushed on), a centre-back, each with
// the ball in their third against a man in front of him, his skills against that man's
const keen = await page.evaluate(() => { const T = window.__T, R = T.players().filter(q => q.team === 'R'), G = T.players().filter(q => q.team === 'G');
  const p = R[0], d = G[0], atk = T.atkOf('R'), C = { atk }, keep = { s: p.stats, a: p.slotAtk, d: d.stats };
  const as = (pos, role, wide) => { p.slotAtk = Object.assign({}, keep.a, { pos, role, wide, lineSize: 3, isWidthLine: true, si: -1 }); T.applySlot(p, p.slotAtk); };
  const at = (u, y) => { p.x = atk > 0 ? u : T.FW - u; p.y = y; };
  const sk = (me, him) => { p.stats = Object.assign({}, keep.s, { dribbling: me, ballControl: me, agility: me }); d.stats = Object.assign({}, keep.d, { tackle: him, defIQ: him, agility: him }); };
  const out = {};
  sk(8, 5); as('W', 'ATT', 1); at(T.FW * 0.75, T.YC + T.FH * 0.4); out.wingTouchline = T.aiSkillKeen(p, d, C);
  at(T.FW * 0.75, T.YC + T.FH * 0.1); out.wingInside = T.aiSkillKeen(p, d, C);
  sk(8, 8); at(T.FW * 0.75, T.YC + T.FH * 0.4); out.wingLevel = T.aiSkillKeen(p, d, C);
  sk(5, 2); out.wingWeakVsWeaker = T.aiSkillKeen(p, d, C);                       // (the same edge, both poorer)
  sk(8, 5); at(T.FW * 0.4, T.YC + T.FH * 0.4); out.wingOwnHalf = T.aiSkillKeen(p, d, C);
  at(T.FW * 0.75, T.YC + T.FH * 0.1); as('CM', 'MID', 0); out.cm = T.aiSkillKeen(p, d, C);
  as('CB', 'DEF', 0); out.cb = T.aiSkillKeen(p, d, C);
  const st0 = p.style; p.style = 'fullback';   // (a plain full-back: a wing-back's habit is to push on -- v124: City's first man is one now)
  as('FB', 'DEF', 1); at(T.FW * 0.6, T.YC + T.FH * 0.4); out.fbHolding = T.aiSkillKeen(p, d, C);
  at(T.FW * 0.75, T.YC + T.FH * 0.4); out.fbOn = T.aiSkillKeen(p, d, C);
  sk(6, 5); out.fbOnSmallEdge = T.aiSkillKeen(p, d, C);
  p.stats = keep.s; d.stats = keep.d; p.slotAtk = keep.a; T.applySlot(p, keep.a); p.style = st0;
  for(const k in out) out[k] = +out[k].toFixed(2); return out; });
info('how keen: ' + JSON.stringify(keen));
ok(keen.wingTouchline > 0.8 && keen.wingTouchline > keen.wingInside, 'a winger 3 better than the man in front of him on the touchline in their third is keenest (' + keen.wingTouchline + ', ' + keen.wingInside + ' infield)');
ok(keen.wingLevel < keen.wingTouchline * 0.5 && Math.abs(keen.wingWeakVsWeaker - keen.wingTouchline) < 0.01, 'it\'s how much better he is than that man, not how good: level, ' + keen.wingLevel + '; a 5 against a 2, as keen as an 8 against a 5');
ok(keen.wingOwnHalf === 0 && keen.cb === 0, 'never in his own half, and never a centre-back');
ok(keen.cm > 0 && keen.cm < keen.wingInside, 'a central midfielder now and then (' + keen.cm + ', the winger there ' + keen.wingInside + ')');
ok(keen.fbHolding === 0 && keen.fbOn > 0 && keen.fbOnSmallEdge === 0, 'a full-back only pushed on, and only when he\'s clearly the better man (' + keen.fbOn + '; 1 better: ' + keen.fbOnSmallEdge + ')');

// A MOVE'S PACE AND REACH ARE HIS DRIBBLING
const pace = await page.evaluate(() => { const T = window.__T, p = T.players()[1], keep = p.stats, out = {};
  for(const v of [10, 5.5, 1]){ p.stats = Object.assign({}, keep, { dribbling: v }); p.vx = p.vy = 0; p.facing = { x: 1, y: 0 };
    const c = T.mkSkill(p, { kind: 'croq', d: { x: 0, y: 1 } }), s = T.mkSkill(p, { kind: 'spin', sense: 1 }), r = T.mkSkill(p, { kind: 'rainbow' });
    out[v] = { croqT: +c.T.toFixed(3), croqD: +c.D.toFixed(1), spinT: +s.T.toFixed(3), spinD: +s.D.toFixed(1), rainbowT: +r.T.toFixed(3), rbDist: +r.rbDist.toFixed(1) }; }
  p.stats = keep; out.dial = { croqT: T.P.skCroqT.val, croqD: T.P.skCroqDist.val, spinT: T.P.skSpinT.val * T.ROULETTE_TURN / (2 * Math.PI), spinD: T.P.skSpinDist.val }; return out; });   // (the roulette: seven-eighths of the way round)
info('by Dribbling: ' + JSON.stringify(pace));
ok(Math.abs(pace[10].croqT - pace.dial.croqT) < 0.001 && Math.abs(pace[10].croqD - pace.dial.croqD) < 0.1 && Math.abs(pace[10].spinT - pace.dial.spinT) < 0.001, 'at Dribbling 10 a move is as the dials have it');
ok(Math.abs(pace[1].croqT / pace[10].croqT - 1 / 0.62) < 0.01 && Math.abs(pace[1].spinT / pace[10].spinT - 1 / 0.62) < 0.01 && Math.abs(pace[1].croqD / pace[10].croqD - 0.7) < 0.01 && Math.abs(pace[1].rbDist / pace[10].rbDist - 0.7) < 0.01,
  'at 1 it takes 1.6 times as long and carries 30% less far (croqueta ' + pace[10].croqT + ' s / ' + pace[10].croqD + ' px -> ' + pace[1].croqT + ' s / ' + pace[1].croqD + ' px)');

// WHICH MOVES, BY HIS STARS: a winger 2 m from his man out on the touchline, nobody behind him, 300 picks at each
const picks = await page.evaluate(() => { const T = window.__T, R = T.players().filter(q => q.team === 'R'), G = T.players().filter(q => q.team === 'G');
  const p = R[2], d = G[2], atk = T.atkOf('R'), C = { atk, gx: atk > 0 ? T.FW : 0 }, b = T.ball(), out = {}, keep = { s: p.stats, st: p.stars };
  T.freeze(); p.stats = Object.assign({}, keep.s, { dribbling: 9, ballControl: 9, agility: 9 });
  for(const st of [1, 3, 4, 5]){ const n = {};
    for(let i = 0; i < 300; i++){ p.x = atk > 0 ? T.FW * 0.72 : T.FW * 0.28; p.y = T.YC + T.FH * 0.38; p.vx = atk * 150; p.vy = 0; p.facing = { x: atk, y: 0 }; p.state = 'normal';
      d.x = p.x + atk * 50; d.y = p.y; d.state = 'normal'; p.stars = st; p.skill = null; p.skillCd = 0; b.z = 0; b.vz = 0; T.own(p, p.r + b.r + 5);
      const k = T.aiSkillMove(p, d, 1, C, true); n[k] = (n[k] || 0) + 1; p.skill = null; }
    out[st] = n; }
  p.stats = keep.s; p.stars = keep.st; T.freeze(); return out; });
info('the moves picked, by stars: ' + JSON.stringify(picks));
const kinds = st => Object.keys(picks[st]);
ok(kinds(1).join() === 'knock', 'a one-star man only knocks it on');
ok(kinds(3).every(k => ['knock', 'dragback', 'vdrag', 'croq', 'spin', 'dragturn', 'stepover', 'fake', 'chop', 'nutmeg', 'mcgeady', 'heel'].includes(k)) && kinds(3).includes('croq') && kinds(3).includes('dragturn') && kinds(3).includes('vdrag'),
  'a three-star man up to the croqueta, roulette, drag turn, chop, nutmeg, McGeady spin and heel to heel, the V drag, step-over and fake shot too (v388) (' + kinds(3).join(', ') + ')');
ok(picks[4].elastico > 0 && !picks[4].rainbow, 'a four-star man the elastico too, not the rainbow (' + kinds(4).join(', ') + ')');
ok(['rainbow', 'elastico', 'hocus', 'rabona', 'tornado'].every(k => picks[5][k] > 0) && ['dspin', 'hocus', 'rabona', 'tornado', 'seal', 'bhnut'].every(k => !picks[4][k]) && !picks[5].sombrero, 'a five-star man has them all, the rainbow and (v389) hocus pocus, the rabona fake and the tornado too -- and no sombrero at a man in front of him (' + kinds(5).join(', ') + ')');

// THE SOMBRERO, his back to a man: a winger with the ball in their half, facing away from one of ours 1.5 m behind him
// (shielding it), looked at 400 times: five stars, four; the man in front of him instead; in his own half; another of
// ours back there
const somb = await page.evaluate(() => { const T = window.__T, R = T.players().filter(q => q.team === 'R'), G = T.players().filter(q => q.team === 'G');
  const p = R[2], d = G[2], e = G[3], atk = T.atkOf('R'), b = T.ball(), keep = { s: p.stats, st: p.stars, d: d.stats }, out = {};
  T.freeze(); p.stats = Object.assign({}, keep.s, { dribbling: 9, ballControl: 9, agility: 9 });
  d.stats = Object.assign({}, keep.d, { tackle: 5, defIQ: 5, agility: 5 });   // (the man behind him a plain 5, as in the scenes above -- v124: the ninth man's here now, a libero who reads it better)
  for(const q of T.players()) if(q !== p && q !== d && q !== e){ q.x = atk > 0 ? 60 : T.FW - 60; q.y = q.team === 'R' ? 60 : T.FH - 60; q.vx = q.vy = 0; }   // (everyone else out of it: v124, nine a side, had another of ours near enough to stop it)
  const go = (st, o) => { let n = 0, kinds = new Set();
    for(let i = 0; i < 400; i++){ const u = o.own ? T.FW * 0.3 : T.FW * 0.7; p.x = atk > 0 ? u : T.FW - u; p.y = T.YC; p.vx = p.vy = 0; p.facing = { x: atk, y: 0 }; p.state = 'normal';
      p.stars = st; p.skill = null; p.skillCd = 0; p.sombNext = 0; b.z = 0; b.vz = 0; T.own(p, p.r + b.r + 5);
      d.x = p.x + atk * (o.front ? 34 : -34); d.y = p.y; d.state = 'normal';
      e.x = o.cover ? d.x - atk * 60 : p.x - atk * 900; e.y = p.y + 20; e.state = 'normal';
      const C = { atk, prD: Math.hypot(d.x - p.x, d.y - p.y), opps: [d, e] };
      if(T.aiSombrero(p, d, C)){ n++; kinds.add(p.skill && p.skill.kind); }
      p.skill = null; }
    return { n, kinds: [...kinds] }; };
  out.five = go(5, {}); out.four = go(4, {}); out.front = go(5, { front: true }); out.own = go(5, { own: true }); out.cover = go(5, { cover: true });
  p.stats = keep.s; p.stars = keep.st; d.stats = keep.d; T.freeze(); return out; });
info('the computer\'s sombrero, his back to a man: ' + JSON.stringify(somb));
ok(somb.five.n >= 20 && somb.five.kinds.sort().join() === 'bhnut,sombrero' && !somb.four.n && !somb.front.n && !somb.own.n && !somb.cover.n,
  'a five-star man shielding it in their half, his back to a man 1.5 m behind him, flicks it over them both, or (v389) back-heels it through his legs, now and then (' + somb.five.n + ' times in 400 looks) -- with four stars never, nor with the man in front of him, in his own half, or another of ours back there');

// IN THE MATCH: a winger with the moves (3 stars, Dribbling 9) and the ball out on the touchline in their third, one of
// ours 4 m in front of him (Tackle 4), nobody else near -- he takes him on with a move; a centre-back there never does
const oneVone = (pos, role, me, him, i) => page.evaluate(({ pos, role, me, him, i }) => new Promise(res => {
  const T = window.__T; T.freeze(); window.__SK = [];
  const R = T.players().filter(q => q.team === 'R'), G = T.players().filter(q => q.team === 'G');
  const p = R[1], d = G[1], atk = T.atkOf('R'), U = u => atk > 0 ? u : T.FW - u, keep = { s: p.stats, a: p.slotAtk, d: d.stats, st: p.stars, sty: p.style };
  if(pos === 'W') p.style = 'winger';   // (v205: a winger's archetype, whoever's in that spot -- City's 3-4-1 puts a stopper there, who's slower to try one)
  p.slotAtk = Object.assign({}, keep.a, { pos, role, wide: 1, lineSize: 3, isWidthLine: true, si: -1 }); T.applySlot(p, p.slotAtk);
  p.stats = Object.assign({}, keep.s, { dribbling: me, ballControl: me, agility: me, speed: 7 }); p.stars = 3;
  d.stats = Object.assign({}, keep.d, { tackle: him, defIQ: him, agility: him });
  const park = () => { for(const q of T.players()) if(q !== p && q !== d){ q.x = U(T.FW * 0.3) + (q.team === 'R' ? 0 : 40); q.y = q.team === 'R' ? 60 : 110; q.vx = q.vy = 0; } };
  for(const k of T.keepers()){ k.x = k.homeX; k.y = T.YC; }
  for(const q of [p, d]){ q.state = 'normal'; q.vx = q.vy = 0; q.z = 0; q.vz = 0; q.noTouchT = 0; q.ob = null; q.takeOn = null; q.skill = null; q.skillCd = 0; q.stamina = q.staminaCap = 1; }
  p.x = U(T.FW * 0.72); p.y = T.YC + T.FH * 0.4 * (i % 2 ? 1 : -1); p.facing = { x: atk, y: 0 };
  d.x = p.x + atk * 100; d.y = p.y; d.facing = { x: -atk, y: 0 }; park();
  const b = T.ball(); b.vx = b.vy = b.vz = 0; b.z = 0; b.crossT = 0; b.shotT = 0; T.own(p, p.r + b.r + 5); b.lastTouch = 'R';
  const t0 = T.simNow();
  (function tick(){ park();
    if(window.__SK.length || T.simNow() - t0 > 3){ const out = { move: window.__SK.length ? window.__SK[0].kind : null };
      p.stats = keep.s; d.stats = keep.d; p.slotAtk = keep.a; T.applySlot(p, keep.a); p.stars = keep.st; p.style = keep.sty; return res(out); }
    requestAnimationFrame(tick); })(); }), { pos, role, me, him, i });
await page.evaluate(() => { window.__aiAll = true; });
const runs = async (pos, role, me, him, n) => { const r = []; for(let i = 0; i < n; i++) r.push(await oneVone(pos, role, me, him, i)); return r; };
const W = await runs('W', 'ATT', 9, 4, 8), Wlevel = await runs('W', 'ATT', 5, 8, 8), CB = await runs('CB', 'DEF', 9, 4, 8);
const moves = r => r.filter(x => x.move).map(x => x.move);
info(`a winger, 9 against a 4: ${moves(W).length} of 8 took him on with a move (${moves(W).join(' ')}); 5 against an 8: ${moves(Wlevel).length} (${moves(Wlevel).join(' ')}); a centre-back, 9 against a 4: ${moves(CB).length}`);
ok(moves(W).length >= 4 && new Set(moves(W)).size >= 2, 'a winger with the moves takes his man on with them, on the touchline in their third (' + moves(W).length + ' of 8, ' + [...new Set(moves(W))].join(', ') + ')');
ok(moves(Wlevel).length < moves(W).length, '...far less against a man better than him (' + moves(Wlevel).length + ')');
ok(moves(CB).length === 0, 'a centre-back never does one');

// --- THE COMPUTER'S MAN TURNS WITH THE BALL (v133): running straight on and facing square across (where he means to go
// next), the ball stays in front of him -- within BODY_LEAD of his run -- instead of swinging round him to the side at the
// carry's rate; stood still, it comes round to the way he faces; and yours goes the way you push, as it always has.
// 0.3 s of the carry on its own, the ball moved as the pitch would move it
await page.evaluate(() => { window.__aiAll = false; });
const orb = await page.evaluate(() => { const T = window.__T; T.freeze(); const b = T.ball(), dt = 1 / 60;
  const ang = (x, y, X, Y) => Math.round(Math.abs(Math.atan2(x * Y - y * X, x * X + y * Y)) * 180 / Math.PI);
  const run = (q, vx, vy, fx, fy) => { q.x = T.FW / 2; q.y = T.YC; q.vx = vx; q.vy = vy; q.state = 'normal'; q.stepPhase = 0;
    const l = Math.hypot(vx, vy), ux = l ? vx / l : 1, uy = l ? vy / l : 0;
    b.x = q.x + ux * 14; b.y = q.y + uy * 14; b.z = 0; b.vx = vx; b.vy = vy; b.vz = 0; T.own(q, 14, true);
    q.carryAngle = Math.atan2(uy, ux); q.facing = { x: fx, y: fy };
    for(let s = 0; s < 18; s++){ q.x += q.vx * dt; q.y += q.vy * dt; T.carry(q, dt, true); b.x += b.vx * dt; b.y += b.vy * dt; }
    return { carry: ang(Math.cos(q.carryAngle), Math.sin(q.carryAngle), ux, uy), ball: ang(b.x - q.x, b.y - q.y, ux, uy), held: b.ownedBy === q }; };
  const R = T.players().find(q => q.team === 'R' && q.role !== 'DEF'), G = T.players().find(q => q.team === 'G' && q.role !== 'DEF'), was = T.controlled();
  const a = T.atkOf('R'), moving = run(R, a * 150, 0, 0, 1), still = run(R, 0, 0, 0, 1);
  T.setCtl(G); const yours = run(G, T.atkOf('G') * 150, 0, 0, 1); T.setCtl(was);
  return { lead: Math.round(T.BODY_LEAD * 180 / Math.PI), moving, still, yours }; });
info('0.3 s with it, facing square across (degrees off his run -- the carry and the ball): ' + JSON.stringify(orb));
ok(orb.moving.held && orb.moving.carry <= orb.lead + 1 && orb.moving.ball <= 60,
  `the computer's man running straight on keeps the ball in front of him, facing square across: his carry ${orb.moving.carry} degrees off his run (${orb.lead} at most), the ball ${orb.moving.ball} (trailing it a touch as he runs) -- it doesn't swing round him (v133: it went round to 90, the ball 112)`);
ok(orb.still.carry >= 80 && orb.yours.carry >= 80, `...stood still it comes round to the way he faces (${orb.still.carry}), and yours goes the way you push (${orb.yours.carry})`);

process.exitCode = rep.finish();
await browser.close();
