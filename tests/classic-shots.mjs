// FOOTBALL CLASSIC, SHOTS AND THE KEEPER: a defender in a shot's way blocks it (how close it has to pass him is his
// block reach, a little more or less for his Def IQ); a defender going at a man running across him, or tracking a runner
// off the ball, reads the run by his Def IQ (for the space in front of him at 10, where he was at 1); their cross puts
// you on the man marking the one it's for; the keeper comes off his line to narrow the angle on a man coming
// in on goal, goes straight at the ball once he's close and takes it off him, and comes for a cross into his six-yard
// box and catches it (one to the edge of the box he leaves); a swipe shot struck off the way the man is facing is
// weaker and wilder; and the near post and side netting are drawn in front of a ball in the goal, not behind it.
// On a copy of the game that lets the test set the scene and hold the stick.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, controlled:()=>controlled, ball:()=>ball, P, FW, FH, YC, MK, GOAL_W, GOAL_H, atkOf, simNow:()=>simNow, '
  + 'gkHold:()=>gkHold, get LINE_LOOSE(){ return LINE_LOOSE; }, setControlled, blockReachOf, swipeAcross, shootAt, proj, blockSpot, aiCross, draw:()=>draw(), cam:v=>{ camX=v; }, stick:(x,y)=>{ window.__stick={x,y}; }, '
  + 'freeze:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; oneTouch=null; ftAim=null; recvAuto=null; }};\n  const LAB_TITLE=');
patch('    if(padId!==null){const l=Math.hypot(pdx,pdy);if(l>10){ix=pdx/l;iy=pdy/l;}}',
  '    if(padId!==null){const l=Math.hypot(pdx,pdy);if(l>10){ix=pdx/l;iy=pdy/l;}}\n    if(window.__stick&&(window.__stick.x||window.__stick.y)){ ix=window.__stick.x; iy=window.__stick.y; }');   // (a stick the test can hold)
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-shots-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
await page.evaluate(() => { const T = window.__T;
  window.__park = keep => { for(const q of T.players()) if(!keep.includes(q)){ q.x = T.FW / 2 + (q.team === 'G' ? -350 : 350); q.y = 40; q.vx = q.vy = 0; q.state = 'normal'; } };
  // run frames (rAF) until done() says so or `secs` of game time pass; each() runs every frame first
  window.__until = (secs, done, each) => new Promise(res => { const t0 = T.simNow(), w0 = performance.now();
    (function tick(){ if(each) each(); const r = done(); if(r !== undefined && r !== false) return res(r);
      if(T.simNow() - t0 > secs || performance.now() - w0 > 15000) return res(null); requestAnimationFrame(tick); })(); }); });

// SHOT BLOCKS: a shot struck through a defender is blocked; one passing 25 px (1 m) off him is blocked at Def IQ 10 (a
// reach of 28 px) and not at Def IQ 1 (22 px) -- the difference kept small
const block = (off, iq) => page.evaluate(({ off, iq }) => {
  const T = window.__T, atk = T.atkOf('G'), d = T.players().find(q => q.team === 'R'); T.freeze();
  window.__park([d]); for(const k of T.keepers()){ k.x = k.homeX; k.y = T.YC + 400; }
  const keep = d.stats; d.stats = Object.assign({}, keep, { defIQ: iq });
  const put = () => { d.x = T.FW / 2 + atk * 300; d.y = T.YC + off; d.vx = d.vy = 0; d.state = 'normal'; d.facing = { x: -atk, y: 0 }; };
  put(); d.noTouchT = 0;
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.x = d.x - atk * 260; b.y = T.YC; b.z = 0; b.vz = 90; b.vx = atk * 950; b.vy = 0; b.shotT = 1.1; b.shotBy = 'G'; b.lastTouch = 'G';
  const reach = T.blockReachOf(d);
  return window.__until(0.6, () => b.lastTouch === 'R' ? { blocked: true } : (b.x - d.x) * atk > 60 ? { blocked: false } : undefined, put)
    .then(r => { d.stats = keep; return Object.assign(r || { blocked: false }, { reach: +reach.toFixed(1), out: Math.round(Math.hypot(b.vx, b.vy)) }); });
}, { off, iq });
const on = await block(0, 5.5), edge1 = await block(25, 1), edge10 = await block(25, 10);
info('blocks: ' + JSON.stringify({ on, edge1, edge10 }));
ok(on.blocked && on.out < 600, 'a shot struck through a defender is blocked: it comes off him at ' + on.out + ' px/s (struck at 950)');
ok(edge10.blocked && !edge1.blocked && edge10.reach - edge1.reach <= 7, 'one passing 1 m off him: blocked at Def IQ 10 (reach ' + edge10.reach + ' px), not at 1 (' + edge1.reach + ' px)');

