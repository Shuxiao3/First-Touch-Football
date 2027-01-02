// FOOTBALL CLASSIC, THE FIRST TOUCH: no timing -- the touch is the player's own, judged off his Ball control and
// Composure, and how much they matter depends on the moment. Knocking it about at the back with nobody near, even a
// poor defender almost always takes it cleanly; with a man on him, or in the final third, the touch is only as good as
// his Ball control and Composure. Nobody presses anything: you and the computer alike, it's taken as it arrives -- a
// PERFECT touch dead at your feet, a worse one off you. The reach is smaller (18 to 32, was 25 to 45). A man the ball
// is coming to turns his body to it, as quick as his Agility lets him, and moves however he must to get to it (slower
// side-on, slower still backing off); one who hasn't got round to it takes it worse. On the pitch: a dotted green ring
// round the man you control at his reach (a ball touching it is in it), bright with the ball in it, and the ball in whole
// pixels, as the players are. Above the waist the
// touch is never PERFECT: chest high, it comes off him by his Ball control. And the directional first touch as it's
// played on a phone, with real flicks on SKILL.
// On a copy of the game that lets the test set the scene.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, controlled:()=>controlled, ball:()=>ball, P, FW, FH, YC, atkOf, controlROf, '
  + 'touchQuality, touchPressure, finalThirdOf, lastGrade:()=>lastGrade, proj, draw:()=>draw(), stepOutfield, runSpeedOf, simNow:()=>simNow, cam:v=>{ camX=v; }, '
  + 'watchBall, setControlled, queueOneTouch, recvAuto:()=>recvAuto, stick:(x,y)=>{ window.__stick={x,y}; }, doPass, ftAim:()=>ftAim, '
  + 'freeze:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; oneTouch=null; ftAim=null; recvAuto=null; }};\n  const LAB_TITLE=');
patch('    if(padId!==null){const l=Math.hypot(pdx,pdy);if(l>10){ix=pdx/l;iy=pdy/l;}}',
  '    if(padId!==null){const l=Math.hypot(pdx,pdy);if(l>10){ix=pdx/l;iy=pdy/l;}}\n    if(window.__stick&&(window.__stick.x||window.__stick.y)){ ix=window.__stick.x; iy=window.__stick.y; }');   // (a stick the test can hold)
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-touch-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(800);

// THE REACH
const reach = await page.evaluate(() => { const T = window.__T, q = { stats: {} }, at = v => { q.stats.ballControl = v; return T.controlROf(q); };
  return { lo: at(1), mid: at(5.5), hi: at(10) }; });
ok(reach.lo === 18 && reach.hi === 32 && reach.mid === 25, 'the reach: ' + reach.lo + ' at Ball control 1, ' + reach.mid + ' at 5.5, ' + reach.hi + ' at 10 (was 25 to 45)');

// THE TOUCH, as the moment and the man make it: n touches each, graded PERFECT / CLEAN / LOOSE / HEAVY.
// u: how far up the pitch he is, going his side's way (0.25 = at the back, 0.8 = the final third); man: an opponent
// that far away (px; 25 = 1 m), or nobody near; he faces the ball as it comes (he'd have turned to it), or, back,
// faces away from it (he didn't get round in time)
const odds = (u, man, bc, cp, n = 4000, back = false) => page.evaluate(({ u, man, bc, cp, n, back }) => {   // (v215: 4000 draws, from 800 -- at 800 the Composure pair's at-the-back gap, 2.7 points against a limit of 5, came out over it about one run in fifteen)
  const T = window.__T, p = T.players().find(q => q !== T.controlled() && q.team === 'G'), atk = T.atkOf('G');
  for(const q of T.players()) if(q.team !== 'G'){ q.x = atk > 0 ? T.FW - 60 : 60; q.y = 80; q.vx = q.vy = 0; q.state = 'normal'; }
  p.x = atk > 0 ? T.FW * u : T.FW * (1 - u); p.y = T.YC + 200; p.vx = p.vy = 0;
  const o = T.players().find(q => q.team !== 'G');
  if(man) { o.x = p.x - atk * man; o.y = p.y; }
  const b = T.ball(); b.ownedBy = null; b.x = p.x - atk * 60; b.y = p.y; b.z = 0; b.vx = atk * 400; b.vy = 0;
  b.passFrom = null;   // (v147: no pass of ours behind it -- the kick-off's, left over, made it a back pass from 20 m when we kicked off: classic-cutout's)
  p.facing = { x: back ? atk : -atk, y: 0 };
  const keep = p.stats; p.stats = Object.assign({}, keep, { ballControl: bc, composure: cp });
  const c = { PERFECT: 0, CLEAN: 0, LOOSE: 0, HEAVY: 0 }; let sum = 0;
  for(let i = 0; i < n; i++){ const s = T.touchQuality(p, false); sum += s; c[s > 0.8 ? 'PERFECT' : s > 0.55 ? 'CLEAN' : s > 0.3 ? 'LOOSE' : 'HEAVY']++; }
  const out = { pressure: +T.touchPressure(p).toFixed(2), third: +T.finalThirdOf(p).toFixed(2), perfect: c.PERFECT / n, clean: (c.PERFECT + c.CLEAN) / n, heavy: c.HEAVY / n, mean: +(sum / n).toFixed(3) };
  p.stats = keep; return out; }, { u, man, bc, cp, n, back });
