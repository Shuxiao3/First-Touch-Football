// FOOTBALL CLASSIC, THE FIRST TOUCH CLEANED UP (v302, the Trap Lab sheet's A, B and G): in the Trap Lab, rolled balls
// served to you -- each met at his foot, where it gets to him: no jump at the touch (v301: pulled in from the edge of his
// reach, or caught a frame late inside him), and after it he doesn't step onto the ball at his feet (it ended up inside him).
// (G, the carried ball's spring damped against his speed with the old distances kept, is classic-dribble's: the ball at
// his feet running and flat out, each knock, out of a drag-back.) On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.FTF_SRC || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, ball:()=>ball, FW, FH, YC, MK, atkOf, now:()=>simNow, setC:p=>setControlled(p), own:(p)=>own(p,p.r+ball.r+5), LAB:()=>LAB, '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; recvAuto=null; oneTouch=null; shotQ=null; }};\n  const LAB_TITLE=');
// the ball as each frame starts, and again just before it rolls: how far it's been moved by anything but its own roll
patch('    const dt=LAB.on?rdt*LAB.slow:rdt;', '    const dt=LAB.on?rdt*LAB.slow:rdt; if(window.__fs) window.__fs();');
patch('      ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;\n      blockShots(', '      if(window.__pre) window.__pre(dt); ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;\n      blockShots(');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-footwait-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
// THE TRAP LAB: rolled balls served to you at 450 (and 700), the stick left alone -- for each, the biggest jump in the
// touch's frames (how far the ball sat from anywhere its own roll could have put it, as the Trap Lab sheet's touch check
// reads it) and the frames it's inside him in the 0.8 s after
await page.evaluate(() => { const b = [...document.querySelectorAll('[data-act="traplab"]')].find(x => x.offsetParent) || document.querySelector('[data-act="traplab"]'); b.click(); });
await page.waitForTimeout(1500);
async function serves(pace, n){
  return page.evaluate(([pace, n]) => new Promise(res => { const T = window.__T, L = T.LAB(), B = T.ball(); L.serve = 'roll'; L.pace = pace; L.line = 0; L.auto = true; L.recv = 'you';
    const out = []; let rep = null, fr = [], S = null, t1 = T.now();
    window.__fs = () => { S = { x: B.x, y: B.y, vx: B.vx, vy: B.vy }; };
    window.__pre = dt => { const r = L.rep; if(!r || !S) return;
      if(r !== rep){ rep = r; fr = []; }
      const rc = r.recv, jx = B.x - S.x, jy = B.y - S.y, mx = S.vx * dt, my = S.vy * dt, m2 = mx * mx + my * my;
      const u = m2 > 1e-6 ? Math.max(0, Math.min(1, (jx * mx + jy * my) / m2)) : 0;
      fr.push({ t: T.now(), snap: Math.hypot(jx - mx * u, jy - my * u), d: Math.hypot(B.x - rc.x, B.y - rc.y), z: B.z, RB: rc.r + B.r });
      if(r.done && r.touch && !r.__seen && T.now() - r.touch.t > 0.85){ r.__seen = true; const t0 = r.touch.t, w = (a, b) => fr.filter(f => f.t >= t0 + a - 1e-6 && f.t <= t0 + b + 1e-6);
        out.push({ g: r.touch.grade, jump: +Math.max(0, ...w(-0.02, 0.12).map(f => f.snap)).toFixed(1), inside: w(0, 0.8).filter(f => f.d < f.RB - 2 && f.z < 12).length }); } };
    (function tick(){ if(out.length >= n || T.now() - t1 > n * 4){ window.__fs = window.__pre = null; return res(out); } requestAnimationFrame(tick); })(); }), [pace, n]);
}
const R = [...await serves(450, 8), ...await serves(700, 4)];
info('Trap Lab, rolled at 450 (8) and 700 (4), the stick alone (grade: biggest jump px at the touch, frames inside him after): ' + R.map(r => r.g + ' ' + r.jump + '/' + r.inside).join(', '));
ok(R.length === 12, 'he touches all twelve (' + R.length + ')');
ok(R.every(r => r.jump <= 3), 'it\'s met where it gets to him: no jump at the touch (' + R.map(r => r.jump).join(', ') + ' px; v301: up to 6 on about one ball in three)');
ok(R.every(r => r.inside === 0), 'and never inside him after it (' + R.map(r => r.inside).join(', ') + ' frames; v301: up to 16, on about every other ball)');
process.exitCode = rep.finish();
await browser.close();
