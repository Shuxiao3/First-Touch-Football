// FOOTBALL CLASSIC, THE KEEPER COMING OUT, AND THE MAN HE COMES OUT AT (v369): a keeper used to come a few metres off his
// line and stop there. Now he goes at a man through on goal, flat out, once he's near enough (kp.rush); he's out for a
// ball through he'd be first to, soon and fast, and leaves the one he wouldn't; now and then he gets it wrong and the man's
// round him (gkBeaten: he's on the turf a moment, the man by). The computer goes round a keeper who's come out at him, a
// good dribbler often, and with nothing between him and the net he shoots (goalGap) instead of squaring it. And the near
// post: a shot there sprays more, the keeper's quicker to it, and a swipe well past it goes wide. On a copy of the game
// that lets the test set the scene and run it frame by frame.
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (a, b) => { if(src.split(a).length !== 2) throw new Error('instrumenting: anchor not found once: ' + a.slice(0, 90)); src = src.replace(a, b); };
patch('  const LAB_TITLE=', '  window.__T={picked:()=>({d:RUSH.d,sk:gkType({style:"sweeperkeeper"}).charge,all:gkType({}).charge,rush:ROUND.rush}), players:()=>players, keepers:()=>keepers, ball:()=>ball, FW, FH, YC, MK, GOAL_W, atkOf, now:()=>simNow, gkHold:()=>gkHold, scored:()=>scoredT, grade:()=>lastGrade, P, '
  + 'setControlled, swipeAim, shootAt, gkReact:(...a)=>gkReact(...a), gkFeetOdds, gkBeaten, goalGap, pass:(p)=>{ recordPassTeam(p.team,p); offsidePass=null; }, dead:()=>restartT>0||offsideT>0, '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; scoredT=0; gkHold=null; skill=null; oneTouch=null; ftAim=null; recvAuto=null; matchOver=false; matchClock=5; breakT=0; offsidePass=null; obPoss.G.t=simNow; obPoss.G.u=0; }};\n  const LAB_TITLE=');
patch('      if(p===controlled){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }', '      if(p===controlled&&!window.__aiAll){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }');
patch('carry(p,dt,p===controlled?(hi.ix||hi.iy):true)', 'carry(p,dt,(p===controlled&&!window.__aiAll)?(hi.ix||hi.iy):true)');
patch("  function obExec(p,o,C,ft){   // (ft: struck first time, still getting it under control -- see onBall's looking)\n", "  function obExec(p,o,C,ft){ (window.__dec=window.__dec||[]).push(o.kind);\n");
patch("p.takeOn=null; p.rnd={side:", "p.takeOn=null; (window.__dec=window.__dec||[]).push('round'); p.rnd={side:");
patch('\n  function draw(){\n', '\n  function draw(){ if(window.__nd) return;\n');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-out-')), 'classic.html');
writeFileSync(copy, src);

const rep = reporter(), { ok, info } = rep;
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 900, height: 420 } });
page.on('pageerror', e => rep.errs.push(e.message));
page.on('console', m => { if(m.type() === 'error') rep.errs.push(m.text().slice(0, 300)); });
await page.addInitScript(STAR);
await page.addInitScript(() => { window.__rafQ = []; window.__vt = 0; window.__auto = true; window.requestAnimationFrame = cb => { window.__rafQ.push(cb); return 1; };
  const run = q => { for(const cb of q){ try{ cb(window.__vt); }catch(e){ console.error(String(e.stack || e)); } } };
  window.__one = () => { const q = window.__rafQ; window.__rafQ = []; window.__vt += 1000 / 60; run(q); };
  const tick = () => { if(!window.__auto) return; window.__one(); setTimeout(tick, 4); }; setTimeout(tick, 4); });
await page.goto('file://' + copy); await page.waitForTimeout(600);
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);

