// FOOTBALL CLASSIC, SAVES, REBOUNDS AND READS (v77): the keeper holds a shot only if it's slow enough and close enough to
// his body -- how slow and how close is his Handling (a dive is a stretch, a curling shot harder) -- and pushes away what
// he can't hold: wide of his near post the better his Handling, out in front of him the worse; a hard shot he only gets
// his fingertips to can go on in. Once he's pushed it away the shot's over -- anyone's ball, and he can't claim it back at
// once -- and our men in and around the box follow a shot in. Defenders read a man's run a little less (95% of it on
// the ball, 90% off it, at Def IQ 10) and less again tired. Handling is a keeper's stat like the rest (his six, his
// rating, a side's men). The end lines: a ball can't go out over them, but if it did it'd be a goal kick for the side
// whose goal it is, either half -- no corners. GOING DOWN BIG (v78): out at a man who shoots from close, the keeper goes
// down low and wide -- a wall across the shot's way, wider than his reach once he's all the way down, as high as he stands
// -- and what hits it comes back off him, never held: out wide the better his Handling. And he dives a tenth further (Diving
// 52 to 110 by its marks since v372, 33 to 110 before). On a copy of the game that lets the test set the scene.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, ball:()=>ball, controlled:()=>controlled, P, FW, FH, YC, MK, GOAL_W, ARCH, OVR_W, OVR_W_V121, atkOf, simNow:()=>simNow, gkHold:()=>gkHold, '
  + 'keeperSave, holdOdds, beatOdds, handlingOf, saveStretch, reachOf, readRun, runLeadT, legsOf, readLegs, RR:()=>RUN_READ, CR:()=>CPU_RUN, checkOutOfPlay, rs:()=>lastRestart, switchEnds, setControlled, shootAt, '
  + 'overallOf, gkHandlingFor, sixHtml, genStyledStats, rng32, divingOf, reflexOf, statMark:(s,k)=>statMark(s,k), shotAccOf, longShotsOf, spreadWidth, spreadBlock, spreadHalf:k=>spreadHalf(k), spreadGrow:k=>spreadGrow(k), spreadCover:(k,x,y)=>spreadCover(k,x,y), gkReact:(...a)=>gkReact(...a), '
  + 'SP:()=>({H:SPREAD_H, R:SPREAD_RANGE, DIVE:SPREAD_DIVE, LATE:SPREAD_LATE, T:SPREAD_T, DOWN:SPREAD_DOWN}), PX_M, '
  + 'freeze:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; oneTouch=null; ftAim=null; recvAuto=null; }};\n  const LAB_TITLE=');
patch('    const h=handlingOf(kp), S=saveStretch(kp,dx,dy), shot=ball.shotT>0, by=ball.lastTouchP, dived=kp.diveT>0;\n',
  '    const h=handlingOf(kp), S=saveStretch(kp,dx,dy), shot=ball.shotT>0, by=ball.lastTouchP, dived=kp.diveT>0;\n    window.__ksIn={h:+h.toFixed(2),S:+S.toFixed(2),v:Math.round(v)};\n');
patch("if(LAB.on) labOnSave('down big, blocked');", "window.__spread=(window.__spread||0)+1; if(LAB.on) labOnSave('down big, blocked');");   // (each time his wall stops one)
patch('  function keeperSave(kp,dx,dy,v){\n', '  function keeperSave(kp,dx,dy,v){ const k=keeperSave0(kp,dx,dy,v); window.__ks=k; return k; }\n  function keeperSave0(kp,dx,dy,v){\n');   // (what each save came to, wherever he made it)
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-saves-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
await page.evaluate(() => { const T = window.__T;
  window.__park = keep => { for(const q of T.players()) if(!keep.includes(q)){ q.x = T.FW / 2 + (q.team === 'G' ? -350 : 350); q.y = 40; q.vx = q.vy = 0; q.state = 'normal'; } };
  window.__until = (secs, done, each) => new Promise(res => { const t0 = T.simNow(), w0 = performance.now();
    (function tick(){ if(each) each(); const r = done(); if(r !== undefined && r !== false) return res(r);
      if(T.simNow() - t0 > secs || performance.now() - w0 > 15000) return res(null); requestAnimationFrame(tick); })(); });
  // their keeper on his line, everything reset; his Handling set (a stat 1 to 10)
  window.__kp = hand => { const kp = T.keepers().find(k => k.team !== 'G'); T.freeze();
    kp.x = kp.homeX; kp.y = T.YC; kp.vx = kp.vy = 0; kp.mode = 'line'; kp.diveT = 0; kp.groundT = 0; kp.heldT = 0; kp.claimCd = 0; kp.reactT = 0; kp.threatActive = false; kp.beatT = 0; kp.charging = false; kp.gkRoaming = false; kp.spreadT = 0; kp.spreadDn = 0; kp.closeT = -9;
    kp.stats = Object.assign({}, kp.stats, { gkHandling: hand, gkReach: 5.5, gkReflex: 5.5, gkDiveRange: 5.5, keeperSpd: 5.5 }); return kp; }; });

