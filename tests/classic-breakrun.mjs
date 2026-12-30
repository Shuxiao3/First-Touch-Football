// FOOTBALL CLASSIC, THE BREAK (v328), from the Coaching the Attack sheet. On a break the two men nearest the man on the
// ball (not the back line) run with him at a sprint, level with the ball and never offside, each in his own lane about
// 13 m off him, one each side for two (planBreak, job BREAK). A runner on a break gets the ball into the space ahead of
// him while he's still up to 12 m short of their last man (passLead: before, only level with him). And the man on the
// ball, his runners all on one side of him and a man of theirs in front, bends away from them (obCarryOpts), unless he's
// the wider man. Off a break, none of it.
// On a copy of the game that lets the test step it a frame at a time and set the scene: side R on the ball, every man on
// the computer, offside off.
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={controlled:()=>controlled, players:()=>players, keepers:()=>keepers, ball:()=>ball, simNow:()=>simNow, atkOf, FW, FH, YC, MK, passLead, obCtx, obCarryOpts, '
  + 'get PLAN(){ return PLAN; }, setCtl:p=>{ controlled=p; }, brk:(t,p)=>{ transitionT[t]=BRK_T; breakSt[t]={t0:simNow,u:atkOf(t)>0?ball.x:FW-ball.x,on:true,who:p}; TRW[t]=simNow+TR_WIN; }, '
  + 'noBrk:t=>{ transitionT[t]=0; breakSt[t].on=false; TRW[t]=-9; }, '
  + 'freeze:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; oneTouch=null; ftAim=null; recvAuto=null; }};\n  const LAB_TITLE=');
patch('      if(p===controlled){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }', '      if(p===controlled&&!window.__aiAll){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }');
patch('  function checkOffsideTouch(t){\n', '  function checkOffsideTouch(t){\n    if(window.__noOffside) return false;\n');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-breakrun-')), 'classic.html');
writeFileSync(copy, src);

const browser = await chromium.launch();
const rep = reporter(), { ok, info } = rep;
const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } }); await page.addInitScript(STAR);
page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
page.on('console', m => { if(m.type() === 'error') rep.errs.push('CONSOLE: ' + m.text()); });
// every frame 1/60 s on, whoever asks for it (the game, and the scenes below): the same run every time
await page.addInitScript(() => { let vt = 0, q = [], armed = false;
  window.requestAnimationFrame = cb => { q.push(cb); if(!armed){ armed = true; setTimeout(() => { armed = false; vt += 1000 / 60; const run = q; q = []; for(const f of run) f(vt); }, 0); } return 0; }; });
await page.goto('file://' + copy); await page.waitForTimeout(700);
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
await page.evaluate(() => { window.__noOffside = true; window.__aiAll = true;
  // THE SCENE: R's man on the ball 48 m out in the middle, running at their goal; his mates (m: [ahead, across] in m from
  // him) running with him; G's man (d: m out, across) and their keeper; everyone else parked well back
  window.__scene = ({ m = [[-1, -13]], d = [30, 0], brk = true, cy = 0 } = {}) => { const T = window.__T, MK = T.MK, b = T.ball(), P = T.players();
    const AT = 'R', atk = T.atkOf(AT), goalX = atk > 0 ? T.FW : 0, ux = mm => goalX - atk * mm * MK;
    const A = P.filter(q => q.team === AT && q.role !== 'DEF'), D = P.filter(q => q.team !== AT && q.role === 'DEF')[0], c = A.find(q => q.role === 'ATT') || A[0];
    T.freeze(); T.setCtl(P.find(q => q.team === 'G' && q !== D));
    for(const q of P){ q.x = T.FW / 2 - atk * 30 * MK + (q.y % 7) * 20; q.y = 120 + (P.indexOf(q) * 97) % (T.FH - 240); q.vx = q.vy = 0; q.state = 'normal'; q.tackleCd = 0; q.noTouchT = 0; q.stamina = q.staminaCap = 1; q.sprint = false; q.runTarget = null; }
    for(const k of T.keepers()) if(k.team !== AT){ k.x = goalX - atk * 2 * MK; k.y = T.YC; }
    c.x = ux(48); c.y = T.YC + cy * MK; c.vx = atk * 200; c.vy = 0; c.facing = { x: atk, y: 0 };
    const mates = A.filter(q => q !== c).slice(0, m.length);
    mates.forEach((q, i) => { q.x = c.x + atk * m[i][0] * MK; q.y = c.y + m[i][1] * MK; q.vx = atk * 200; q.vy = 0; q.facing = { x: atk, y: 0 }; });
    D.x = ux(d[0]); D.y = T.YC + d[1] * MK; D.facing = { x: -atk, y: 0 };
    b.lastTouch = AT; b.ownedBy = c; b.x = c.x + atk * 20; b.y = c.y; b.z = 0; b.vx = b.vy = b.vz = 0; b.dribbler = null; b.dribbleGrace = 0;
    if(brk) T.brk(AT, c); else T.noBrk(AT);
    const U = x => (atk > 0 ? x : T.FW - x) / MK;
    return { c, mates, D, atk, U, b }; };
  window.__run = (secs, each) => new Promise(r => { const t0 = window.__T.simNow(); (function tick(){ const t = window.__T.simNow() - t0; if(each && each(t) === false) return r(); if(t < secs) return requestAnimationFrame(tick); r(); })(); }); });
