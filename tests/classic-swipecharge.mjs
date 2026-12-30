// FOOTBALL CLASSIC, A SWIPE SHOT CHARGES AS THE BUTTON DOES (v388): from when the thumb sets off he's winding up, as with
// SHOOT held, and it goes with what he's charged when the thumb's lifted. For the same time on the glass a swipe and a held
// press are struck as hard; a longer one harder, up to full; held on past that he slows to a stop with it, as with the
// button. (Before, a swipe's power was how fast it was flicked: nearly always full, and at once.) By touch, on a phone's screen.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const A = '  const LAB_TITLE='; if(src.split(A).length !== 2) throw new Error('instrumenting: anchor not found once');
src = src.replace(A, '  window.__K=c=>eval(c);\n' + A);
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-swipecharge-')), 'classic.html'); writeFileSync(copy, src);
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
// one shot, held for `ms` (how: a swipe, a swipe done quickly and held on, the button): how hard it's struck, and how full it was
async function shot(how, ms){
  await K(`(()=>{ let n=0; window.__s=null; window.__c=0; const f=()=>{ if(n++<20){ __put(); return requestAnimationFrame(f); } window.__ready=true; const w=performance.now(); (function g(){ if(shootHeld) window.__c=shootCharge; else if(!ball.ownedBy&&Math.hypot(ball.vx,ball.vy)>100) return window.__s={v:Math.round(Math.hypot(ball.vx,ball.vy,ball.vz)),c:+window.__c.toFixed(2)}; if(performance.now()-w<6000) requestAnimationFrame(g); })(); }; window.__ready=false; f(); })()`);
  await ph.waitForFunction(() => window.__ready); const at = await K(`atkOf('G')`), x0 = 640 - (at < 0 ? -60 : 60), y0 = 190, len = 150, t0 = performance.now();
  if(how === 'button'){ await touch('touchStart', btn[0], btn[1], 3); await wait(ms); }
  else { const go = how === 'quick' ? 90 : ms; await touch('touchStart', x0, y0, 3); let u = 0; while(u < 1){ await wait(12); u = Math.min(1, (performance.now() - t0) / go); await touch('touchMove', x0 + at * len * u, y0 - 6 * u, 3); } if(go < ms) await wait(ms - go); }
  await touch('touchEnd'); const s = await ph.waitForFunction(() => window.__s, null, { timeout: 5000 }).then(h => h.jsonValue()).catch(() => null);
  return s && Object.assign(s, { ms: Math.round(performance.now() - t0) }); }
const R = {}; for(const how of ['button', 'swipe', 'quick']){ R[how] = {}; for(const ms of [130, 330, 800]) R[how][ms] = await shot(how, ms); }
info('struck (px a second) and how full, by how long it was held: ' + JSON.stringify(R));
const all = Object.values(R).flatMap(q => Object.values(q)); ok(all.every(Boolean), 'every one of them a shot');
if(all.every(Boolean)){
  ok([130, 330, 800].every(ms => ['swipe', 'quick'].every(h => Math.abs(R[h][ms].c - R.button[ms].c) <= 0.16)), 'a swipe has charged as much as SHOOT held as long: 0.13 s, 0.33 s, 0.8 s');
  ok([130, 330, 800].every(ms => R.quick[ms].v <= R.button[ms].v * 1.12 + 20), 'and it\'s struck no harder than that');
  ok(['swipe', 'quick'].every(h => R[h][130].v < R[h][330].v - 40 && R[h][330].v < R[h][800].v - 40 && R[h][130].c < 0.45 && R[h][800].c === 1), 'a quick flick is a soft one, a longer one harder, up to full'); }

// HELD ON, on the run: he slows to a stop with it, and it still goes
const slow = await (async () => { await K(`__put(); window.__run=setInterval(()=>{ curIx=atkOf('G'); },4)`); const at = await K(`atkOf('G')`); await K(`keys[atkOf('G')>0?'KeyD':'KeyA']=true`); await K(`controlled.x-=atkOf('G')*14*MK, ball.x-=atkOf('G')*14*MK`); await wait(500);
  const v = () => K(`Math.round(Math.hypot(controlled.vx,controlled.vy))`), run = await v(), x0 = 640 - at * 60; await touch('touchStart', x0, 190, 3); for(let i = 1; i <= 8; i++){ await wait(12); await touch('touchMove', x0 + at * 18 * i, 190, 3); }
  await wait(420); const full = await v(); await wait(1100); const stood = await v(), held = await K(`shootHeld&&ball.ownedBy===controlled`); await touch('touchEnd'); await wait(120); const gone = await K(`!ball.ownedBy&&Math.hypot(ball.vx,ball.vy)>300`); await K(`clearInterval(window.__run); keys['KeyD']=keys['KeyA']=false`); return { run, full, stood, held, gone }; })();
info('a swipe held on, on the run: ' + JSON.stringify(slow));
ok(slow.run > 60 && slow.full < slow.run * 0.85 && slow.stood <= 3 && slow.held && slow.gone, 'a swipe held on slows him to a stop with it at his feet, as SHOOT does, and the shot goes when the thumb\'s lifted');

// CALLED OFF: a swipe back toward his own goal is no shot, and doesn't leave him winding up
await K('__put()'); { const at = await K(`atkOf('G')`); await touch('touchStart', 640, 190, 3); for(let i = 1; i <= 8; i++){ await wait(12); await touch('touchMove', 640 - at * 18 * i, 190, 3); } const mid = await K('shootHeld'); await touch('touchEnd'); await wait(80);
  const back = await K(`({held:shootHeld,mine:ball.ownedBy===controlled})`); ok(!mid && !back.held && back.mine, 'a swipe back toward his own goal charges nothing and isn\'t a shot');
  await K('__put()'); await touch('touchStart', 640, 190, 3); for(const d of [10, 24, 40, 30, 10, -20, -60, -100]){ await wait(12); await touch('touchMove', 640 + at * d, 190, 3); } await touch('touchEnd'); await wait(80);
  const off = await K(`({held:shootHeld,charge:shootCharge,wind:!!windUp,mine:ball.ownedBy===controlled})`); ok(!off.held && off.charge === 0 && !off.wind && off.mine, 'one begun at goal and dragged back past where it started is called off'); }
await ctx.close();
process.exitCode = rep.finish();
await browser.close();