// --- THE HOLD WINDOW (holdOdds: h his Handling 0..1, v the shot's pace, S how far out to it 0..1) ----------------------------
let r = await page.evaluate(() => { const T = window.__T, H = T.holdOdds;
  return { slow1: H(0, 300, 0.2), fast1: H(0, 680, 0.2), fast10: H(1, 680, 0.2), fast5: H(0.5, 680, 0.2), edge5: +H(0.5, 595, 0.3).toFixed(2), stretch10: H(1, 400, 0.9),
    dive5: H(0.5, 300, 0.6), dive10: H(1, 300, 0.6), curl10: H(1, 700, 0.2, true), plain10: +H(1, 700, 0.2).toFixed(2), body1: H(0, 300, 0.45) }; });
info('hold odds: ' + JSON.stringify(r));
ok(r.slow1 === 1 && r.fast1 === 0 && r.fast10 === 1 && r.fast5 === 0, 'a slow shot (300 px/s as it gets to him) right at him is held whatever his Handling; a hard one (680) only at Handling 10, not at 5.5 or 1');
ok(r.edge5 === 0.5 && r.stretch10 === 0 && r.body1 === 0, 'at the edge of the window it\'s even money; at his fingertips not even Handling 10 holds it, and at 1 only one right at him');
ok(r.dive5 === 0 && r.dive10 === 1 && r.curl10 === 0 && r.plain10 > 0.5, 'a dive is a stretch: an average keeper can\'t hold a diving save, Handling 10 can (a slow one); a curling shot is harder to hold (700 px/s at Handling 10: ' + r.plain10 + ' straight, none curling)');

// --- IN THE MATCH: a shot struck at him, at his body or at his fingertips -------------------------------------------------
const shotAt = (hand, pace, off, n, from, react) => page.evaluate(async ({ hand, pace, off, n, from, react }) => {
  const T = window.__T, out = {}; let ins = null;
  for(let i = 0; i < n; i++){ const kp = window.__kp(hand), atk = T.atkOf('G'); window.__park([]); window.__ks = null; window.__ksIn = null;
    const b = T.ball(), o = off === 'tips' ? 0.85 * (T.reachOf(kp) + b.r) : off; b.ownedBy = null; b.dribbler = null; b.x = kp.x - atk * (from || 12) * T.MK; b.y = T.YC + o; b.z = 10; b.vz = 30; b.vx = atk * pace; b.vy = 0;
    b.shotT = 1.1; b.shotBy = 'G'; b.lastTouch = 'G'; b.crossT = 0; b.curveSpinT = 0; kp.reactT = 0; kp.threatActive = !react;   // (react: his reaction gap, as a shot's struck,
    if(react) kp.claimCd = 2;                                                                                              //  and him on his line, not coming for it)
    const k = await window.__until(1.5, () => window.__ks || (T.gkHold() ? 'claimed' : undefined));
    out[k || 'none'] = (out[k || 'none'] || 0) + 1; ins = window.__ksIn || ins; }
  return { out, ins };
}, { hand, pace, off, n, from, react });
const at1 = await shotAt(1, 420, 0, 6), at10f = await shotAt(10, 700, 0, 6), at1f = await shotAt(1, 700, 0, 6), tips = await shotAt(10, 700, 'tips', 6, 7, true);
info('at him: ' + JSON.stringify({ at1, at10f, at1f, tips }));
ok((at1.out.hold || 0) + (at1.out.claimed || 0) === 6, 'a soft shot straight at a Handling 1 keeper: held, every time');
ok(at10f.out.hold === 6 && !at1f.out.hold, 'a hard one straight at him (700 px/s): Handling 10 holds it every time, Handling 1 never does');
ok(!tips.out.hold && Object.values(tips.out).reduce((a, b) => a + b, 0) === 6 && tips.ins.S >= 0.8, 'a hard one from 7 m passing at the end of his reach, too quick to get across to: even Handling 10 can\'t hold it (' + JSON.stringify(tips.out) + ', ' + tips.ins.S + ' of the way out)');