await page.evaluate(() => { window.__auto = false; window.__nd = true; window.__aiAll = true;
  const T = window.__T, atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0, MK = T.MK, b = T.ball();
  const G = T.players().filter(q => q.team === 'G'), Q = T.players().filter(q => q.team !== 'G'), c = G.find(q => q.role === 'ATT') || G[G.length - 1], mate = G.find(q => q !== c && q.role !== 'DEF'),
    passer = G.find(q => q !== c && q !== mate && q.role !== 'DEF') || G.find(q => q !== c && q !== mate), d = Q.find(q => q.role === 'DEF'), kp = T.keepers().find(k => k.team !== 'G');
  const at = (dx, dy) => ({ x: gx - atk * dx * MK, y: T.YC + dy * MK }), out = q => (gx - q.x) * atk / MK;
  const go = (q, tx, ty, v) => { const l = Math.hypot(tx - q.x, ty - q.y) || 1; q.facing = { x: (tx - q.x) / l, y: (ty - q.y) / l }; q.vx = q.facing.x * v; q.vy = q.facing.y * v; };
  const give = q => Object.assign(b, { x: q.x + q.facing.x * 20, y: q.y + q.facing.y * 20, lastTouchP: q, ownedBy: q });
  const reset = (A, K, stars) => { T.freeze(); window.__dec = []; let i = 0;
    for(const q of T.players()){ Object.assign(q, { x: Math.max(40, Math.min(T.FW - 40, gx - atk * 80 * MK)), y: 40 + 60 * (i++ % 12), vx: 0, vy: 0, state: 'normal', stateT: 0, ob: null, takeOn: null, rnd: null, stars: stars || 2, skill: null, skillCd: 0, stamina: 1, staminaCap: 1, noTouchT: 0, perks: [], runTarget: null });
      q.stats = Object.assign({}, q.stats); for(const k of Object.keys(q.stats)) if(typeof q.stats[k] === 'number') q.stats[k] = q === d ? 5.5 : A; }
    kp.stats = Object.assign({}, kp.stats, { gkHandling: K, gkReach: K, gkReflex: K, gkDiveRange: K, keeperSpd: K }); kp.style = null;
    Object.assign(kp, { x: kp.homeX, y: T.YC, vx: 0, vy: 0, mode: 'line', diveT: 0, groundT: 0, heldT: 0, holdT: 0, claimCd: 0, reactT: 0, threatActive: false, beatT: 0, charging: false, gkRoaming: false, spreadT: 0, spreadDn: 0, closeT: -9, rush: null, rushBy: null, read: null, beatBy: null, sweep: false });
    Object.assign(b, { ownedBy: null, dribbler: null, dribbleGrace: 0, z: 0, vx: 0, vy: 0, vz: 0, shotT: 0, shotBy: null, crossT: 0, crossBy: null, curveSpin: 0, curveSpinT: 0, cushBy: null, intendedRcv: null, thru: null, lob: null, lastTouch: 'G' }); };
  Object.assign(window, { __S: { T, atk, gx, MK, b, c, mate, passer, d, kp, at, out, go, give, reset, G } });
  // play it out: what happened, who was first to the ball, how far out the keeper got before a shot, when he left his line
  window.__play = secs => { let t = 0, first = null, rushed = false, left = null, gap = null, prev = 0, r = null, beaten = false; T.setControlled(G.find(q => q !== c && q !== mate && q !== passer));
    while(t++ < 60 * secs){ window.__one(); if(kp.rush) rushed = true; if(kp.beatBy) beaten = true; if(left == null && out(kp) > 3) left = t / 60;
      if(!first){ if(T.gkHold() === kp || kp.mode === 'feet') first = 'gk'; else if(b.ownedBy === c || b.ownedBy === mate) first = 'att'; else if(b.ownedBy && b.ownedBy.team !== 'G') first = 'def'; }
      if(b.shotT > 1 && prev <= 1 && b.shotBy === 'G' && gap == null) gap = Math.hypot(kp.x - b.x, kp.y - b.y) / MK; prev = b.shotT;
      if(T.scored() > 0){ r = 'goal'; break; } if(T.gkHold() === kp || kp.mode === 'feet'){ r = gap == null ? 'gkball' : 'saved'; break; } if(b.ownedBy && b.ownedBy.team !== 'G' && b.ownedBy !== kp){ r = 'lost'; break; } if(T.dead() || out(b) > 45){ r = 'out'; break; } }
    return { r: r || 'none', first, rushed, beaten, left, gap, dec: window.__dec.slice() }; }; });