// THE KEEPER CLOSES YOU DOWN: you, on the ball, running straight at their goal from 25 m out (the pitch's metres: he
// goes by the box, 16.5 m) -- he comes off his line as you come, then goes straight at the ball and takes it off you
const kpr = await page.evaluate(() => {
  const T = window.__T, c = T.players().find(q => q.team === 'G'); T.setControlled(c); T.freeze();
  const atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0, kp = T.keepers().find(k => k.team !== 'G');
  window.__park([c]); kp.x = kp.homeX; kp.y = T.YC; kp.mode = 'line'; kp.diveT = 0; kp.groundT = 0;
  c.x = gx - atk * 25 * T.MK; c.y = T.YC + 40; c.vx = c.vy = 0; c.state = 'normal';
  const b = T.ball(); b.ownedBy = c; b.dribbler = null; b.x = c.x + atk * 25; b.y = c.y; b.z = 0; b.vx = b.vy = 0; b.shotT = 0;
  T.stick(atk, 0); let outAt20 = null;
  return window.__until(5, () => T.gkHold() === kp ? { held: true } : undefined, () => { const bo = Math.abs(gx - b.x); if(outAt20 === null && bo < 20 * T.MK) outAt20 = Math.round(Math.abs(gx - kp.x)); })
    .then(r => { T.stick(0, 0); return Object.assign(r || { held: false }, { ballOut: Math.round(Math.abs(gx - b.x)), kpOut: Math.round(Math.abs(gx - kp.x)), outAt20 }); });
});
info('the keeper and you: ' + JSON.stringify(kpr));
ok(kpr.outAt20 >= 40 && kpr.outAt20 <= 110, 'coming in on goal, the keeper comes off his line to narrow the angle (' + kpr.outAt20 + ' px out with you 20 m out)');
ok(kpr.held && kpr.kpOut > 120 && kpr.ballOut > 150, 'then he goes at the ball and takes it off you, ' + Math.round(kpr.kpOut / 25) + ' m off his line');