// --- WHERE IT GOES: wide of his post the better his Handling, in front of him the worse; never in -----------------------
const rebound = hand => page.evaluate(hand => { const T = window.__T, R = { wide: 0, front: 0, inside: 0, n: 0, short: 0 };
  for(let i = 0; i < 200; i++){ const kp = window.__kp(hand), atk = T.atkOf('G'), b = T.ball(), glX = kp.side < 0 ? 0 : T.FW, sd = i % 2 ? 1 : -1;
    const off = sd * T.reachOf(kp) * 0.5; b.ownedBy = null; b.x = kp.x; b.y = kp.y + off; b.z = 10; b.vx = atk * 900; b.vy = 0; b.vz = 0; b.shotT = 1.1; b.shotBy = 'G'; b.lastTouch = 'G';
    const k = T.keeperSave(kp, b.x - kp.x, b.y - kp.y, 900); R.n++; if(k === 'wide') R.wide++; else if(k === 'front') R.front++;
    // where it crosses his line (a wide one), or how far out it goes (one in front)
    if(k === 'wide'){ const t = (glX - b.x) / (b.vx || 1e-9), y = b.y + b.vy * t; if(!(t > 0) || Math.abs(y - T.YC) < T.GOAL_W / 2) R.inside++; }
    if(k === 'front' && !((b.vx * kp.side) < 0)) R.short++; }
  return R; }, hand);
const rb1 = await rebound(1), rb55 = await rebound(5.5), rb10 = await rebound(10);
info('rebounds (wide / in front of 200): ' + JSON.stringify({ rb1, rb55, rb10 }));
ok(rb10.wide >= 160 && rb1.wide <= 50 && rb55.wide > rb1.wide && rb55.wide < rb10.wide, 'what he can\'t hold he pushes wide of his post the better his Handling: ' + rb1.wide + ' of 200 at 1, ' + rb55.wide + ' at 5.5, ' + rb10.wide + ' at 10; the rest out in front of him');
ok(rb1.inside + rb55.inside + rb10.inside === 0 && rb1.short + rb55.short + rb10.short === 0, 'one pushed wide crosses his line outside the post, never inside it; one in front goes out away from his goal');

// --- AFTER IT: the shot's over, anyone's ball; he can't claim it back at once -------------------------------------------
r = await page.evaluate(() => { const T = window.__T, kp = window.__kp(5.5), atk = T.atkOf('G'), b = T.ball(), sh = T.players().find(q => q.team === 'G');
  b.ownedBy = null; b.x = kp.x; b.y = kp.y; b.vx = atk * 900; b.vy = 0; b.z = 10; b.shotT = 1.1; b.shotBy = 'G'; b.lastTouch = 'G'; b.lastTouchP = sh;
  const k = T.keeperSave(kp, 0, 0, 900); return { k, shotT: b.shotT, shotBy: b.shotBy, lt: b.lastTouch === kp.team, ltp: b.lastTouchP === sh, cd: +kp.claimCd.toFixed(2) }; });
info('after a parry: ' + JSON.stringify(r));
ok(r.k !== 'hold' && r.shotT === 0 && r.shotBy === null && r.lt && r.ltp && r.cd >= 0.4, 'pushed away, the shot\'s over -- a loose ball the shooter\'s team-mates can go for (one that goes in off him still the shooter\'s goal) -- and he can\'t claim it back for a moment');

// --- NOT ENOUGH: a hard shot at his fingertips can go on in ----------------------------------------------------------------
r = await page.evaluate(() => { const T = window.__T, B = T.beatOdds;
  const odds = { body: B(0, 850, 0.5), slow: B(0, 450, 1), full1: +B(0, 800, 1).toFixed(2), full10: +B(1, 800, 1).toFixed(2), dive: +B(0.667, 730, 0.7).toFixed(3), part: +B(0.5, 500, 0.9).toFixed(2) };
  let beat = 0, on = 0; for(let i = 0; i < 300; i++){ const kp = window.__kp(1), atk = T.atkOf('G'), b = T.ball(), R = T.reachOf(kp) + b.r;
    b.ownedBy = null; b.x = kp.x; b.y = kp.y + R * 0.99; b.z = 10; b.vx = atk * 850; b.vy = 0; b.vz = 0; b.shotT = 1.1; b.shotBy = 'G'; b.lastTouch = 'G'; const sp0 = Math.hypot(b.vx, b.vy);
    if(T.keeperSave(kp, b.x - kp.x, b.y - kp.y, 850) === 'beaten'){ beat++; if(b.vx * atk > 0 && b.shotT > 0 && Math.hypot(b.vx, b.vy) < sp0) on++; } }
  return { odds, beat, on }; });
info('fingertips: ' + JSON.stringify(r));
ok(r.odds.body === 0 && r.odds.slow === 0 && r.odds.full1 === 0.6 && r.odds.full10 === 0.36 && r.odds.part > 0 && r.odds.part < 0.2 && r.odds.dive > 0.05 && r.odds.dive < 0.15, 'never at his body or from a soft one; a hard one (800 px/s as it gets to him) at full stretch beats him up to 60% of the time at Handling 1, 36% at 10; a long dive to a 730 px/s shot, an average keeper (7): ' + r.odds.dive);
ok(r.beat >= 140 && r.beat <= 220 && r.on === r.beat, 'and in the match: ' + r.beat + ' of 300 of the hardest at his fingertips (Handling 1) went on, slower, still a shot');

