// FOOTBALL CLASSIC, A LOW SHOT ON THE GRASS (v307): a shot skids on with less drag than a pass so it carries to goal,
// but only one struck near goal. A shot's drag is by where it's struck: 0.3 of a pass's within 31 m of goal (700 px),
// a pass's full drag from 44 m (1000 px), and in between, between. So a shot hit by mistake in midfield slows on the
// grass as a pass of the same speed does. In the air (12 px up) nothing slows it, as before.
// On a copy of the game that lets the test set the scene.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, controlled:()=>controlled, ball:()=>ball, FW, FH, YC, MK, P, '
  + 'shootAt, shotSkidAt, now:()=>simNow, get SHOT_SKID(){ return SHOT_SKID; }, get SKID_NEAR(){ return SKID_NEAR; }, get SKID_FAR(){ return SKID_FAR; }, '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; recvAuto=null; oneTouch=null; ftAim=null; shotQ=null; switchLock=null; matchClock=0; endCurve(); }};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-skid-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(800);

// the skid by distance from goal
let r = await page.evaluate(() => { const T = window.__T, c = T.controlled(), atk = c.team === 'G' ? 1 : -1, gx = atk > 0 ? T.FW : 0, at = m => +T.shotSkidAt(c.team, gx - atk * m * T.MK, T.YC).toFixed(3);
  return { box: at(16), m25: at(25), m31: at(31), m38: at(38), m45: at(45), half: at(T.FW / 2 / T.MK), mk: T.MK, near: T.SKID_NEAR, far: T.SKID_FAR }; });
info(JSON.stringify(r));
ok(r.box === 0.3 && r.m25 === 0.3 && r.m31 <= 0.31 && r.m38 > 0.5 && r.m38 < 0.8 && r.m45 === 1 && r.half === 1,
  'a shot\'s drag, as a share of a pass\'s: ' + r.box + ' from the box, ' + r.m25 + ' at 25 m, ' + r.m38 + ' at 38 m, ' + r.half + ' from halfway');

// a scene: your man struck it from m metres out, nobody near; the speed's fall over game time, as a rate (per second)
const strike = (m, how) => page.evaluate(([m, how]) => new Promise(res => { const T = window.__T, c = T.controlled(), atk = c.team === 'G' ? 1 : -1, gx = atk > 0 ? T.FW : 0; T.freeze();
  for(const q of T.players().concat(T.keepers ? T.keepers() : [])){ if(!q || q === c) continue; q.vx = q.vy = 0; q.x = gx - atk * T.FW * 0.95; q.y = q.team === c.team ? 120 : T.FH - 120; }
  c.x = gx - atk * (m * T.MK + 20); c.y = T.YC; c.vx = c.vy = 0; c.facing = { x: atk, y: 0 };
  const b = T.ball(); b.dribbler = null; b.x = gx - atk * m * T.MK; b.y = T.YC; b.z = 0; b.vz = 0;
  if(how === 'shot'){ b.ownedBy = c; T.shootAt(c, atk, 0, 0); }
  else { b.ownedBy = null; b.vx = atk * 560; b.vy = 0; b.lastTouch = c.team; b.shotT = 0; }
  const s = []; const tick = () => { s.push([T.now(), Math.hypot(b.vx, b.vy), b.z, b.shotT]); if(T.now() - s[0][0] < 0.55) requestAnimationFrame(tick); else {
    const g = s.filter(x => x[2] < 12 && x[0] - s[0][0] >= 0.1), a = g[0], z = g[g.length - 1];
    res({ v0: Math.round(s[0][1]), rate: +(Math.log(a[1] / z[1]) / (z[0] - a[0])).toFixed(3), skid: +(b.shotSkid ?? -1).toFixed(3), dt: +(z[0] - a[0]).toFixed(2), live: a[3] > 0 }); } };
  requestAnimationFrame(tick); }), [m, how]);

const full = -3.2 * Math.log(1 - 0.5);   // a pass on the grass: speed down by e^-2.22 a second
const mid = await strike(50, 'shot'), pass = await strike(50, 'pass'), near = await strike(25, 'shot');
info('midfield shot ' + JSON.stringify(mid) + '; pass ' + JSON.stringify(pass) + '; 25 m shot ' + JSON.stringify(near));
ok(Math.abs(pass.rate - full) < 0.25, 'a pass along the grass slows at ' + pass.rate + ' a second (' + full.toFixed(2) + ')');
ok(mid.live && mid.skid === 1 && Math.abs(mid.rate - pass.rate) < 0.3,
  'a low shot hit from 50 m, in midfield, slows as a pass does: ' + mid.rate + ' a second (a pass ' + pass.rate + '), struck at ' + mid.v0 + ' px/s');
ok(near.live && near.skid === 0.3 && near.rate < full * 0.4,
  'one from 25 m still skids on to goal: ' + near.rate + ' a second, ' + Math.round(near.rate / full * 100) + '% of a pass\'s drag');

await browser.close();
process.exit(rep.finish() ? 1 : 0);