// --- THE NEAR POST --------------------------------------------------------------------------------------------------------------
const near = await page.evaluate(() => { const { T, gx, atk, c, kp, b, reset, at, MK } = window.__S; reset(5.5, 5.5); Object.assign(c, at(12, 7)); T.setControlled(c);
  Object.assign(b, { x: c.x, y: c.y }); const o = { max: 0, min: 0, beside: 0 };
  for(let a = -80; a <= 80; a += 0.5){ const r = a * Math.PI / 180, v = T.swipeAim(atk * Math.cos(r), Math.sin(r)); o.max = Math.max(o.max, v); o.min = Math.min(o.min, v); }
  const post = T.GOAL_W / 2 - 12; o.near = T.gkReact(kp, b.x, b.y, T.YC + post, gx); o.far = T.gkReact(kp, b.x, b.y, T.YC - post, gx);
  Object.assign(c, at(12, 0)); for(let a = -80; a <= 80; a += 0.5){ const r = a * Math.PI / 180; o.beside = Math.max(o.beside, Math.abs(T.swipeAim(atk * Math.cos(r), Math.sin(r)))); }
  return o; });
ok(near.max > 1.25 && near.max <= 1.5, `a swipe well past the near post goes past it (aims up to ${near.max.toFixed(2)}, the post's inside at 1)`);
ok(near.min >= -1.0001, `past the far post it's still that corner (${near.min.toFixed(2)})`);
ok(near.beside <= 1.0001, `and straight on, past either post is that corner (${near.beside.toFixed(2)})`);
// (v412) YOUR NEAR POST, TRUER: aimed just inside it, running on down the side, he clears the post now -- it took the ball a
// body's width of the post, and with his run on it, onto it or past it nearly every time. Well wide is still well wide
const nearShot = await page.evaluate(() => { const { T, gx, atk, c, b, reset, at, MK } = window.__S, L = T.GOAL_W / 2, o = {};
  const go = (d, a, aim, n) => { let g = 0, post = 0, wide = 0; for(let i = 0; i < n; i++){ reset(7, 5.5); T.setControlled(c); Object.assign(c, at(d, a)); const sg = Math.sign(a), gl = Math.hypot(gx - c.x, T.YC - c.y); c.facing = { x: (gx - c.x) / gl, y: (T.YC - c.y) / gl }; c.vx = 200 * atk; c.vy = 0;
      Object.assign(b, { ownedBy: c, x: c.x + atk * 22, y: c.y, z: 0 }); T.shootAt(c, atk, sg * aim, 0.6, 0, undefined, 0, 0); const y = (b.y + b.vy * ((gx - atk * b.r) - b.x) / b.vx - T.YC) * sg;
      if(Math.abs(y) < L - b.r) g++; else if(Math.abs(y) < L + b.r) post++; else wide++; } return [g, post, wide].map(x => Math.round(x / n * 100)); };
  o.a = go(8, 8, 1, 400); o.b = go(12, 10, 1, 400); o.over = go(8, 8, 1.35, 400); T.freeze(); return o; });
ok(nearShot.a[0] >= 55 && nearShot.a[1] <= 40 && nearShot.b[0] >= 35, `(v412) your near post aimed for, running on (Shot accuracy 7, nobody in goal): from 8 m out ${nearShot.a[0]}% in, ${nearShot.a[1]}% the post, ${nearShot.a[2]}% wide; from 12 m ${nearShot.b.join('/')}`);
ok(nearShot.over[0] <= 15, `and aimed well past it, it still goes wide (${nearShot.over.join('/')})`);
ok(near.near < near.far * 0.9, `the keeper's off sooner for his near post (${near.near.toFixed(2)} s, the far one ${near.far.toFixed(2)} s)`);