const pc = v => Math.round(v * 100) + '%';
await page.evaluate(() => window.__T.freeze());
const backPoor = await odds(0.25, 0, 3, 3), backPoorPressed = await odds(0.25, 30, 3, 3), backGoodPressed = await odds(0.25, 30, 9, 9), backGood = await odds(0.25, 0, 9, 9);
info('at the back: ' + JSON.stringify({ backPoor, backGood, backPoorPressed, backGoodPressed }));
ok(backPoor.pressure === 0 && backPoor.third === 0, 'the scene: at the back with nobody within 6 m (pressure ' + backPoor.pressure + ')');
// (v214: with nobody near it's only as good as he is -- before, a poor defender took nearly every one PERFECT, and the
// Trap Lab's every ball was)
ok(backPoor.clean >= 0.6 && backPoor.clean <= 0.86 && backPoor.perfect <= 0.35 && backPoor.heavy <= 0.04, 'a poor defender (Ball control 3, Composure 3) at the back with nobody near: only as good as he is -- clean or better ' + pc(backPoor.clean) + ', PERFECT ' + pc(backPoor.perfect) + ' (v214: it was nearly every one PERFECT)');
ok(backGood.perfect >= 0.55 && backGood.clean >= 0.95 && backGood.perfect >= backPoor.perfect + 0.3, '...a good one (9, 9): PERFECT ' + pc(backGood.perfect) + ', clean or better ' + pc(backGood.clean));
ok(backPoorPressed.pressure === 1 && backPoorPressed.clean <= 0.6, '...with a man 1.2 m off him: clean or better only ' + pc(backPoorPressed.clean));
ok(backGoodPressed.clean >= 0.8 && backGoodPressed.clean >= backPoorPressed.clean + 0.4 && backGoodPressed.perfect < backGood.perfect, 'a good one (9, 9) with the same man on him: still clean or better ' + pc(backGoodPressed.clean) + ' -- though fewer PERFECT than with nobody near (' + pc(backGoodPressed.perfect) + ', ' + pc(backGood.perfect) + '): pressure costs the best a little (v214)');
const thirdPoor = await odds(0.8, 0, 3, 3), thirdGood = await odds(0.8, 0, 9, 9);
info('the final third, nobody near: ' + JSON.stringify({ thirdPoor, thirdGood }));
ok(thirdPoor.third === 1 && thirdPoor.pressure === 0, 'the scene: well into the final third, nobody near');
ok(thirdPoor.clean <= backPoor.clean - 0.12 && thirdGood.clean - thirdPoor.clean >= 0.12, 'in the final third it comes down to the man: poor ' + pc(thirdPoor.clean) + ' clean or better (' + pc(backPoor.clean) + ' at the back), good ' + pc(thirdGood.clean));
const cpLo = await odds(0.25, 30, 6, 2), cpHi = await odds(0.25, 30, 6, 9), cpLoBack = await odds(0.25, 0, 6, 2), cpHiBack = await odds(0.25, 0, 6, 9);
ok(cpHi.clean - cpLo.clean >= 0.2 && Math.abs(cpHiBack.clean - cpLoBack.clean) <= 0.05, 'Composure tells under pressure (2: ' + pc(cpLo.clean) + ', 9: ' + pc(cpHi.clean) + ' clean or better), not at the back with nobody near (' + pc(cpLoBack.clean) + ', ' + pc(cpHiBack.clean) + ')');
const bcLo = await odds(0.25, 30, 2, 6), bcHi = await odds(0.25, 30, 9, 6);
ok(bcHi.clean - bcLo.clean >= 0.2, 'so does Ball control (2: ' + pc(bcLo.clean) + ', 9: ' + pc(bcHi.clean) + ')');
// SQUARE TO IT: the same man, his back to the ball as it reaches him (he didn't turn to it in time), takes it worse --
// fewer perfect, and a worse touch on average (not fewer clean or better: square to it that's every one, and turned all
// but a few in a thousand, so 800 tries came out level about one time in twenty; v215: 4000 tries, as every scene here)
const backTurned = await odds(0.25, 0, 3, 3, 4000, true);
ok(backTurned.mean <= backPoor.mean - 0.08 && backTurned.clean <= backPoor.clean - 0.15, 'his back to the ball as it gets to him, the same man takes it worse: perfect ' + pc(backTurned.perfect) + ' (square to it ' + pc(backPoor.perfect) + '), his touch ' + backTurned.mean + ' on average (' + backPoor.mean + '), clean or better ' + pc(backTurned.clean));

// NO TIMING: a ball rolled to a man is taken as it arrives, nothing pressed. The spread off (First-touch spread 0), so
// each touch is the likely one: PERFECT at the back with nobody near (dead at his feet); with a man on him in the final
// third, a 1-rated man's is LOOSE (it comes off him and he has to go and get it).
const receive = (who, u, man, bc, cp) => page.evaluate(({ who, u, man, bc, cp }) => new Promise(res => {
  const T = window.__T, c = T.controlled(), atk = T.atkOf(c.team); T.freeze(); T.P.aiTouch.val = 0;
  const p = who === 'you' ? c : T.players().find(q => q !== c && q.team === c.team);
  for(const q of T.players()) if(q !== p){ q.x = atk > 0 ? 80 : T.FW - 80; q.y = q.team === c.team ? 90 : T.FH - 90; q.vx = q.vy = 0; q.state = 'normal'; }
  p.x = atk > 0 ? T.FW * u : T.FW * (1 - u); p.y = T.YC - 150; p.vx = p.vy = 0; p.noTouchT = 0; p.state = 'normal';
  const keep = p.stats; p.stats = Object.assign({}, keep, { ballControl: bc, composure: cp });
  const o = T.players().find(q => q.team !== c.team), ox = p.x + atk * man, oy = p.y;
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.lastTouch = c.team; b.x = p.x - atk * 150; b.y = p.y; b.z = 0; b.vz = 0; b.vx = atk * 380; b.vy = 0;
  const g0 = T.lastGrade(), t0 = performance.now();
  (function tick(){
    if(man){ o.x = ox; o.y = oy; o.vx = o.vy = 0; }                       // the man on him stays put
    p.vx = p.vy = 0;
    const done = b.ownedBy === p || (b.dribbler === p && !b.ownedBy);
    if(done || performance.now() - t0 > 2500){
      const out = { owned: b.ownedBy === p, off: !b.ownedBy && b.dribbler === p, sp: Math.round(Math.hypot(b.vx, b.vy)), grade: T.lastGrade(), changed: T.lastGrade() !== g0, pressure: +T.touchPressure(p).toFixed(2) };
      p.stats = keep; T.P.aiTouch.val = 1; return res(out); }
    requestAnimationFrame(tick);
  })(); }), { who, u, man, bc, cp });
const youEasy = await receive('you', 0.3, 0, 5, 5);
ok(youEasy.owned && youEasy.grade === 'PERFECT', 'you, at the back with nobody near, nothing pressed: taken dead at your feet (' + youEasy.grade + ')');
const youHard = await receive('you', 0.8, 30, 1, 1);
ok(youHard.off && youHard.sp > 20 && youHard.grade === 'LOOSE', 'you, a 1-rated man in the final third with a man on you: a ' + youHard.grade + ' touch, off you at ' + youHard.sp + ' px/s');
const aiEasy = await receive('mate', 0.3, 0, 5, 5);
ok(aiEasy.owned, 'a computer team-mate the same, no press to time: taken at his feet');
const aiHard = await receive('mate', 0.8, 30, 1, 1);
ok(aiHard.off && aiHard.sp > 20, '...and pressed in the final third with poor stats, off him at ' + aiHard.sp + ' px/s');