// --- GOING DOWN BIG: out at a man who shoots from close -- down low and wide, and it comes back off him -----------------
r = await page.evaluate(() => { const T = window.__T, kp = window.__kp(5.5), S = T.SP(), st = (k, v) => { kp.stats = Object.assign({}, kp.stats, { [k]: v }); };
  st('gkDiveRange', 1); const d1 = T.divingOf(kp); st('gkDiveRange', 10); const d10 = T.divingOf(kp);
  kp.stats = Object.assign({}, T.ARCH.GK); const reach = T.reachOf(kp), half = T.spreadHalf(kp);
  st('gkReflex', 1); const g1 = T.spreadGrow(kp); st('gkReflex', 10); const g10 = T.spreadGrow(kp); kp.stats = Object.assign({}, T.ARCH.GK);
  kp.spreadAt = T.simNow() + 0.05; const w0 = T.spreadWidth(kp); kp.spreadAt = T.simNow() - 5; const w1 = T.spreadWidth(kp);
  return { d1, d10, body: kp.r, reach: +reach.toFixed(1), half: +half.toFixed(1), g1: +g1.toFixed(3), g10: +g10.toFixed(3), w0: +w0.toFixed(1), w1: +w1.toFixed(1), S, m: +(S.R / T.MK).toFixed(1) }; });
info('down big, the numbers: ' + JSON.stringify(r));
ok(r.d1 === 51.75 && r.d10 === 110, 'Diving 1 to 10 is 52 to 110 (v372; 33 to 110 before, 30 to 100 till v78)');
{ // THE SHOT LAB'S MARKS (v372): what each of the five is at 1, 4, 7 and 10, straight between
  const m = await page.evaluate(() => { const T = window.__T, W = (k, s) => +T.statMark(s, k).toFixed(4), kp = { team: 'R', stats: {} }, p = { team: 'G', stats: {} }, at = s => { kp.stats = { gkReflex: s, gkDiveRange: s }; p.stats = { shotAcc: s, longShots: s };
      return [T.shotAccOf(p), T.longShotsOf(p), T.gkReact(kp, 0, 0, 0, 0), T.spreadGrow(kp), T.divingOf(kp)].map(v => +v.toFixed(4)); };
    return { four: [1, 4, 7, 10].map(at), mid: at(5.5), half: ['shotAcc', 'longShots', 'react', 'spread', 'dive'].map(k => +((W(k, 4) + W(k, 7)) / 2).toFixed(4)), perk: at(15) }; });
  ok(JSON.stringify(m.four) === '[[0.34,0.1,0.36,0.22,51.75],[0.53,0.34,0.28,0.18,65.25],[0.69,0.52,0.2,0.14,90],[0.875,0.66,0.13,0.1,110]]' && m.mid.every((v, i) => Math.abs(v - m.half[i]) < 1e-3),
    'v372, the five picked in the shot lab, at 1, 4, 7 and 10 (accuracy a little better at the bottom since v400, long shots, his reaction, how soon he is down big, his dive): ' + JSON.stringify(m.four) + '; halfway between at 5.5');
  const h = await page.evaluate(() => { const T = window.__T, kp = { team: 'R', stats: {} }; return [1, 5.5, 10].map(s => { kp.stats = { gkReflex: s }; return [T.gkReact(kp, 0, 0, 0, 0, true), T.gkReact(kp, 0, 0, 0, 0)].map(v => +v.toFixed(3)); }); });
  ok(JSON.stringify(h) === '[[0.4,0.36],[0.298,0.24],[0.196,0.13]]', 'a header he reacts to as he did before the marks (at Reflexes 1, 5.5 and 10, a header and a shot): ' + JSON.stringify(h));
  ok(m.perk[0] === 1 && m.perk[1] <= 1 && m.perk[2] >= 0.05 && m.perk[3] >= 0.02, '...and a stat a perk takes past 10 never makes a shot truer than true or a keeper move before it is struck (at 15: ' + JSON.stringify(m.perk) + ')'); }
ok(r.w0 === r.body && r.w1 === r.half && r.half > r.reach * 1.8 && r.g1 === 0.22 && r.g10 === 0.1 && r.S.H === 34 && r.m === 7,
  'going down he\'s just his body either side (' + r.body + ' px: out at a man he isn\'t set), then his reach (' + r.reach + ') and a quarter of his dive (' + r.half + ' px all the way down, an average side\'s keeper): all the way down in 0.22 s at Reflexes 1, 0.1 at 10; as high as he stands; for a man within ' + r.m + ' m');

