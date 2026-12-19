// FOOTBALL CLASSIC, THE WALK INSIDE THE DASHED RING, HIS FULL RUN OUTSIDE IT (v345; v338-v344 a ramp from the ring up to
// his run at 50 px; v336-v337 a walk or a run): on a phone, inside the dashed ring (30 px from where your thumb landed;
// it was 40) is the walk zone: a slow walk just past the dead zone (a quarter of his running speed), rising evenly to a
// brisk one (0.70) at the ring, the knob pale; past the ring his full run at once, held till the thumb's back in under
// 26 px; past the outer ring a sprint as before. (v339) Drawn walking at every pace short of the sprint; sprinting, drawn
// running. In an exhibition on a phone held sideways, on a copy of the game that lets the test reach inside.
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
patch('  function setControlled(p){', '  function setControlled(p){ if(window.__noSwitch&&controlled) return;');   // (one man under the thumb throughout)
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-walk-')), 'classic.html');
writeFileSync(copy, src);

const rep = reporter(); const { ok, info } = rep;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true });
const ph = await ctx.newPage();
await ph.addInitScript(STAR);
ph.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
await ph.goto('file://' + copy); await ph.waitForTimeout(1200);
await ph.tap('#smItems [data-act="exhibition"]'); await ph.waitForSelector('#exhPanel.show'); await ph.tap('#exhGo'); await ph.waitForTimeout(1500);

const ev = s => ph.evaluate(s => window.__K.ev(s), s);
// play on: no restart pending, your man free in his own half with nobody near and no ball to chase
const freeUp = () => ev(`(()=>{ restartT=0; kickT=0; offsideT=0; scoredT=0; gkHold=null; const p=controlled;
  ball.ownedBy=null; ball.x=FW*0.5; ball.y=FH*0.15; ball.vx=ball.vy=0; p.x=FW*0.5; p.y=FH*0.6; p.vx=p.vy=0; p.sprint=false;
  for(const q of players) if(q!==p&&Math.hypot(q.x-p.x,q.y-p.y)<220){ q.x=FW*0.5+(q.team===p.team?-1:1)*260; q.y=FH*0.2; }
  window.__me=p; window.__noSwitch=true; return 1; })()`);
// his speed as a share of his running speed, and how he's drawn, over `ms`
const watch = ms => ph.evaluate(ms => new Promise(res => { const K = window.__K, sp = [], poses = {}; const t0 = performance.now();
  (function tick(){ const r = K.ev('(()=>{ const p=window.__me; return [Math.hypot(p.vx,p.vy)/runSpeedOf(p), p._rp&&p._rp[0], p===controlled]; })()');
    sp.push(r[0]); poses[r[1]] = (poses[r[1]] || 0) + 1; if(!r[2]) poses.switched = 1;
    if(performance.now() - t0 >= ms) return res({ sp: sp.slice(sp.length >> 1).reduce((a, b) => a + b, 0) / (sp.length - (sp.length >> 1)), poses });
    requestAnimationFrame(tick); })(); }), ms);
const pad = () => ph.evaluate(() => { const p = document.getElementById('pad'); const w = p.querySelector('.walkRing'); return { shown: p.style.display === 'block', walk: p.classList.contains('walk'), sprint: p.classList.contains('sprint'), ring: !!w && getComputedStyle(w).display !== 'none' && Math.round(w.getBoundingClientRect().width) === 60 }; });

const cdp = await ctx.newCDPSession(ph);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 5 }] });
const X = 200, Y = 230; let tx = X;
const slideTo = async x => { const n = Math.max(1, Math.round(Math.abs(x - tx) / 6));
  for(let i = 1; i <= n; i++){ await touch('touchMove', tx + (x - tx) * i / n, Y); await ph.waitForTimeout(16); } tx = x; };

await freeUp();
await touch('touchStart', X, Y);
await slideTo(X + 14);                         // just past the dead zone: a slow walk
let s = await pad();
ok(s.shown && s.walk && !s.sprint && s.ring, 'a small push: the stick shows with its dashed ring, the knob pale for a walk');
await ph.waitForTimeout(500);
const slow = await watch(600);
info('pushed 14 px: ' + slow.sp.toFixed(2) + ' of his running speed, drawn ' + JSON.stringify(slow.poses));
ok(slow.sp > 0.2 && slow.sp < 0.45, 'just past the dead zone he goes slowly: a quarter to a third of his running speed (' + slow.sp.toFixed(2) + ')');
ok((slow.poses.walk || 0) > (slow.poses.run || 0) * 4 && !slow.poses.switched, '...and he is drawn walking');