// A DEFENDER READS YOUR RUN: you, on the ball, sprinting across the pitch past one of theirs a little in front of you
// (nobody else near, him a little quicker) -- at Def IQ 10 he goes for where you're going, the space in front of you,
// and stays in front of you, goal-side; at Def IQ 1 he goes for where you were, and you're past him
const runRead = iq => page.evaluate(iq => {
  const T = window.__T, c = T.players().find(q => q.team === 'G'); T.setControlled(c); T.freeze();
  const atk = T.atkOf('G'), d = T.players().find(q => q.team === 'R' && q.role === 'DEF');
  const keep = { c: c.stats, d: d.stats }; c.stats = Object.assign({}, keep.c, { speed: 7, acceleration: 7 }); d.stats = Object.assign({}, keep.d, { defIQ: iq, speed: 9, acceleration: 7 });
  const park = () => window.__park([c, d]); park();
  for(const k of T.keepers()){ k.x = k.homeX; k.y = T.YC; k.vx = k.vy = 0; k.mode = 'line'; k.diveT = 0; k.groundT = 0; k.heldT = 0; k.claimCd = 2; }   // (home, and nobody's holding it)
  c.x = T.FW / 2; c.y = T.YC - 280; c.vx = 0; c.vy = 150; c.state = 'normal'; c.facing = { x: 0, y: 1 }; c.stamina = c.staminaCap = 1;
  d.x = c.x + atk * 200; d.y = c.y + 60; d.vx = d.vy = 0; d.state = 'normal'; d.stamina = d.staminaCap = 1; d.tackleCd = 99; d.perc = null;
  const b = T.ball(); b.ownedBy = c; b.dribbler = null; b.x = c.x; b.y = c.y + 22; b.z = 0; b.vx = 0; b.vy = 150; b.vz = 0; b.shotT = 0;
  T.stick(0, 1); const t0 = T.simNow(), path = [];
  return window.__until(1.6, () => undefined, () => { park(); d.tackleCd = 99; d.noTouchT = 0.2; c.sprint = true;   // (you sprinting; he doesn't go in for it: where he goes is what's read)
    const t = T.simNow() - t0, v = Math.hypot(c.vx, c.vy) || 1;
    path.push({ t: +t.toFixed(2), ahead: Math.round(((d.x - c.x) * c.vx + (d.y - c.y) * c.vy) / v), goalSide: Math.round((d.x - c.x) * atk), gap: Math.round(Math.hypot(d.x - c.x, d.y - c.y)), tag: d.dbgTag }); })
    .then(() => { T.stick(0, 0); c.stats = keep.c; d.stats = keep.d; const at = tt => path.find(s => s.t >= tt) || path[path.length - 1];
      const late = path.filter(s => s.t >= 0.5), mean = k => Math.round(late.reduce((a, s) => a + s[k], 0) / Math.max(1, late.length));
      return { ahead: mean('ahead'), goalSide: mean('goalSide'), at3: at(0.3), at6: at(0.6), at10: at(1.0), end: path[path.length - 1], tags: [...new Set(path.map(s => s.tag))].join(' ') }; });
}, iq);
const read10 = await runRead(10), read1 = await runRead(1);
info('reading your run: ' + JSON.stringify({ read10, read1 }));
ok(read10.ahead >= 10 && read10.goalSide >= 0, 'at Def IQ 10 he goes for the space in front of you and stays there: ' + read10.ahead + ' px ahead of you along your run and ' + read10.goalSide + ' px goal-side, on average from half a second on');
ok(read1.ahead <= -10 && read10.ahead - read1.ahead >= 40, '...at Def IQ 1 he goes where you were, and you\'re past him (' + read1.ahead + ' px)');

// A RUNNER INTO SPACE, OFF THE BALL: you, without it, running in behind across one of their centre-backs' zone while a
// team-mate holds it (one of theirs on him) -- at Def IQ 10 the centre-back goes with you off where the run's taking you,
// dropping off into the space you're running into; at Def IQ 1 off where you are, and lets you right up to him
const offBall1 = (iq, vy0) => page.evaluate(([iq, vy0]) => {
  const T = window.__T, atk = T.atkOf('G'), G = T.players().filter(q => q.team === 'G'), R = T.players().filter(q => q.team === 'R');
  const o = G[1], c = G[0], m = R.find(q => q.role !== 'DEF') || R[0], d = R.find(q => q.role === 'DEF' && q !== m);
  T.setControlled(o); T.freeze();
  for(const k of T.keepers()){ k.x = k.homeX; k.y = T.YC; k.vx = k.vy = 0; k.mode = 'line'; k.diveT = 0; k.groundT = 0; k.heldT = 0; k.claimCd = 2; }
  // (v131: the line's looseness at a low Def IQ held out of it -- his place holding the line wanders, mostly deeper, which
  // could leave him goal-side of you by chance: this is his read of the run)
  const LL = T.LINE_LOOSE, LL0 = Object.assign({}, LL); Object.assign(LL, { wander: 0, up: 1e-6, down: 1e-6 });
  const keep = { o: o.stats, d: d.stats }; o.stats = Object.assign({}, keep.o, { speed: 7, acceleration: 7 }); d.stats = Object.assign({}, keep.d, { defIQ: iq, speed: 9, acceleration: 7 });
  const b = T.ball(), hold = () => { window.__park([c, o, m, d]);
    c.x = T.FW / 2 - atk * 150; c.y = T.YC - 330; c.vx = c.vy = 0; c.state = 'normal';
    m.x = c.x + atk * 60; m.y = c.y; m.vx = m.vy = 0; m.state = 'normal'; m.tackleCd = 99; m.noTouchT = 0.2;
    b.ownedBy = c; b.dribbler = null; b.intendedRcv = null; b.thru = null; b.x = c.x + atk * 20; b.y = c.y; b.z = 0; b.vx = b.vy = b.vz = 0; b.shotT = 0; b.crossT = 0; };
  hold();
  // (he starts on his own spot in their back line, you 6 m upfield of it in his zone, running in behind across it)
  o.x = T.FW / 2; o.y = 60; const sp0 = T.blockSpot(d);
  d.x = sp0.x; d.y = sp0.y; d.vx = d.vy = 0; d.state = 'normal'; d.stamina = d.staminaCap = 1; d.tackleCd = 99;
  o.x = sp0.x - atk * 150; o.y = sp0.y - 60; o.vx = atk * 150; o.vy = vy0; o.seenVx = o.vx; o.seenVy = o.vy; o.state = 'normal'; o.stamina = o.staminaCap = 1; o.facing = { x: atk, y: 0 };
  T.stick(atk * 0.88, 0.47); const t0 = T.simNow(), path = [];
  return window.__until(1.4, () => undefined, () => { hold(); o.sprint = true; d.tackleCd = 99; d.noTouchT = 0.2;
    const t = T.simNow() - t0, v = Math.hypot(o.vx, o.vy) || 1;
    path.push({ t, ahead: Math.round(((d.x - o.x) * o.vx + (d.y - o.y) * o.vy) / v), goalSide: Math.round((d.x - o.x) * atk), tag: d.dbgTag }); })
    .then(() => { T.stick(0, 0); o.stats = keep.o; d.stats = keep.d; Object.assign(LL, LL0);
      const late = path.filter(s => s.t >= 0.5 && /TRACK|PAIR/.test(s.tag || '')), mean = k => Math.round(late.reduce((a, s) => a + s[k], 0) / Math.max(1, late.length));
      return { ahead: mean('ahead'), goalSide: mean('goalSide'), n: late.length, tags: [...new Set(path.map(s => s.tag))].join(' ') }; });
}, [iq, vy0]);
// (v239) three runs at different angles, and only while he's on the runner (TRACK, PAIR): at Def IQ 10 he may first step
// toward the man on the ball (PRESS), which says nothing of how well he reads the run -- one run, all of it, came out
// either way from one version to the next
const offBall = async iq => { const r = []; for (const vy of [40, 80, 120]) r.push(await offBall1(iq, vy));
  const m = k => Math.round(r.reduce((a, x) => a + x[k] * x.n, 0) / Math.max(1, r.reduce((a, x) => a + x.n, 0)));
  return { ahead: m('ahead'), goalSide: m('goalSide'), tags: [...new Set(r.flatMap(x => x.tags.split(' ')))].join(' ') }; };