const downBig = (kind, n) => page.evaluate(async ({ kind, n }) => {
  const T = window.__T, out = { n: 0, down: 0, blocked: 0, held: 0, back: 0, slower: 0, past: 0, frames: {} };
  for(let i = 0; i < n; i++){ const kp = window.__kp(5.5), atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0, b = T.ball();
    kp.stats = Object.assign({}, T.ARCH.GK);
    const sh = T.players().find(q => q.team === 'G' && q.role === 'ATT') || T.players().find(q => q.team === 'G');
    window.__park([sh]); T.setControlled(sh); window.__spread = 0;
    sh.x = gx - atk * (kind === 'far' ? 17 : 11) * T.MK; sh.y = T.YC; sh.vx = sh.vy = 0; sh.state = 'normal'; sh.noTouchT = 0;
    kp.x = kind === 'far' ? kp.homeX - atk * 3 * T.MK : sh.x + atk * 5 * T.MK; kp.y = T.YC;
    b.ownedBy = sh; b.dribbler = null; b.x = sh.x + atk * 20; b.y = sh.y; b.z = 0; b.vx = b.vy = b.vz = 0; b.shotT = 0; b.shotBy = null; b.lastTouch = 'G'; b.lastTouchP = sh;
    await window.__until(0.1, () => undefined);                         // (a few frames on the ball: he's out at him)
    // the shot, along the pitch: at him (inside his reach), past the end of him even all the way down, or over him
    const lat = kind === 'past' ? T.spreadHalf(kp) + b.r + 14 : (i % 2 ? 1 : -1) * 0.6 * kp.r;
    b.ownedBy = null; b.x = sh.x + atk * 20; b.y = kind === 'past' ? sh.y : kp.y + lat; b.vx = atk * 800; b.vy = kind === 'past' ? 800 * lat / Math.max(20, Math.abs(kp.x - b.x)) : 0; b.z = kind === 'over' ? 40 : 3; b.vz = kind === 'over' ? 120 : 20;
    b.shotT = 1.1; b.shotBy = 'G'; b.lastTouch = 'G'; b.lastTouchP = sh; b.curveSpinT = 0; sh.noTouchT = 0.3;
    let down = false, held = false;
    const k = await window.__until(1, () => window.__spread ? 'blocked' : atk * (b.x - kp.x) > 40 ? 'past' : undefined,
      () => { if(kp.spreadT > 0){ if(!down){ const f = SPRITE.pickKeeper(kp); out.frames[f.join(':')] = (out.frames[f.join(':')] || 0) + 1; } down = true; } if(T.gkHold()) held = true; });
    out.n++; if(down) out.down++; if(held) out.held++; if(k === 'past') out.past++;
    if(k === 'blocked'){ out.blocked++; if(b.vx * atk < 0 && b.shotT === 0) out.back++; if(Math.hypot(b.vx, b.vy) <= 0.56 * 800) out.slower++; }
    const f1 = SPRITE.pickKeeper(kp); if(down) out.frames['after ' + f1.join(':')] = (out.frames['after ' + f1.join(':')] || 0) + 1; }
  return out; }, { kind, n });
const atHim = await downBig('at', 6), pastHim = await downBig('past', 4), overHim = await downBig('over', 4), farOut = await downBig('far', 4);
info('down big: ' + JSON.stringify({ atHim, pastHim, overHim, farOut }));
ok(atHim.down === 6 && atHim.blocked === 6 && atHim.held === 0 && atHim.back === 6 && atHim.slower === 6,
  'out at a man 11 m out who shoots at him (at his body) from 5 m: he goes down big, and every one comes back off him, back out the way it came and slower -- never held');
ok(pastHim.down === 4 && pastHim.blocked === 0 && pastHim.past === 4 && overHim.down === 4 && overHim.blocked === 0 && overHim.past === 4,
  'one past the end of him, even all the way down, goes on; so does one over him (higher than he stands)');