// WATCHING THE BALL: a man the ball's coming to turns his body to it as it comes -- as quick as he reads it, his Off IQ
// -- and gets to it however he must: off his front he's slower, side-on slower still backing off, and he can't sprint. A
// runner played in behind runs onto a ball out in front of him flat out; one that comes to him from behind, he has to
// check and turn to. One man, stepped by hand, the ball his.
const watch = await page.evaluate(() => {
  const T = window.__T, c = T.controlled(), p = T.players().find(q => q !== c && q.team === c.team), atk = T.atkOf(p.team), dt = 1 / 60, keep = p.stats;
  T.freeze(); for(const q of T.players()) if(q !== p){ q.x = 60; q.y = 60; q.vx = q.vy = 0; }
  const scene = (iq, bx, bv) => { p.stats = Object.assign({}, keep, { offIQ: iq, speed: 5.5 }); p.state = 'normal'; p.stamina = 1; p.staminaCap = 1; p.sprint = false; p.sprintMoT = 0;
    p.x = T.FW / 2; p.y = T.YC; p.vx = p.vy = 0; p.goingForBall = p.intercepting = false;
    const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.x = p.x + bx; b.y = p.y; b.z = b.vz = 0; b.vx = bv; b.vy = 0;
    b.lastTouch = p.team; b.intendedRcv = p; b.rcvRunner = false; b.thru = null; return b; };
  const out = { turn: {} };
  for(const iq of [1, 10]){ const b = scene(iq, -atk * 200, 0); p.facing = { x: atk, y: 0 }; let t = 0;   // his back to it
    for(; t < 3; t += dt){ T.stepOutfield(p, 0, 0, dt); b.x = p.x - atk * 200; b.y = p.y; if(-p.facing.x * atk > 0.95) break; }
    out.turn[iq] = +t.toFixed(2); }
  const run = T.runSpeedOf(p);   // the ball 70 px in front of him; pushed each way, asking to sprint: his top speed, as a share of his run
  for(const [k, ix, iy] of [['fwd', 1, 0], ['side', 0, 1], ['back', -1, 0]]){ const b = scene(5.5, atk * 70, 0); p.facing = { x: atk, y: 0 }; let v = 0, face = 1;
    for(let t = 0; t < 2; t += dt){ p.sprint = true; T.stepOutfield(p, ix * atk, iy, dt); b.x = p.x + atk * 70; b.y = p.y;
      if(t > 1.2){ v = Math.max(v, Math.hypot(p.vx, p.vy)); face = Math.min(face, p.facing.x * atk); } }
    out[k] = { share: +(v / run).toFixed(2), face: +face.toFixed(2) }; }
  { const b = scene(5.5, atk * 120, atk * 140); b.thru = { until: T.simNow() + 5 }; p.facing = { x: atk, y: 0 }; let v = 0;   // a through ball out in front of him
    for(let t = 0; t < 0.8; t += dt){ p.sprint = true; T.stepOutfield(p, atk, 0, dt); b.x += b.vx * dt; v = Math.max(v, Math.hypot(p.vx, p.vy)); }
    out.runner = { share: +(v / run).toFixed(2), face: +(p.facing.x * atk).toFixed(2) }; }
  { const b = scene(5.5, -atk * 260, atk * 380); b.thru = { until: T.simNow() + 5 }; p.facing = { x: atk, y: 0 }; let v = 0, face = 1;   // ...and one that comes to him from behind
    for(let t = 0; t < 0.8; t += dt){ p.sprint = true; T.stepOutfield(p, atk, 0, dt); b.x += b.vx * dt; if(t > 0.6){ v = Math.max(v, Math.hypot(p.vx, p.vy)); face = Math.min(face, p.facing.x * atk); } }   // (v229: to 0.8 s, the ball still behind him -- by 0.9 it's level with him, a frame either way with his Agility)
    out.behind = { share: +(v / run).toFixed(2), face: +face.toFixed(2), watching: !!p.watching }; }
  { const b = scene(5.5, atk * 250, -atk * 400), o = T.players().find(q => q.team !== p.team); b.lastTouch = o.team; b.intendedRcv = o;   // their pass, across him
    p.facing = { x: 0, y: 1 }; let v = 0, w = 0;
    for(let t = 0; t < 0.9; t += dt){ p.sprint = true; p.intercepting = true;   // (v413: 0.9 s, 0.5 before: he builds up to it)
      T.stepOutfield(p, 0, 1, dt); b.x -= atk * 400 * dt; v = Math.max(v, Math.hypot(p.vx, p.vy)); w += p.watching ? 1 : 0; }
    p.intercepting = false; out.cut = { share: +(v / run).toFixed(2), watching: w }; }
  { const b = scene(5.5, -atk * 200, 0); b.intendedRcv = null; b.ownedBy = c; c.x = b.x - atk * 20; c.y = b.y;   // you on it, him 8 m off with his back to you
    p.facing = { x: atk, y: 0 }; out.expects = T.watchBall(p, 0, 0);
    for(let t = 0; t < 1; t += dt) T.stepOutfield(p, 0, 0, dt);
    out.expectsFace = +(-p.facing.x * atk).toFixed(2);
    const o = T.players().find(q => q.team !== p.team); b.ownedBy = o; out.theirs = T.watchBall(p, 0, 0);   // (one of theirs on it: no)
    b.ownedBy = null; }
  p.stats = keep; return out; });