const off10 = await offBall(10), off1 = await offBall(1);
info('a runner into space: ' + JSON.stringify({ off10, off1 }));
ok(/TRACK|PAIR/.test(off10.tags) && /TRACK|PAIR/.test(off1.tags), 'he picks up the runner in his zone (' + off10.tags + ' / ' + off1.tags + ')');
// (v128: the computer's men are slower to pick up a run, read it 0.4 as far and keep 0.4 as far goal-side of you --
// CPU_RUN -- so his Def IQ moves him less: at 10 he was 75 px ahead of you and 97 goal-side, at 1 22 and 39)
ok(off10.ahead > off1.ahead && off10.goalSide > off1.goalSide && off10.goalSide > 0 && off10.goalSide < 70, 'at Def IQ 10 he goes with you off where the run takes you, a little more than at 1, and since v128 only a yard or so goal-side of you: ' + off10.ahead + ' px ahead of you along it and ' + off10.goalSide + ' px goal-side, on average (at Def IQ 1: ' + off1.ahead + ' px, ' + off1.goalSide + ' px; v127: 97 px goal-side at 10)');

// THEIR CROSS: the moment one of theirs crosses it into your box, you're put on the man of yours marking the one it's
// for -- or the one nearest where it comes through head height
const xsw = await page.evaluate(() => {
  const T = window.__T, atk = T.atkOf('G'), ownX = atk > 0 ? 0 : T.FW, G = T.players().filter(q => q.team === 'G'), R = T.players().filter(q => q.team === 'R');
  T.freeze(); window.__park([]); for(const k of T.keepers()){ k.x = k.homeX; k.y = T.YC; k.mode = 'line'; k.heldT = 0; k.claimCd = 2; }
  const w = R[0], tgt = R[1], far = G[0], mk = G[1], other = G[2]; T.setControlled(far);
  far.x = T.FW / 2; far.y = T.YC; w.x = ownX + atk * 300; w.y = T.YC - 560; w.vx = w.vy = 0; w.state = 'normal';
  tgt.x = ownX + atk * 190; tgt.y = T.YC + 20; tgt.vx = tgt.vy = 0;
  mk.x = tgt.x - atk * 25; mk.y = tgt.y + 30; other.x = ownX + atk * 240; other.y = T.YC - 120;
  const b = T.ball(); b.ownedBy = w; b.x = w.x; b.y = w.y + 20; b.z = 0; b.vx = b.vy = b.vz = 0;
  const keepX = w.stats.crossing; w.stats.crossing = 10;   // (v230: a good crosser, so it comes where it's meant -- a poor one's goes wide at random, and you're rightly put on whoever's nearest that)
  T.aiCross(w, { x: tgt.x, y: tgt.y, who: tgt });
  const onMarker = T.controlled() === mk;
  // ...and one for nobody in particular: you're put on whoever's nearest where it comes down to head height
  T.freeze(); T.setControlled(far); b.ownedBy = w; b.x = w.x; b.y = w.y + 20; b.z = 0; b.vx = b.vy = b.vz = 0;
  T.aiCross(w, { x: other.x + atk * 20, y: other.y }); w.stats.crossing = keepX;
  return { onMarker, onNearest: T.controlled() === other, was: G.indexOf(T.controlled()) };
});
info('their cross: ' + JSON.stringify(xsw));
ok(xsw.onMarker && xsw.onNearest, 'their cross switches you: onto the man marking the one it\'s for, or (for nobody in particular) the one nearest where it comes through head height');

