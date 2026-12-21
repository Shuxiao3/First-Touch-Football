// THE BALL UNDER CONTROL A LITTLE SOONER, AND THE LINE BY HIM (v362). A man who gets to a still or a slowly rolling ball by
// the touchline has it, and keeps it in: facing the line, the ball carried in front of him used to be pushed out of play
// just by his taking it, and one rolling at all was knocked on in his stride. Sent on at the line he still runs it out; a
// bad touch off a hard ball still comes off him, and by the line can still go out. A touch is dead at his feet from 0.77,
// not 0.8; by a line, one rolling under 60 px/s (2.7 m/s) is picked up. By the goal line too, clear of the goal.
// The match is stepped by hand, a sixtieth of a second a time, nothing drawn.
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__K=c=>eval(c);\n  const LAB_TITLE=');
patch('    if(padId!==null){const l=Math.hypot(pdx,pdy);if(l>10){ix=pdx/l;iy=pdy/l;}}',
  '    if(padId!==null){const l=Math.hypot(pdx,pdy);if(l>10){ix=pdx/l;iy=pdy/l;}}\n    if(window.__stick&&(window.__stick.x||window.__stick.y)){ ix=window.__stick.x; iy=window.__stick.y; }');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-line-')), 'classic.html');
writeFileSync(copy, src);

const rep = reporter(), { ok, info } = rep;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(STAR);
await ctx.addInitScript(() => { const real = window.requestAnimationFrame.bind(window); let cb = null, t = 0; window.__man = false;
  window.requestAnimationFrame = f => { if(window.__man){ cb = f; return 1; } return real(f); };
  window.__tick = n => { if(!t) t = performance.now() + 1e4; for(let i = 0; i < n; i++){ const f = cb; cb = null; if(!f) throw new Error('no frame'); t += 1000 / 60; f(t); } }; });
const page = await ctx.newPage();
page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
page.on('console', m => { if(m.type() === 'error') rep.errs.push('CONSOLE: ' + m.text()); });
await page.goto('file://' + copy); await page.waitForTimeout(500);
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
await page.evaluate(() => { window.__man = true; window.__K('draw=function(){}'); }); await page.waitForTimeout(100);

// n tries: your man (Ball control o.bc) runs at a ball o.gap px inside the line (o.end: the goal line, by the corner),
// rolling along it at o.sp px/s, o.ang degrees off straight at it, everyone else far away. A beat after he's on it
// (0.17 s) the stick's let go ('stop'), turned along the line ('along') or kept as it was ('on')
const run = o => page.evaluate(o => { const K = window.__K, FH = K('FH'), FW = K('FW'); let outs = 0, got = 0, over = 0;
  for(let i = 0; i < o.n; i++){
    K('restartT=0; restartInfo=null; offsideT=0; scoredT=0; kickT=0; breakT=0; gkHold=null; skill=null; oneTouch=null; ftAim=null; recvAuto=null; matchClock=10; matchOver=false; advOn=false;');
    const P = K('players'), c = K('controlled'), B = K('ball');
    c.stats = Object.assign({}, c.stats, { ballControl: o.bc, dribbling: o.bc, composure: o.bc, compFinal: o.bc }); c.stamina = c.staminaCap = 1; c.state = 'normal'; c.noTouchT = 0; c.skillCd = 0;
    const a = o.ang * Math.PI / 180, V = K(o.sprint ? 'sprintSpeedOf' : 'runSpeedOf')(c);
    let ux = Math.sin(a), uy = -Math.cos(a), bx = FW * 0.5, by = o.gap, ax = 1, ay = 0;   // (the far touchline, y 0)
    if(o.end){ [ux, uy] = [-Math.cos(a), Math.sin(a)]; bx = o.gap; by = 200; ax = 0; ay = 1; }
    B.ownedBy = null; B.dribbler = null; B.dribbleGrace = 0; B.x = bx; B.y = by; B.z = 0; B.vz = 0; B.vx = ax * o.sp; B.vy = ay * o.sp; B.lastTouch = 'G'; B.intendedRcv = null; B.thru = null; B.shotT = 0; B.passFrom = null; B.passerRef = null; B.inNet = 0; K('endCurve()');
    c.x = bx - ux * 110; c.y = by - uy * 110; c.vx = ux * V; c.vy = uy * V; c.facing = { x: ux, y: uy };
    let at = -1, out = false;
    for(let f = 0; f < 130; f++){
      for(const q of P) if(q !== c){ q.x = q.team === 'G' ? FW - 300 : FW - 60; q.y = FH - 60 - (q.num || 1) * 8; q.vx = q.vy = 0; q.noTouchT = 1; }
      if(at < 0){ const dx = B.x - c.x, dy = B.y - c.y, d = Math.hypot(dx, dy) || 1; window.__stick = { x: dx / d, y: dy / d }; }
      else window.__stick = f - at < 10 || o.then === 'on' ? { x: ux, y: uy } : o.then === 'stop' ? null : { x: ax, y: ay };
      c.sprint = !!o.sprint && !!window.__stick; window.__tick(1);
      if(at < 0 && (B.ownedBy === c || B.dribbler === c)) at = f;
      if(K('restartInfo')){ out = true; break; }
      if(o.end ? B.x < 0 : B.y < 0) over = Math.max(over, o.end ? -B.x : -B.y);
    }
    if(at >= 0) got++; if(out) outs++; }
  window.__stick = null; return { got, out: outs, over: +over.toFixed(1) }; }, o);