info('watching the ball: ' + JSON.stringify(watch));
ok(watch.turn[1] > 0.6 && watch.turn[1] < 1.1 && watch.turn[10] < 0.4 && watch.turn[1] > 2.4 * watch.turn[10], 'his back to a ball that\'s his, he turns to it as quick as he reads it: in ' + watch.turn[1] + ' s at Off IQ 1, ' + watch.turn[10] + ' s at 10');
ok(watch.fwd.share > 1.25 && watch.fwd.face > 0.95, 'facing it, he can go at it flat out (' + watch.fwd.share + 'x his run)');
ok(watch.side.share > 0.6 && watch.side.share < 0.85 && watch.side.face > 0.95, 'side-on to it he shuffles across, still facing it, at ' + pc(watch.side.share) + ' of his run (no sprint)');
ok(watch.back.share > 0.4 && watch.back.share < watch.side.share - 0.08 && watch.back.face > 0.95, 'backing off, facing it, slower still: ' + pc(watch.back.share));
ok(watch.runner.share > 1.25 && watch.runner.face > 0.95, 'a runner played in behind runs onto a ball out in front of him flat out (' + watch.runner.share + 'x his run)');
ok(watch.behind.watching && watch.behind.share < 1 && watch.behind.face < 0.2, 'one that comes to him from behind, he checks and turns to it (' + pc(watch.behind.share) + ' of his run, facing ' + watch.behind.face + ' his way)');
ok(watch.cut.share > 1.25 && !watch.cut.watching, 'darting across to cut out their pass, he goes flat out for the spot (' + watch.cut.share + 'x his run)');
ok(watch.expects && watch.expectsFace > 0.95 && !watch.theirs, 'you on the ball, a team-mate 8 m away looking to get it turns to face it before it\'s played (facing ' + watch.expectsFace + ' its way); one of theirs on it, he doesn\'t');
// ...and in the match: a firm pass to a computer team-mate with his back to it, at him in 0.4 s whether he goes to meet it
// or lets it come. Quick to read it (Off IQ 9), he's round to it by the time it gets to him and takes it; slow (Off IQ
// 1), he isn't round yet (side-on, a harder touch)
const squareUp = iq => page.evaluate(iq => new Promise(res => {
  const T = window.__T, c = T.controlled(), atk = T.atkOf(c.team); T.freeze();
  const p = T.players().find(q => q !== c && q.team === c.team), keep = p.stats;
  for(const q of T.players()) if(q !== p){ q.x = atk > 0 ? 80 : T.FW - 80; q.y = q.team === c.team ? 90 : T.FH - 90; q.vx = q.vy = 0; q.state = 'normal'; }
  p.stats = Object.assign({}, keep, { offIQ: iq }); p.x = T.FW / 2; p.y = T.YC - 150; p.vx = p.vy = 0; p.noTouchT = 0; p.state = 'normal'; p.facing = { x: atk, y: 0 };
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.lastTouch = c.team; b.intendedRcv = p; b.rcvRunner = false; b.thru = null;
  b.passT = T.simNow(); b.x = p.x - atk * 220; b.y = p.y; b.z = 0; b.vz = 0; b.vx = atk * 600; b.vy = 0;   // (struck now)
  let cos = -1, near = false; const t0 = performance.now();
  (function tick(){
    const got = b.ownedBy === p || b.dribbler === p, lost = b.intendedRcv !== p && !got;
    if(got || lost || performance.now() - t0 > 2500){ p.stats = keep; return res({ cos: +cos.toFixed(2), got }); }
    const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy); if(d > 1 && !near) cos = -p.facing.x * atk;   // (how far round he is to where it's coming from -- back down its line: v124, a man drifting toward his spot can have it go by him a stride off)
    near = near || d < 34;
    requestAnimationFrame(tick);
  })(); }), iq);
const quick = await squareUp(9), slow = await squareUp(1);
ok(quick.cos > 0.9 && quick.got && slow.cos < quick.cos - 0.3, 'a pass to a team-mate with his back to it: at Off IQ 9 he\'s square to it as it gets to him (' + quick.cos + ') and takes it; at 1 he isn\'t round yet (' + slow.cos + ')');

// HIS BACK TO IT: you running away from a ball rolled after you, too quick on you to turn to it -- it hits you and comes
// off you, or (22 px wide of you) it goes past you; with time to turn (Off IQ 10, the ball further off) you get round
// and take it
const backTo = (off, turnIn) => page.evaluate(({ off, turnIn }) => new Promise(res => {
  const T = window.__T, atk = T.atkOf('G'), m = T.players().find(q => q.team === 'G'); T.setControlled(m); T.freeze();
  for(const q of T.players()) if(q !== m){ q.x = T.FW / 2 + 600; q.y = 40; q.vx = q.vy = 0; }
  const keep = m.stats; m.stats = Object.assign({}, keep, { offIQ: turnIn ? 10 : 5.5 });
  m.x = T.FW / 2; m.y = T.YC; m.vx = atk * 60; m.vy = 0; m.state = 'normal'; m.noTouchT = 0; m.facing = { x: atk, y: 0 }; m.reactUntil = turnIn ? 0 : T.simNow() + 5;
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.x = m.x - atk * (turnIn ? 380 : 90); b.y = m.y + off; b.z = 0; b.vz = 0; b.vx = atk * 800; b.vy = 0; b.lastTouch = 'G'; b.intendedRcv = m; b.shotT = 0;
  T.stick(turnIn ? 0 : atk * 0.4, 0); const t0 = performance.now();
  (function tick(){
    const got = b.ownedBy === m || b.dribbler === m, off_ = b.intendedRcv !== m, past = (b.x - m.x) * atk > 30;
    if(got || off_ || past || performance.now() - t0 > 2500){ T.stick(0, 0); m.reactUntil = 0; m.stats = keep;
      return res({ got, cameOff: off_ && !got && !past && b.lastTouch === 'G', past, behind: Math.round((b.x - m.x) * atk) }); }
    requestAnimationFrame(tick);
  })(); }), { off, turnIn });
