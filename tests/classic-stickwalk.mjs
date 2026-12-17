// FOOTBALL CLASSIC, WALKING ON THE STICK (v336): on a phone, a short push on the move stick walks your man (inside the
// dashed ring, 32 px from where your thumb landed; the knob goes pale), a fuller push runs him (past 38 px back out), and
// past the ring he sprints as before. Walking he moves at under half his running speed and is drawn walking; running,
// at his running speed and drawn running. In an exhibition on a phone held sideways, on a copy of the game that lets
// the test reach inside.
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
const pad = () => ph.evaluate(() => { const p = document.getElementById('pad'); const w = p.querySelector('.walkRing'); return { shown: p.style.display === 'block', walk: p.classList.contains('walk'), sprint: p.classList.contains('sprint'), ring: !!w && getComputedStyle(w).display !== 'none' && Math.round(w.getBoundingClientRect().width) === 64 }; });

const cdp = await ctx.newCDPSession(ph);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 5 }] });
const X = 200, Y = 230; let tx = X;
const slideTo = async x => { const n = Math.max(1, Math.round(Math.abs(x - tx) / 6));
  for(let i = 1; i <= n; i++){ await touch('touchMove', tx + (x - tx) * i / n, Y); await ph.waitForTimeout(16); } tx = x; };

await freeUp();
await touch('touchStart', X, Y);
await slideTo(X + 26);                         // a short push: walk
let s = await pad();
ok(s.shown && s.walk && !s.sprint && s.ring, 'a short push: the stick shows with its dashed walk ring, the knob pale for a walk');
await ph.waitForTimeout(500);
const walk = await watch(700);
info('walking: ' + walk.sp.toFixed(2) + ' of his running speed, drawn ' + JSON.stringify(walk.poses));
ok(walk.sp > 0.3 && walk.sp < 0.5, 'he walks: under half his running speed (' + walk.sp.toFixed(2) + ')');
ok((walk.poses.walk || 0) > (walk.poses.run || 0) * 4 && !walk.poses.switched, '...and he is drawn walking');

await slideTo(X + 35);                         // between the two edges: still a walk (no flicker)
ok((await pad()).walk, 'eased out a little, between the edges, it stays a walk');
await slideTo(X + 48);                         // a fuller push: run
s = await pad();
ok(!s.walk && !s.sprint, 'a fuller push: no longer a walk, and not yet a sprint');
await ph.waitForTimeout(600);
const run = await watch(700);
info('running: ' + run.sp.toFixed(2) + ' of his running speed, drawn ' + JSON.stringify(run.poses));
ok(run.sp > 0.85, 'he runs: at his running speed (' + run.sp.toFixed(2) + ')');
ok((run.poses.run || 0) > (run.poses.walk || 0) * 4, '...and he is drawn running');

await slideTo(X + 35);                         // back between the edges: still a run
ok(!(await pad()).walk, 'eased back between the edges, it stays a run');
await slideTo(X + 70);                         // past the ring: sprint, as before
ok((await pad()).sprint && !(await pad()).walk, 'past the ring, a sprint as before');
await slideTo(X + 22);                         // all the way back in: a walk again
ok((await pad()).walk, 'back in close, a walk again');
await ph.waitForTimeout(900);
const again = await watch(600);
ok(again.sp < 0.55, 'and he slows to a walk (' + again.sp.toFixed(2) + ')');
await touch('touchEnd');
await ph.waitForTimeout(80);
s = await pad();
ok(!s.shown && !s.walk && !(await ev('controlled.padWalk')), 'lifting the thumb puts the stick away, and the walk with it');

await browser.close();
process.exitCode = rep.finish();