ok(farOut.down === 0, 'a man shooting from 17 m, him 3 m off his line: too far to go down at -- he stays up for it');
// ONLY WHEN IT SHUTS THE GOAL OUT (v371): a corner showing past him, he stays on his feet where he is, and dives sooner than from his line
const outAt = (out, off, side, n, w = 0) => page.evaluate(async ({ out, off, side, n, w }) => {
  const T = window.__T, R = { n: 0, big: 0, dived: 0, cover: 0, back: 0, when: [], line: 0 };
  for(let i = 0; i < n; i++){ const kp = window.__kp(5.5), atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0, b = T.ball(), sd = i % 2 ? 1 : -1; kp.stats = Object.assign({}, T.ARCH.GK);
    const sh = T.players().find(q => q.team === 'G' && q.role === 'ATT') || T.players().find(q => q.team === 'G');
    window.__park([sh]); T.setControlled(sh); sh.x = gx - atk * out * T.MK; sh.y = T.YC + sd * w * T.MK; sh.vx = sh.vy = 0; sh.state = 'normal'; sh.noTouchT = 0;
    const wl = Math.hypot(out, w), at0 = () => { kp.x = sh.x + atk * off * out / wl * T.MK; kp.y = sh.y - sd * (side + off * w / wl) * T.MK; }; at0();   // (w: he's that far off the middle, the keeper between him and the middle of the goal)
    Object.assign(b, { ownedBy: sh, dribbler: null, x: sh.x + atk * 20, y: sh.y, z: 0, vx: 0, vy: 0, vz: 0, shotT: 0, shotBy: null, lastTouch: 'G', lastTouchP: sh });
    await window.__until(0.1, () => undefined, at0);                    // (a few frames on the ball: he's out at him)
    Object.assign(b, { ownedBy: null, dribbler: null, x: sh.x + atk * 20, y: sh.y, z: 3, vz: 20, lastTouch: 'G', lastTouchP: sh, shotT: 1.1, shotBy: 'G', curveSpinT: 0 });
    sh.noTouchT = 0.3; const ty = T.YC + sd * (T.GOAL_W / 2 - 16), l = Math.hypot(gx - b.x, ty - b.y); b.vx = (gx - b.x) / l * 760; b.vy = (ty - b.y) / l * 760;   // into the corner he's left
    R.cover += T.spreadCover(kp, b.x, b.y) / n; R.line += T.gkReact(kp, b.x, b.y, ty, gx) / n; const x0 = kp.x, t0 = T.simNow(); let big = false, at = null, back = 0;
    await window.__until(0.7, () => atk * (gx - b.x) < 10 || T.gkHold() || undefined, () => { if(kp.spreadT > 0) big = true; if(at === null && kp.diveT > 0) at = T.simNow() - t0; if(at === null) back = Math.max(back, atk * (kp.x - x0)); });
    R.n++; if(big) R.big++; if(at !== null){ R.dived++; R.when.push(+at.toFixed(2)); } R.back = Math.max(R.back, +back.toFixed(1)); }
  R.cover = +R.cover.toFixed(2); R.line = +R.line.toFixed(2); return R; }, { out, off, side, n, w });
const near4 = await outAt(11, 4.5, 0, 6), far8 = await outAt(15, 8, 0, 6), beside = await outAt(13, 5.5, 2, 6);
info('out at him, close, further off, and to one side: ' + JSON.stringify({ near4, far8, beside }));
ok(near4.big === 6 && near4.cover > 0.95, 'v371: 4.5 m from a man 11 m out he hides the goal (' + near4.cover + ' of it): down big, every time');
ok(far8.big === 0 && beside.big === 0 && far8.cover < near4.cover - 0.05 && beside.cover < 0.9, 'v371: 8 m off him (' + far8.cover + ' of the goal hidden), or 5.5 m but off to one side (' + beside.cover + '): never down big');
const wide9 = await outAt(12, 7, 0, 6, 9);
info('and from out wide, at the near post: ' + JSON.stringify(wide9));
ok(far8.dived === 6 && beside.dived === 6 && Math.max(...far8.when) < far8.line && far8.back < 6, 'v371: he stays where he is and dives, every time, off ' + Math.min(...far8.when) + ' to ' + Math.max(...far8.when) + ' s after the strike (from his line: ' + far8.line + ' s)');
ok(wide9.big === 0 && wide9.dived >= 5, 'v371: from 9 m off the middle into the near post, by him outside the line of the posts: he dives at that too (' + wide9.dived + ' of 6; before, he took it for a miss)');
ok(Object.keys(atHim.frames).length > 1 && Object.keys(atHim.frames).every(k => /^(after )?big\.[012]:/.test(k)),
  'drawn down big from the moment he goes, and still as it comes off him (v394: ' + Object.keys(atHim.frames).join(', ') + ')');

r = await page.evaluate(() => { const T = window.__T, kp = window.__kp(5.5), pk = () => SPRITE.pickKeeper(kp).slice(0, 2).join(':');
  kp.spreadN = { x: 1, y: 0 }; kp.spreadT = 0.6; kp.spreadAt = T.simNow() + 0.05; const going = pk(); kp.spreadAt = T.simNow() - 0.75 * T.spreadGrow(kp); const half = pk(); kp.spreadAt = T.simNow() - 1; const spread = pk();
  kp.spreadT = 0; kp.spreadDn = 0.4; const up0 = pk(); kp.spreadDn = 0.25; const up1 = pk(); kp.spreadDn = 0.1; const up2 = pk(); kp.spreadDn = 0; kp.groundT = 0; const up = pk(); window.__kp(5.5);
  kp.spreadN = { x: -1, y: 0 }; kp.spreadT = 0.6; kp.spreadAt = T.simNow() - 1; const left = pk(); window.__kp(5.5); return { going, half, spread, up0, up1, up2, up, left }; });
info('down big, the frames: ' + JSON.stringify(r));
ok(r.going === 'big.0:0' && r.half === 'big.1:0' && r.spread === 'big.2:0' && r.up0 === 'big.2:0' && r.up1 === 'big.1:0' && r.up2 === 'rise1.dn:0' && !/^(big|rise)/.test(r.up) && r.left === 'big.2:1',
  'v394: going down, halfway, all the way out till he\'s getting up, up on a knee, and up again (turned over the other way): ' + [r.going, r.half, r.spread, r.up0, r.up1, r.up2, r.up].join(' > '));