// --- A MAN THROUGH ON GOAL ------------------------------------------------------------------------------------------------------
const one = (A, K, stars, n) => page.evaluate(({ A, K, stars, n }) => { const { T, gx, atk, c, d, at, go, give, reset, MK } = window.__S, R = [];
  for(let i = 0; i < n; i++){ const s = i % 2 ? 1 : -1; reset(A, K, stars); Object.assign(c, at(26, s * (i % 3) * 4)); go(c, gx, T.YC + (c.y - T.YC) * 0.5, 150); give(c); Object.assign(d, { x: gx - atk * 31 * MK, y: c.y + s * MK }); go(d, c.x, c.y, 150); R.push(window.__play(5)); }
  return R; }, { A, K, stars, n });
const share = (R, f) => R.filter(f).length / R.length, pct = v => Math.round(100 * v) + '%';
const star = await one(8, 5.5, 4, 24), plain = await one(5.5, 5.5, 2, 24);
info('a good dribbler: ' + JSON.stringify(star.reduce((a, q) => (a[q.r] = (a[q.r] || 0) + 1, a), {})) + ', an ordinary one: ' + JSON.stringify(plain.reduce((a, q) => (a[q.r] = (a[q.r] || 0) + 1, a), {})));
ok(share(star.concat(plain), q => q.rushed) > 0.6, `the keeper goes at a man through on goal (${pct(share(star.concat(plain), q => q.rushed))} of the time)`);
{ const v = await page.evaluate(() => window.__T.picked());
  ok(v.d[0] === 11 && v.d[1] === 22 && v.sk === 1.15 && v.all === 1 && v.rush === -0.06, 'v372, as picked in the sweeper keeper lab: he goes from 11 to 22 m, a sweeper keeper 1.15 times that, and a keeper flying at a man makes going round him no easier ' + JSON.stringify(v)); }
ok(share(star, q => q.dec.includes('round')) > 0.25, `a good dribbler goes round him (${pct(share(star, q => q.dec.includes('round')))} of the time)`);
ok(share(star, q => q.dec.includes('round')) > share(plain, q => q.dec.includes('round')), `an ordinary one less often (${pct(share(plain, q => q.dec.includes('round')))})`);
ok(star.some(q => q.beaten) && star.some(q => q.r === 'gkball' || q.r === 'saved'), 'sometimes the man gets by him, sometimes the keeper has it');

// --- AT HIS FEET ------------------------------------------------------------------------------------------------------------------
const feet = await page.evaluate(() => { const { T, atk, b, c, kp, at, go, give, reset, gx } = window.__S, o = {}; const set = (A, K) => { reset(A, K); Object.assign(c, at(10, 0)); go(c, gx, T.YC, 100); give(c); Object.assign(kp, at(8, 0)); kp.rush = { c, a: Math.atan2(b.y - kp.y, b.x - kp.x) }; };
  set(5.5, 5.5); o.even = T.gkFeetOdds(kp, c); set(9, 5.5); o.dribbler = T.gkFeetOdds(kp, c); set(5.5, 9); o.keeper = T.gkFeetOdds(kp, c); set(5.5, 5.5); kp.rush.a += 0.7; o.side = T.gkFeetOdds(kp, c);
  set(5.5, 5.5); T.gkBeaten(kp, c); o.down = kp.groundT > 0 && !kp.rush; o.his = b.ownedBy === c; o.grade = T.grade(); return o; });
ok(feet.dribbler < feet.even && feet.keeper > feet.even, `who wins it at his feet: his keeping against the man's dribbling (even ${pct(feet.even)}, a dribbler ${pct(feet.dribbler)}, a keeper ${pct(feet.keeper)})`);
ok(feet.side < feet.even, `and less with the ball gone to one side of his run (${pct(feet.side)})`);
ok(feet.down && feet.his && /ROUND/.test(feet.grade), 'beaten, he is on the turf, and it is still the man\'s ball');