await freeUp();
await slideTo(X + 20);                         // halfway to the ring: a steadier walk
ok((await pad()).walk, 'halfway to the ring, still a walk');
await ph.waitForTimeout(600);
const mid = await watch(600);
info('pushed 20 px: ' + mid.sp.toFixed(2) + ' of his running speed, drawn ' + JSON.stringify(mid.poses));
ok(mid.sp > slow.sp + 0.1 && mid.sp < 0.6, 'pushed further he goes faster, still a walk (' + mid.sp.toFixed(2) + ')');
ok((mid.poses.walk || 0) > (mid.poses.run || 0) * 4, '...and is still drawn walking');

await freeUp();
await slideTo(X + 28);                         // just inside the ring: a brisk walk, the walk zone's far end
s = await pad();
ok(s.walk && !s.sprint, 'just inside the dashed ring: still the walk zone, the knob pale');
await ph.waitForTimeout(600);
const brisk = await watch(600);
info('pushed 28 px: ' + brisk.sp.toFixed(2) + ' of his running speed, drawn ' + JSON.stringify(brisk.poses));
ok(brisk.sp > mid.sp + 0.1 && brisk.sp < 0.72, 'nearer the ring, a brisker walk (' + brisk.sp.toFixed(2) + ')');
ok((brisk.poses.walk || 0) > (brisk.poses.run || 0) * 4, '...still drawn walking: the walk zone runs all the way out to the ring');

await freeUp();
await slideTo(X + 34);                         // just out past the ring: his full run at once (v345)
s = await pad();
ok(!s.walk && !s.sprint && s.ring, 'just out past the dashed ring: no longer pale, and not yet a sprint');
await ph.waitForTimeout(600);
const jog = await watch(600);
info('pushed 34 px: ' + jog.sp.toFixed(2) + ' of his running speed, drawn ' + JSON.stringify(jog.poses));
ok(jog.sp > 0.95, 'just past the ring he runs at his full running speed (' + jog.sp.toFixed(2) + ')');
ok((jog.poses.walk || 0) > (jog.poses.run || 0) * 4, '...and is still drawn walking, short of a sprint (v339)');
await slideTo(X + 28);                         // back onto the ring, just inside it: the run holds
ok(!(await pad()).walk && (await ev('controlled.padK')) === 1, 'a thumb eased back onto the ring keeps the run: no flicker between the two');
await slideTo(X + 22);                         // further in: a walk again
ok((await pad()).walk && (await ev('controlled.padK')) < 0.7, 'further in, a walk again');

await freeUp();
await slideTo(X + 55);                         // at the knob's stop, short of the outer ring: his full run
ok(!(await pad()).sprint, 'at the knob\'s stop, short of the outer ring: still not a sprint');
await ph.waitForTimeout(600);
const run = await watch(700);
info('pushed 55 px: ' + run.sp.toFixed(2) + ' of his running speed, drawn ' + JSON.stringify(run.poses));
ok(run.sp > 0.95, 'there he runs at his full running speed (' + run.sp.toFixed(2) + ')');
ok((run.poses.walk || 0) > (run.poses.run || 0) * 4, '...still drawn walking, his steps quicker (v339: the run is a sprint\'s)');

await slideTo(X + 70);                         // past the outer ring: sprint, as before
s = await pad();
ok(s.sprint && !s.walk && !s.ring, 'past the outer ring, a sprint as before (the dashed ring hidden)');
await ph.waitForTimeout(400);
const spr = await watch(500);
info('sprinting: ' + spr.sp.toFixed(2) + ' of his running speed, drawn ' + JSON.stringify(spr.poses));
ok(spr.sp > 1.05 && (spr.poses.run || 0) > (spr.poses.walk || 0) * 4, 'sprinting, faster than his run and drawn running (v339: the only time he is)');
await slideTo(X + 14);                         // all the way back in: slow again
ok((await pad()).walk, 'back in close, a walk again');
await ph.waitForTimeout(900);
const again = await watch(600);
ok(again.sp < 0.45, 'and he slows right down (' + again.sp.toFixed(2) + ')');
await slideTo(X + 4);                          // in the dead zone: no push at all
ok(!(await pad()).walk && (await ev('controlled.padK')) === 1, 'in the dead zone the stick is at rest: nothing held back (a ball he collects himself is run at)');
await touch('touchEnd');
await ph.waitForTimeout(80);
s = await pad();
ok(!s.shown && !s.walk && (await ev('controlled.padK')) === 1, 'lifting the thumb puts the stick away, at full pace again');

await browser.close();
process.exitCode = rep.finish();