// where it goes off him: back out, off to one side -- out wide (away from the middle) the better his Handling
const offHim = hand => page.evaluate(hand => { const T = window.__T, R = { n: 0, out: 0, back: 0, held: 0 }, dt = 1 / 60;
  for(let i = 0; i < 300; i++){ const kp = window.__kp(hand), atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0, b = T.ball(), sd = i % 2 ? 1 : -1;
    kp.x = gx - atk * 6 * T.MK; kp.y = T.YC + sd * 60; kp.spreadT = 0.5; kp.spreadAt = T.simNow() - 1; kp.spreadN = { x: -atk, y: 0 };
    b.ownedBy = null; b.x = kp.x - atk * 4; b.y = kp.y + (Math.random() * 2 - 1) * 15; b.z = 3; b.vx = atk * 800; b.vy = 0; b.vz = 0; b.shotT = 1.1; b.shotBy = 'G'; b.lastTouch = 'G';
    T.spreadBlock(b.x - b.vx * dt * 3, b.y); R.n++; if(b.shotT === 0 && b.vx * atk < 0) R.back++; if(b.vy * sd > 0) R.out++; if(T.gkHold()) R.held++; }
  window.__kp(5.5); return R; }, hand);
const off1 = await offHim(1), off10 = await offHim(10);
info('off him (of 300, out wide / back out): ' + JSON.stringify({ off1, off10 }));
ok(off1.back === 300 && off10.back === 300 && off1.held + off10.held === 0, 'whatever hits him down there comes back out, the shot over -- never held, however safe his hands');
ok(off10.out >= 265 && off1.out >= 140 && off1.out <= 205, 'and off to one side: out wide (away from the middle of the goal) ' + off10.out + ' of 300 at Handling 10, ' + off1.out + ' at 1 (about as often as not)');

// --- FOLLOWING IT IN: a team-mate's shot, and our man in the box goes in after it -----------------------------------------
r = await page.evaluate(async () => { const T = window.__T, atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0, kp = window.__kp(5.5);
  const G = T.players().filter(q => q.team === 'G'), sh = G.find(q => q.role === 'MID') || G[1], fw = G.find(q => q.role === 'ATT' && q !== sh), you = G.find(q => q !== sh && q !== fw);
  window.__park([sh, fw]); T.setControlled(you); you.x = T.FW / 2 - atk * 400; you.y = 40;
  sh.x = gx - atk * 20 * T.MK; sh.y = T.YC - 60; fw.x = gx - atk * 14 * T.MK; fw.y = T.YC + 140; for(const q of [sh, fw]){ q.vx = q.vy = 0; q.state = 'normal'; q.stamina = q.staminaCap = 1; }
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.x = sh.x + atk * 20; b.y = sh.y; b.z = 0;
  const d0 = Math.abs(gx - fw.x); T.shootAt(sh, atk, 0, 0.8, 0); let tag = null;
  await window.__until(0.4, () => undefined, () => { if(fw.dbgTag === 'FOLLOW-IN') tag = 'FOLLOW-IN'; });
  return { tag, in: Math.round((d0 - Math.abs(gx - fw.x)) / T.MK * 10) / 10 }; });
info('following in: ' + JSON.stringify(r));
ok(r.tag === 'FOLLOW-IN' && r.in > 1, 'a team-mate shoots from 20 m: our forward 14 m out goes in after it (' + r.in + ' m nearer in the first 0.4 s)');

// --- READS: a man's run read 95% of the way on the ball, 90% off it, at Def IQ 10 -- less again tired. One of your men
// reading one of theirs (v128: the computer's men read a runner off the ball less far -- CPU_RUN.read, below) --------------
r = await page.evaluate(() => { const T = window.__T, d = T.players().find(q => q.team === 'G' && q.role === 'DEF'), c = T.players().find(q => q.team === 'R');
  const keep = { d: d.stats, x: d.x, y: d.y, cx: c.x, cy: c.y, cvx: c.vx, cvy: c.vy, st: d.stamina, cap: d.staminaCap };
  d.stats = Object.assign({}, d.stats, { defIQ: 10 }); d.slotAtk = null; d.x = T.FW / 2; d.y = T.YC - 200; c.x = T.FW / 2 - 300; c.y = T.YC; c.vx = 200; c.vy = 0;
  const share = off => { const t = T.runLeadT(d, c), r = T.readRun(d, c, c, off); return +((r.x - c.x) / (c.vx * t)).toFixed(3); };
  d.stamina = 1; d.staminaCap = 1; const on = share(false), off = share(true);
  d.team = 'R'; const cpuOn = share(false), cpuOff = share(true); d.team = 'G';   // (the same man, the computer's)
  d.stamina = 0.55; d.staminaCap = 0.6; const legs = +T.legsOf(d).toFixed(3), tOn = share(false), tOff = share(true);
  d.stats = keep.d; d.x = keep.x; d.y = keep.y; c.x = keep.cx; c.y = keep.cy; c.vx = keep.cvx; c.vy = keep.cvy; d.stamina = keep.st; d.staminaCap = keep.cap;
  return { on, off, legs, tOn, tOff, cpuOn, cpuOff, RR: T.RR(), CR: T.CR() }; });