// --- AN OPEN GOAL ---------------------------------------------------------------------------------------------------------------
const open = await page.evaluate(() => { const { T, gx, c, d, mate, kp, at, go, give, reset, atk } = window.__S, R = { past: [], beside: [] }, o = {};
  reset(5.5, 5.5); Object.assign(kp, at(10, 1.5)); { const p = at(7, 4); o.open = T.goalGap(p.x, p.y, gx, kp, 700).w; } Object.assign(kp, at(2, 1)); { const p = at(12, 0); o.shut = T.goalGap(p.x, p.y, gx, kp, 700).w; }
  for(const w of ['past', 'beside']) for(let i = 0; i < 8; i++){ const s = i % 2 ? 1 : -1; reset(5.5, 5.5); Object.assign(c, w === 'past' ? at(7, s * 4) : at(9, s * 5)); go(c, gx, T.YC, 90);
    Object.assign(kp, w === 'past' ? at(10, s * 1.5) : at(9, s * 1.5)); Object.assign(mate, at(8, -s * 6)); mate.facing = { x: atk, y: 0 }; Object.assign(d, at(16, s * 3)); go(d, c.x, c.y, 120); give(c); R[w].push(window.__play(4)); }
  return Object.assign(o, R); });
ok(open.open > 0.55 && open.shut < 0.55, `how open the goal is: the keeper beaten ${open.open.toFixed(2)} of it, on his line ${open.shut.toFixed(2)}`);
for(const w of ['past', 'beside']){ const R = open[w]; ok(share(R, q => q.dec[0] === 'shot') > 0.85 && share(R, q => q.r === 'goal') > 0.7, `the keeper ${w === 'past' ? 'behind him' : 'off to one side'}, a man free in the middle: he shoots (${pct(share(R, q => q.dec[0] === 'shot'))}) and scores (${pct(share(R, q => q.r === 'goal'))})`); }

// --- A BALL THROUGH -------------------------------------------------------------------------------------------------------------
const thru = (lead, stop, n) => page.evaluate(({ lead, stop, n }) => { const { T, atk, gx, MK, b, c, d, passer, at, go, reset } = window.__S, R = [];
  for(let i = 0; i < n; i++){ const s = i % 2 ? 1 : -1, sy = s * 4; reset(5.5, 5.5); Object.assign(passer, at(36, sy * 0.4)); passer.facing = { x: atk, y: 0 }; Object.assign(c, at(34 - lead, sy)); Object.assign(b, at(34, sy * 0.6)); b.lastTouchP = passer;
    b.vx = atk * (34 - stop) * MK * 3.2 * Math.log(1 / (1 - T.P.friction.val)); T.pass(passer); b.intendedRcv = c; b.rcvRunner = true; go(c, gx, c.y * 0.5 + T.YC * 0.5, 170); c.goingForBall = true; Object.assign(d, at(39 - lead, sy + s * 3)); go(d, gx, T.YC, 150); R.push(window.__play(5)); }
  return R; }, { lead, stop, n });
const his = await thru(0, 12, 12), close = await thru(7, 14, 20), theirs = await thru(8, 19, 12);
ok(share(his, q => q.first === 'gk') > 0.8, `a ball through he'd be first to: his (${pct(share(his, q => q.first === 'gk'))})`);
ok(his.filter(q => q.left != null).every(q => q.left < 0.8), `and he's off his line at once (${(his.reduce((a, q) => a + (q.left || 0), 0) / his.length).toFixed(2)} s)`);
ok(share(close, q => q.first === 'gk') > 0 && share(close, q => q.first === 'gk') < 0.9, `a close race goes either way (his ${pct(share(close, q => q.first === 'gk'))})`);
ok(share(theirs, q => q.first === 'att') > 0.7, `one the striker's on to first is the striker's (${pct(share(theirs, q => q.first === 'att'))})`);

await browser.close();
process.exit(rep.finish() ? 1 : 0);