const m1 = n => Math.round(n * 10) / 10;

// --- THE RUNNERS: level with the ball, in their own lanes, at a sprint ----------------------------------------------------
const P = await page.evaluate(async () => { const T = window.__T, MK = T.MK, out = {};
  const job = (S, q) => { const a = T.PLAN.R.jobs.get(q); return a ? { job: a.job, sprint: a.sprint, u: S.U(a.x), lane: (a.y - S.c.y) / MK } : null; };
  { const S = window.__scene(); await window.__run(0.1); out.two = { j: job(S, S.mates[0]), uC: S.U(S.c.x), own: S.b.ownedBy === S.c }; }
  { const S = window.__scene({ m: [[-1, -13], [-2, 6]] }); await window.__run(0.1); out.three = { j: [job(S, S.mates[0]), job(S, S.mates[1])], uC: S.U(S.c.x), own: S.b.ownedBy === S.c }; }
  { const S = window.__scene({ brk: false }); await window.__run(0.1); out.off = { j: job(S, S.mates[0]), own: S.b.ownedBy === S.c }; }
  { const S = window.__scene({ d: [43, 8] }); await window.__run(0.05); out.line = { j: job(S, S.mates[0]), uD: S.U(S.D.x), uB: S.U(S.b.x), own: S.b.ownedBy === S.c }; }
  // running with him, from level: while he has it, how far the runner is behind the ball, how far across from him, and
  // how much of the time he sprints (a man on the ball who's won it goes flat out: a slower runner loses a little)
  // (v392: or he slides it straight to the runner: the scene again then, till he carries it)
  for(let go = 0; go < 8 && !(out.run && out.run.n >= 10); go++){ const S = window.__scene({ m: [[0, -13]] }); const lag = [], gap = []; let spr = 0;
    await window.__run(0.8, t => { if(S.b.ownedBy !== S.c) return false; if(t < 0.3) return;
      lag.push(S.U(S.b.x) - S.U(S.mates[0].x)); gap.push(Math.abs(S.mates[0].y - S.c.y) / MK); spr += S.mates[0].sprint ? 1 : 0; });
    out.run = { n: lag.length, lag: lag.reduce((s, x) => s + x, 0) / (lag.length || 1), gapMin: gap.length ? Math.min(...gap) : 0, spr: lag.length ? spr / lag.length : 0 }; }
  return out; });
info('the planner: ' + JSON.stringify(P));
ok(P.two.own && P.two.j && P.two.j.job === 'BREAK' && P.two.j.sprint && P.two.j.u >= P.two.uC && Math.abs(P.two.j.lane) >= 9 && P.two.j.lane < 0,
  'on a break, the man running with him (13 m to one side, a metre behind) gets a BREAK job at a sprint, level with the ball or a little on (' + m1(P.two.j && P.two.j.u - P.two.uC) + ' m), in his own lane on his own side, ' + m1(P.two.j && P.two.j.lane) + ' m across');
ok(P.three.own && P.three.j.every(j => j && j.job === 'BREAK' && j.sprint) && Math.sign(P.three.j[0].lane) !== Math.sign(P.three.j[1].lane) && P.three.j.every(j => Math.abs(j.lane) >= 9),
  '...two of them: one each side of him (' + P.three.j.map(j => j && m1(j.lane)).join(' and ') + ' m across), the one on his own side and the other over to the far one');