info('reads: ' + JSON.stringify(r));
ok(r.on === 0.95 && r.off === 0.9, 'Def IQ 10, fresh: he reads 95% of the way along a man\'s run with the ball, 90% of a runner\'s without it');
ok(r.cpuOn === 0.95 && Math.abs(r.cpuOff - 0.9 * r.CR.read) < 0.002, 'the computer\'s man the same on the ball, and ' + r.CR.read + ' as far off it: ' + r.cpuOff + ' of a runner\'s way (v128)');
ok(Math.abs(r.tOn - 0.95 * (1 - 2 * (1 - r.legs))) < 0.002 && r.tOn < 0.62 && r.tOff < r.tOn, 'tired (his legs at ' + r.legs + ' of his top speed) he reads twice as much less: ' + r.tOn + ' on the ball, ' + r.tOff + ' off it');

// --- HANDLING, THE STAT ---------------------------------------------------------------------------------------------------
r = await page.evaluate(() => { const T = window.__T, R = T.rng32(7), hs = [];
  for(let i = 0; i < 60; i++){ const st = T.genStyledStats('GK', undefined, R, 0); hs.push(st.gkHandling); }
  const st = { keeperSpd: 6, gkReflex: 8, gkReach: 7.5, gkDiveRange: 6.5, gkDistribution: 5, composure: 6, ballControl: 5 }, w0 = { gkReflex: 3, gkReach: 3, gkDiveRange: 2, keeperSpd: 1, gkDistribution: 2 };
  let s = 0, t = 0; for(const k in w0){ s += st[k] * w0[k]; t += w0[k]; } const before = Math.round(s / t * 10);
  const filled = Object.assign({ gkHandling: T.gkHandlingFor(st) }, st), wv = T.OVR_W_V121.GK; let s2 = 0, t2 = 0; for(const k in wv){ s2 += filled[k] * wv[k]; t2 += wv[k]; } const after = Math.round(s2 / t2 * 10);   // (rated as then: v121's weights)
  const six = T.sixHtml(filled, 'GK');
  return { arch: T.ARCH.GK.gkHandling, w: T.OVR_W.GK.gkHandling, wDive: T.OVR_W.GK.gkDiveRange, mean: +(hs.reduce((a, b) => a + b, 0) / hs.length).toFixed(2), halves: hs.every(v => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 && v >= 1 && v <= 10),   // (v340: in tenths)
    before, after, fill: filled.gkHandling, han: /data-six="HAN"/.test(six), cmp: /data-six="CMP"/.test(six), kicks: /data-six="KIC"/.test(six), dial: T.P.gkHandling.val }; });
info('handling: ' + JSON.stringify(r));
ok(r.arch === 7 && r.w === r.wDive && r.dial === 5.5 && Math.abs(r.mean - 6) < 0.6 && r.halves, 'Handling is a keeper\'s stat: 6 for an average side\'s (v229: a point down, his line\'s 7 less one, as every stat is), in tenths (v340; half points before -- 60 drawn: ' + r.mean + ' on average), weighed in his rating as Diving is');
ok(r.before === r.after && r.han && r.kicks && !r.cmp, 'a keeper made before it gets his from the rest of his keeping (' + r.fill + '), his rating unchanged (' + r.after + '); his six: DIV REF REA SPD KIC HAN');

// --- THE END LINES: a goal kick for the side whose goal it is -- or, off one of that side, a corner to the other (v138) --
r = await page.evaluate(() => { const T = window.__T, b = T.ball(), res = [];
  const out = (x, last) => { T.freeze(); b.ownedBy = null; b.x = x; b.y = T.YC + 200; b.vx = b.vy = 0; b.z = 0; b.lastTouch = last; T.checkOutOfPlay(); const s = T.rs(); return s ? s.type + ':' + s.team : 'none'; };   // (rs: the last restart given -- v138)
  res.push(out(-10, 'G'), out(-10, 'R'), out(T.FW + 10, 'R'), out(T.FW + 10, 'G')); T.switchEnds(); res.push(out(-10, 'G'), out(T.FW + 10, 'R')); T.switchEnds(); T.freeze(); return res; });
info('end lines: ' + JSON.stringify(r));
ok(r.join(' ') === 'corner:R goalkick:G corner:G goalkick:R goalkick:R goalkick:G', 'over an end line: a goal kick for the side whose goal it is, a corner to the others off one of them -- and after half-time the other way (' + r.join(' ') + ')');

process.exitCode = rep.finish();
await browser.close();