const hit = await backTo(0, false), wide = await backTo(22, false), turned = await backTo(0, true);
info('his back to it: ' + JSON.stringify({ hit, wide, turned }));
ok(!hit.got && hit.cameOff, 'his back to it, it hits him and comes off him (not his)');
ok(!wide.got && wide.past, '...22 px wide of him, it goes past him');
ok(turned.got, 'with time to turn (Off IQ 10), he gets round to it and takes it');
// A FIRST-TIME PASS INTO SPACE: nobody near enough the way it's aimed, so it's a short ball into space -- and you're put
// on whoever's best placed for it, who takes a beat (Off IQ) to see it's his, then goes to meet it; the stick you aimed
// it with, still held that way, isn't his
const ot = await page.evaluate(() => new Promise(res => {
  const T = window.__T, atk = T.atkOf('G'), mates = T.players().filter(q => q.team === 'G'), c = mates[0], m = mates[1]; T.setControlled(c); T.freeze();
  for(const q of T.players()) if(q !== c && q !== m){ q.x = T.FW / 2 - atk * 700; q.y = 40; q.vx = q.vy = 0; }
  c.x = T.FW / 2; c.y = T.YC; c.vx = c.vy = 0; c.facing = { x: -atk, y: 0 }; c.noTouchT = 0; c.state = 'normal';
  m.x = c.x + atk * 600; m.y = T.YC + 150; m.vx = m.vy = 0; m.state = 'normal';   // (24 m off: too far to play first time to him)
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.x = c.x + atk * 160; b.y = c.y; b.z = 0; b.vz = 0; b.vx = -atk * 350; b.vy = 0; b.lastTouch = 'G'; b.intendedRcv = c; b.shotT = 0;
  T.stick(atk, 0.25); T.queueOneTouch();
  const t0 = performance.now(); let at = null, p0 = null, r = null;
  (function tick(){
    if(!at && T.controlled() !== c){ at = T.simNow(); p0 = { x: m.x, y: m.y }; r = { switched: T.controlled() === m, wait: +((T.recvAuto() && T.recvAuto().wait || 0) - at).toFixed(2), held: !!(T.recvAuto() && T.recvAuto().hold) }; }
    if(at && r.inWait === undefined && T.simNow() > at + 0.08) r.inWait = Math.round(Math.hypot(m.x - p0.x, m.y - p0.y));
    if(at && T.simNow() > at + 0.9){ r.after = Math.round(Math.hypot(m.x - p0.x, m.y - p0.y)); T.stick(0, 0); return res(r); }
    if(performance.now() - t0 > 4000){ T.stick(0, 0); return res(r || { switched: false }); }
    requestAnimationFrame(tick);
  })(); }));
info('a first-time ball into space: ' + JSON.stringify(ot));
ok(ot.switched && ot.wait >= 0.14 && ot.wait <= 0.36 && ot.held, 'a first-time pass into space puts you on the man best placed for it (he takes ' + ot.wait + ' s to see it\'s his)');
ok(ot.inWait <= 8 && ot.after >= 60, '...he waits that beat, then goes to meet it (' + ot.inWait + ' px, then ' + ot.after + ' px), the stick you aimed it with left out of it');

