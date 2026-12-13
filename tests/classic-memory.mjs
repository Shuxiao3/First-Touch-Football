// FOOTBALL CLASSIC, BUTTON MEMORY (v307): a pass asked for while the ball is on its way to you is kept 1 s (it was 2),
// and only while the ball is still coming your way: off its path for more than 0.15 s and it's forgotten, so a ball
// you pick up later is yours to take, not passed on by a press made before. A shot asked for waits 1 s (it was 1.6).
// On a copy of the game that lets the test set the scene.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, controlled:()=>controlled, ball:()=>ball, FW, FH, YC, '
  + 'queueOneTouch, queueShot, oneTouch:()=>oneTouch, shotQ:()=>shotQ, dbg:()=>({ra:!!recvAuto, cm:comingMyWay(), ia:incomingAny(), d:Math.round(dist(controlled,ball)), r:Math.round(controlROf(controlled)+ball.r+40), own:!!ball.ownedBy, sp:Math.round(Math.hypot(ball.vx,ball.vy)), ot:oneTouch&&{off:oneTouch.off,until:+(oneTouch.until-simNow).toFixed(2)}}), now:()=>simNow, get ONE_TOUCH_MEM(){ return ONE_TOUCH_MEM; }, get ONE_TOUCH_OFF(){ return ONE_TOUCH_OFF; }, get SHOTQ_T(){ return SHOTQ_T; }, '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; recvAuto=null; oneTouch=null; ftAim=null; shotQ=null; switchLock=null; matchClock=0; }};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-mem-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(800);

// the scene: you in midfield facing upfield, everyone else well out of the way, the ball rolling in to you from 18 m
const scene = () => page.evaluate(() => { const T = window.__T, c = T.controlled(), atk = c.team === 'G' ? 1 : -1; T.freeze();
  for(const q of T.players().concat(T.keepers ? T.keepers() : [])){ if(!q || q === c) continue; q.vx = q.vy = 0; q.x = T.FW * 0.4 - atk * 900; q.y = q.team === c.team ? 120 : T.FH - 120; }
  c.x = T.FW * 0.4; c.y = T.YC; c.vx = c.vy = 0; c.facing = { x: atk, y: 0 }; c.faceAvg = { x: atk, y: 0 };
  const b = T.ball(); b.ownedBy = null; b.dribbler = null; b.x = c.x + atk * 400; b.y = c.y; b.z = 0; b.vx = -atk * 1200; b.vy = 0; b.vz = 0; b.lastTouch = c.team;
  return { atk, id: c.lookKey ?? c.num }; });
// game time passing (the page's own loop), then a look
const after = (sec, fn) => page.evaluate(([sec, fn]) => new Promise(res => { const T = window.__T, t0 = T.now();
  const tick = () => { if(T.now() - t0 >= sec) res(new Function('T', 'return (' + fn + ')(T)')(T)); else requestAnimationFrame(tick); }; tick(); }), [sec, String(fn)]);

let r = await page.evaluate(() => ({ mem: window.__T.ONE_TOUCH_MEM, off: window.__T.ONE_TOUCH_OFF, shot: window.__T.SHOTQ_T }));
ok(r.mem === 1 && r.off === 0.15 && r.shot === 1, 'a pass asked for early is kept ' + r.mem + ' s (it was 2), dropped once the ball is ' + r.off + ' s off its way; a shot asked for, ' + r.shot + ' s (it was 1.6)');

// asked for with the ball coming: kept while it comes
let s = await scene();
r = await page.evaluate(() => { const T = window.__T; T.queueOneTouch(null); return +(T.oneTouch().until - T.now()).toFixed(3); });
ok(Math.abs(r - 1) < 0.001, 'queued with the ball on its way: kept ' + r + ' s');
r = await after(0.2, T => ({ kept: !!T.oneTouch(), c: T.controlled().lookKey ?? T.controlled().num }));
ok(r.kept, 'and still there 0.2 s on, the ball still coming');

// the ball knocked off its way: forgotten within a quarter of a second, and when it comes back later he takes it
s = await scene();
r = await page.evaluate(() => { const T = window.__T, c = T.controlled(), b = T.ball(); T.queueOneTouch(null);
  b.x = c.x + (c.team === 'G' ? 1 : -1) * 200; b.vx = 0; b.vy = 700; b.lastTouch = c.team === 'G' ? 'R' : 'G'; return !!T.oneTouch(); });
const gone = await after(0.3, T => !T.oneTouch());
ok(r && gone, 'knocked off its way (a deflection): the press is forgotten 0.3 s later');
r = await page.evaluate(() => { const T = window.__T, c = T.controlled(), atk = c.team === 'G' ? 1 : -1, b = T.ball();
  c.x = T.FW * 0.4; c.y = T.YC; c.vx = c.vy = 0; b.ownedBy = null; b.x = c.x + atk * 160; b.y = c.y; b.z = 0; b.vx = -atk * 520; b.vy = 0; b.vz = 0; b.lastTouch = c.team; return true; });
r = await after(0.8, T => { const c = T.controlled(), b = T.ball(); return { his: b.ownedBy === c || b.dribbler === c, same: (c.lookKey ?? c.num), sp: Math.round(Math.hypot(b.vx, b.vy)) }; });
ok(r.his && r.same === s.id, 'and the ball back at his feet later: he takes it (his ball, ' + (r.his ? 'kept' : 'not his') + '), not a first-time pass from the old press');

// left to roll on past him and away: forgotten
s = await scene();
r = await page.evaluate(() => { const T = window.__T, c = T.controlled(), atk = c.team === 'G' ? 1 : -1, b = T.ball(); T.queueOneTouch(null);
  b.x = c.x - atk * 60; b.vx = -atk * 600; b.vy = 0; return !!T.oneTouch(); });
r = await after(0.3, T => !T.oneTouch()); info(JSON.stringify(await page.evaluate(() => window.__T.dbg())));
ok(r, 'the ball gone on past him: forgotten 0.3 s later');

// a shot asked for: waits a second
s = await scene();
r = await page.evaluate(() => { const T = window.__T; T.queueShot(); return +(T.shotQ().until - T.now()).toFixed(3); });
ok(Math.abs(r - 1) < 0.001, 'a shot asked for before the ball is there waits ' + r + ' s');

await browser.close();
process.exit(rep.finish() ? 1 : 0);