// CROSSES: one whipped into his six-yard box he comes for and catches, over their heads; one to the edge of the box he
// leaves
const cross = spotOut => page.evaluate(spotOut => {
  const T = window.__T, atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0, kp = T.keepers().find(k => k.team !== 'G'); T.freeze();
  window.__park([]); kp.x = kp.homeX; kp.y = T.YC; kp.mode = 'line'; kp.claimCd = 0; kp.diveT = 0; kp.groundT = 0;
  const k0 = kp.stats; kp.stats = Object.assign({}, k0, { gkReach: 8, gkHandling: 7, keeperSpd: 6, agility: 7.5, defIQ: 6.5 });   // (v391: one who comes for his crosses -- some are slow off their line now, and stay)
  const b = T.ball(), sx = gx - atk * 140, sy = T.YC - 420, tx = gx - atk * spotOut, ty = T.YC, t = 0.95, zH = 34 * 1.15;
  b.ownedBy = null; b.dribbler = null; b.x = sx; b.y = sy; b.z = 2; b.vx = (tx - sx) / t; b.vy = (ty - sy) / t; b.vz = (zH + 260 * t * t) / t;
  b.curveSpin = 0; b.curveSpinT = 0; b.curveK = 0; b.crossCurl = 0;   // (v180: a straight ball -- the spin left on it by the cross in the scene before could still bend this one away from him)
  b.crossBy = 'G'; b.crossT = 1.6; b.lastTouch = 'G'; b.shotT = 0; b.kickBy = 'G'; b.kickP = null; b.lastTouchP = null;   // (struck by one of yours, as a cross is: not the last scene's kick)
  return window.__until(2, () => T.gkHold() === kp ? { caught: true, z: Math.round(b.z), out: Math.round(Math.abs(gx - kp.x)) } : b.z <= 0 ? { caught: false } : undefined).then(r => { kp.stats = k0; return r; });
}, spotOut);
const six = await cross(90), edge = await cross(330);
info('crosses: ' + JSON.stringify({ six, edge }));
ok(six && six.caught && six.z > 40, 'a cross into his six-yard box: he comes for it and catches it ' + (six ? six.z : '?') + ' px up (the bar is at 69), over their heads');
ok(edge && !edge.caught, 'one to the edge of the box, he leaves');

