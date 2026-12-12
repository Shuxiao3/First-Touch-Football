// FOOTBALL CLASSIC, IN BEHIND (v292): one of theirs (on the computer) through on the ball, nobody in front of him but our
// keeper, one of ours chasing a few metres behind -- he sprints for it (v291: about one frame in five, carrying it at under
// his run pace while our man caught him up; the keeper counted as a man in front, and he shielded from the chaser).
// Tired, he still goes. With a man of ours in his way he isn't through: that's carrying, as before.
// On a copy of the game that lets the test set the scene: everyone else stood well away, our chaser run at him at a sprint.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, ball:()=>ball, FW, FH, YC, MK, atkOf, runSpeedOf, sprintSpeedOf, now:()=>simNow, '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; recvAuto=null; oneTouch=null; shotQ=null; switchLock=null; }};\n  const LAB_TITLE=');
patch('      if(p===controlled){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }', '      if(p.__script){ p.__script(p,dt,stepOutfield); continue; }\n      if(p===controlled){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-inbehind-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(800);
// o.sta: his stamina (and cap); o.front: one of ours 9 m in front of him, stood. Over 1.2 s on the ball (or till he shoots):
// how much of it he sprints, his pace against his run pace, how far our chaser is from him at the end, what he's doing
// (with o.front, while that man's in his way: within 15 m and 20 degrees of the way he's going).
const scene = (o) => page.evaluate(o => new Promise(res => { const T = window.__T, M = T.MK, B = T.ball(); T.freeze();
  const P = T.players(), atk = T.atkOf('R'), gx = atk > 0 ? T.FW : 0;
  const c = P.find(q => q.team === 'R' && q.role === 'ATT'), ch = P.find(q => q.team === 'G' && q.role === 'DEF'), fr = P.find(q => q.team === 'G' && q.role === 'DEF' && q !== ch);
  for(const q of P) if(q !== c){ q.x = gx - atk * (o.front && q === fr ? 23 : 60 + (P.indexOf(q) % 6) * 3) * M; q.y = o.front && q === fr ? T.YC + 3 * M : 40 + 14 * P.indexOf(q); q.vx = q.vy = 0; q.state = 'normal';
    q.__script = (p) => { p.vx = p.vy = 0; p.sprint = false; }; }
  for(const k of T.keepers()){ k.x = k.homeX; k.y = T.YC; k.vx = k.vy = 0; }
  c.__script = null; c.stats = Object.assign({}, c.stats, { speed: 6, acceleration: 6, dribbling: 6, ballControl: 6 });
  Object.assign(c, { x: gx - atk * 32 * M, y: T.YC + 3 * M, state: 'normal', noTouchT: 0, tackleCd: 0, facing: { x: atk, y: 0 }, stamina: o.sta, staminaCap: Math.max(o.sta, 0.5), ob: null, takeOn: null, guard: null, sprint: false, ibT: null });
  c.vx = atk * T.runSpeedOf(c); c.vy = 0;
  Object.assign(ch, { x: c.x - atk * 3 * M, y: c.y + M, state: 'normal', noTouchT: 0, tackleCd: 9, stamina: 1, facing: { x: atk, y: 0 } });
  ch.stats = Object.assign({}, ch.stats, { speed: 6, acceleration: 6 }); ch.vx = atk * T.runSpeedOf(ch); ch.vy = 0;
  ch.__script = (p, dt, step) => { const dx = c.x - p.x, dy = c.y - p.y, l = Math.hypot(dx, dy) || 1; p.sprint = true; step(p, dx / l, dy / l, dt); };
  Object.assign(B, { ownedBy: c, x: c.x + atk * 22, y: c.y, z: 0, vx: c.vx, vy: 0, vz: 0, shotT: 0, crossT: 0, intendedRcv: null, thru: null, lastTouch: 'R', dribbler: null, dribbleGrace: 0, passerRef: null });
  const t0 = T.now(); let n = 0, spr = 0, pace = 0; const tags = {};
  (function tick(){ const t = T.now() - t0;
    if(B.ownedBy === c && t > 0.1){ n++; if(c.sprint) spr++; pace += Math.hypot(c.vx, c.vy) / T.runSpeedOf(c); const k = c.dbgTag || '?'; const bx = fr.x - c.x, by = fr.y - c.y, sp = Math.hypot(c.vx, c.vy), inWay = o.front && Math.hypot(bx, by) < 15 * M && (bx * c.vx + by * c.vy) / (Math.hypot(bx, by) * sp || 1) > Math.cos(20 * Math.PI / 180); if(!o.front || inWay) tags[k] = (tags[k] || 0) + 1; }
    if(t < 1.3 && (B.ownedBy === c || t < 0.1)) return requestAnimationFrame(tick);
    for(const q of P) q.__script = null;
    res({ n, spr: n ? +(spr / n).toFixed(2) : 0, pace: n ? +(pace / n).toFixed(2) : 0, gap: +(Math.hypot(c.x - ch.x, c.y - ch.y) / M).toFixed(1), tags }); })(); }), o);
const R = { fresh: [], tired: [], front: [] };
for(let i = 0; i < 3; i++){ R.fresh.push(await scene({ sta: 1 })); R.tired.push(await scene({ sta: 0.3 })); R.front.push(await scene({ sta: 1, front: true })); }
info('their man on the ball, our chaser 3 m behind, as quick as him (frames on the ball; share of them sprinting; pace / run pace; chaser\'s gap at the end, m; what he was doing): ' + JSON.stringify(R));
const avg = (a, k) => a.reduce((s, r) => s + r[k], 0) / a.length;
ok(R.fresh.every(r => r.n >= 20) && avg(R.fresh, 'spr') >= 0.7 && avg(R.fresh, 'pace') >= 1, 'through, with one of ours after him, he sprints for it: ' + Math.round(100 * avg(R.fresh, 'spr')) + '% of it, at ' + avg(R.fresh, 'pace').toFixed(2) + ' of his run pace (v291: about 19%, at 0.89)');
ok(R.fresh.every(r => r.gap >= 1.6), 'and our man, as quick as him, doesn\'t catch him up in that time -- only the ball slowing him (' + R.fresh.map(r => r.gap).join(', ') + ' m from 3)');
ok(avg(R.tired, 'spr') >= 0.7 && R.tired.every(r => !r.tags['OB-SHIELD']), 'tired (stamina 0.3), he still goes, and doesn\'t stop to shield it once caught up: ' + Math.round(100 * avg(R.tired, 'spr')) + '% sprinting (' + R.tired.map(r => Object.keys(r.tags).join('/')).join(', ') + ')');
ok(R.front.every(r => !r.tags['OB-INBEHIND']), 'with one of ours 9 m in front of him he isn\'t through: he never sprints in behind with that man in his way (going round him, he may: ' + R.front.map(r => Object.keys(r.tags).join('/') || 'never in his way').join(', ') + ')');

process.exitCode = rep.finish();
await browser.close();
