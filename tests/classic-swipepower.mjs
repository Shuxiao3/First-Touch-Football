// FOOTBALL CLASSIC, A SWIPE SHOT'S POWER IS HOW FAST THE SWIPE IS (v393, as it was before v388): the quickest bit of it, up to
// full. It doesn't charge: he isn't winding up while the thumb's on the glass, he doesn't slow, and staying down after a quick
// one, or taking his time over a slow one, makes it no harder. SHOOT still charges by how long it's held. By touch, on a
// phone's screen.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const A = '  const LAB_TITLE='; if(src.split(A).length !== 2) throw new Error('instrumenting: anchor not found once');
src = src.replace(A, '  window.__K=c=>eval(c);\n' + A);
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-swipepower-')), 'classic.html'); writeFileSync(copy, src);
const { browser, rep } = await open({ url: 'file://' + copy }); const { ok, info } = rep;
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), ph = await ctx.newPage(); ph.on('pageerror', e => rep.errs.push('PAGEERROR (phone): ' + e.message));
await ph.goto('file://' + copy); await ph.waitForTimeout(700); await ph.tap('#smItems [data-act="exhibition"]'); await ph.waitForSelector('#exhPanel.show'); await ph.tap('#exhGo'); await ph.waitForTimeout(900);
const K = c => ph.evaluate(c => window.__K(c), c), cdp = await ctx.newCDPSession(ph);
const touch = (type, x, y, id) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id }] }), wait = ms => new Promise(r => setTimeout(r, ms));
const btn = await ph.evaluate(() => { const r = document.getElementById('shootBtn').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
// your striker 20 m out with nobody near him, the ball at his feet
await K(`window.__put=()=>{ restartT=0;offsideT=0;scoredT=0;gkHold=null;skill=null;oneTouch=null;ftAim=null;recvAuto=null;swipeShot=null;curveArmed=false;endCurve();
  const c=players.find(q=>q.team==='G'&&q.role==='ATT'), at=atkOf('G'), gx=at>0?FW:0; setControlled(c); c.stats=Object.assign({},c.stats,{shotPower:6,shotAcc:20,longShots:20,composure:10}); c.pk=[]; c.stamina=1;
  for(const q of players) if(q!==c){ q.x=FW/2-at*300; q.y=40; q.vx=q.vy=0; } for(const k of keepers){ k.y=YC+420; }
  c.x=gx-at*20*MK; c.y=YC; c.vx=c.vy=0; c.facing={x:at,y:0}; c.state='normal'; ball.ownedBy=c; ball.dribbler=null; ball.vx=ball.vy=ball.z=ball.vz=0; ball.x=c.x+at*20; ball.y=c.y; }`);
// one shot: a swipe `len` px long over `ms`, then the thumb left down `rest` ms; or SHOOT held `ms`. How hard it's struck
// (px a second), how full it was (sw.charge, or SHOOT's), and whether he was winding up while the thumb was down
async function shot(how, ms, rest = 0, len = 200){
  await K(`(()=>{ let n=0; window.__s=null; window.__held=0; window.__c=0; const f=()=>{ if(n++<20){ __put(); return requestAnimationFrame(f); } window.__ready=true; const w=performance.now(); (function g(){ if(shootHeld){ window.__held++; window.__c=shootCharge; } if(!ball.ownedBy&&Math.hypot(ball.vx,ball.vy)>100) return window.__s={v:Math.round(Math.hypot(ball.vx,ball.vy,ball.vz)),held:window.__held,c:+window.__c.toFixed(2)}; if(performance.now()-w<6000) requestAnimationFrame(g); })(); }; window.__ready=false; f(); })()`);
  await ph.waitForFunction(() => window.__ready); const at = await K(`atkOf('G')`), x0 = 640 - at * len / 2, y0 = 190, t0 = performance.now();
  if(how === 'button'){ await touch('touchStart', btn[0], btn[1], 3); await wait(ms); }
  else { await touch('touchStart', x0, y0, 3); let u = 0; while(u < 1){ await wait(12); u = Math.min(1, (performance.now() - t0) / ms); await touch('touchMove', x0 + at * len * u, y0 - 6 * u, 3); } if(rest) await wait(rest); }
  await touch('touchEnd'); const s = await ph.waitForFunction(() => window.__s, null, { timeout: 5000 }).then(h => h.jsonValue()).catch(() => null);
  return s; }
const R = { slow: await shot('swipe', 800), easy: await shot('swipe', 190), quick: await shot('swipe', 130), flick: await shot('swipe', 60), quickHeld: await shot('swipe', 60, 900), slowHeld: await shot('swipe', 800, 900), tap: await shot('button', 100), full: await shot('button', 750) };
info('struck (px a second), frames winding up, how full: ' + JSON.stringify(R));
ok(Object.values(R).every(Boolean), 'every one of them a shot');
if(Object.values(R).every(Boolean)){
  ok(R.slow.v < R.easy.v - 30 && R.easy.v < R.quick.v - 30 && R.quick.v < R.flick.v - 30, 'the faster the swipe, the harder it\'s struck');
  ok(Math.abs(R.flick.v - R.full.v) <= R.full.v * 0.06 && Math.abs(R.slow.v - R.tap.v) <= R.full.v * 0.3 && R.slow.v < R.full.v * 0.75, 'a flick is as hard as SHOOT at a full charge, a slow one soft');
  ok(R.quickHeld.v > R.flick.v * 0.94 && R.slowHeld.v < R.slow.v * 1.1, 'the thumb left down after it changes nothing: a flick\'s still hard, a slow one still soft');
  ok(['slow', 'easy', 'quick', 'flick', 'quickHeld', 'slowHeld'].every(k => R[k].held === 0), 'he\'s never winding up during a swipe: nothing charges');
  ok(R.tap.held > 0 && R.full.held > R.tap.held && R.full.c === 1 && R.tap.c < 0.4 && R.tap.v < R.full.v - 100, 'SHOOT still charges by how long it\'s held'); }

// ON THE RUN: a swipe held on doesn't slow him, and it goes when the thumb's lifted
const run = await (async () => { await K(`__put(); window.__run=setInterval(()=>{ curIx=atkOf('G'); },4)`); const at = await K(`atkOf('G')`); await K(`keys[atkOf('G')>0?'KeyD':'KeyA']=true`); await K(`controlled.x-=atkOf('G')*14*MK, ball.x-=atkOf('G')*14*MK`); await wait(500);
  const v = () => K(`Math.round(Math.hypot(controlled.vx,controlled.vy))`), before = await v(), x0 = 640 - at * 60; await touch('touchStart', x0, 190, 3); for(let i = 1; i <= 8; i++){ await wait(12); await touch('touchMove', x0 + at * 18 * i, 190, 3); }
  await wait(500); const during = await v(), held = await K('shootHeld'); await touch('touchEnd'); await wait(120); const gone = await K(`!ball.ownedBy&&Math.hypot(ball.vx,ball.vy)>300`); await K(`clearInterval(window.__run); keys['KeyD']=keys['KeyA']=false`); return { before, during, held, gone }; })();
info('a swipe held on, on the run: ' + JSON.stringify(run));
ok(run.before > 60 && run.during >= run.before * 0.9 && !run.held && run.gone, 'a swipe held on doesn\'t slow him, and it goes when the thumb\'s lifted');

// BACK TOWARD HIS OWN GOAL it's no shot
await K('__put()'); { const at = await K(`atkOf('G')`); await touch('touchStart', 640, 190, 3); for(let i = 1; i <= 8; i++){ await wait(12); await touch('touchMove', 640 - at * 18 * i, 190, 3); } await touch('touchEnd'); await wait(80);
  const back = await K(`({held:shootHeld,mine:ball.ownedBy===controlled})`); ok(!back.held && back.mine, 'a swipe back toward his own goal isn\'t a shot');
  await K('__put()'); await touch('touchStart', 640, 190, 3); for(const d of [10, 24, 40, 30, 10, -20, -60, -100]){ await wait(12); await touch('touchMove', 640 + at * d, 190, 3); } await touch('touchEnd'); await wait(80);
  const off = await K(`({held:shootHeld,charge:shootCharge,wind:!!windUp,mine:ball.ownedBy===controlled})`); ok(!off.held && off.charge === 0 && !off.wind && off.mine, 'nor one begun at goal and dragged back past where it started'); }
await ctx.close();
process.exitCode = rep.finish();
await browser.close();