// A SWIPE OFF HIS LINE: nothing up to 25 degrees off the way he faces, the full cost from 150; struck across his body
// it goes slower and wilder
const sw = await page.evaluate(() => {
  const T = window.__T, c = T.controlled(), atk = T.atkOf(c.team); T.freeze(); c.facing = { x: atk, y: 0 };
  const keep = c.stats; c.stats = Object.assign({}, keep, { shotAcc: 7, shotPower: 7, composure: 7, curve: 5.5 });   // (v229: his shooting set, as the other scenes set theirs -- the swipe's what's measured, not this season's numbers)
  const across = [0, 30, 60, 90, 120, 150, 180].map(a => +T.swipeAcross(c, { x: atk * Math.cos(a * Math.PI / 180), y: Math.sin(a * Math.PI / 180) }).toFixed(2));
  const shots = x => { let sp = 0, s1 = 0, s2 = 0; const n = 300; const b = T.ball();
    for(let i = 0; i < n; i++){ b.ownedBy = c; b.x = c.x + atk * 20; b.y = c.y; b.z = 0; b.vx = b.vy = 0; c.vx = c.vy = 0;
      T.shootAt(c, atk, 0.6, 0.8, 0, undefined, 0, x); const a = Math.atan2(b.vy, b.vx * atk); sp += Math.hypot(b.vx, b.vy); s1 += a; s2 += a * a; }
    b.vx = b.vy = 0; b.shotT = 0; b.shotBy = null; return { sp: Math.round(sp / n), sd: +(Math.sqrt(Math.max(0, s2 / n - (s1 / n) ** 2)) * 180 / Math.PI).toFixed(2) }; };
  c.x = (atk > 0 ? T.FW : 0) - atk * 300; c.y = T.YC;   // (on the edge of the box: no long-range penalty)
  const out = { across, square: shots(0), turned: shots(1) }; c.stats = keep; return out;   // (v292-v317 a man through on his own snatched at it now and then, switched off here: v318 he doesn't)
});
info('swipes: ' + JSON.stringify(sw));
ok(sw.across[0] === 0 && sw.across[1] < 0.1 && sw.across[3] > 0.4 && sw.across[3] < 0.6 && sw.across[5] === 1, 'off his line: ' + sw.across.join(', ') + ' at 0, 30, 60, 90, 120, 150, 180 degrees');
ok(sw.turned.sp < sw.square.sp * 0.6 && sw.turned.sd > sw.square.sd * 1.5, 'struck across his body it goes slower (' + sw.turned.sp + ' against ' + sw.square.sp + ' px/s) and wilder (spread ' + sw.turned.sd + ' against ' + sw.square.sd + ' degrees)');

// THE NEAR POST IN FRONT: a ball in the goal just inside the near post is drawn behind it -- the post's own colours
// where they cross, not the ball's -- in the pixel art and in the plain pitch
const post = await page.evaluate(() => {
  const T = window.__T, atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0, cv = document.querySelector('canvas'), g = cv.getContext('2d'); T.freeze();
  window.__park([]); for(const k of T.keepers()){ k.x = T.FW / 2; k.y = 40; }
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.inNet = atk; b.x = gx + atk * 7; b.y = T.YC + T.GOAL_W / 2 - 10; b.z = 22; b.vx = b.vy = b.vz = 0;
  T.cam(gx - atk * 250);
  const K = cv.height / 540;   // (v381: the canvas in the screen's own dots)
  const look = () => { T.draw(); const s = T.proj(gx, T.YC + T.GOAL_W / 2, 22), bs = T.proj(b.x, b.y, b.z), out = [];
    for(const dy of [-2, 0, 2]){ const d = g.getImageData(Math.round(s.x * K), Math.round((bs.y + dy) * K), 1, 1).data; out.push('#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('')); }
    return { cols: out, over: Math.abs(bs.x - s.x) < 9 }; };
  const pixel = look(); PITCH.enable(false); const plain = look(); PITCH.enable(true);
  b.inNet = 0; b.x = T.FW / 2; b.y = T.YC; b.z = 0;
  return { pixel, plain };
});
info('the near post: ' + JSON.stringify(post));
const ballCols = ['#1c1c28', '#2c2c3c', '#f8f8f4'];
ok(post.pixel.over && post.pixel.cols.every(c => ['#f8f8f8', '#313852'].includes(c)), 'a ball in the goal by the near post is behind the post (' + post.pixel.cols.join(' ') + ')');
ok(post.plain.over && post.plain.cols.every(c => !ballCols.includes(c)) && post.plain.cols.includes('#f4f8f4'), '...in the plain pitch too (' + post.plain.cols.join(' ') + ')');

process.exitCode = rep.finish();
await browser.close();