const all = async (o, label) => { let n = 0, out = 0, got = 0, rows = []; for(const sp of [0, 40, 90]) for(const gap of [8, 14, 30]) for(const ang of [0, 30, 60]){ const r = await run(Object.assign({ n: 2, bc: 4, sp, gap, ang }, o)); n += 2; out += r.out; got += r.got; if(r.out) rows.push(sp + ' px/s ' + gap + ' px in ' + ang + '°'); }
  info(label + ': ' + got + ' of ' + n + ' taken, ' + out + ' out' + (rows.length ? ' (' + rows.join(', ') + ')' : '')); return { n, out, got }; };
const A = await all({ then: 'stop' }, 'running at it, the stick let go'), S = await all({ then: 'stop', sprint: true }, 'sprinting, the stick let go'), L = await all({ then: 'along', sprint: true }, 'sprinting, turned along the line'), E = await all({ then: 'stop', end: true }, 'the goal line, running');
ok([A, S, L, E].every(r => r.got === r.n && !r.out), 'a still or slowly rolling ball by the touchline, or the goal line: he has it, and none of them goes out -- run or sprinted at, straight at the line or along it');
const on = await run({ n: 4, bc: 4, sp: 0, gap: 14, ang: 0, then: 'on' });
ok(on.got === 4 && on.out === 4, 'the stick kept at the line (straight at it, half a second and more): he runs it out, ' + on.out + ' of ' + on.got + ', as before');

// the touch: off a ball at sp px/s coming to him, standing, nobody near; dead at his feet, or off him
const touch = o => page.evaluate(o => { const K = window.__K, c = K('controlled'), B = K('ball'), P = K('players'), FW = K('FW'), YC = K('YC'); let dead = 0, off = 0, perf = 0, far = 0;
  c.stats = Object.assign({}, c.stats, { ballControl: o.bc, composure: o.bc, compFinal: o.bc }); const slow = K('typeof SLOW_BALL==="number"');
  for(let i = 0; i < o.n; i++){ for(const q of P) if(q !== c){ q.x = FW - 60; q.y = 60; }
    c.x = FW * 0.3; c.y = o.y != null ? o.y : YC; c.vx = c.vy = 0; c.state = 'normal'; c.facing = { x: 1, y: 0 }; c.touchLagT = 0;
    B.ownedBy = null; B.dribbler = null; B.dribbleGrace = 0; B.x = c.x + 22; B.y = c.y + (o.dy || 0); B.z = 0; B.vz = 0; B.vx = -o.sp; B.vy = 0; B.lastTouch = 'G'; B.passFrom = null; B.intendedRcv = c; B.thru = null; B.dribEsc = null;
    const s = o.s != null ? o.s : K('touchQuality')(c, false); K('receiveTouch')(c, s, false); if(s > 0.8) perf++; if(B.ownedBy === c) dead++; else { off++; far += Math.hypot(B.vx, B.vy); } }
  return { dead: dead / o.n, off: off / o.n, perf: perf / o.n, pace: off ? Math.round(far / off) : 0 }; }, o);