// ON THE PITCH: the man you control has a dotted green ring round his reach (Ball control) -- a ball touching it is in
// his reach -- bright with the ball in it, faint with it out of his reach (v190: drawn smooth, round dots spaced evenly
// the whole way round -- it was in the pitch's 2 px whole pixels, its dots uneven); the ball is drawn in whole pixels
const look = await page.evaluate(() => {
  const T = window.__T, c = T.controlled(), atk = T.atkOf(c.team), cv = document.querySelector('canvas'), g = cv.getContext('2d'), K = cv.height / 540; T.freeze();   // (v381: the canvas in the screen's own dots, K to a pixel of the pitch's 540 rows)
  const grab = (x, y, w, h) => g.getImageData(Math.round(x * K), Math.round(y * K), Math.round(w * K), Math.round(h * K)).data;
  for(const q of T.players()) if(q !== c){ q.x = atk > 0 ? 80 : T.FW - 80; q.y = 90; }
  c.x = T.FW / 2; c.y = T.YC + 250; c.vx = c.vy = 0;
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.x = c.x + atk * 160; b.y = c.y - 160; b.vx = b.vy = 0; b.z = 0; b.vz = 0;
  const G = [0x9d, 0xff, 0x3c], px = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data.slice(0, 3));
  const off = p => Math.hypot(p[0] - G[0], p[1] - G[1], p[2] - G[2]), isG = p => off(p) < 40;   // (the middle of a dot: its edges blend into the grass)
  // the screen pixels the ring runs through, at r round him, from a0 to a1, in order (finely enough to land on every one)
  const cellsAt = (r, a0, a1) => { const out = [], n = Math.ceil((a1 - a0) * 240); for(let i = 0; i <= n; i++){ const a = a0 + (a1 - a0) * i / n, s = T.proj(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r), k = [Math.floor(s.x * K), Math.floor(s.y * K)];
    if(!out.some(e => e[0] === k[0] && e[1] === k[1])) out.push(k); } return out; };
  T.cam(c.x);   // (the camera on him, wherever the last scene left it: before working out where on the screen it falls)
  const R = T.controlROf(c), ring = cellsAt(R, 0, Math.PI);   // (its near side: the far side's behind him)
  const side = atk > 0 ? [Math.PI - 0.6, Math.PI] : [0, 0.6];   // (on the side away from the ball, where it runs up the screen)
  const read = () => { T.cam(c.x); T.draw(); return { ring: ring.map(([x, y]) => px(x, y)), at: [R - 8, R, R + 8].map(r => cellsAt(r, side[0], side[1]).filter(([x, y]) => isG(px(x, y))).length) }; };
  b.x = c.x + atk * (R + b.r - 1); b.y = c.y;            // the ball just touching it: his to take
  const inIt = read();
  b.x = c.x + atk * 160; b.y = c.y - 160;                // 9 m off, out of his reach
  const away = read();
  const on = inIt.ring.map(isG), lit = away.ring.filter((p, i) => on[i]), gaps = away.ring.filter((p, i) => !on[i]).map(off).sort((x, y) => x - y);
  const s = T.proj(b.x, b.y, 0), box = grab(s.x - 12, s.y - 22, 24, 26), cols = new Set();
  for(let i = 0; i < box.length; i += 4) cols.add('#' + [box[i], box[i + 1], box[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''));
  SPRITE.disable(); T.draw();
  const box2 = grab(s.x - 12, s.y - 12, 24, 24), cols2 = new Set();
  for(let i = 0; i < box2.length; i += 4) cols2.add('#' + [box2[i], box2[i + 1], box2[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''));
  SPRITE.enable();
  const faint = lit.map(off).sort((x, y) => x - y);
  // the dots evenly spaced: the runs of lit pixels along it and the gaps between them, no gap more than twice another
  const runs = [], gapsN = []; let cur = on[0], len = 0; for(const v of on){ if(v === cur) len++; else { (cur ? runs : gapsN).push(len); cur = v; len = 1; } } (cur ? runs : gapsN).push(len);
  const inner = gapsN.slice(1, -1);
  return { cells: on.length, on: on.filter(Boolean).length, at: inIt.at, faintBright: lit.filter(p => off(p) < 12).length, faint: Math.round(faint[faint.length >> 1]), grass: Math.round(gaps[gaps.length >> 1]),
    dots: runs.length, even: inner.length ? [Math.min(...inner), Math.max(...inner)] : null, dotLen: runs.length ? [Math.min(...runs), Math.max(...runs)] : null,
    pixel: ['#1c1c28', '#f8f8f4', '#2c2c3c'].filter(k => cols.has(k)), plain: cols2.has('#f4f7ee') };
});
info(JSON.stringify(look));
ok(look.on >= look.cells * 0.2 && look.cells - look.on >= look.cells * 0.3, 'the man you control has a dotted green ring: ' + look.on + ' of the ' + look.cells + ' pixels round its near side lit, ' + look.dots + ' dots');
ok(look.dots >= 6 && look.even && look.even[0] >= 2 && look.even[1] <= 2 * look.even[0] + 1, 'its dots evenly spaced, none running into the next and no holes: the gaps between them ' + (look.even || []).join(' to ') + ' px (v190: drawn smooth -- in 2 px whole pixels some came within a pixel of the next)');
ok(look.at[1] >= 2 && look.at[0] === 0 && look.at[2] === 0, 'it\'s round his reach (Ball control: a ball touching it is in it), not inside it or out past it (' + look.at.join(' / ') + ' lit 8 px in, on it, 8 px out)');
ok(look.faintBright === 0 && look.faint < look.grass - 25, 'bright with the ball in it, faint with it out of his reach (its dots ' + look.faint + ' off the bright green, the grass between them ' + look.grass + ')');
ok(look.pixel.length === 3, 'the ball in whole pixels: its outline, white and patches (' + look.pixel.join(' ') + ')');
ok(look.plain, 'with the sprites off, the plain round ball is back');
// NO SKILL STARS OVER HIS HEAD: they're in your man's window at the top right now (see classic-ui) -- nothing gold over
// the man on the ball, any more than over one without it
const starPx = await page.evaluate(() => { const T = window.__T, c = T.controlled(), atk = T.atkOf(c.team), cv = document.querySelector('canvas'), g = cv.getContext('2d'), K = cv.height / 540; T.freeze();
  for(const q of T.players()) if(q !== c){ q.x = atk > 0 ? 80 : T.FW - 80; q.y = 90; }
  c.x = T.FW / 2; c.y = T.YC; c.vx = c.vy = 0; T.cam(c.x);
  const b = T.ball(), gold = () => { const s = T.proj(c.x, c.y, 34 + 14), d = g.getImageData(Math.round((s.x - 24) * K), Math.round((s.y - 34) * K), Math.round(48 * K), Math.round(26 * K)).data; let n = 0;
    for(let i = 0; i < d.length; i += 4) if(d[i] > 200 && d[i + 1] > 150 && d[i + 1] < 235 && d[i + 2] < 140) n++; return n; };   // (gold, give or take the stars' soft edges)
  const keep = c.stars, out = {};
  b.ownedBy = null; b.x = c.x + 200; b.y = c.y; c.stars = 3; T.draw(); out.none = gold();
  b.ownedBy = c; T.draw(); out.on = gold();
  c.stars = keep; b.ownedBy = null; return out; });
ok(starPx.none === 0 && starPx.on === 0, 'no skill stars over the man on the ball (' + starPx.on + ' px of gold over him with it, ' + starPx.none + ' without)');

// ABOVE THE WAIST: a ball you meet at chest height is never a PERFECT touch, dead at your feet -- it comes off you, a
// little way at Ball control 10 and a long way at 1. At knee height (below the waist) a good touch still kills it.
const airTouch = (bc, z, n) => page.evaluate(({ bc, z, n }) => new Promise(res => {
  const T = window.__T, atk = T.atkOf('G'), m = T.players().find(q => q.team === 'G'), keep = m.stats, out = [];
  T.setControlled(m); m.stats = Object.assign({}, keep, { ballControl: bc, composure: bc });
  for(const q of T.players()) if(q !== m){ q.x = atk > 0 ? 80 : T.FW - 80; q.y = 90; q.vx = q.vy = 0; }
  const serve = () => { T.freeze();
    m.x = atk > 0 ? T.FW * 0.3 : T.FW * 0.7; m.y = T.YC; m.vx = m.vy = 0; m.state = 'normal'; m.noTouchT = 0; m.reactUntil = 0; m.facing = { x: -atk, y: 0 };
    const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.lastTouch = 'G'; b.intendedRcv = m; b.thru = null; b.shotT = 0;
    b.x = m.x - atk * 60; b.y = m.y; b.z = z; b.vz = 35; b.vx = atk * 450; b.vy = 0; return b; };   // (vz: it comes in level)
  let b = serve(), t0 = performance.now();
  (function tick(){
    m.vx = m.vy = 0;
    if(b.dribbler === m || b.ownedBy === m){ out.push({ grade: T.lastGrade(), keep: +(Math.hypot(b.vx, b.vy) / 450).toFixed(2), z: Math.round(b.z) }); b = serve(); t0 = performance.now(); }
    else if(performance.now() - t0 > 2000){ out.push({ grade: 'none' }); b = serve(); t0 = performance.now(); }
    if(out.length >= n){ m.stats = keep; return res(out); }
    requestAnimationFrame(tick);
  })(); }), { bc, z, n });
const chest10 = await airTouch(10, 27, 6), chest1 = await airTouch(1, 27, 6), knee10 = await airTouch(10, 15, 6);
const mean = a => +(a.reduce((s, t) => s + (t.keep || 0), 0) / a.length).toFixed(2);
info('above the waist: ' + JSON.stringify({ chest10, chest1, knee10 }));
ok(chest10.every(t => t.grade !== 'none' && t.grade !== 'PERFECT' && t.keep >= 0.15 && t.z > 12), 'chest high at Ball control 10: never PERFECT, it comes off him a little (' + chest10.map(t => t.grade + ' ' + t.keep).join(', ') + ' of its pace), from his chest');
ok(chest1.every(t => t.grade !== 'none' && t.grade !== 'PERFECT' && t.keep >= 0.4) && mean(chest1) >= 2 * mean(chest10), '...at Ball control 1, a long way (' + mean(chest1) + ' of its pace on average, ' + mean(chest10) + ' at 10)');
ok(knee10.every(t => t.grade === 'PERFECT' || t.grade === 'CLEAN' || t.grade === 'LOOSE') && knee10.filter(t => t.grade === 'LOOSE').length <= 1 && knee10.filter(t => t.grade === 'PERFECT').length >= 2 && knee10.filter(t => t.grade === 'PERFECT').every(t => t.keep < 0.1),
  'knee high, below the waist, a PERFECT touch is to be had: Ball control 10 kills it dead more often than not (' + knee10.map(t => t.grade + ' ' + t.keep).join(', ') + '; v214: every one, before)');

// AFTER YOUR FIRST TOUCH (v219): a 16 m pass to your man, facing the passer, a scrappy touch likely (the spread 1.6), and the
// stick pushed up the pitch -- away from where it came -- as it gets to him: he doesn't spin round in a frame and leave it
// behind him; he goes to it, and turns with it, the ball coming round one way, across his front, to in front of him. Frame
// by frame from his first touch, 1.2 s: the most his body turns in a frame, whether it came round without going back on
// itself, and where it ends up
const after = await page.evaluate(() => new Promise(res => { const T = window.__T, atk = T.atkOf('G'), b = T.ball(), out = []; let k = 0;
  const W = x => Math.atan2(Math.sin(x), Math.cos(x)), D = x => Math.round(x * 180 / Math.PI), up = atk > 0 ? 0 : Math.PI;
  const one = () => { if(k >= 8){ window.__stick = null; T.P.aiTouch.val = 1; return res(out); } k++;
    const mates = T.players().filter(q => q.team === 'G'), a = mates[0], rc = mates[1];
    T.setControlled(a); T.freeze(); T.P.aiTouch.val = 1.6; window.__stick = null;
    for(const q of T.players()) if(q !== a && q !== rc){ q.x = T.FW / 2 - atk * 900; q.y = 40; q.vx = q.vy = 0; }
    rc.stats = Object.assign({}, rc.stats, { ballControl: 5.5, composure: 5.5, agility: 5.5, dribbling: 5.5 });
    a.stats = Object.assign({}, a.stats, { longPass: 1 }); a.x = T.FW / 2 - atk * 360; a.y = T.YC; a.vx = a.vy = 0; a.noTouchT = 0;
    rc.x = T.FW / 2; rc.y = T.YC; rc.vx = rc.vy = 0; rc.facing = { x: -atk, y: 0 }; rc.noTouchT = 0; rc.state = 'normal';
    b.ownedBy = a; b.dribbler = null; b.x = a.x + atk * 20; b.y = a.y; b.z = 0; b.vx = b.vy = b.vz = 0;
    const R = Math.random; Math.random = () => 0.5; try { T.doPass(0.45, { target: rc }); } finally { Math.random = R; }
    let touched = false, f0 = null, maxStep = 0, prevB = null, back = 0, n = 0, gotIt = false, t = 0;
    (function tick(){ n++; const d = Math.hypot(b.x - rc.x, b.y - rc.y);
      if(d < 120 && !window.__stick) T.stick(atk, 0);
      if(!touched && (b.ownedBy === rc || b.dribbler === rc)){ touched = true; f0 = Math.atan2(rc.facing.y, rc.facing.x); }
      if(touched){ t++; const fa = Math.atan2(rc.facing.y, rc.facing.x); maxStep = Math.max(maxStep, Math.abs(W(fa - f0))); f0 = fa;
        if(b.ownedBy === rc){ gotIt = true; const ba = W(Math.atan2(b.y - rc.y, b.x - rc.x) - up);   // (where it is round him, from up the pitch)
          if(prevB != null && Math.abs(ba) > Math.abs(prevB) + 0.05) back = Math.max(back, Math.abs(ba) - Math.abs(prevB)); prevB = ba; } }
      if(t >= 72 || n > 400){ const ba = b.ownedBy === rc ? D(W(Math.atan2(b.y - rc.y, b.x - rc.x) - up)) : null;
        out.push({ grade: T.lastGrade(), maxStep: D(maxStep), back: D(back), gotIt, ballAt: ba }); return one(); }
      requestAnimationFrame(tick); })(); };
  one(); }));
info('after his first touch, the stick pushed up the pitch (grade, the most his body turned in a frame deg, the most it went back on itself deg, his at his feet, where the ball is from up the pitch at 1.2 s): ' + JSON.stringify(after));
ok(after.every(a => a.maxStep <= 15), 'after his first touch he never spins round in a frame -- his body turns ' + Math.max(...after.map(a => a.maxStep)) + '° in a frame at the most (v219: he used to turn straight round, up to 174° in a frame, and leave a loose touch behind him)');
ok(after.filter(a => a.gotIt).length >= 6 && after.filter(a => a.gotIt).every(a => a.back <= 8 && a.ballAt != null && Math.abs(a.ballAt) <= 30),
  '...he goes to it and turns with it: his at his feet ' + after.filter(a => a.gotIt).length + ' times of ' + after.length + ', the ball coming round one way, never back on itself by more than ' + Math.max(0, ...after.filter(a => a.gotIt).map(a => a.back)) + '°, and in front of him going up the pitch at 1.2 s (' + after.map(a => a.ballAt).join('°, ') + '°)');

// DIRECTIONAL FIRST TOUCH, as played on a phone: you pass, you're put on the man it's going to, and a flick on SKILL
// sends his first touch that way. (A pass hit without its spray, so it goes where it's aimed.)
const mob = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
const mp = await mob.newPage(); mp.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
await mp.goto('file://' + copy); await mp.waitForTimeout(700);
await mp.tap('#smItems [data-act="exhibition"]'); await mp.waitForSelector('#exhPanel.show'); await mp.tap('#exhGo'); await mp.waitForTimeout(1500);
const cdp = await mob.newCDPSession(mp), finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 5 }] });
const skillAt = await mp.$eval('#skillBtn', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
const flick = async (dx, dy) => { await finger('touchStart', skillAt.x, skillAt.y);
  for(let i = 1; i <= 4; i++){ await finger('touchMove', skillAt.x + dx * i / 4, skillAt.y + dy * i / 4); await mp.waitForTimeout(16); }
  await finger('touchEnd', skillAt.x + dx, skillAt.y + dy); };
const passTo = (gap, charge, sx) => mp.evaluate(({ gap, charge, sx }) => { const T = window.__T, atk = T.atkOf('G'), mates = T.players().filter(q => q.team === 'G'), a = mates[0], r = mates[1];
  T.setControlled(a); T.freeze();
  T.P.aiTouch.val = 0; r.stats = Object.assign({}, r.stats, { ballControl: 10, composure: 10 });   // (v214: a receiver who takes it clean, his likely touch -- what's read here is the flick; how far his touch strays for his Ball control is the scenes' above)
  for(const q of T.players()) if(q !== a && q !== r){ q.x = T.FW / 2 - atk * 900; q.y = 40; q.vx = q.vy = 0; }
  a.stats = Object.assign({}, a.stats, { longPass: 1 });   // (v167: a long pass from a man with the Long passing for it checks up where it lands -- these are about the first touch, so his doesn't)
  a.x = T.FW / 2 - atk * gap; a.y = T.YC; a.vx = a.vy = 0; a.noTouchT = 0; r.x = T.FW / 2; r.y = T.YC + 100; r.vx = r.vy = 0; r.facing = { x: -atk, y: 0 }; r.noTouchT = 0; r.reactUntil = 0; r.state = 'normal';
  const b = T.ball(); b.ownedBy = a; b.dribbler = null; b.x = a.x + atk * 20; b.y = a.y; b.z = 0; b.vx = b.vy = b.vz = 0;
  const R = Math.random; Math.random = () => 0.5; try { T.doPass(charge, { target: r }); } finally { Math.random = R; }
  T.stick(sx * atk, 0); return { on: T.controlled() === r, d: Math.round(Math.hypot(b.x - r.x, b.y - r.y)) }; }, { gap, charge, sx });
const firstTouch = () => mp.evaluate(() => new Promise(res => { const T = window.__T, r = T.controlled(), b = T.ball(), t0 = performance.now();
  (function tick(){ if((b.dribbler === r || b.ownedBy === r) && !b.ftRound){ const sp = Math.hypot(b.vx, b.vy) || 1; T.stick(0, 0); return res({ grade: T.lastGrade(), x: +(b.vx / sp).toFixed(2), y: +(b.vy / sp).toFixed(2), sp: Math.round(sp) }); }   // (v216: once a touch sent on behind him has curled round him -- the way it goes on)
    if(performance.now() - t0 > 4000){ T.stick(0, 0); return res({ grade: 'none' }); } requestAnimationFrame(tick); })(); }));
const atkM = await mp.evaluate(() => window.__T.atkOf('G'));
// (1) a 24 m pass, your stick held on up the pitch (away from it), a flick that way as it comes
const p1 = await passTo(600, 0.6, 1); await mp.waitForTimeout(150); await flick(atkM * 60, 0);
const a1 = await mp.evaluate(() => !!window.__T.ftAim()), t1 = await firstTouch();
// (2) a 10 m pass, the flick landing just after it got to him (the ball's still on his foot): his first touch, not a CUT
const p2 = await passTo(250, 0.1, 0);
await mp.evaluate(() => new Promise(res => { const T = window.__T, r = T.controlled(), b = T.ball(), t0 = performance.now(); (function tick(){ if(b.ownedBy === r || performance.now() - t0 > 3000) return res(); requestAnimationFrame(tick); })(); }));
await flick(0, -60); const t2 = await mp.evaluate(() => { const T = window.__T, b = T.ball(), sp = Math.hypot(b.vx, b.vy) || 1; return { grade: T.lastGrade(), x: +(b.vx / sp).toFixed(2), y: +(b.vy / sp).toFixed(2), sp: Math.round(sp), loose: !b.ownedBy }; });
// (3) a 30 m pass, the stick nudged and let go (so it's yours to steer), flicked while it's still 25 m off: it's armed at
// once, and he meets it and takes it that way
const p3 = await passTo(760, 0.8, 1); await mp.waitForTimeout(100); await mp.evaluate(() => window.__T.stick(0, 0));
p3.steer = await mp.evaluate(() => !window.__T.recvAuto()); await flick(0, 60);
const a3 = await mp.evaluate(() => { const T = window.__T, f = T.ftAim(), b = T.ball(), r = T.controlled(); return f ? { x: +f.d.x.toFixed(2), y: +f.d.y.toFixed(2), d: Math.round(Math.hypot(b.x - r.x, b.y - r.y)) } : null; }), t3 = await firstTouch();
info('directional first touch: ' + JSON.stringify({ p1, a1, t1, p2, t2, p3, a3, t3 }));
ok(p1.on && a1 && /^TOUCH/.test(t1.grade) && t1.x * atkM > 0.9 && t1.sp > 100, 'a 24 m pass, the stick held on up the pitch: a flick that way on SKILL sends his first touch that way (' + t1.grade + ', ' + t1.sp + ' px/s)');
ok(p2.on && /^TOUCH/.test(t2.grade) && t2.y < -0.9 && t2.loose && t2.sp > 80, 'a 10 m pass, the flick ending just after it got to him: still his first touch, pushed the way you flicked (' + t2.grade + '), not a skill move');
ok(p3.on && p3.steer && a3 && a3.d > 450 && a3.y > 0.9 && /^TOUCH/.test(t3.grade) && t3.y > 0.9, 'a 30 m pass, yours to steer, flicked with it ' + (a3 && a3.d) + ' px off: armed at once, and he meets it and takes it that way (' + t3.grade + ')');
// (4) a QUICK flick, as a phone often gives one: only its two ends, with a single move between -- a 20 m pass, the stick
// left alone, flicked 40 px across (v169: it needed three points to be read at all, so it went unread and he killed it dead)
const quickFlick = async (dx, dy) => { await finger('touchStart', skillAt.x, skillAt.y); await finger('touchMove', skillAt.x + dx, skillAt.y + dy); await finger('touchEnd', skillAt.x + dx, skillAt.y + dy); };
const p4 = await passTo(450, 0.5, 0); await mp.waitForTimeout(120); await quickFlick(0, -40);
const a4 = await mp.evaluate(() => { const f = window.__T.ftAim(); return f ? { x: +f.d.x.toFixed(2), y: +f.d.y.toFixed(2) } : null; }), t4 = await firstTouch();
info('a quick flick: ' + JSON.stringify({ p4, a4, t4 }));
ok(p4.on && a4 && a4.y < -0.9 && /^TOUCH/.test(t4.grade) && t4.y < -0.9, 'a quick flick, its two ends and one move between, arms it too and he takes it that way (' + t4.grade + '; v168: unread, killed dead)');
await mob.close();

process.exitCode = rep.finish();
await browser.close();