ok(P.off.own && !(P.off.j && P.off.j.job === 'BREAK'), 'off a break, no BREAK job: he keeps his place in the shape (' + (P.off.j ? P.off.j.job : 'none') + ')');
ok(P.line.own && P.line.j && P.line.j.job === 'BREAK' && P.line.j.u <= Math.max(P.line.uD, P.line.uB) - 1.4,
  '...never offside: their man 5 m in front of him, the runner\'s spot is ' + m1(P.line.j && (Math.max(P.line.uD, P.line.uB) - P.line.j.u)) + ' m short of him');
ok(P.run.n >= 10 && P.run.lag < 3.5 && P.run.gapMin >= 7 && P.run.spr >= 0.9,
  'running with him from level: sprinting ' + Math.round(P.run.spr * 100) + '% of the time, ' + m1(P.run.lag) + ' m behind the ball on average (' + P.run.n + ' frames from 0.3 s), never closer than ' + m1(P.run.gapMin) + ' m across from him');

// --- THE BALL INTO THE SPACE AHEAD OF HIM ----------------------------------------------------------------------------------
const L = await page.evaluate(() => { const T = window.__T, MK = T.MK, out = {};
  for(const [k, short, brk] of [['brk10', 10, true], ['off10', 10, false], ['brk16', 16, true], ['off2', 2, false]]){
    const S = window.__scene({ brk }); const q = S.mates[0];
    q.x = S.D.x - S.atk * short * MK; q.y = S.c.y - 13 * MK; q.vx = S.atk * 200; q.vy = 0;
    const L = T.passLead(S.c, q); out[k] = { running: L.running, ahead: m1(S.U(L.x) - S.U(q.x)) }; }
  function m1(n){ return Math.round(n * 10) / 10; }
  return out; });
info('passLead: ' + JSON.stringify(L));
ok(L.brk10.running && L.brk10.ahead > 2, 'on a break, a man running up 10 m short of their last man gets it into the space ahead of him (' + L.brk10.ahead + ' m ahead)');
ok(!L.off10.running, '...off a break, the same man gets it to feet');
ok(!L.brk16.running && L.off2.running, '...16 m short, to feet on a break too; level with their last man (2 m short), ahead of him either way');

// --- HE BENDS AWAY FROM HIS RUNNERS ------------------------------------------------------------------------------------------
const B = await page.evaluate(() => { const T = window.__T, MK = T.MK;
  const opts = (S, runners) => { T.PLAN.R.last = new Map(runners.map(q => [q, { job: 'BREAK', x: q.x, y: q.y }]));
    const C = T.obCtx(S.c, S.atk, S.atk > 0 ? T.FW : 0), out = []; T.obCarryOpts(S.c, C, out); const r = {}; for(const o of out) r[o.key] = o; return r; };
  const cmp = (S, runners) => { const w = opts(S, runners), n = opts(S, []), side = Math.sign(runners[0].y - S.c.y), res = { away: [], into: [], straight: null };
    for(const k in w){ const o = w[k], f = S.atk * o.ux; if(!n[k] || f <= 0.5) continue; const r = Math.round(w[k].v / n[k].v * 1000) / 1000;
      if(o.uy * side < -0.3) res.away.push(r); else if(o.uy * side > 0.3) res.into.push(r); else res.straight = r; }
    return res; };
  const S1 = window.__scene({ d: [36, 0] }); const mid = cmp(S1, [S1.mates[0]]);
  const S2 = window.__scene({ m: [[-1, -13], [-1, 13]], d: [36, 0] }); const both = cmp(S2, [S2.mates[0], S2.mates[1]]);
  const S3 = window.__scene({ cy: 18, m: [[-1, -13]], d: [36, 18] }); const wide = cmp(S3, [S3.mates[0]]);
  T.PLAN.R.last = null; return { mid, both, wide }; });
info('the carry\'s values, with his runner over without (forward runs only): ' + JSON.stringify(B));
ok(B.mid.away.length && B.mid.into.length && B.mid.away.every(r => r > 1.02) && B.mid.into.every(r => r < 0.98) && (B.mid.straight == null || Math.abs(B.mid.straight - 1) < 0.01),
  'his runner to one side and one of theirs ahead: his runs forward and away from the runner are worth more (x' + B.mid.away.join(', x') + '), forward into the runner\'s lane less (x' + B.mid.into.join(', x') + ')');
ok([...B.both.away, ...B.both.into].every(r => Math.abs(r - 1) < 0.01), '...a runner each side of him: no bend either way');
ok([...B.wide.away, ...B.wide.into].every(r => Math.abs(r - 1) < 0.01), '...the wider man of the two (his runner more central): no bend out toward the touchline');

await browser.close();
process.exit(rep.finish() ? 1 : 0);