const t4 = await touch({ n: 6000, bc: 4, sp: 350 }), t55 = await touch({ n: 6000, bc: 5.5, sp: 350 }), t8 = await touch({ n: 6000, bc: 8, sp: 350 }), pc = v => (100 * v).toFixed(0) + '%';
info('a firm pass (350 px/s), nobody near: dead at his feet at Ball control 4 ' + pc(t4.dead) + ' (PERFECT ' + pc(t4.perf) + '), 5.5 ' + pc(t55.dead) + ' (' + pc(t55.perf) + '), 8 ' + pc(t8.dead) + ' (' + pc(t8.perf) + ')');
ok([t4, t55, t8].every(t => t.dead - t.perf > 0.02 && t.dead - t.perf < 0.1) && t4.off > 0.3 && t55.off > 0.2, 'a touch a little short of PERFECT is dead at his feet now too, 2 to 10 more in 100 -- the rest still come off him (' + pc(t4.off) + ' at Ball control 4)');

// by the line: a clean touch off a firm pass is weighed to stay in; a bad one off a hard ball isn't
const line = o => page.evaluate(o => { const K = window.__K, c = K('controlled'), B = K('ball'), FW = K('FW'); c.x = FW * 0.5; c.y = 40; c.vx = c.vy = 0; c.facing = { x: 0, y: 1 };
  B.ownedBy = null; B.dribbler = null; B.x = c.x; B.y = 20; B.z = 0; B.vz = 0; B.vx = 0; B.vy = -o.vy; B.lastTouch = 'G'; B.passFrom = null; K('lineTouch')(c, o.s, o.isp); return Math.round(-B.vy); }, o);
const ln = { clean: await line({ vy: 200, s: 0.7, isp: 400 }), soft: await line({ vy: 200, s: 0.2, isp: 100 }), bad: await line({ vy: 200, s: 0.4, isp: 400 }) };
ok(ln.clean < 60 && ln.soft < 60 && ln.bad === 200, 'a loose touch at the line 20 px off, at 200 px/s: CLEAN, or off a soft ball, it\'s knocked no harder than stops short (' + ln.clean + ', ' + ln.soft + ' px/s); LOOSE off a hard one, it runs (' + ln.bad + ')');

// a slowly rolling ball by the line is picked up on the run; in open play it's knocked on in his stride, as ever
const slowT = await page.evaluate(() => { const K = window.__K, c = K('controlled'), B = K('ball'), FW = K('FW'), YC = K('YC'), r = {};
  for(const [k, y, sp] of [['line', 50, 50], ['open', YC, 50], ['quick', 50, 80]]){ K('restartT=0; restartInfo=null; offsideT=0; scoredT=0; kickT=0; oneTouch=null; ftAim=null; gkHold=null;'); for(const q of K('players')) if(q !== c){ q.x = FW - 60; q.y = K('FH') - 60; q.noTouchT = 1; }
    c.x = FW * 0.4; c.y = y; c.vx = 150; c.vy = 0; c.facing = { x: 1, y: 0 }; c.noTouchT = 0; c.state = 'normal'; B.ownedBy = null; B.dribbler = null; B.dribbleGrace = 0; B.x = c.x + 20; B.y = c.y; B.z = 0; B.vz = 0; B.vx = -sp; B.vy = 0; B.lastTouch = 'G'; B.intendedRcv = null; K('attemptCaptures')(1 / 60); r[k] = B.ownedBy === c ? 'his' : Math.round(B.vx); }
  return r; });
ok(slowT.line === 'his' && slowT.open !== 'his' && slowT.quick !== 'his', 'on the run, a ball rolling at 50 px/s by the line is picked up; in open play (' + slowT.open + ' px/s), or at 80 (' + slowT.quick + '), it\'s knocked on in his stride, as ever');

ok(!rep.errs.length, 'no errors (' + rep.errs.join(' | ').slice(0, 300) + ')');
await browser.close();
process.exit(rep.finish() ? 1 : 0);
